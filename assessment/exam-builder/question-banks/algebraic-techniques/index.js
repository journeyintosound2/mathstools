/*
  CHHS Exam Builder — Algebraic Techniques Question Bank
  ------------------------------------------------------
  Save as:

  question-banks/algebraic-techniques/index.js

  Uses the EXPECTED question types from the existing Algebraic Techniques generator:
  - Translate words to expressions
  - Factorising
  - Substitute and evaluate: two-step
  - Substitute and evaluate: two pronumerals
  - Simplify simple like terms
  - Simplify mixed like terms
  - Multiplying terms
  - Expand and simplify
  - Simplify algebraic fractions
  - Complete a table of values
  and seven more in letters-laws-factors.js: one value, every value or none; changing the order; brackets;
  words; factors of a term; a pronumeral in common; checking a factorisation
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
  LETTER_LAW_TYPES,
  LETTER_LAW_GENERATORS
} from "./letters-laws-factors.js";

const TOPIC = "Algebraic Techniques";

const TYPE_LIST = [
  { id: "translate-rich", label: "Translate words → expression" },
  { id: "factorise", label: "Factorising" },
  { id: "sub-two", label: "Substitute and evaluate: two-step" },
  { id: "sub-two-vars", label: "Substitute and evaluate: two pronumerals" },
  { id: "simplify-simple", label: "Simplify simple like terms" },
  { id: "simplify-mixed", label: "Simplify mixed like terms" },
  { id: "multiply-terms", label: "Multiplying terms" },
  { id: "expand-simplify", label: "Expand and simplify" },
  { id: "algebraic-fractions", label: "Simplify algebraic fractions" },
  { id: "pattern-table", label: "Complete a table of values" },
  { id: "use-expression-solve", label: "Write and use an expression to solve a problem" },
  { id: "expand-negative-bracket", label: "Expand brackets with a negative coefficient" },
  { id: "intro-notation", label: "Algebraic notation and terms" },
  { id: "like-terms-tiles", label: "Like terms with algebra tiles" },
  { id: "expand-area-model", label: "Expand a bracket (area model)" },
  { id: "perimeter-expression", label: "Perimeter expression from a figure" },
  { id: "function-machine", label: "Function machines" },
  { id: "worded-expression", label: "Write an expression for a context" },
  { id: "error-spot-algebra", label: "Spot the error (reasoning)" },
  { id: "true-false-equivalent", label: "Equivalent expressions: true or false" },
  { id: "multi-part-algebra", label: "Multi-part algebra problem" },
  ...LETTER_LAW_TYPES
];

const VARS = ["x", "a", "b", "m", "n", "p", "y"];
const OTHER_VARS = ["a", "b", "c", "d", "e", "f", "y", "p", "w", "k"];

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

function randomId(prefix = "algebra") {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random()}`;
}

function pickVar() {
  return Math.random() < 0.3 ? "x" : choice(OTHER_VARS);
}

function fmt(n) {
  return n < 0 ? `−${Math.abs(n)}` : String(n);
}

function sign(n) {
  return n < 0 ? ` − ${Math.abs(n)}` : ` + ${n}`;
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

/* a coefficient and its letters: a 1 is never written (k, not 1k; 3k; 0 gives "0") */
function cv(n, letters) {
  if (!letters) return fmt(n);
  return n === 1 ? letters : n === -1 ? `−${letters}` : `${fmt(n)}${letters}`;
}

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

function word(n) {
  return NUMBER_WORDS[n] || String(n);
}

/* two different pronumerals, in alphabetical order */
function pickTwoVars() {
  const a = pickVar();
  let b = pickVar();
  while (b === a) b = pickVar();
  return [a, b].sort();
}

/* two different whole numbers from lo to hi */
function twoDifferent(lo, hi) {
  const a = randInt(lo, hi);
  let b = randInt(lo, hi);
  while (b === a) b = randInt(lo, hi);
  return [a, b];
}

function buildExpression(terms) {
  const parts = [];

  terms.forEach(term => {
    if (term.coeff === 0) return;

    const neg = term.coeff < 0;
    const abs = Math.abs(term.coeff);

    const body = term.v
      ? `${abs === 1 ? "" : abs}${term.v}`
      : String(abs);

    if (parts.length === 0) {
      parts.push(neg ? `−${body}` : body);
    } else {
      parts.push(neg ? ` − ${body}` : ` + ${body}`);
    }
  });

  return parts.length ? parts.join("") : "0";
}

function simplifyTerms(terms) {
  const map = new Map();
  let constant = 0;

  for (const term of terms) {
    if (!term.v) constant += term.coeff;
    else map.set(term.v, (map.get(term.v) || 0) + term.coeff);
  }

  const out = [];

  [...map.keys()].sort().forEach(v => {
    const coeff = map.get(v);
    if (coeff !== 0) out.push({ coeff, v });
  });

  if (constant !== 0 || !out.length) out.push({ coeff: constant, v: null });

  return buildExpression(out);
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

function algebraQuestion({ type, marks = 1, prompt, answer, working = [], space = SPACE_SIZES.MEDIUM }) {
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type,
    marks,
    prompt,
    answer,
    working,
    space,
    tags: ["algebraic techniques", type]
  });
}

/* -----------------------------
   Generators
----------------------------- */

function translateRichQuestion() {
  const v = pickVar();
  const a = randInt(2, 9);
  const b = randInt(2, 12);
  const [p, q] = pickTwoVars();
  const lots = a === 2 ? "twice" : `${word(a)} times`;

  const stems = [
    () => ({ text: `${word(b)} more than ${lots} ${v}`, answer: `${a}${v} + ${b}` }),
    () => ({ text: `${word(b)} less than ${lots} ${v}`, answer: `${a}${v} − ${b}` }),
    () => ({ text: `${word(b)} less than ${v}`, answer: `${v} − ${b}` }),
    () => ({ text: `the sum of ${v} and ${b}, multiplied by ${a}`, answer: `${a}(${v} + ${b})` }),
    () => ({ text: `half of the sum of ${v} and ${b}`, answer: `(${v} + ${b}) ÷ 2` }),
    () => ({ text: `the difference between ${b + 8} and ${v}`, answer: `${b + 8} − ${v}` }),
    () => ({ text: `${v} multiplied by ${a}, then ${b} subtracted`, answer: `${a}${v} − ${b}` }),
    () => ({ text: `${v} divided by ${a}, then ${b} added`, answer: `${v} ÷ ${a} + ${b}` }),
    () => ({ text: `${b} added to ${v}, then the result multiplied by ${a}`, answer: `${a}(${v} + ${b})` }),
    () => ({ text: `the product of ${p} and ${q}, minus ${b}`, answer: `${p}${q} − ${b}` }),
    () => ({ text: `the square of ${v}, plus ${b}`, answer: `${v}² + ${b}` }),
    () => ({ text: `the sum of ${lots} ${p} and ${q}`, answer: `${a}${p} + ${q}` })
  ];

  const stem = choice(stems)();

  return algebraQuestion({
    type: "translate-rich",
    marks: 1,
    prompt: `Write an algebraic expression for: "${stem.text}".`,
    answer: stem.answer,
    working: [`Expression: ${stem.answer}`],
    space: SPACE_SIZES.SMALL
  });
}

function factoriseQuestion() {
  const v = pickVar();
  const template = choice(["two-terms", "negative", "three-terms"]);

  if (template === "two-terms") {
    const g = randInt(2, 9);
    let a = randInt(1, 7);
    let b = randInt(1, 9);

    while (gcd(a, b) !== 1) {
      a = randInt(1, 7);
      b = randInt(1, 9);
    }

    const expr = `${g * a}${v} + ${g * b}`;
    const answer = `${g}(${cv(a, v)} + ${b})`;

    return algebraQuestion({
      type: "factorise",
      marks: 2,
      prompt: `Factorise: ${expr}`,
      answer,
      working: [
        `The highest common factor is ${g}.`,
        `${expr} = ${answer}`
      ]
    });
  }

  if (template === "negative") {
    const g = randInt(2, 9);
    let a = randInt(1, 7);
    let b = randInt(1, 9);

    while (gcd(a, b) !== 1) {
      a = randInt(1, 7);
      b = randInt(1, 9);
    }

    const expr = `−${g * a}${v} − ${g * b}`;
    const answer = `−${g}(${cv(a, v)} + ${b})`;

    return algebraQuestion({
      type: "factorise",
      marks: 2,
      prompt: `Factorise: ${expr}`,
      answer,
      working: [
        `The common factor is −${g}.`,
        `${expr} = ${answer}`
      ]
    });
  }

  let v2 = pickVar();
  while (v2 === v) v2 = pickVar();

  const g = randInt(2, 6);
  let a = randInt(1, 5);
  let b = randInt(1, 5);
  let c = randInt(1, 8);

  while (gcd(gcd(a, b), c) !== 1) {
    a = randInt(1, 5);
    b = randInt(1, 5);
    c = randInt(1, 8);
  }

  const expr = `${g * a}${v} + ${g * b}${v2} + ${g * c}`;
  const answer = `${g}(${cv(a, v)} + ${cv(b, v2)} + ${c})`;

  return algebraQuestion({
    type: "factorise",
    marks: 2,
    prompt: `Factorise: ${expr}`,
    answer,
    working: [
      `The highest common factor is ${g}.`,
      `${expr} = ${answer}`
    ]
  });
}

function substituteTwoQuestion() {
  const v = pickVar();
  const x = randInt(-4, 8);
  const a = randInt(2, 5);
  const b = randInt(1, 9);
  const kind = choice(["a(v+b)", "a(v-b)", "av+b"]);

  let expr;
  let value;

  if (kind === "a(v+b)") {
    expr = `${a}(${v} + ${b})`;
    value = a * (x + b);
  } else if (kind === "a(v-b)") {
    expr = `${a}(${v} − ${b})`;
    value = a * (x - b);
  } else {
    expr = `${a}${v} + ${b}`;
    value = a * x + b;
  }

  return algebraQuestion({
    type: "sub-two",
    marks: 2,
    prompt: `Evaluate ${expr} when ${v} = ${fmt(x)}.`,
    answer: fmt(value),
    working: [
      `Substitute ${v} = ${fmt(x)}.`,
      `${expr} = ${fmt(value)}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function substituteTwoVarsQuestion() {
  let v1 = pickVar();
  let v2 = pickVar();

  while (v2 === v1) v2 = pickVar();

  const val1 = randInt(1, 10);
  const val2 = randInt(1, 10);
  const kind = choice(["sumConst", "productConst", "coeffSum", "mixedCoeff", "difference", "bracketMul"]);

  let expr;
  let value;

  if (kind === "sumConst") {
    const c = randInt(1, 12);
    expr = `${v1} + ${v2} + ${c}`;
    value = val1 + val2 + c;
  } else if (kind === "productConst") {
    const c = randInt(1, 12);
    expr = `${v1}${v2} + ${c}`;
    value = val1 * val2 + c;
  } else if (kind === "coeffSum") {
    const a = randInt(2, 12);
    expr = `${a}${v1} + ${v2}`;
    value = a * val1 + val2;
  } else if (kind === "mixedCoeff") {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    expr = `${a}${v1} + ${b}${v2}`;
    value = a * val1 + b * val2;
  } else if (kind === "difference") {
    const a = randInt(2, 12);
    expr = `${a}${v1} − ${v2}`;
    value = a * val1 - val2;
  } else {
    const a = randInt(2, 12);
    expr = `${a}(${v1} + ${v2})`;
    value = a * (val1 + val2);
  }

  return algebraQuestion({
    type: "sub-two-vars",
    marks: 2,
    prompt: `Evaluate ${expr} when ${v1} = ${val1} and ${v2} = ${val2}.`,
    answer: fmt(value),
    working: [
      `Substitute ${v1} = ${val1} and ${v2} = ${val2}.`,
      `${expr} = ${fmt(value)}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function simpleLikeTermsQuestion() {
  const v = pickVar();
  const a = randInt(2, 9);
  let b = randInt(1, 9);
  const subtract = Math.random() < 0.35;

  if (subtract && b >= a) b = randInt(1, a - 1);

  const secondCoeff = subtract ? -b : b;
  const expr = `${a}${v}${subtract ? " − " : " + "}${b}${v}`;
  const answer = buildExpression([{ coeff: a + secondCoeff, v }]);

  return algebraQuestion({
    type: "simplify-simple",
    marks: 1,
    prompt: `Simplify: ${expr}`,
    answer,
    working: [
      `Collect the ${v} terms.`,
      `${expr} = ${answer}`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function simplifyMixedQuestion() {
  let v1 = pickVar();
  let v2 = pickVar();

  while (v2 === v1) v2 = pickVar();

  const totalTerms = randInt(4, 5);
  const counts = totalTerms === 4
    ? [2, 2]
    : (Math.random() < 0.5 ? [3, 2] : [2, 3]);

  function makeLikeGroup(v, count) {
    let coeffs;
    let sum;

    do {
      coeffs = Array.from({ length: count }, () => choice([1, -1]) * randInt(1, 9));
      sum = coeffs.reduce((total, coeff) => total + coeff, 0);
    } while (sum === 0);

    return coeffs.map(coeff => ({ coeff, v }));
  }

  const terms = [
    ...makeLikeGroup(v1, counts[0]),
    ...makeLikeGroup(v2, counts[1])
  ];

  const mixed = shuffle(terms);
  const expr = buildExpression(mixed);
  const answer = simplifyTerms(mixed);

  return algebraQuestion({
    type: "simplify-mixed",
    marks: 2,
    prompt: `Simplify: ${expr}`,
    answer,
    working: [
      "Collect the two groups of like terms.",
      `${expr} = ${answer}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function multiplyTermsQuestion() {
  const v1 = pickVar();
  let v2 = pickVar();

  if (Math.random() < 0.45) v2 = v1;
  while (v2 === v1 && Math.random() > 0.55) v2 = pickVar();

  const a = randInt(2, 9);
  const b = randInt(2, 9);

  const factors = shuffle([`${a}`, `${b}`, v1, v2]);
  const expr = factors.join(" × ");

  const coeff = a * b;
  const same = v1 === v2;
  const vars = same ? `${v1}²` : [v1, v2].sort().join("");
  const answer = `${coeff}${vars}`;

  return algebraQuestion({
    type: "multiply-terms",
    marks: 1,
    prompt: `Simplify: ${expr}`,
    answer,
    working: [
      `Multiply the numbers: ${a} × ${b} = ${coeff}.`,
      same ? `${v1} × ${v1} = ${vars}.` : `Collect the pronumerals: ${vars}.`,
      `Answer: ${answer}`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function expandSimplifyQuestion() {
  const template = choice(["c_plus_k_bracket", "k_bracket_plus_var", "two_var_bracket_plus", "two_var_big"]);

  if (template === "c_plus_k_bracket") {
    const v = pickVar();
    const c0 = randInt(1, 9);
    const k = randInt(2, 6);
    const b = randInt(1, 9);
    const plus = Math.random() < 0.5;
    const expr = `${c0} + ${k}(${v} ${plus ? "+" : "−"} ${b})`;
    const answer = buildExpression([
      { coeff: k, v },
      { coeff: c0 + k * (plus ? b : -b), v: null }
    ]);

    return algebraQuestion({
      type: "expand-simplify",
      marks: 2,
      prompt: `Expand and simplify: ${expr}`,
      answer,
      working: [
        `Expand the bracket.`,
        `${expr} = ${answer}`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (template === "k_bracket_plus_var") {
    const v = pickVar();
    const k = randInt(2, 6);
    const b = randInt(1, 9);
    let m = randInt(1, 6);
    const addC = randInt(0, 9);
    const plusB = Math.random() < 0.5;
    const plusM = Math.random() < 0.5;
    while (!plusM && m === k) m = randInt(1, 6);   // the pronumeral stays in the answer

    const expr = `${k}(${v} ${plusB ? "+" : "−"} ${b}) ${plusM ? "+" : "−"} ${m}${v}${addC ? ` + ${addC}` : ""}`;
    const answer = buildExpression([
      { coeff: k + (plusM ? m : -m), v },
      { coeff: k * (plusB ? b : -b) + addC, v: null }
    ]);

    return algebraQuestion({
      type: "expand-simplify",
      marks: 2,
      prompt: `Expand and simplify: ${expr}`,
      answer,
      working: [
        `Expand the bracket and collect like terms.`,
        `${expr} = ${answer}`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  let v1 = pickVar();
  let v2 = pickVar();

  while (v2 === v1) v2 = pickVar();

  const k = randInt(2, 5);
  const a = randInt(1, 4);
  const b = randInt(1, 4);
  const e1 = randInt(0, 6);
  const e2 = randInt(0, 6);

  const expr = `${k}(${a}${v1} + ${b}${v2})${e2 ? ` + ${e2}${v2}` : ""}${e1 ? ` + ${e1}${v1}` : ""}`;
  const answer = simplifyTerms([
    { coeff: k * a + e1, v: v1 },
    { coeff: k * b + e2, v: v2 }
  ]);

  return algebraQuestion({
    type: "expand-simplify",
    marks: 2,
    prompt: `Expand and simplify: ${expr}`,
    answer,
    working: [
      `Expand the bracket and collect like terms.`,
      `${expr} = ${answer}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function algebraicFractionQuestion() {
  let v1 = pickVar();
  let v2 = pickVar();

  while (v2 === v1) v2 = pickVar();

  let topCoeff = randInt(2, 9) * randInt(2, 6);
  let bottomCoeff = randInt(2, 9) * randInt(2, 6);

  const template = choice(["oneCommonVar", "twoVarsCancelOne", "numOnly"]);

  /* with no letter in common there has to be a number in common, or there is nothing to simplify */
  while (template === "numOnly" && gcd(topCoeff, bottomCoeff) === 1) {
    topCoeff = randInt(2, 9) * randInt(2, 6);
    bottomCoeff = randInt(2, 9) * randInt(2, 6);
  }

  const g = gcd(topCoeff, bottomCoeff);

  let top;
  let bottom;
  let answer;

  if (template === "oneCommonVar") {
    top = `${topCoeff}${v1}`;
    bottom = `${bottomCoeff}${v1}`;
    answer = `${topCoeff / g}/${bottomCoeff / g}`;
  } else if (template === "twoVarsCancelOne") {
    top = `${topCoeff}${v1}${v2}`;
    bottom = `${bottomCoeff}${v1}`;
    answer = `${cv(topCoeff / g, v2)}/${bottomCoeff / g}`;
  } else {
    top = `${topCoeff}${v1}`;
    bottom = `${bottomCoeff}`;
    answer = `${cv(topCoeff / g, v1)}/${bottomCoeff / g}`;
  }

  if (answer.endsWith("/1")) answer = answer.replace("/1", "");

  return algebraQuestion({
    type: "algebraic-fractions",
    marks: 2,
    prompt: `Simplify: (${top}) ÷ (${bottom})`,
    answer,
    working: [
      `Write as a fraction: ${top}/${bottom}.`,
      template === "numOnly"
        ? `Divide the top and the bottom by ${g}.`
        : `Divide the top and the bottom by ${g === 1 ? v1 : `${g}${v1}`}.`,
      `Answer: ${answer}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function patternTableQuestion() {
  const forms = ["n_plus_b", "n_minus_b", "an", "an_plus_b", "an_minus_b"];
  const form = choice(forms);
  const m = randInt(2, 6);
  const b = randInt(1, 9);
  const ns = [1, 2, 3, 4];

  let expr;
  let vals;

  if (form === "n_plus_b") {
    expr = `n + ${b}`;
    vals = ns.map(n => n + b);
  } else if (form === "n_minus_b") {
    expr = `n − ${b}`;
    vals = ns.map(n => n - b);
  } else if (form === "an") {
    expr = `${m}n`;
    vals = ns.map(n => m * n);
  } else if (form === "an_plus_b") {
    expr = `${m}n + ${b}`;
    vals = ns.map(n => m * n + b);
  } else {
    expr = `${m}n − ${b}`;
    vals = ns.map(n => m * n - b);
  }

  const question = algebraQuestion({
    type: "pattern-table",
    marks: 2,
    prompt: `Complete the table of values for ${expr}, where n = 1, 2, 3, 4.`,
    answer: vals.map(fmt).join(", "),
    working: ns.map((n, i) => `n = ${n}: ${expr} = ${fmt(vals[i])}`),
    // The table itself is the student response area, so no separate writing space is needed.
    space: SPACE_SIZES.NONE
  });

  question.table = {
    className: "values",
    rows: [
      ["n", ...ns.map(String)],
      ["value", ...ns.map(() => "")]
    ]
  };

  return question;
}

// ── Write and use an expression to solve a problem ───────

function useExpressionSolveQuestion() {
  const v = "n";
  const scenarios = [
    // Perimeter of a rectangle
    () => {
      const w = randInt(2, 8);
      const perimeter = randInt(20, 40) * 2;
      const length = perimeter / 2 - w;
      return {
        prompt: `A rectangle has a width of ${w} cm. Its length is n cm. Write an expression for the perimeter, then find n if the perimeter is ${perimeter} cm.`,
        expression: `2(n + ${w})`,
        equation: `2(n + ${w}) = ${perimeter}`,
        answer: `n = ${length}`,
        working: [
          `Perimeter = 2(n + ${w})`,
          `2(n + ${w}) = ${perimeter}`,
          `n + ${w} = ${perimeter / 2}`,
          `n = ${length} cm`
        ]
      };
    },
    // Consecutive integers
    () => {
      const first = randInt(3, 20);
      const second = first + 1;
      const third = first + 2;
      const total = first + second + third;
      return {
        prompt: `Three consecutive integers have a sum of ${total}. Let the smallest integer be n. Write an expression for the sum and find n.`,
        expression: `n + (n + 1) + (n + 2) = 3n + 3`,
        equation: `3n + 3 = ${total}`,
        answer: `n = ${first}`,
        working: [
          `Sum = n + (n + 1) + (n + 2) = 3n + 3`,
          `3n + 3 = ${total}`,
          `3n = ${total - 3}`,
          `n = ${first}`
        ]
      };
    },
    // Ages problem
    () => {
      const age = randInt(5, 20);
      const olderBy = randInt(2, 10);
      const totalAge = age + age + olderBy;
      return {
        prompt: `One person is ${olderBy} years older than another. Let the younger person's age be n. If the sum of their ages is ${totalAge}, find n.`,
        expression: `n + (n + ${olderBy})`,
        equation: `2n + ${olderBy} = ${totalAge}`,
        answer: `n = ${age}`,
        working: [
          `Sum of ages = n + (n + ${olderBy}) = 2n + ${olderBy}`,
          `2n + ${olderBy} = ${totalAge}`,
          `2n = ${totalAge - olderBy}`,
          `n = ${age}`
        ]
      };
    },
    // Cost problem
    () => {
      const unitCost = randInt(3, 12);
      const fixed = randInt(5, 20);
      const total = unitCost * randInt(4, 10) + fixed;
      const qty = (total - fixed) / unitCost;
      return {
        prompt: `A plumber charges $${fixed} call-out fee plus $${unitCost} per hour. Write an expression for the total cost for n hours, then find n if the total bill is $${total}.`,
        expression: `${unitCost}n + ${fixed}`,
        equation: `${unitCost}n + ${fixed} = ${total}`,
        answer: `n = ${qty}`,
        working: [
          `Total cost = ${unitCost}n + ${fixed}`,
          `${unitCost}n + ${fixed} = ${total}`,
          `${unitCost}n = ${total - fixed}`,
          `n = ${qty} hours`
        ]
      };
    },
    // Tickets and a booking fee
    () => {
      const each = randInt(6, 18);
      const fee = randInt(3, 9);
      const qty = randInt(3, 9);
      const total = each * qty + fee;
      return {
        prompt: `Concert tickets cost $${each} each, and there is one booking fee of $${fee}. Write an expression for the cost of n tickets, then find n if the total is $${total}.`,
        answer: `n = ${qty}`,
        working: [
          `Total cost = ${each}n + ${fee}`,
          `${each}n + ${fee} = ${total}`,
          `${each}n = ${total - fee}`,
          `n = ${qty} tickets`
        ]
      };
    },
    // Money left
    () => {
      const each = randInt(3, 9);
      const qty = randInt(3, 8);
      const left = randInt(2, 15);
      const start = each * qty + left;
      return {
        prompt: `Lena has $${start}. She spends $${each} every week. Write an expression for the money she has left after n weeks, then find n if she has $${left} left.`,
        answer: `n = ${qty}`,
        working: [
          `Money left = ${start} − ${each}n`,
          `${start} − ${each}n = ${left}`,
          `${each}n = ${start - left}`,
          `n = ${qty} weeks`
        ]
      };
    },
    // Equal bags
    () => {
      const bags = randInt(3, 6);
      const extra = randInt(2, 6);
      const n = randInt(4, 12);
      const total = bags * (n + extra);
      return {
        prompt: `Each of ${bags} bags holds n red counters and ${extra} blue counters. Write an expression for the number of counters altogether, then find n if there are ${total} counters.`,
        answer: `n = ${n}`,
        working: [
          `Counters = ${bags}(n + ${extra})`,
          `${bags}(n + ${extra}) = ${total}`,
          `n + ${extra} = ${total / bags}`,
          `n = ${n}`
        ]
      };
    }
  ];

  const made = choice(scenarios)();

  return algebraQuestion({
    type: "use-expression-solve",
    marks: 3,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.LARGE
  });
}

// ── Expand brackets with a negative coefficient ──────────

function expandNegativeBracketQuestion() {
  const v = pickVar();
  const form = choice(["neg-outside", "neg-inside-both", "double-neg"]);

  if (form === "neg-outside") {
    // −a(x + b) or −a(x − b)
    const a = randInt(2, 6);
    const b = randInt(1, 9);
    const sign = Math.random() < 0.5 ? "+" : "−";
    const bVal = sign === "+" ? b : -b;
    const expr = `−${a}(${v} ${sign} ${b})`;
    const coeff = -a;
    const constant = -a * bVal;
    const answer = buildExpression([
      { coeff, v },
      { coeff: constant, v: null }
    ]);

    return algebraQuestion({
      type: "expand-negative-bracket",
      marks: 2,
      prompt: `Expand: ${expr}`,
      answer,
      working: [
        `Multiply each term inside the bracket by −${a}:`,
        `${expr} = ${fmt(coeff)}${v} ${constant >= 0 ? "+" : "−"} ${Math.abs(constant)}`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (form === "neg-inside-both") {
    // a(−x − b)
    const a = randInt(2, 5);
    const b = randInt(1, 8);
    const expr = `${a}(−${v} − ${b})`;
    const answer = buildExpression([
      { coeff: -a, v },
      { coeff: -a * b, v: null }
    ]);

    return algebraQuestion({
      type: "expand-negative-bracket",
      marks: 2,
      prompt: `Expand: ${expr}`,
      answer,
      working: [
        `Multiply each term by ${a}:`,
        `${expr} = ${fmt(-a)}${v} − ${a * b}`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  // double-neg: −a(−x + b)
  const a = randInt(2, 5);
  const b = randInt(1, 8);
  const expr = `−${a}(−${v} + ${b})`;
  const answer = buildExpression([
    { coeff: a, v },
    { coeff: -a * b, v: null }
  ]);

  return algebraQuestion({
    type: "expand-negative-bracket",
    marks: 2,
    prompt: `Expand: ${expr}`,
    answer,
    working: [
      `Multiply each term by −${a}:`,
      `−${a} × −${v} = ${a}${v}`,
      `−${a} × ${b} = −${a * b}`,
      `${expr} = ${answer}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

// ── Algebraic notation & terms (4A) ──────────────────────

function introNotationQuestion() {
  const v = pickVar();
  const a = randInt(2, 9);
  const b = randInt(2, 12);
  const [p, q] = pickTwoVars();
  const n = randInt(2, 9);
  const things = choice([["pen", "pens"], ["pie", "pies"], ["ticket", "tickets"], ["ruler", "rulers"], ["melon", "melons"]]);
  const variants = [
    () => ({
      prompt: `Write an expression for "a number ${v} multiplied by ${a}, then ${b} added".`,
      answer: `${a}${v} + ${b}`,
      working: [`"multiplied by ${a}" → ${a}${v}`, `"then ${b} added" → ${a}${v} + ${b}`]
    }),
    () => ({
      prompt: `In the expression ${a}${v} + ${b}, what is the coefficient of ${v}?`,
      answer: `${a}`,
      working: [`The coefficient is the number multiplying ${v}, which is ${a}.`]
    }),
    () => ({
      prompt: `In the expression ${a}${v} + ${b}, what is the constant term?`,
      answer: `${b}`,
      working: [`The constant term has no pronumeral: ${b}.`]
    }),
    () => ({
      prompt: `In the expression ${a}${v} − ${b}, what is the constant term?`,
      answer: `−${b}`,
      working: [`The − in front of the ${b} belongs to it, so the constant term is −${b}.`]
    }),
    () => ({
      prompt: `In the expression ${b} − ${a}${v}, what is the coefficient of ${v}?`,
      answer: `−${a}`,
      working: [`The − in front of ${a}${v} belongs to it: ${v} is multiplied by −${a}.`]
    }),
    () => ({
      prompt: `In the expression ${v} + ${b}, what is the coefficient of ${v}?`,
      answer: `1`,
      working: [`${v} is 1 × ${v}. The 1 isn't written.`]
    }),
    () => ({
      prompt: `How many terms are in the expression ${a}${v} + ${b} − ${v}?`,
      answer: `3`,
      working: [`A new term starts at each + or −: ${a}${v}, ${b} and −${v}. That is 3 terms.`]
    }),
    () => ({
      prompt: `How many terms are in the expression ${a}${p}${q} + ${b}?`,
      answer: `2`,
      working: [`${a}${p}${q} is one term, because its parts are multiplied. The other term is ${b}.`]
    }),
    () => ({
      prompt: `Write "${b} less than ${a} lots of ${v}" as an expression.`,
      answer: `${a}${v} − ${b}`,
      working: [`"${a} lots of ${v}" → ${a}${v}`, `"${b} less than" → ${a}${v} − ${b}`]
    }),
    () => ({
      prompt: `Write ${p} × ${a} × ${q} the short way.`,
      answer: `${a}${p}${q}`,
      working: [`Leave out the × signs, and write the number first: ${a}${p}${q}.`]
    }),
    () => ({
      prompt: `Write ${a} × ${v} × ${v} the short way.`,
      answer: `${a}${v}²`,
      working: [`${v} × ${v} = ${v}², so ${a} × ${v} × ${v} = ${a}${v}².`]
    }),
    () => ({
      prompt: `Write ${a}${p}${q} in full, with every × sign.`,
      answer: `${a} × ${p} × ${q}`,
      working: [`Side by side means multiply: ${a} × ${p} × ${q}.`],
      written: true
    }),
    () => ({
      prompt: `${v} = ${n}. Find the value of ${a}${v}.`,
      answer: `${a * n}`,
      working: [`${a}${v} means ${a} × ${v}, so ${a} × ${n} = ${a * n}.`]
    }),
    () => ({
      prompt: `One ${things[0]} costs ${v} dollars. What does ${a}${v} stand for?`,
      answer: `The cost of ${a} ${things[1]}, in dollars`,
      working: [`${v} is a number of dollars, not a ${things[0]}. ${a}${v} is ${a} lots of that number.`],
      written: true
    }),
    () => ({
      prompt: `In ${v} + ${v} = ${2 * n}, can the first ${v} be ${n - 1} and the second ${v} be ${n + 1}? Give a reason.`,
      answer: `No. The same letter is the same number every time, so ${v} = ${n}`,
      working: [`${n} + ${n} = ${2 * n}, so both are ${n}.`],
      written: true
    })
  ];
  const made = choice(variants)();
  const question = algebraQuestion({
    type: "intro-notation",
    marks: 1,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.SMALL
  });
  if (made.written) question.mcEligible = false;
  return question;
}

// ── Like terms with algebra tiles (diagram) ──────────────

function likeTermsTilesQuestion() {
  const v = "x";
  const xCount = randInt(2, 5);
  const ones = randInt(1, 8);
  const answer = `${xCount}${v} + ${ones}`;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "like-terms-tiles",
    marks: 1,
    prompt: `Write the expression modelled by the algebra tiles below.`,
    diagram: {
      engine: "algebra-engine",
      caption: "Long tiles are x; small tiles are 1.",
      config: { diagramType: "algebra-tiles", variable: v, x: xCount, ones }
    },
    answer,
    working: [`${xCount} x-tiles and ${ones} unit ${ones === 1 ? "tile" : "tiles"} → ${answer}.`],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["algebraic techniques", "like terms", "diagram"]
  });
}

// ── Expand a single bracket using an area model ──────────

function expandAreaModelQuestion() {
  const v = pickVar();
  const m = randInt(2, 6);
  const c = randInt(2, 9);
  const minus = Math.random() < 0.4;
  const op = minus ? "−" : "+";
  const p1 = `${m}${v}`;
  const p2 = `${m * c}`;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "expand-area-model",
    marks: 2,
    prompt: `Use the area model to expand ${m}(${v} ${op} ${c}).`,
    diagram: {
      engine: "algebra-engine",
      caption: "Multiply each part by the number on the left.",
      config: {
        diagramType: "expand-area-model",
        multiplier: String(m),
        parts: [v, `${op === "−" ? "−" : ""}${c}`],
        products: [p1, `${op === "−" ? "−" : ""}${p2}`],
        showProducts: false
      }
    },
    answer: `${p1} ${op} ${p2}`,
    working: [
      `${m} × ${v} = ${p1}`,
      `${m} × ${c} = ${p2}`,
      `${m}(${v} ${op} ${c}) = ${p1} ${op} ${p2}`
    ],
    space: SPACE_SIZES.SMALL,
    tags: ["algebraic techniques", "expanding", "diagram"]
  });
}

// ── Perimeter expression from a figure (diagram) ─────────

function perimeterExpressionQuestion() {
  const v = choice(["x", "x", "a", "n", "y"]);
  const k = randInt(1, 8);
  const c = randInt(3, 9);
  const m = randInt(2, 4);

  /* each side as [lots of the letter, number]; a rectangle gives its width and its length */
  const figures = [
    { shape: "triangle", name: "triangle", sides: [[1, 0], [1, k], [0, c]] },
    { shape: "triangle", name: "triangle", sides: [[m, 0], [1, k], [0, c]] },
    { shape: "triangle", name: "isosceles triangle", sides: [[1, k], [1, k], [0, c]] },
    { shape: "triangle", name: "triangle", sides: [[m, 0], [m, 0], [1, k]] },
    { shape: "rectangle", name: "rectangle", sides: [[1, 0], [1, k]] },
    { shape: "rectangle", name: "rectangle", sides: [[1, 0], [m, 0]] },
    { shape: "rectangle", name: "rectangle", sides: [[0, c], [m, 0]] },
    { shape: "rectangle", name: "rectangle", sides: [[0, c], [m, k]] },
    { shape: "rectangle", name: "rectangle", sides: [[1, k], [m, 0]] }
  ];
  const f = choice(figures);
  const side = ([lots, n]) => lots ? `${cv(lots, v)}${n ? ` + ${n}` : ""}` : String(n);
  const twice = f.shape === "rectangle" ? 2 : 1;
  const lots = twice * f.sides.reduce((t, z) => t + z[0], 0);
  const number = twice * f.sides.reduce((t, z) => t + z[1], 0);
  const answer = buildExpression(simplifyToTerms([{ coeff: lots, v }, { coeff: number, v: null }]));
  const inBrackets = z => (z[0] && z[1] ? `(${side(z)})` : side(z));
  const long = f.shape === "rectangle"
    ? `P = 2 × ${inBrackets(f.sides[0])} + 2 × ${inBrackets(f.sides[1])}`
    : `P = ${f.sides.map(inBrackets).join(" + ")}`;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "perimeter-expression",
    marks: 2,
    prompt: `Write an expression for the perimeter of the ${f.name}, then simplify.`,
    diagram: {
      engine: "algebra-engine",
      config: f.shape === "triangle"
        ? { diagramType: "perimeter-figure", shape: "triangle", sides: f.sides.map(side) }
        : { diagramType: "perimeter-figure", shape: "rectangle", width: side(f.sides[0]), length: side(f.sides[1]) }
    },
    answer,
    working: [long, `P = ${answer}`],
    space: SPACE_SIZES.SMALL,
    tags: ["algebraic techniques", "perimeter", "diagram", "applying algebra"]
  });
}

function simplifyToTerms(terms) {
  const map = new Map();
  let constant = 0;
  for (const t of terms) {
    if (!t.v) constant += t.coeff;
    else map.set(t.v, (map.get(t.v) || 0) + t.coeff);
  }
  const out = [];
  [...map.keys()].sort().forEach(v => { if (map.get(v) !== 0) out.push({ coeff: map.get(v), v }); });
  if (constant !== 0 || !out.length) out.push({ coeff: constant, v: null });
  return out;
}

// ── Function machines (diagram) ──────────────────────────

function functionMachineQuestion() {
  const v = choice(["x", "x", "n", "a", "k"]);
  const a = randInt(2, 6);
  const b = randInt(1, 9);
  const algebraic = Math.random() < 0.6;
  const input = randInt(2, 9);

  /* adding first needs brackets: that is why the order of the boxes matters */
  const machines = [
    { ops: [`× ${a}`, `+ ${b}`], out: x => `${a}${x} + ${b}`, val: n => a * n + b },
    { ops: [`× ${a}`, `− ${b}`], out: x => `${a}${x} − ${b}`, val: n => a * n - b },
    { ops: [`+ ${b}`, `× ${a}`], out: x => `${a}(${x} + ${b})`, val: n => a * (n + b) },
    { ops: [`− ${b}`, `× ${a}`], out: x => `${a}(${x} − ${b})`, val: n => a * (n - b) }
  ].filter(m => algebraic || m.val(input) > 0 && !(m.ops[0][0] === "−" && input <= b));
  const m = choice(machines);
  const operations = m.ops.map(text => ({ text }));
  const first = n => (m.ops[0][0] === "×" ? a * n : m.ops[0][0] === "+" ? n + b : n - b);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "function-machine",
    marks: 1,
    prompt: algebraic
      ? `Write an expression for the output of this function machine when the input is ${v}.`
      : `Find the output of this function machine when the input is ${input}.`,
    diagram: {
      engine: "algebra-engine",
      config: { diagramType: "function-machine", input: algebraic ? v : String(input), operations, output: "?" }
    },
    answer: algebraic ? m.out(v) : String(m.val(input)),
    working: algebraic
      ? [m.ops[0][0] === "×" ? `${v} × ${a} = ${a}${v}` : `${v} ${m.ops[0]}`, `Then ${m.ops[1]}: ${m.out(v)}`]
      : [`${input} ${m.ops[0]} = ${first(input)}`, `${first(input)} ${m.ops[1]} = ${m.val(input)}`],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["algebraic techniques", "function machine", "diagram"].concat(algebraic ? [] : ["substitution"])
  });
}

// ── Write an expression for a context ────────────────────

function wordedExpressionQuestion() {
  const v = choice(["x", "n", "a", "k", "y"]);
  const a = randInt(2, 9);
  const b = randInt(2, 12);
  const big = randInt(4, 10) * 10;
  const person = choice(["Maya", "Ravi", "Lena", "Omar", "Zoe", "Kai"]);
  const scenarios = [
    { prompt: `Maya has ${v} dollars. Tom has ${b} dollars more than Maya. Write an expression for the amount Tom has.`, answer: `${v} + ${b}` },
    { prompt: `Maya has ${v} dollars. Tom has ${b} dollars less than Maya. Write an expression for the amount Tom has.`, answer: `${v} − ${b}` },
    { prompt: `A box holds ${v} pencils. Write an expression for the number of pencils in ${a} boxes.`, answer: `${a}${v}` },
    { prompt: `Each box holds ${b} pencils. Write an expression for the number of pencils in ${v} boxes.`, answer: `${b}${v}` },
    { prompt: `${person} is ${v} years old. Write an expression for ${person}'s age in ${b} years' time.`, answer: `${v} + ${b}` },
    { prompt: `A taxi charges a $${b} flagfall plus $${a} per kilometre. Write an expression for the cost of a trip of ${v} km.`, answer: `${a}${v} + ${b}` },
    { prompt: `There are ${v} students. Each needs ${a} sheets of paper, and ${b} spare sheets are kept. Write an expression for the total sheets needed.`, answer: `${a}${v} + ${b}` },
    { prompt: `${v} lollies are shared equally between ${a} friends. Write an expression for the number each friend gets.`, answer: `${v} ÷ ${a}` },
    { prompt: `${person} pays for ${a} pies with $${big}. Each pie costs ${v} dollars. Write an expression for the change, in dollars.`, answer: `${big} − ${a}${v}` },
    { prompt: `A rope is ${v} metres long. Write an expression for its length in centimetres.`, answer: `100${v}` },
    { prompt: `A film is ${v} hours long. Write an expression for its length in minutes.`, answer: `60${v}` },
    { prompt: `${a} people each buy a ticket for ${v} dollars and a drink for $${b}. Write an expression for the total cost, in dollars.`, answer: `${a}(${v} + ${b})` },
    { prompt: `${a} people each buy a ticket for ${v} dollars. One of them also buys a drink for $${b}. Write an expression for the total cost, in dollars.`, answer: `${a}${v} + ${b}` },
    { prompt: `A pool holds ${big * 100} litres of water. It loses ${v} litres every hour. Write an expression for the litres left after ${a} hours.`, answer: `${big * 100} − ${a}${v}` }
  ];
  const made = choice(scenarios);
  return algebraQuestion({
    type: "worded-expression",
    marks: 1,
    prompt: made.prompt,
    answer: made.answer,
    working: [`Translate the words into algebra: ${made.answer}.`],
    space: SPACE_SIZES.SMALL
  });
}

// ── Spot the error (MC) ──────────────────────────────────

function errorSpotAlgebraQuestion() {
  const v = choice(["x", "x", "n", "a", "m"]);
  const [a, b] = twoDifferent(2, 7);
  const c = randInt(2, 6);
  const scenarios = [
    { left: `${a}${v} + ${b}${v}`, wrong: `${a + b}${v}²`, correct: `${a + b}${v}`, more: [`${a * b}${v}²`, `${a * b}${v}`], issue: `${a} lots and ${b} lots make ${a + b} lots of ${v}. Nothing is multiplied by ${v} again` },
    { left: `${a}(${v} + ${c})`, wrong: `${a}${v} + ${c}`, correct: `${a}${v} + ${a * c}`, more: [`${a + c}${v}`, `${v} + ${a * c}`], issue: `every term in the brackets must be multiplied by ${a}` },
    { left: `${a}(${v} − ${c})`, wrong: `${a}${v} − ${c}`, correct: `${a}${v} − ${a * c}`, more: [`${a}${v} + ${a * c}`, `${v} − ${a * c}`], issue: `every term in the brackets must be multiplied by ${a}` },
    { left: `${a}${v} × ${b}${v}`, wrong: `${a * b}${v}`, correct: `${a * b}${v}²`, more: [`${a + b}${v}`, `${a + b}${v}²`], issue: `multiply the pronumerals too: ${v} × ${v} = ${v}²` },
    { left: `${a + 1}${v} − ${v}`, wrong: `${a + 1}`, correct: `${a}${v}`, more: [`${a}`, `${a + 2}${v}`], issue: `${v} is 1 lot of ${v}, and ${a + 1} lots take away 1 lot leaves ${a} lots` },
    { left: `${v} + ${v} + ${v}`, wrong: `${v}³`, correct: `3${v}`, more: [`3 + ${v}`, `${v} + 3`], issue: `these are 3 lots of ${v}. ${v}³ is ${v} × ${v} × ${v}` },
    { left: `${v} × ${v}`, wrong: `2${v}`, correct: `${v}²`, more: [`${v} + 2`, `${v}2`], issue: `2${v} is ${v} + ${v}. A number times itself is its square` },
    { left: `${a}${v} − ${b} + ${c}${v}`, wrong: `${a - b + c}${v}`, correct: `${a + c}${v} − ${b}`, more: [`${a + c}${v} + ${b}`, `${a + b + c}${v}`], issue: `${b} isn't a like term: it has no ${v}`, ok: a - b + c > 1 },
    { left: `${a * c}${v} ÷ ${c}`, wrong: `${a * c - c}${v}`, correct: `${a}${v}`, more: [`${a}`, `${a * c}${v}`], issue: `divide the number in front by ${c}, and keep the ${v}`, ok: a * c - c !== a }
  ].filter(z => z.ok !== false);
  const s = choice(scenarios);
  const same = new Set([s.correct]);
  const choices = [s.correct];
  [s.wrong, ...s.more].forEach(d => { if (!same.has(d) && choices.length < 4) { same.add(d); choices.push(d); } });

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot-algebra",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student wrote:  ${s.left} = ${s.wrong}\nThis is incorrect. What is the correct answer?`,
    choices: shuffle(choices),
    answer: s.correct,
    working: [`The error: ${s.issue}.`, `Correct answer: ${s.correct}.`],
    space: SPACE_SIZES.NONE,
    tags: ["algebraic techniques", "reasoning", "error analysis"]
  });
}

// ── Equivalent expressions: true or false ────────────────

function trueFalseEquivalentQuestion() {
  const v = choice(["x", "x", "n", "a", "m"]);
  const [a, b] = twoDifferent(2, 7);
  const [p, q] = pickTwoVars();
  const items = [
    { stmt: `${a}(${v} + ${b}) = ${a}${v} + ${a * b}`, val: true, reason: `Expanding: ${a}(${v} + ${b}) = ${a}${v} + ${a * b}.` },
    { stmt: `${a}(${v} + ${b}) = ${a}${v} + ${b}`, val: false, reason: `The ${b} is multiplied by ${a} too: ${a}(${v} + ${b}) = ${a}${v} + ${a * b}.` },
    { stmt: `${a}(${v} − ${b}) = ${a}${v} − ${a * b}`, val: true, reason: `Expand each term: ${a}${v} − ${a * b}.` },
    { stmt: `${a}${v} + ${v} = ${a + 1}${v}`, val: true, reason: `${a} lots of ${v} and 1 more lot make ${a + 1} lots.` },
    { stmt: `${a}${v} + ${b} = ${a + b}${v}`, val: false, reason: `${a}${v} and ${b} are not like terms. When ${v} = 2, they are ${2 * a + b} and ${2 * (a + b)}.` },
    { stmt: `${v} + ${v} = ${v}²`, val: false, reason: `${v} + ${v} = 2${v}, not ${v}². When ${v} = 3, they are 6 and 9.` },
    { stmt: `${a}${v} − ${v} = ${a}`, val: false, reason: `${a}${v} − ${v} = ${cv(a - 1, v)}. The ${v} doesn't disappear.` },
    { stmt: `${p}${q} = ${q}${p}`, val: true, reason: `Numbers can be multiplied in any order.` },
    { stmt: `${v} + ${b} = ${b} + ${v}`, val: true, reason: `Numbers can be added in any order.` },
    { stmt: `${v} − ${b} = ${b} − ${v}`, val: false, reason: `The order matters when you subtract. When ${v} = ${b + 1}, they are 1 and −1.` },
    { stmt: `${a} × ${v} × ${v} = ${a}${v}²`, val: true, reason: `${v} × ${v} = ${v}², and there are ${a} lots of it.` },
    { stmt: `(${a}${v})² = ${a}${v}²`, val: false, reason: `(${a}${v})² = ${a}${v} × ${a}${v} = ${a * a}${v}². The ${a} is squared too.` },
    { stmt: `${10 + a} + ${v} = ${10 + a}${v}`, val: false, reason: `${10 + a}${v} means ${10 + a} × ${v}. When ${v} = 2, they are ${12 + a} and ${2 * (10 + a)}.` }
  ];
  const it = choice(items);
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "true-false-equivalent",
    marks: 1,
    prompt: `True or false? ${it.stmt}  (Give a reason.)`,
    answer: it.val ? "True" : "False",
    working: [it.reason],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["algebraic techniques", "reasoning", "equivalent expressions"]
  });
}

// ── Multi-part algebra problem ───────────────────────────

function multiPartAlgebraQuestion() {
  const kind = choice(["figure", "figure", "prices", "savings"]);
  if (kind === "prices") return multiPartPrices();
  if (kind === "savings") return multiPartSavings();

  const v = "x";
  const a = randInt(2, 5);
  const k = randInt(2, 8);
  const sub = randInt(2, 6);
  const perim = buildExpression(simplifyToTerms([{ coeff: 4, v }, { coeff: 2 * k, v: null }]));
  const perimVal = 4 * sub + 2 * k;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-algebra",
    marks: 3,
    prompt: `A rectangle has width ${v} cm and length (${v} + ${k}) cm.`,
    diagram: {
      engine: "algebra-engine",
      config: { diagramType: "perimeter-figure", shape: "rectangle", width: `${v}`, length: `${v} + ${k}` }
    },
    subparts: [
      { label: "(a)", prompt: `Write an expression for the perimeter and simplify.`, marks: 1, answer: `${perim} cm`, working: [`P = 2${v} + 2(${v} + ${k}) = ${perim} cm`] },
      { label: "(b)", prompt: `Write an expression for the area (no need to expand).`, marks: 1, answer: `${v}(${v} + ${k}) cm²`, working: [`A = length × width = ${v}(${v} + ${k}) cm².`] },
      { label: "(c)", prompt: `Find the perimeter when ${v} = ${sub} cm.`, marks: 1, answer: `${perimVal} cm`, working: [`P = 4(${sub}) + ${2 * k} = ${perimVal} cm.`] }
    ],
    answer: `(a) ${perim} cm; (b) ${v}(${v} + ${k}) cm²; (c) ${perimVal} cm`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["algebraic techniques", "multi-part", "applying algebra", "diagram"]
  });
}

/* what a letter stands for, an expression, its value, and what the value tells you */
function multiPartPrices() {
  const [n1, n2] = twoDifferent(2, 6);
  const [c1, c2] = twoDifferent(2, 9);
  const [t1, t2, p, q] = choice([["pies", "juices", "p", "j"], ["apples", "bananas", "a", "b"], ["muffins", "teas", "m", "t"], ["rolls", "drinks", "r", "d"]]);
  const total = n1 * c1 + n2 * c2;
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-algebra",
    marks: 3,
    prompt: `At a canteen ${t1} cost ${p} dollars each and ${t2} cost ${q} dollars each.`,
    subparts: [
      { label: "(a)", prompt: `Write an expression for the cost, in dollars, of ${n1} ${t1} and ${n2} ${t2}.`, marks: 1, answer: `${n1}${p} + ${n2}${q}`, working: [`${n1} lots of ${p}, and ${n2} lots of ${q}: ${n1}${p} + ${n2}${q}.`] },
      { label: "(b)", prompt: `Find the cost when ${p} = ${c1} and ${q} = ${c2}.`, marks: 1, answer: `$${total}`, working: [`${n1} × ${c1} + ${n2} × ${c2} = ${n1 * c1} + ${n2 * c2} = ${total}.`] },
      { label: "(c)", prompt: `Kai says "${n1}${p} + ${n2}${q} means ${n1} ${t1} and ${n2} ${t2}". Explain what is wrong.`, marks: 1, answer: `${p} and ${q} are prices, so ${n1}${p} + ${n2}${q} is a number of dollars`, working: [`In part (b) it is ${total}, but there are only ${n1 + n2} things.`] }
    ],
    answer: `(a) ${n1}${p} + ${n2}${q}; (b) $${total}; (c) ${p} and ${q} are prices, so it is a number of dollars`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["algebraic techniques", "multi-part", "applying algebra"]
  });
}

function multiPartSavings() {
  const start = randInt(4, 12) * 5;
  const each = randInt(4, 12);
  const w = randInt(3, 9);
  const more = randInt(3, 9);
  const name = choice(["Lena", "Omar", "Zoe", "Ravi"]);
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-algebra",
    marks: 3,
    prompt: `${name} has $${start} and saves $${each} every week.`,
    subparts: [
      { label: "(a)", prompt: `Write an expression for the money, in dollars, after n weeks.`, marks: 1, answer: `${each}n + ${start}`, working: [`${each} for each week, and the ${start} already there: ${each}n + ${start}.`] },
      { label: "(b)", prompt: `How much is there after ${w} weeks?`, marks: 1, answer: `$${each * w + start}`, working: [`${each} × ${w} + ${start} = ${each * w} + ${start} = ${each * w + start}.`] },
      { label: "(c)", prompt: `What would change in the expression if ${name} started with $${start + more}?`, marks: 1, answer: `The constant: ${each}n + ${start + more}`, working: [`${start} is the constant. The coefficient, ${each}, stays the same.`] }
    ],
    answer: `(a) ${each}n + ${start}; (b) $${each * w + start}; (c) the constant: ${each}n + ${start + more}`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["algebraic techniques", "multi-part", "applying algebra"]
  });
}

const GENERATORS = {
  "translate-rich": translateRichQuestion,
  "factorise": factoriseQuestion,
  "sub-two": substituteTwoQuestion,
  "sub-two-vars": substituteTwoVarsQuestion,
  "simplify-simple": simpleLikeTermsQuestion,
  "simplify-mixed": simplifyMixedQuestion,
  "multiply-terms": multiplyTermsQuestion,
  "expand-simplify": expandSimplifyQuestion,
  "algebraic-fractions": algebraicFractionQuestion,
  "pattern-table": patternTableQuestion,
  "use-expression-solve": useExpressionSolveQuestion,
  "expand-negative-bracket": expandNegativeBracketQuestion,
  "intro-notation": introNotationQuestion,
  "like-terms-tiles": likeTermsTilesQuestion,
  "expand-area-model": expandAreaModelQuestion,
  "perimeter-expression": perimeterExpressionQuestion,
  "function-machine": functionMachineQuestion,
  "worded-expression": wordedExpressionQuestion,
  "error-spot-algebra": errorSpotAlgebraQuestion,
  "true-false-equivalent": trueFalseEquivalentQuestion,
  "multi-part-algebra": multiPartAlgebraQuestion,
  ...LETTER_LAW_GENERATORS
};

export function getAlgebraicTechniquesQuestionTypes() {
  return TYPE_LIST;
}

export function generateAlgebraicTechniquesQuestions({
  count = 8,
  allowedTypes = null
} = {}) {
  const typeIds = allowedTypes?.length
    ? allowedTypes
    : TYPE_LIST.map(t => t.id);

  const plan = makeBalancedPlan(typeIds, count);
  const questions = [];

  let safety = 0;

  while (questions.length < count && safety < count * 30) {
    const type = plan[questions.length % plan.length];
    const generator = GENERATORS[type];

    if (generator) {
      questions.push(generator());
    }

    safety += 1;
  }

  return questions.map(attachQuestionTranslations);
}
