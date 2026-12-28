/*
  CHHS Exam Builder — Equations Question Bank
  Save as: question-banks/equations/index.js

  Uses the EXPECTED question types from the existing Equations worksheet generator:
  two-step equations, fractional equations, brackets, both-sides, collecting like terms,
  representing equations, verifying solutions, word problems, and simple quadratics.

  MA4-EQU-C-01 is linear equations of up to 2 steps, and ax² = c. Checked against the
  dot points on 28 December 2026 (tools/stage4-equations.mjs works every answer out again):
  pronumerals on both sides take 2 steps (3 steps are Stage 5), x² = c and ax² = c have
  types of their own for exact and decimal answers, a formula often leaves an equation to solve, and
  inequalities moved out (they are MA5-EQU-P-01, in stage-5/equations-b). The same evening five types
  were added: what x stands for, which equation fits a story, what the answer means in the story,
  how many solutions x² = c has, and formulas that lead to x² = c.
*/

import {
  createQuestion,
  QUESTION_KINDS,
  SPACE_SIZES
} from "../../schemas/question.schema.js";

import {
  attachQuestionTranslations
} from "../../utils/translation.js";

const TOPIC = "Equations";

const TYPE_LIST = [
  { id: "one-step-add-subtract", label: "One-step add/subtract" },
  { id: "one-step-multiply-divide", label: "One-step multiply/divide" },
  { id: "two-standard", label: "Two-step equations: ax + b = c" },
  { id: "two-frac-all", label: "Fraction equations: (x + a)/b = c" },
  { id: "two-frac-var", label: "Fraction equations: x/a + b = c" },
  { id: "two-brackets", label: "Bracket equations: a(x + b) = c" },
  { id: "both-sides", label: "Pronumerals on both sides" },
  { id: "collect-like", label: "Collect like terms first" },
  { id: "represent", label: "Representing equations" },
  { id: "verify", label: "Substitute into equations: True/False" },
  { id: "let-x", label: "What does x stand for?" },
  { id: "story-equation", label: "Which equation fits the story?" },
  { id: "word-problems", label: "Word problems: form and solve" },
  { id: "answer-fits", label: "Solve, then say what the answer means" },
  { id: "quad-x2", label: "Solve x² = c: whole-number answers" },
  { id: "quad-x2-root", label: "Solve x² = c: exact and decimal answers" },
  { id: "quad-ax2", label: "Solve ax² = c: whole-number answers" },
  { id: "quad-ax2-root", label: "Solve ax² = c: exact and decimal answers" },
  { id: "quad-how-many", label: "x² = c: two solutions, one or none" },
  { id: "quad-formula", label: "Formulas that lead to x² = c" },
  { id: "multi-step-word", label: "Multi-step word problems" },
  { id: "balance-model", label: "Form and solve from a balance" },
  { id: "bar-model-equation", label: "Form an equation from a bar model" },
  { id: "formulas", label: "Substitute into a formula, then solve" },
  { id: "inspection", label: "Solve by inspection (guess and check)" },
  { id: "equivalent-equations", label: "Equivalent equations (reasoning)" },
  { id: "error-spot-equation", label: "Spot the error (reasoning)" },
  { id: "multi-part-equation", label: "Multi-part: form, solve and check" }
];

const VARS = ["x", "a", "b", "m", "n", "p", "y"];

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

function randomId(prefix = "equation") {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random()}`;
}

function pickVar() {
  return Math.random() < 0.55 ? "x" : choice(VARS);
}

function coeff(min = 2, max = 9) {
  return randInt(min, max);
}

function solutionValue() {
  return choice([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
}

function fmt(n) {
  return n < 0 ? `−${Math.abs(n)}` : String(n);
}

/* " + 5" or " − 5" after a term, and "x" rather than "1x" */
function signed(n) {
  return n < 0 ? ` − ${Math.abs(n)}` : ` + ${n}`;
}

function term(a, v) {
  return a === 1 ? v : `${fmt(a)}${v}`;
}

function paren(n) {
  return n < 0 ? `(${fmt(n)})` : String(n);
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

function solveQuestion({ type, marks, equation, answer, working, space = SPACE_SIZES.MEDIUM }) {
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type,
    marks,
    prompt: `Solve: ${equation}`,
    answer,
    working,
    space,
    tags: ["equations", type]
  });
}

function oneStepAddSubtractQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const b = randInt(2, 15);
  const template = choice(["add", "subtract"]);

  if (template === "add") {
    const rhs = x + b;

    return solveQuestion({
      type: "one-step-add-subtract",
      marks: 1,
      equation: `${v} + ${b} = ${fmt(rhs)}`,
      answer: `${v} = ${fmt(x)}`,
      working: [
        `${v} + ${b} = ${fmt(rhs)}`,
        `${v} = ${fmt(x)}`
      ],
      space: SPACE_SIZES.SMALL
    });
  }

  const rhs = x - b;

  return solveQuestion({
    type: "one-step-add-subtract",
    marks: 1,
    equation: `${v} − ${b} = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(x)}`,
    working: [
      `${v} − ${b} = ${fmt(rhs)}`,
      `${v} = ${fmt(x)}`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function oneStepMultiplyDivideQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const a = coeff();
  const template = choice(["multiply", "divide"]);

  if (template === "multiply") {
    const rhs = a * x;

    return solveQuestion({
      type: "one-step-multiply-divide",
      marks: 1,
      equation: `${a}${v} = ${fmt(rhs)}`,
      answer: `${v} = ${fmt(x)}`,
      working: [
        `${a}${v} = ${fmt(rhs)}`,
        `${v} = ${fmt(x)}`
      ],
      space: SPACE_SIZES.SMALL
    });
  }

  const rhs = x;
  const answer = a * rhs;

  return solveQuestion({
    type: "one-step-multiply-divide",
    marks: 1,
    equation: `[[algfrac:${v}:${a}]] = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(answer)}`,
    working: [
      `[[algfrac:${v}:${a}]] = ${fmt(rhs)}`,
      `${v} = ${fmt(answer)}`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function twoStandardQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const a = coeff();
  const b = randInt(2, 12);
  const rhs = a * x + b;

  return solveQuestion({
    type: "two-standard",
    marks: 2,
    equation: `${a}${v} + ${b} = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(x)}`,
    working: [
      `${a}${v} + ${b} = ${fmt(rhs)}`,
      `${a}${v} = ${fmt(rhs - b)}`,
      `${v} = ${fmt(x)}`
    ]
  });
}

function twoFracAllQuestion() {
  const v = pickVar();
  const rhs = solutionValue();
  const a = coeff();
  const b = randInt(2, 12);
  const answer = a * rhs - b;

  return solveQuestion({
    type: "two-frac-all",
    marks: 2,
    equation: `[[algfrac:${v} + ${b}:${a}]] = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(answer)}`,
    working: [
      `[[algfrac:${v} + ${b}:${a}]] = ${fmt(rhs)}`,
      `${v} + ${b} = ${fmt(a * rhs)}`,
      `${v} = ${fmt(answer)}`
    ]
  });
}

function twoFracVarQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const a = coeff();
  const b = randInt(2, 12);
  const rhs = x + b;
  const answer = a * x;

  return solveQuestion({
    type: "two-frac-var",
    marks: 2,
    equation: `[[algfrac:${v}:${a}]] + ${b} = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(answer)}`,
    working: [
      `[[algfrac:${v}:${a}]] + ${b} = ${fmt(rhs)}`,
      `[[algfrac:${v}:${a}]] = ${fmt(x)}`,
      `${v} = ${fmt(answer)}`
    ]
  });
}

function twoBracketsQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const a = coeff();
  const b = randInt(2, 10);
  const rhs = a * (x + b);

  return solveQuestion({
    type: "two-brackets",
    marks: 2,
    equation: `${a}(${v} + ${b}) = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(x)}`,
    working: [
      `${a}(${v} + ${b}) = ${fmt(rhs)}`,
      `${v} + ${b} = ${fmt(x + b)}`,
      `${v} = ${fmt(x)}`
    ]
  });
}

/* Two steps. Either the letters come together and leave ax = c, or they leave x + b = c. */
function bothSidesQuestion() {
  const v = pickVar();
  const x = solutionValue();
  let left, right, middle, steps;

  if (Math.random() < 0.6) {
    // 5x = 3x + 8, or 8 − 3x on the other side
    const diff = randInt(2, 7);
    const r = randInt(1, 9 - diff > 1 ? 9 - diff : 1);
    const c = diff * x;
    if (Math.random() < 0.25 && x > 0) {
      const a = randInt(1, diff - 1);
      const d = diff - a;
      left = term(a, v); right = `${fmt(c)} − ${term(d, v)}`;
      steps = `Add ${term(d, v)} to both sides.`;
    } else {
      left = term(diff + r, v); right = `${term(r, v)}${signed(c)}`;
      steps = `Subtract ${term(r, v)} from both sides.`;
    }
    middle = `${term(diff, v)} = ${fmt(c)}`;
  } else {
    // 4x + 2 = 3x + 9
    const r = randInt(1, 8);
    let b;
    do { b = choice([-1, 1]) * randInt(2, 12); } while (x + b === 0);
    left = `${term(r + 1, v)}${signed(b)}`; right = `${term(r, v)}${signed(x + b)}`;
    middle = `${v}${signed(b)} = ${fmt(x + b)}`;
    steps = `Subtract ${term(r, v)} from both sides.`;
  }

  if (Math.random() < 0.3) [left, right] = [right, left];

  return solveQuestion({
    type: "both-sides",
    marks: 2,
    equation: `${left} = ${right}`,
    answer: `${v} = ${fmt(x)}`,
    working: [
      `${left} = ${right}`,
      steps,
      middle,
      `${v} = ${fmt(x)}`
    ]
  });
}

function collectLikeQuestion() {
  const v = pickVar();
  const x = solutionValue();
  const a = randInt(2, 7);
  const c = randInt(2, 7);
  const b = randInt(2, 12);
  const totalCoeff = a + c;
  const rhs = totalCoeff * x + b;

  return solveQuestion({
    type: "collect-like",
    marks: 2,
    equation: `${a}${v} + ${c}${v} + ${b} = ${fmt(rhs)}`,
    answer: `${v} = ${fmt(x)}`,
    working: [
      `${a}${v} + ${c}${v} + ${b} = ${fmt(rhs)}`,
      `${totalCoeff}${v} + ${b} = ${fmt(rhs)}`,
      `${totalCoeff}${v} = ${fmt(rhs - b)}`,
      `${v} = ${fmt(x)}`
    ]
  });
}

/* A number that isn't a square, and its root to 1 or 2 decimal places. A root that rounds to a whole number is left out. */
function notSquare(min, max, dp) {
  let c;
  do { c = randInt(min, max); } while (Number.isInteger(Math.sqrt(c)) || Number(Math.sqrt(c).toFixed(dp)) % 1 === 0);
  return c;
}

const PLACES = { 1: "1 decimal place", 2: "2 decimal places" };

/* How a root is asked for: a whole number, exact, or a decimal. c is what x² is worth. */
function rootAnswer(kind, c, dp) {
  const root = Math.sqrt(c);
  if (kind === "whole") return { ask: "", answer: `x = ±${root}`, lines: [`x = ±√${c}`, `x = ±${root}`], wrong: [`x = ${root}`, `x = ±${c / 2}`, `x = ±${c * c}`] };
  const d = root.toFixed(dp);
  const half = fmt(c / 2);
  if (kind === "exact") return { ask: " Give exact answers.", answer: `x = ±√${c}`, lines: [`x = ±√${c}`], wrong: [`x = √${c}`, `x = ±${half}`, `x = ±${c * c}`] };
  return { ask: ` Give your answers correct to ${PLACES[dp]}.`, answer: `x ≈ ±${d}`, lines: [`x = ±√${c}`, `x ≈ ±${d}`], wrong: [`x ≈ ${d}`, `x = ±${half}`, `x = ±${c * c}`] };
}

function quadX2Question(root = false) {
  const kind = root ? choice(["exact", "decimal"]) : "whole";
  const dp = choice([1, 2]);
  const c = kind === "whole" ? choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) ** 2 : notSquare(3, 150, dp);
  const A = rootAnswer(kind, c, dp);

  const q = createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: root ? "quad-x2-root" : "quad-x2",
    marks: 1,
    prompt: `Solve: x² = ${c}${A.ask ? `.${A.ask}` : ""}`,
    answer: A.answer,
    working: [`x² = ${c}`, ...A.lines],
    space: SPACE_SIZES.SMALL,
    tags: ["equations", "quad-x2"]
  });
  q.mcDistractors = distinctWrong(A.answer, A.wrong.concat([`x = ±${c + 1}`, `x = ±${2 * c}`]));
  return q;
}

/* three wrong answers with three different values, none of them worth the same as the right one (±√16 is ±4) */
function rootValue(text) {
  const m = text.match(/(±?)(√?)([\d.]+)$/);
  return `${m[1]}${(m[2] ? Math.sqrt(Number(m[3])) : Number(m[3])).toFixed(3)}`;
}

function distinctWrong(right, list) {
  const keep = [];
  list.forEach(w => { if (![right, ...keep].some(k => rootValue(k) === rootValue(w))) keep.push(w); });
  return keep.slice(0, 3);
}

function quadAx2Question(root = false) {
  const kind = root ? choice(["exact", "decimal"]) : "whole";
  const dp = choice([1, 2]);
  const a = coeff();
  const c = kind === "whole" ? choice([2, 3, 4, 5, 6, 7, 8, 9, 10]) ** 2 : notSquare(3, 60, dp);
  const A = rootAnswer(kind, c, dp);
  const rhs = a * c;

  const q = createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: root ? "quad-ax2-root" : "quad-ax2",
    marks: 2,
    prompt: `Solve: ${a}x² = ${rhs}${A.ask ? `.${A.ask}` : ""}`,
    answer: A.answer,
    working: [`${a}x² = ${rhs}`, `x² = ${c}`, ...A.lines],
    space: SPACE_SIZES.MEDIUM,
    tags: ["equations", "quad-ax2"]
  });
  q.mcDistractors = distinctWrong(A.answer, [A.wrong[0], `x = ±${c}`, `x = ±√${rhs}`, A.wrong[1], `x = ±${rhs}`]);
  return q;
}

/* x² = c has two solutions when c is more than 0, one when c is 0, and none when c is less than 0. */
function quadHowManyQuestion() {
  const sq = () => randInt(1, 12) ** 2, a = () => choice(["", "", randInt(2, 6)]), eq = (k, c) => `${k}x² = ${fmt(c * (k || 1))}`;
  const kind = choice(["two", "two", "one", "none", "none"]);
  const made = { two: () => eq(a(), choice([sq(), notSquare(2, 60, 2)])), one: () => eq(a(), 0), none: () => eq(a(), -choice([sq(), randInt(2, 40)])) };
  const base = { id: randomId(), topic: TOPIC, level: "mixed", type: "quad-how-many", tags: ["equations", "quadratic", "number of solutions"] };
  const why = {
    two: "The square of a number and the square of its opposite are the same, so there are two solutions.",
    one: "Only 0 has a square of 0.",
    none: "A square is never less than 0."
  };

  if (Math.random() < 0.5) {
    const right = made[kind](), others = Object.keys(made).filter(k => k !== kind), E = new Set([right]);
    while (E.size < 4) { const e = made[others[E.size % 2]](); if (!(e.endsWith("= 0") && [...E].some(z => z.endsWith("= 0")))) E.add(e); else E.add(made[others.find(k => k !== "one")]()); }
    return createQuestion({
      ...base, kind: QUESTION_KINDS.MULTIPLE_CHOICE, marks: 1,
      prompt: `Which equation has ${{ two: "two solutions", one: "only one solution", none: "no solutions" }[kind]}?`,
      choices: shuffle([...E]), answer: right, working: [why[kind]], space: SPACE_SIZES.NONE
    });
  }

  const e = made[kind](), [k, c] = e.replace("−", "-").match(/^(\d*)x² = (-?\d+)$/).slice(1).map(z => z === "" ? 1 : Number(z)), v = c / k, root = Math.sqrt(Math.abs(v)), s = Number.isInteger(root) ? String(root) : `√${Math.abs(v)}`;
  const q = createQuestion({
    ...base, marks: 2,
    prompt: `How many solutions does ${e} have? Give a reason.`,
    answer: { two: `Two: x = ${s} and x = −${s}`, one: "One: x = 0", none: "None" }[kind],
    working: [...(k > 1 ? [`x² = ${fmt(v)}`] : []), why[kind]],
    space: SPACE_SIZES.MEDIUM
  });
  const n = Math.abs(v);
  q.mcDistractors = { two: [`One: x = ${s}`, "None", `One: x = ${s === String(n / 2) ? n * n : fmt(n / 2)}`], one: ["None", "Two: x = 1 and x = −1", "One: x = 1"], none: [`Two: x = ${s} and x = −${s}`, `One: x = −${s}`, `One: x = ${s}`] }[kind];
  return q;
}

/* A formula with a square in it. A length is never less than 0, so only one of the two solutions is used. */
function quadFormulaQuestion() {
  const kind = choice(["whole", "exact", "decimal", "decimal"]), dp = choice([1, 2]);
  const c = kind === "whole" ? randInt(3, 12) ** 2 : notSquare(5, 90, dp);
  const shape = choice(["square", "cube", "circle", "triangle"]);
  const base = { id: randomId(), topic: TOPIC, level: "mixed", type: "quad-formula", space: SPACE_SIZES.MEDIUM, tags: ["equations", "quadratic", "formulas"] };
  const ask = { whole: "", exact: " Give the exact length.", decimal: ` Give your answer correct to ${PLACES[dp]}.` };
  const only = l => `${l} is a length, so it is more than 0.`;
  const say = (v, u, k = kind) => k === "decimal" ? `${v.toFixed(dp)} ${u}` : k === "exact" ? `√${Math.round(v * v)} ${u}` : `${v} ${u}`;
  /* wrong lengths: three different ones, and none of them rounds to the right one */
  const wrong = (right, L, u) => { const out = []; L.concat(right + 1, right + 2).forEach(v => { if (v > 0 && ![right, ...out].some(z => Math.abs(z - v) < 0.06)) out.push(v); }); return out.slice(0, 3).map(v => Number.isInteger(v) || kind === "whole" ? `${Number(v.toFixed(2))} ${u}` : kind === "exact" && Math.abs(v * v - Math.round(v * v)) < 1e-9 && !Number.isInteger(2 * v) ? `√${Math.round(v * v)} ${u}` : `${v.toFixed(kind === "decimal" ? dp : 1)} ${u}`); };
  let made;

  if (shape === "square") {
    const r = Math.sqrt(c), u = choice(["cm", "m"]);
    made = { prompt: `A square has an area of ${c} ${u}². Use the formula A = s² to find the length of one side.${ask[kind]}`, answer: say(r, u), working: [`${c} = s²`, `s = √${c}`, only("s")], w: wrong(r, [c / 4, c / 2, c * c, 2 * r], u) };
  } else if (shape === "cube") {
    const r = Math.sqrt(c), u = "cm";
    made = { prompt: `A cube has a surface area of ${6 * c} ${u}². Use the formula S = 6s² to find the length of one edge.${ask[kind]}`, answer: say(r, u), working: [`${6 * c} = 6s²`, `${c} = s²`, `s = √${c}`, only("s")], w: wrong(r, [Math.sqrt(6 * c), c, c / 2, 6 * r], u) };
  } else if (shape === "triangle") {
    const T = choice([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]), a = randInt(3, 11), h = randInt(a + 2, 16), k2 = kind === "whole" ? T[1] ** 2 : h * h - a * a;
    const [b, hy] = kind === "whole" ? [T[0], T[2]] : [a, h], r = Math.sqrt(k2);
    if (kind !== "whole" && (Number.isInteger(r) || Number(r.toFixed(dp)) % 1 === 0)) return quadFormulaQuestion();
    made = { prompt: `The longest side of a right-angled triangle is ${hy} cm. Another side is ${b} cm. Use the formula c² = a² + b² to find the length of the third side.${ask[kind]}`, answer: say(r, "cm"), working: [`${hy}² = a² + ${b}²`, `${hy * hy} = a² + ${b * b}`, `${k2} = a²`, `a = √${k2}`, only("a")], w: wrong(r, [hy - b, Math.sqrt(hy * hy + b * b), hy + b, k2], "cm") };
  } else {
    const A = 10 * randInt(2, 30), r = Math.sqrt(A / Math.PI), u = choice(["cm", "m"]);
    if (Number(r.toFixed(dp)) % 1 === 0) return quadFormulaQuestion();
    const f = v => `${v.toFixed(dp)} ${u}`, W = [Math.sqrt(A), A / (2 * Math.PI), 2 * r, A / Math.PI].filter((v, i, L) => Math.abs(v - r) > 0.06 && L.findIndex(z => Math.abs(z - v) < 0.06) === i).slice(0, 3);
    made = { prompt: `A circle has an area of ${A} ${u}². Use the formula A = πr² to find its radius. Give your answer correct to ${PLACES[dp]}.`, answer: f(r), working: [`${A} = πr²`, `${A} ÷ π = r²`, `r = √(${A} ÷ π)`, only("r")], w: W.map(f) };
  }

  const q = createQuestion({ ...base, marks: made.working.length > 3 ? 3 : 2, prompt: made.prompt, answer: made.answer, working: [...made.working, made.answer] });
  q.mcDistractors = made.w;
  return q;
}

/* Words to match with an equation. Each wrong equation is a usual slip, and has a different solution. */
const DESCRIPTIONS = [
  () => { const b = randInt(2, 9), x = solutionValue(), t = 2 * (x + b); return { x, words: `Twice the sum of a number and ${b} is ${fmt(t)}.`, eq: v => [`2(${v} + ${b}) = ${fmt(t)}`, `2${v} + ${b} = ${fmt(t)}`, `${v} + ${2 * b} = ${fmt(t)}`, `2(${v} − ${b}) = ${fmt(t)}`], why: [`“The sum of a number and ${b}” is the number plus ${b}.`, `“Twice” multiplies all of that by 2.`] }; },
  () => { const b = randInt(2, 12), x = randInt(3, 20), t = x - b; return { x, words: `${b} less than a number is ${fmt(t)}.`, eq: v => [`${v} − ${b} = ${fmt(t)}`, `${b} − ${v} = ${fmt(t)}`, `${v} + ${b} = ${fmt(t)}`, `${b}${v} = ${fmt(t)}`], why: [`“${b} less than a number” starts with the number, and takes ${b} away.`] }; },
  () => { const a = randInt(2, 6), b = randInt(2, 9), x = solutionValue(), t = a * x + b; return { x, words: `${b} more than ${a} times a number is ${fmt(t)}.`, eq: v => [`${a}${v} + ${b} = ${fmt(t)}`, `${a}(${v} + ${b}) = ${fmt(t)}`, `${b}${v} + ${a} = ${fmt(t)}`, `${a}${v} − ${b} = ${fmt(t)}`], why: [`“${a} times a number” is ${a} multiplied by the number.`, `“${b} more” adds ${b} to that.`] }; },
  () => { const a = randInt(2, 6), b = randInt(2, 9), x = randInt(2, 12), t = a * x - b; return { x, words: `A number is multiplied by ${a}, and then ${b} is subtracted. The result is ${fmt(t)}.`, eq: v => [`${a}${v} − ${b} = ${fmt(t)}`, `${a}(${v} − ${b}) = ${fmt(t)}`, `${b} − ${a}${v} = ${fmt(t)}`, `${a}${v} + ${b} = ${fmt(t)}`], why: [`Multiply first, then subtract ${b}.`] }; },
  () => { const a = randInt(2, 6), b = randInt(2, 9), t = randInt(2, 9), x = a * t - b; return { x, words: `${b} is added to a number, and the result is divided by ${a}. The answer is ${t}.`, eq: v => [`[[algfrac:${v} + ${b}:${a}]] = ${t}`, `[[algfrac:${v}:${a}]] + ${b} = ${t}`, `${a}(${v} + ${b}) = ${t}`, `[[algfrac:${v} − ${b}:${a}]] = ${t}`], why: [`Add ${b} first, then divide all of it by ${a}.`] }; },
  () => { const a = randInt(2, 6), b = randInt(2, 9), k = randInt(2, 9), x = a * k, t = k + b; return { x, words: `A number is divided by ${a}, and then ${b} is added. The answer is ${t}.`, eq: v => [`[[algfrac:${v}:${a}]] + ${b} = ${t}`, `[[algfrac:${v} + ${b}:${a}]] = ${t}`, `${a}${v} + ${b} = ${t}`, `[[algfrac:${v}:${a}]] − ${b} = ${t}`], why: [`Divide first, then add ${b}.`] }; }
];

function representQuestion() {
  const v = pickVar();
  let d, E;
  do { d = choice(DESCRIPTIONS)(); E = d.eq(v); } while (E.slice(1).some(e => solves(e, v, d.x)) || new Set(E).size < 4);
  const correct = E[0];

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "represent",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `Which equation matches this description? ${d.words}`,
    choices: shuffle(E),
    answer: correct,
    working: [...d.why, `The equation is ${correct}.`],
    space: SPACE_SIZES.NONE,
    tags: ["equations", "representing"]
  });
}

/* Is the equation true when the letter is x? Reads the text of a question: 3n + 2, 2(n + 4), [[algfrac:n + 1:3]]. */
function sideValue(text, v, x) {
  const js = String(text)
    .replace(/\[\[algfrac:([^:\]]+):([^:\]]+)\]\]/g, "(($1)/($2))")
    .replace(/[−–]/g, "-").replace(/×/g, "*")
    .replace(new RegExp(`(\\d)\\s*(?=${v}|\\()`, "g"), "$1*")
    .replace(new RegExp(v, "g"), `(${x})`);
  return Function(`"use strict";return (${js});`)();
}

function solves(equation, v, x) {
  const [l, r] = equation.split("=");
  return Math.abs(sideValue(l, v, x) - sideValue(r, v, x)) < 1e-9;
}

function verifyQuestion() {
  const base = choice([
    twoStandardQuestion,
    twoBracketsQuestion,
    bothSidesQuestion,
    twoFracVarQuestion,
    collectLikeQuestion
  ])();

  const equation = base.prompt.replace("Solve: ", "");
  const variable = (base.answer.match(/^([a-z])\s*=/i) || [null, "x"])[1];
  const trueValue = Number(base.answer.replace("−", "-").split("=")[1].trim());
  const isTrue = Math.random() < 0.55;
  let proposed = trueValue;
  while (!isTrue && proposed === trueValue) proposed = trueValue + choice([-3, -2, -1, 1, 2, 3]) * (base.type === "two-frac-var" ? Number(equation.match(/:(\d+)\]\]/)[1]) : 1);
  const [l, r] = equation.split(" = ").map(e => String(Number(sideValue(e, variable, proposed).toFixed(3))).replace("-", "−"));

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "verify",
    marks: 1,
    prompt: `Is ${variable} = ${fmt(proposed)} a solution to ${equation}?`,
    answer: isTrue ? "True" : "False",
    working: [
      `Substitute ${variable} = ${fmt(proposed)}.`,
      `Left side: ${l}. Right side: ${r}.`,
      isTrue ? "Both sides are the same, so it is a solution." : "The two sides are different, so it isn't a solution."
    ],
    space: SPACE_SIZES.SMALL,
    tags: ["equations", "substitution", "verify"]
  });
}

/* The same numbers in two stories: something is there once, or it goes with every one. */
const ONCE_OR_EACH = [
  { n: [2, 6], b: [3, 12], x: [6, 20], x0: "the price of one ticket, in dollars", no: ["the tickets", "the number of tickets", "the total cost, in dollars"], s: a => `${a} friends each buy a ticket.`, m: "$", once: b => `They share one $${b} box of popcorn.`, each: b => `Each friend also buys a $${b} box of popcorn.`, off: b => `A voucher takes $${b} off the total.`, eoff: b => `A voucher takes $${b} off every ticket.`, t: c => `They pay $${c} altogether.` },
  { n: [2, 6], b: [2, 9], x: [5, 15], x0: "the number of lollies in one bag at the start", no: ["the bags", "the number of bags", "the number of lollies at the end"], s: a => `There are ${a} bags with the same number of lollies in each.`, once: b => `There are ${b} more lollies in a bowl.`, each: b => `Then ${b} more lollies are put in every bag.`, off: b => `Then ${b} lollies are eaten.`, eoff: b => `Then ${b} lollies are taken out of every bag.`, t: c => `Now there are ${c} lollies altogether.` },
  { n: [2, 6], b: [2, 9], x: [5, 15], x0: "the mass of one box at the start, in kilograms", no: ["the boxes", "the number of boxes", "what the scales read, in kilograms"], s: a => `${a} boxes with the same mass are on some scales.`, once: b => `A bag of rice with a mass of ${b} kg is beside them.`, each: b => `A bag of rice with a mass of ${b} kg is put in every box.`, off: b => `Then ${b} kg is taken out of one box.`, eoff: b => `Then ${b} kg is taken out of every box.`, t: c => `The scales read ${c} kg.` }
];

const NUM_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six"];

function onceOrEach() {
  const C = choice(ONCE_OR_EACH), kind = choice(["once", "each", "off", "eoff"]), a = randInt(...C.n), b = randInt(...C.b), x = randInt(Math.max(C.x[0], b + 2), C.x[1] + b), sg = /off/.test(kind) ? -1 : 1, every = /^e/.test(kind);
  const c = every ? a * (x + sg * b) : a * x + sg * b, first = C.s(a), S = /^\d/.test(first) ? first.replace(/^\d/, d => NUM_WORDS[d]) : first.replace(/are \d/, d => `are ${NUM_WORDS[d.slice(-1)].toLowerCase()}`);
  const op = z => z > 0 ? "+" : "−", both = [`${a}x ${op(sg)} ${b} = ${c}`, `${a}(x ${op(sg)} ${b}) = ${c}`];
  return { C, a, b, c, x, sg, every, story: `${S} ${C[kind](b)} ${C.t(c)}`, right: both[every ? 1 : 0], swap: both[every ? 0 : 1] };
}

function letXQuestion() {
  const z = onceOrEach();
  return createQuestion({
    id: randomId(), topic: TOPIC, level: "mixed", type: "let-x", kind: QUESTION_KINDS.MULTIPLE_CHOICE, marks: 1,
    prompt: `${z.story} This equation fits the story: ${z.right}. What does x stand for?`,
    choices: shuffle([z.C.x0, ...z.C.no]), answer: z.C.x0,
    working: [`x stands for a number that isn’t known yet. Here it is ${z.C.x0}.`, `There are ${z.a} lots of it in the story.`],
    space: SPACE_SIZES.NONE, tags: ["equations", "pronumerals", "word problems"]
  });
}

function storyEquationQuestion() {
  let z, E;
  do {
    z = onceOrEach();
    E = [z.right, z.swap, `${z.a + z.b}x = ${z.c}`, z.every ? `${z.a}(x ${z.sg > 0 ? "−" : "+"} ${z.b}) = ${z.c}` : `${z.a}x ${z.sg > 0 ? "−" : "+"} ${z.b} = ${z.c}`];
  } while (E.slice(1).some(e => solves(e, "x", z.x)));
  return createQuestion({
    id: randomId(), topic: TOPIC, level: "mixed", type: "story-equation", kind: QUESTION_KINDS.MULTIPLE_CHOICE, marks: 1,
    prompt: `${z.story} Let x be ${z.C.x0}. Which equation fits the story?`,
    choices: shuffle(E), answer: z.right,
    working: [z.every ? `The ${z.b} goes with every x, ${z.a} times.` : `There are ${z.a} lots of x, and the ${z.b} is there only once.`, `The equation is ${z.right}.`],
    space: SPACE_SIZES.NONE, tags: ["equations", "word problems", "representing"]
  });
}

/* The equation is right, but the answer to the question may not be x. */
function answerFitsQuestion() {
  const quarter = () => choice([0.25, 0.5, 0.75]);
  const made = choice([
    () => { const k = choice([20, 40, 60]), m = randInt(2, 6), n = k * (m + quarter()), v = n / k; return { prompt: `${n} students are going on a trip. Each bus has ${k} seats. How many buses do they need? Use the equation ${k}x = ${n}, where x is the number of buses.`, ans: `${m + 1} buses`, w: [`${m} buses`, `${v} buses`, `${m + 2} buses`], why: [`x = ${v}`, `${m} buses have only ${m * k} seats, so they need ${m + 1}.`] }; },
    () => { const k = choice([4, 8, 12]), m = randInt(3, 9), n = k * (m + quarter()), v = n / k; return { prompt: `A baker has ${n} muffins. Each box holds ${k} muffins. How many boxes are needed for all of them? Use the equation ${k}x = ${n}, where x is the number of boxes.`, ans: `${m + 1} boxes`, w: [`${m} boxes`, `${v} boxes`, `${m + 2} boxes`], why: [`x = ${v}`, `${m} boxes hold only ${m * k} muffins, so ${m + 1} are needed.`] }; },
    () => { const k = choice([4, 8]), f = randInt(3, 12), m = randInt(3, 9), n = k * (m + quarter()) + f, v = (n - f) / k; return { prompt: `It costs $${f} to go into a fair, and $${k} for every ride. Ali has $${n}. How many rides can he have? Use the equation ${k}x + ${f} = ${n}, where x is the number of rides.`, ans: `${m} rides`, w: [`${m + 1} rides`, `${v} rides`, `${m - 1} rides`], why: [`${k}x = ${n - f}`, `x = ${v}`, `${m + 1} rides cost $${k * (m + 1) + f}, and he has only $${n}. So he can have ${m}.`] }; },
    () => { const k = choice([4, 8, 5]), m = randInt(2, 9), n = k * m + (k === 5 ? randInt(1, 4) : k * quarter()), v = n / k; return { prompt: `A ${n} m rope is cut into ${k} equal pieces. How long is each piece? Use the equation ${k}x = ${n}, where x is the length of one piece in metres.`, ans: `${v} m`, w: [`${m} m`, `${m + 1} m`, `${n - k} m`], why: [`x = ${v}`, "A length can be a part of a metre, so it isn’t rounded."] }; },
    () => { const d = randInt(3, 15), x = randInt(8, 30), n = 2 * x + d; return { prompt: `A hat and a shirt cost $${n} together. The shirt costs $${d} more than the hat. How much is the shirt? Use the equation 2x + ${d} = ${n}, where x is the price of the hat in dollars.`, ans: `$${x + d}`, w: [`$${x}`, `$${2 * x}`, `$${x + 2 * d}`], why: [`2x = ${2 * x}`, `x = ${x}`, `x is the price of the hat. The shirt costs $${x} + $${d} = $${x + d}.`] }; }
  ])();
  if (new Set([made.ans, ...made.w]).size < 4) return answerFitsQuestion();

  const q = createQuestion({
    id: randomId(), topic: TOPIC, level: "mixed", type: "answer-fits", marks: 2,
    prompt: made.prompt, answer: made.ans, working: made.why,
    space: SPACE_SIZES.MEDIUM, tags: ["equations", "word problems", "reasonable answers"]
  });
  q.mcDistractors = made.w;
  return q;
}

/* One letter, one sum, two steps. Every story ends with the same instruction. */
const STORIES = [
  name => { const a = coeff(), b = randInt(2, 9), x = solutionValue(), t = a * x + b; return { x, let: "Let the number be x.", s: `${name} thinks of a number. They multiply it by ${a} and then add ${b}. The result is ${fmt(t)}.`, eq: [`${a}x + ${b} = ${fmt(t)}`, `${a}x = ${fmt(t - b)}`], ans: `x = ${fmt(x)}` }; },
  name => { const a = randInt(6, 15), b = randInt(5, 20), x = randInt(2, 8), t = a * x + b; return { x, let: "Let x be the number of hours.", s: `${name} hires a kayak. It costs $${b}, plus $${a} for each hour. The total cost is $${t}. How many hours is the hire?`, eq: [`${a}x + ${b} = ${t}`, `${a}x = ${t - b}`], ans: `${x} hours` }; },
  name => { const a = randInt(3, 8), b = randInt(2, 9), x = randInt(6, 24), t = a * x + b; return { x, let: "Let x be the number of cards in each pack.", s: `${name} has ${a} full packs of cards and ${b} loose cards. That makes ${t} cards. How many cards are in each pack?`, eq: [`${a}x + ${b} = ${t}`, `${a}x = ${t - b}`], ans: `${x} cards` }; },
  name => { const b = randInt(20, 80), a = randInt(5, 15), x = randInt(4, 12), t = a * x + b; return { x, let: "Let x be the number of weeks.", s: `${name} has $${b} and saves $${a} every week. After how many weeks will there be $${t}?`, eq: [`${a}x + ${b} = ${t}`, `${a}x = ${t - b}`], ans: `${x} weeks` }; },
  name => { const a = randInt(3, 8), b = randInt(2, 15), x = randInt(5, 15), t = a * x - b; return { x, let: "Let x be the price of one ticket, in dollars.", s: `${name} buys ${a} tickets at the same price and uses a $${b} voucher. The amount to pay is $${t}. What is the price of one ticket?`, eq: [`${a}x − ${b} = ${t}`, `${a}x = ${t + b}`], ans: `$${x}` }; },
  name => { const a = randInt(3, 6), b = randInt(2, 6), k = randInt(4, 12), x = a * k, t = k + b; return { x, let: "Let x be the number of grapes in the bowl.", s: `A bowl of grapes is shared equally by ${a} friends. ${name} is one of them, and gets ${b} more grapes from another bowl. That makes ${t} grapes for ${name}. How many grapes were in the first bowl?`, eq: [`[[algfrac:x:${a}]] + ${b} = ${t}`, `[[algfrac:x:${a}]] = ${k}`], ans: `${x} grapes` }; }
];

function wordProblemQuestion() {
  const name = choice(["Mia", "Sam", "Ali", "Nora", "Leo", "Ava"]);
  const m = choice(STORIES)(name);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "word-problems",
    marks: 3,
    prompt: `${m.s} Write and solve an equation.`,
    answer: m.ans,
    working: [
      m.let,
      ...m.eq,
      `x = ${fmt(m.x)}`
    ],
    space: SPACE_SIZES.LARGE,
    tags: ["equations", "word problems"]
  });
}

// ── Multi-step word problems ──────────────────────────────

function multiStepWordQuestion() {
  const names = ["Mia", "Sam", "Alex", "Jordan", "Priya", "Riley", "Kai"];
  const name = choice(names);
  const v = "x";

  const scenarios = [
    // Two kinds of ticket: one price is known
    () => {
      const child = randInt(6, 14);
      const adult = child + randInt(3, 12);
      const nA = randInt(2, 4);
      const nC = randInt(2, 5);
      const total = nA * adult + nC * child;
      return {
        prompt: `${name} buys ${nA} adult tickets and ${nC} child tickets for $${total}. An adult ticket is $${adult}. Write an equation to find the price of a child ticket and solve it.`,
        answer: `$${child}`,
        working: [
          `Let a child ticket be $${v}.`,
          `${nC}${v} + ${nA * adult} = ${total}`,
          `${nC}${v} = ${nC * child}`,
          `${v} = ${child}`
        ]
      };
    },
    // Perimeter problem
    () => {
      const w = randInt(3, 10);
      const l = randInt(w + 2, 20);
      const perimeter = 2 * (w + l);
      return {
        prompt: `A rectangle has a perimeter of ${perimeter} cm. Its width is ${w} cm. Write an equation to find the length and solve it.`,
        answer: `Length = ${l} cm`,
        working: [
          `Let the length be ${v} cm.`,
          `2(${v} + ${w}) = ${perimeter}`,
          `${v} + ${w} = ${perimeter / 2}`,
          `${v} = ${l}`
        ]
      };
    },
    // One fee for the whole order
    () => {
      const n = randInt(3, 8);
      const each = randInt(8, 25);
      const fee = randInt(3, 12);
      const total = n * each + fee;
      return {
        prompt: `${name} orders ${n} T-shirts, all at the same price. Delivery is $${fee} for the whole order. The total is $${total}. Write an equation to find the price of one T-shirt and solve it.`,
        answer: `$${each}`,
        working: [
          `Let one T-shirt be $${v}.`,
          `${n}${v} + ${fee} = ${total}`,
          `${n}${v} = ${n * each}`,
          `${v} = ${each}`
        ]
      };
    },
    // x is not what the question asks for
    () => {
      const x = randInt(6, 25), d = randInt(2, 14);
      const [a, b] = choice([["Ava", "Ben"], ["Sam", "Mia"], ["Ali", "Zoe"]]);
      return {
        prompt: `${a} and ${b} have ${2 * x + d} stickers altogether. ${b} has ${d} more than ${a}. Write an equation, solve it and find how many stickers ${b} has.`,
        answer: `${x + d} stickers`,
        working: [
          `Let ${v} be the number of stickers ${a} has. Then ${b} has ${v} + ${d}.`,
          `2${v} + ${d} = ${2 * x + d}`,
          `2${v} = ${2 * x}`,
          `${v} = ${x}`,
          `${b} has ${x} + ${d} = ${x + d}.`
        ]
      };
    },
    // Two plans that cost the same: the letter is on both sides
    () => {
      const a = randInt(3, 9);
      const b = a + randInt(2, 6);
      const n = randInt(3, 9);
      const fee = (b - a) * n;
      return {
        prompt: `One pool costs $${b} for each visit. Another costs $${a} for each visit, plus $${fee} to join. Write an equation to find the number of visits for which they cost the same and solve it.`,
        answer: `${n} visits`,
        working: [
          `Let the number of visits be ${v}.`,
          `${b}${v} = ${a}${v} + ${fee}`,
          `${b - a}${v} = ${fee}`,
          `${v} = ${n}`
        ]
      };
    }
  ];

  const made = choice(scenarios)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-step-word",
    marks: made.marks || 3,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: made.space || SPACE_SIZES.LARGE,
    tags: ["equations", "multi-step", "word problems"]
  });
}

// ── Form & solve from a balance scale (diagram) ──────────

function balanceModelQuestion() {
  const both = Math.random() < 0.4;
  const x = randInt(2, 5);
  let a, b, r, c;
  do {
    a = randInt(2, 4); b = both && Math.random() < 0.5 ? 0 : randInt(1, 6);
    r = both ? (b ? a - 1 : randInt(1, a - 1)) : 0;
    c = (a - r) * x + b;
  } while (r + c > 16 || a + b > 10);
  const [L, R] = Math.random() < 0.3 ? [[r, c], [a, b]] : [[a, b], [r, c]];
  const side = ([k, n]) => k && n ? `${term(k, "x")} + ${n}` : k ? term(k, "x") : String(n);
  const lines = [`${side(L)} = ${side(R)}`];
  if (r) lines.push(`Take ${r === 1 ? "one box" : `${r} boxes`} from both sides.`, `${side([a - r, b])} = ${c}`);
  if (b && a - r > 1) lines.push(`${term(a - r, "x")} = ${c - b}`);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "balance-model",
    marks: 2,
    prompt: `The scales balance. ${a + r > 1 ? "Each box holds the same number, x." : "The box holds a number, x."} Write an equation and solve it to find x.`,
    diagram: {
      engine: "equation-engine",
      caption: "Boxes hold x; circles are single units.",
      config: { diagramType: "balance-scale", leftX: L[0], leftConst: L[1], rightX: R[0], rightConst: R[1] }
    },
    answer: `x = ${x}`,
    working: [...new Set([...lines, `x = ${x}`])],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["equations", "balance", "diagram"]
  });
}

// ── Form an equation from a bar/tape model (diagram) ─────

function barModelEquationQuestion() {
  const every = Math.random() < 0.4;   // the number goes with every x, or is there once
  const n = every ? randInt(2, 3) : randInt(2, 5);
  const x = randInt(3, 12);
  const k = every ? randInt(Math.ceil(0.4 * x), 9) : randInt(2, 9);
  const total = every ? n * (x + k) : n * x + k;
  if (every && k === x) return barModelEquationQuestion();

  const parts = [], num = () => ({ label: String(k), weight: Math.max(0.4, k / x) });   // drawn to scale
  for (let i = 0; i < n; i++) { parts.push({ label: "x" }); if (every) parts.push(num()); }
  if (!every) parts.push(num());

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "bar-model-equation",
    marks: 2,
    prompt: `The bar model shows a total of ${total}. Write an equation and solve it to find x.`,
    diagram: {
      engine: "equation-engine",
      config: { diagramType: "bar-model", total, totalLabel: String(total), parts }
    },
    answer: `x = ${x}`,
    working: every
      ? [`${n}(x + ${k}) = ${total}`, `x + ${k} = ${total / n}`, `x = ${x}`]
      : [`${n}x + ${k} = ${total}`, `${n}x = ${total - k}`, `x = ${x}`],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["equations", "bar model", "diagram"]
  });
}

// ── Substitute into a formula (9G) ───────────────────────

/* Numbers go into a formula. Sometimes the subject is wanted, and it is only worked out.
   More often the letter that is wanted is on the other side, and an equation is left to solve. */
function formulasQuestion() {
  const forms = [
    () => { const l = randInt(4, 15), w = randInt(2, 12), P = 2 * (l + w); return Math.random() < 0.3 ? { f: "P = 2(l + w)", give: `l = ${l} and w = ${w}`, find: "P", lines: [`P = 2(${l} + ${w})`], val: P } : { f: "P = 2(l + w)", give: `P = ${P} and w = ${w}`, find: "l", lines: [`${P} = 2(l + ${w})`, `l + ${w} = ${P / 2}`], val: l }; },
    () => { const l = randInt(3, 14), w = randInt(2, 12); return Math.random() < 0.3 ? { f: "A = lw", give: `l = ${l} and w = ${w}`, find: "A", lines: [`A = ${l} × ${w}`], val: l * w } : { f: "A = lw", give: `A = ${l * w} and l = ${l}`, find: "w", lines: [`${l * w} = ${l}w`], val: w }; },
    () => { const b = 2 * randInt(2, 8), h = randInt(2, 12), A = b * h / 2; return Math.random() < 0.3 ? { f: "A = ½bh", give: `b = ${b} and h = ${h}`, find: "A", lines: [`A = ½ × ${b} × ${h}`], val: A } : { f: "A = ½bh", give: `A = ${A} and b = ${b}`, find: "h", lines: [`${A} = ½ × ${b} × h`, `${A} = ${b / 2}h`], val: h }; },
    () => { const u = randInt(2, 15), a = randInt(2, 6), t = randInt(2, 8), V = u + a * t, k = choice(["v", "t", "a", "u"]); return k === "v" ? { f: "v = u + at", give: `u = ${u}, a = ${a} and t = ${t}`, find: "v", lines: [`v = ${u} + ${a} × ${t}`], val: V } : k === "u" ? { f: "v = u + at", give: `v = ${V}, a = ${a} and t = ${t}`, find: "u", lines: [`${V} = u + ${a} × ${t}`, `${V} = u + ${a * t}`], val: u } : k === "t" ? { f: "v = u + at", give: `v = ${V}, u = ${u} and a = ${a}`, find: "t", lines: [`${V} = ${u} + ${a}t`, `${a * t} = ${a}t`], val: t } : { f: "v = u + at", give: `v = ${V}, u = ${u} and t = ${t}`, find: "a", lines: [`${V} = ${u} + ${t}a`, `${a * t} = ${t}a`], val: a }; },
    () => { const m = randInt(2, 12), a = randInt(2, 9); return Math.random() < 0.3 ? { f: "F = ma", give: `m = ${m} and a = ${a}`, find: "F", lines: [`F = ${m} × ${a}`], val: m * a } : { f: "F = ma", give: `F = ${m * a} and m = ${m}`, find: "a", lines: [`${m * a} = ${m}a`], val: a }; },
    () => { const s = 10 * randInt(4, 10), t = randInt(2, 6); return Math.random() < 0.3 ? { f: "d = st", give: `s = ${s} and t = ${t}`, find: "d", lines: [`d = ${s} × ${t}`], val: s * t } : { f: "d = st", give: `d = ${s * t} and s = ${s}`, find: "t", lines: [`${s * t} = ${s}t`], val: t }; },
    () => { const a = randInt(3, 9), b = randInt(5, 20), n = randInt(3, 12), C = a * n + b; return Math.random() < 0.25 ? { f: `C = ${a}n + ${b}`, give: `n = ${n}`, find: "C", lines: [`C = ${a} × ${n} + ${b}`], val: C } : { f: `C = ${a}n + ${b}`, give: `C = ${C}`, find: "n", lines: [`${C} = ${a}n + ${b}`, `${C - b} = ${a}n`], val: n }; }
  ];
  const m = choice(forms)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "formulas",
    marks: 2,
    prompt: `Use the formula ${m.f} to find ${m.find} when ${m.give}.`,
    answer: `${m.find} = ${m.val}`,
    working: [...m.lines, `${m.find} = ${m.val}`],
    space: SPACE_SIZES.SMALL,
    tags: ["equations", "formulas", "substitution"]
  });
}

// ── Solve by inspection / guess and check (9B) ───────────

function inspectionQuestion() {
  const x = randInt(2, 9);
  const a = randInt(2, 5);
  const b = randInt(1, 9);
  const c = a * x + b;
  const first = Math.max(1, x - randInt(0, 3));          // the answer isn't always in the middle
  const guesses = [first, first + 1, first + 2, first + 3];

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "inspection",
    marks: 2,
    prompt: `Solve ${a}x + ${b} = ${c} by inspection. Complete the table to help you, then state the solution.`,
    table: {
      className: "values",
      headerRow: true,
      caption: `Test values of x in ${a}x + ${b}`,
      rows: [
        ["x", ...guesses.map(String)],
        [`${a}x + ${b}`, ...guesses.map(() => "")]
      ]
    },
    answer: `x = ${x}`,
    working: [
      ...guesses.map(g => `x = ${g}: ${a}(${g}) + ${b} = ${a * g + b}`),
      `${a * x + b} = ${c}, so x = ${x}.`
    ],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["equations", "inspection", "guess and check"]
  });
}

// ── Equivalent equations (reasoning, MC) ─────────────────

function equivalentEquationsQuestion() {
  const variants = [
    () => { const b = randInt(2, 9), x = solutionValue(); const c = x + b; return { prompt: `Which step solves x + ${b} = ${fmt(c)}?`, correct: `Subtract ${b} from both sides`, distractors: [`Add ${b} to both sides`, `Multiply both sides by ${b}`, `Divide both sides by ${b}`], why: `x + ${b} − ${b} leaves x.` }; },
    () => { const a = coeff(); const x = solutionValue(); const c = a * x; return { prompt: `Which step solves ${a}x = ${fmt(c)}?`, correct: `Divide both sides by ${a}`, distractors: [`Multiply both sides by ${a}`, `Subtract ${a} from both sides`, `Add ${a} to both sides`], why: `${a}x ÷ ${a} leaves x.` }; },
    () => { const a = coeff(); const c = randInt(2, 12); return { prompt: `Which step solves [[algfrac:x:${a}]] = ${c}?`, correct: `Multiply both sides by ${a}`, distractors: [`Divide both sides by ${a}`, `Subtract ${a} from both sides`, `Add ${a} to both sides`], why: `[[algfrac:x:${a}]] × ${a} leaves x.` }; },
    // the same number makes both equations true
    () => {
      const a = randInt(2, 6), b = randInt(2, 9), x = randInt(2, 9), k = randInt(2, 3), c = a * x + b, v = "x";
      const right = choice([`${a}x = ${c - b}`, `${a}x + ${b + k} = ${c + k}`, `${k * a}x + ${k * b} = ${k * c}`]);
      const wrong = [`${a}x = ${c + b}`, `${k * a}x + ${b} = ${k * c}`, `${a}x + ${b + k} = ${c}`, `x + ${b} = ${c - a}`, `${a}x + ${b} = ${c + k}`].filter(e => !solves(e, v, x));
      return { prompt: `Which equation has the same solution as ${a}x + ${b} = ${c}?`, correct: right, distractors: shuffle([...new Set(wrong)]).slice(0, 3), why: `x = ${x} makes both equations true.` };
    }
  ];
  const v = choice(variants)();
  // distinct options only: a distractor can equal the answer or another distractor
  const choices = [...new Set([v.correct, ...v.distractors])].slice(0, 4);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "equivalent-equations",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: v.prompt,
    choices: shuffle(choices),
    answer: v.correct,
    working: [v.why, `Answer: ${v.correct}.`],
    space: SPACE_SIZES.NONE,
    tags: ["equations", "reasoning", "equivalent equations"]
  });
}

// ── Spot the error (reasoning, MC) ───────────────────────

/* A student's working with one slip in it. What should they have done? */
function errorSpotEquationQuestion() {
  const a = randInt(2, 6);
  const b = randInt(2, 9);
  const x = randInt(2, 9);
  const v = pickVar();
  const kinds = [
    // the wrong inverse: + instead of −
    () => { const c = a * x + b; return { first: `${a}${v} + ${b} = ${c}`, next: `${a}${v} = ${c + b}`, right: `They should have subtracted ${b} from both sides`, wrong: [`They should have added ${a} to both sides`, `They should have multiplied both sides by ${b}`, `There is no mistake`], fix: [`${a}${v} = ${c - b}`, `${v} = ${x}`] }; },
    // only one term divided
    () => { const k = a * randInt(2, 6), c = a * x + k; return { first: `${a}${v} + ${k} = ${c}`, next: `${v} + ${k} = ${c / a}`, right: `They didn't divide the ${k} by ${a}`, wrong: [`They didn't divide the ${c} by ${a}`, `They should have multiplied both sides by ${a}`, `There is no mistake`], fix: [`${v} + ${k / a} = ${c / a}`, `${v} = ${x}`] }; },
    // one side only
    () => { const c = a * x + b; return { first: `${a}${v} + ${b} = ${c}`, next: `${a}${v} = ${c}`, right: `They subtracted ${b} from the left side only`, wrong: [`They subtracted ${b} from the right side only`, `They should have added ${b} to both sides`, `There is no mistake`], fix: [`${a}${v} = ${c - b}`, `${v} = ${x}`] }; },
    // divided when they should have multiplied
    () => { const k = a * x; return { first: `[[algfrac:${v}:${a}]] = ${k}`, next: `${v} = ${x}`, right: `They should have multiplied both sides by ${a}`, wrong: [`They should have subtracted ${a} from both sides`, `They should have added ${a} to both sides`, `There is no mistake`], fix: [`${v} = ${k} × ${a}`, `${v} = ${k * a}`] }; }
  ];
  const m = choice(kinds)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot-equation",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student starts with ${m.first}. Their next line is ${m.next}. What went wrong?`,
    choices: shuffle([m.right, ...m.wrong]),
    answer: m.right,
    working: [
      `${m.right}.`,
      ...m.fix
    ],
    space: SPACE_SIZES.NONE,
    tags: ["equations", "reasoning", "error analysis"]
  });
}

// ── Multi-part: form, solve and check ────────────────────

function multiPartEquationQuestion() {
  const scenarios = [
    () => {
      const a = randInt(2, 4), b = randInt(2, 9), x = randInt(3, 9);
      const total = a * x + b;
      return {
        prompt: `A number is multiplied by ${a} and then ${b} is added. The result is ${total}.`,
        subparts: [
          { label: "(a)", prompt: `Write an equation, using x for the number.`, marks: 1, answer: `${a}x + ${b} = ${total}`, working: [`${a}x + ${b} = ${total}`] },
          { label: "(b)", prompt: `Solve the equation.`, marks: 1, answer: `x = ${x}`, working: [`${a}x = ${total - b}`, `x = ${x}`] },
          { label: "(c)", prompt: `Check your answer by substitution.`, marks: 1, answer: `Correct`, working: [`${a}(${x}) + ${b} = ${a * x + b} = ${total} ✓`] }
        ]
      };
    },
    () => {
      const w = randInt(3, 9), extra = randInt(2, 7), x = w;
      const l = w + extra;
      const perim = 2 * (w + l);
      return {
        prompt: `A rectangle has a perimeter of ${perim} cm. Its length is ${extra} cm more than its width.`,
        subparts: [
          { label: "(a)", prompt: `Using x for the width, write an equation for the perimeter.`, marks: 1, answer: `2(x + x + ${extra}) = ${perim}`, working: [`Length = x + ${extra}.`, `2(x + x + ${extra}) = ${perim}`] },
          { label: "(b)", prompt: `Solve to find the width.`, marks: 1, answer: `x = ${x} cm`, working: [`2(2x + ${extra}) = ${perim}`, `4x + ${2 * extra} = ${perim}`, `4x = ${perim - 2 * extra}`, `x = ${x} cm`] },
          { label: "(c)", prompt: `State the length.`, marks: 1, answer: `${l} cm`, working: [`Length = ${x} + ${extra} = ${l} cm.`] }
        ]
      };
    }
  ];
  const made = choice(scenarios)();
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-equation",
    marks: made.subparts.reduce((s, p) => s + (p.marks || 1), 0),
    prompt: made.prompt,
    subparts: made.subparts,
    answer: made.subparts.map(p => `${p.label} ${p.answer}`).join("; "),
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["equations", "multi-part", "word problems"]
  });
}

const GENERATORS = {
  "one-step-add-subtract": oneStepAddSubtractQuestion,
  "one-step-multiply-divide": oneStepMultiplyDivideQuestion,
  "two-standard": twoStandardQuestion,
  "two-frac-all": twoFracAllQuestion,
  "two-frac-var": twoFracVarQuestion,
  "two-brackets": twoBracketsQuestion,
  "both-sides": bothSidesQuestion,
  "collect-like": collectLikeQuestion,
  "represent": representQuestion,
  "verify": verifyQuestion,
  "let-x": letXQuestion,
  "story-equation": storyEquationQuestion,
  "word-problems": wordProblemQuestion,
  "answer-fits": answerFitsQuestion,
  "quad-x2": () => quadX2Question(),
  "quad-x2-root": () => quadX2Question(true),
  "quad-ax2": () => quadAx2Question(),
  "quad-ax2-root": () => quadAx2Question(true),
  "quad-how-many": quadHowManyQuestion,
  "quad-formula": quadFormulaQuestion,
  "multi-step-word": multiStepWordQuestion,
  "balance-model": balanceModelQuestion,
  "bar-model-equation": barModelEquationQuestion,
  "formulas": formulasQuestion,
  "inspection": inspectionQuestion,
  "equivalent-equations": equivalentEquationsQuestion,
  "error-spot-equation": errorSpotEquationQuestion,
  "multi-part-equation": multiPartEquationQuestion
};

export function getEquationQuestionTypes() {
  return TYPE_LIST;
}

export function generateEquationQuestions({ count = 8, allowedTypes = null } = {}) {
  const typeIds = allowedTypes?.length
    ? allowedTypes
    : TYPE_LIST.map(t => t.id);

  const plan = makeBalancedPlan(typeIds, count);
  const questions = [];
  let safety = 0;

  while (questions.length < count && safety < count * 30) {
    const type = plan[questions.length % plan.length];
    const generator = GENERATORS[type];

    if (generator) questions.push(generator());

    safety += 1;
  }

  return questions.map(attachQuestionTranslations);
}
