/*
  CHHS Exam Builder — Integers Question Bank
  ------------------------------------------
  Save as:

  question-banks/integers/index.js

  This bank intentionally removes Basic/Expected separation.
  It blends friendly D/E-style items with C-expected items.

  27 Dec 2026: seven types from the four Stage 4 teaching tools (which side of
  zero and how far, every integer that fits, a number sentence for a situation,
  what each minus sign says, repeated addition, missing numbers in × and ÷,
  brackets to put in or to leave out). The four whole-number types (remainders,
  rounding, estimating, place value) are not dot points of MA4-INT-C-01, so they
  are marked extension: they start unticked.
*/

import {
  createQuestion,
  QUESTION_KINDS,
  SPACE_SIZES
} from "../../schemas/question.schema.js";

const TOPIC = "Integers";

const TYPE_LIST = [
  { id: "place-number-line", label: "Place an integer on a number line" },
  { id: "number-line-jump", label: "Add/subtract on a number line" },
  { id: "integer-calculations", label: "Integer calculations" },
  { id: "direction-and-size", label: "Which side of zero, and how far" },
  { id: "integers-that-fit", label: "Every integer that fits" },
  { id: "compare-integers", label: "Compare integers" },
  { id: "ordering-integers", label: "Ordering integers" },
  { id: "meaning-of-signs", label: "What each minus sign says" },
  { id: "combining-signs", label: "Combining signs" },
  { id: "number-sentence-situation", label: "A number sentence for a situation" },
  { id: "repeated-addition", label: "Groups of a negative number" },
  { id: "missing-number-multiply-divide", label: "Missing numbers in × and ÷" },
  { id: "order-of-operations", label: "Order of operations" },
  { id: "place-brackets", label: "Brackets: put them in, or leave them out" },
  { id: "substitution-negatives", label: "Substitution with negatives" },
  { id: "thermometer-read", label: "Temperature (thermometer)" },
  { id: "real-world-integers", label: "Real-world integer problems" },
  { id: "true-false-integers", label: "True or false (reasoning)" },
  { id: "error-spot", label: "Spot the error" },
  { id: "multi-part-integers", label: "Multi-part integer problem" },
  { id: "division-remainder", label: "Division with remainders", extension: true },
  { id: "rounding", label: "Rounding whole numbers", extension: true },
  { id: "estimation", label: "Estimating by rounding", extension: true },
  { id: "place-value", label: "Place value of digits", extension: true }
];

const STEPS = [1, 2, 3, 4, 5, 10];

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

function randomId(prefix = "integer") {
  return crypto.randomUUID ? crypto.randomUUID() : `${prefix}-${Date.now()}-${Math.random()}`;
}

function fmt(n) {
  return n < 0 ? `−${Math.abs(n)}` : String(n);
}

function paren(n) {
  return n < 0 ? `(${fmt(n)})` : String(n);
}

function compareSymbol(a, b) {
  if (a < b) return "<";
  if (a > b) return ">";
  return "=";
}

function makeBalancedPlan(typeIds, count) {
  const ids = typeIds.length ? typeIds.slice() : TYPE_LIST.filter(t => !t.extension).map(t => t.id);
  const plan = [];

  let i = 0;
  while (plan.length < count) {
    plan.push(ids[i % ids.length]);
    i += 1;
  }

  return shuffle(plan);
}

/* -----------------------------
   Question generators
----------------------------- */

function placeNumberLineQuestion() {
  const useExpectedScale = Math.random() < 0.55;
  const step = useExpectedScale ? choice([2, 3, 4, 5, 10]) : 1;
  const max = step * 10;
  const min = -max;

  const possible = [];
  for (let v = min + step; v <= max - step; v += step) {
    if (v !== 0) possible.push(v);
  }

  const answer = choice(possible);

  const labels = step === 1
    ? [min, 0, max]
    : shuffle(possible.filter(v => Math.abs(v - answer) > step * 2)).slice(0, 2).concat([min, 0, max]);

  const sortedLabels = [...new Set(labels)].sort((a, b) => a - b);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "place-number-line",
    marks: 1,
    prompt: `Place ${fmt(answer)} on the number line.`,
    diagram: {
      engine: "integer-engine",
      config: {
        diagramType: "number-line",
        min,
        max,
        step,
        labels: sortedLabels,
        answer,
        showAnswer: false
      }
    },
    answer: fmt(answer),
    working: [`Locate ${fmt(answer)} using the scale on the number line.`],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["integers", "number line", "diagram task", "no multiple choice"]
  });
}

function integerCalculationQuestion() {
  const op = choice(["+", "−", "×", "÷"]);
  let a, b, answer, prompt;

  if (op === "+" || op === "−") {
    a = randInt(-50, 50);
    b = randInt(1, 50);
    answer = op === "+" ? a + b : a - b;
    prompt = `Calculate: ${fmt(a)} ${op} ${fmt(b)}`;
  }

  if (op === "×") {
    a = randInt(-12, 12);
    b = randInt(-12, 12);
    if (a === 0 && b === 0) b = 3;
    answer = a * b;
    prompt = `Calculate: ${paren(a)} × ${paren(b)}`;
  }

  if (op === "÷") {
    b = choice([-12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    answer = choice([-12, -10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10, 12]);
    a = b * answer;
    prompt = `Calculate: ${paren(a)} ÷ ${paren(b)}`;
  }

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "integer-calculations",
    marks: 1,
    prompt,
    answer: fmt(answer),
    working: [`${prompt.replace("Calculate: ", "")} = ${fmt(answer)}`],
    space: SPACE_SIZES.SMALL,
    tags: ["integers", "operations"]
  });
}

function compareIntegersQuestion() {
  const expressionMode = Math.random() < 0.55;

  if (!expressionMode) {
    const a = randInt(-50, 50);
    const b = randInt(-50, 50);
    const answer = compareSymbol(a, b);

    return createQuestion({
      id: randomId(),
      topic: TOPIC,
      level: "mixed",
      type: "compare-integers",
      marks: 1,
      prompt: `Insert <, > or = to make the statement true: ${fmt(a)} ___ ${fmt(b)}`,
      answer,
      working: [`${fmt(a)} ${answer} ${fmt(b)}`],
      space: SPACE_SIZES.NONE,
      tags: ["integers", "comparison"]
    });
  }

  const a = randInt(-30, 30);
  const b = randInt(-30, 30);
  const c = randInt(-50, 50);
  const op = choice(["+", "−"]);
  const exprValue = op === "+" ? a + b : a - b;
  const swap = Math.random() < 0.5;

  const leftText = swap ? fmt(c) : `${fmt(a)} ${op} ${paren(b)}`;
  const rightText = swap ? `${fmt(a)} ${op} ${paren(b)}` : fmt(c);
  const leftValue = swap ? c : exprValue;
  const rightValue = swap ? exprValue : c;
  const answer = compareSymbol(leftValue, rightValue);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "compare-integers",
    marks: 1,
    prompt: `Insert <, > or = to make the statement true: ${leftText} ___ ${rightText}`,
    answer,
    working: [
      `${leftText} = ${fmt(leftValue)}`,
      `${rightText} = ${fmt(rightValue)}`,
      `${fmt(leftValue)} ${answer} ${fmt(rightValue)}`
    ],
    space: SPACE_SIZES.NONE,
    tags: ["integers", "comparison", "expressions"]
  });
}

function orderingIntegersQuestion() {
  const direction = Math.random() < 0.5 ? "ascending" : "descending";
  const values = new Set();

  while (values.size < 5) {
    values.add(randInt(-100, 50));
  }

  const shown = shuffle([...values]);
  const answer = shown.slice().sort((a, b) => direction === "ascending" ? a - b : b - a);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "ordering-integers",
    marks: 1,
    prompt: `Place these integers in ${direction} order: ${shown.map(fmt).join(", ")}`,
    answer: answer.map(fmt).join(", "),
    working: [`${direction[0].toUpperCase() + direction.slice(1)} order: ${answer.map(fmt).join(", ")}`],
    space: SPACE_SIZES.SMALL,
    tags: ["integers", "ordering"]
  });
}

function combiningSignsQuestion() {
  const forms = [
    { aSign: 1, op: "+", bSign: 1 },
    { aSign: 1, op: "+", bSign: -1 },
    { aSign: 1, op: "−", bSign: 1 },
    { aSign: 1, op: "−", bSign: -1 },
    { aSign: -1, op: "+", bSign: 1 },
    { aSign: -1, op: "+", bSign: -1 },
    { aSign: -1, op: "−", bSign: 1 },
    { aSign: -1, op: "−", bSign: -1 }
  ];

  const form = choice(forms);
  const a = form.aSign * randInt(1, 50);
  const b = form.bSign * randInt(1, 50);
  const answer = form.op === "+" ? a + b : a - b;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "combining-signs",
    marks: 1,
    prompt: `Calculate: ${paren(a)} ${form.op} ${paren(b)}`,
    answer: fmt(answer),
    working: [`${paren(a)} ${form.op} ${paren(b)} = ${fmt(answer)}`],
    space: SPACE_SIZES.SMALL,
    tags: ["integers", "combining signs"]
  });
}

function orderOfOperationsQuestion() {
  const forms = [
    () => {
      const a = randInt(-20, 20);
      const b = choice([-12, -10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10, 12]);
      const c = choice([-12, -10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10, 12]);
      return {
        expr: `${fmt(a)} + ${paren(b)} × ${paren(c)}`,
        answer: a + b * c,
        working: [
          `Calculate multiplication first: ${paren(b)} × ${paren(c)} = ${fmt(b * c)}`,
          `${fmt(a)} + ${fmt(b * c)} = ${fmt(a + b * c)}`
        ]
      };
    },
    () => {
      const a = choice([-12, -10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10, 12]);
      const b = randInt(-12, 12);
      const c = randInt(-12, 12);
      return {
        expr: `${paren(a)} × (${fmt(b)} + ${paren(c)})`,
        answer: a * (b + c),
        working: [
          `Calculate brackets first: ${fmt(b)} + ${paren(c)} = ${fmt(b + c)}`,
          `${paren(a)} × ${paren(b + c)} = ${fmt(a * (b + c))}`
        ]
      };
    },
    () => {
      const divisor = choice([-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]);
      const quotient = choice([-10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10]);
      const dividend = divisor * quotient;
      const c = randInt(-20, 20);
      return {
        expr: `${paren(dividend)} ÷ ${paren(divisor)} − ${paren(c)}`,
        answer: quotient - c,
        working: [
          `Calculate division first: ${paren(dividend)} ÷ ${paren(divisor)} = ${fmt(quotient)}`,
          `${fmt(quotient)} − ${paren(c)} = ${fmt(quotient - c)}`
        ]
      };
    }
  ];

  let made = choice(forms)();

  // Avoid very large answers.
  let guard = 0;
  while (Math.abs(made.answer) > 150 && guard < 30) {
    made = choice(forms)();
    guard += 1;
  }

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "order-of-operations",
    marks: 2,
    prompt: `Use order of operations to calculate: ${made.expr}`,
    answer: fmt(made.answer),
    working: made.working,
    space: SPACE_SIZES.MEDIUM,
    tags: ["integers", "order of operations"]
  });
}

// ── Real-world integer word problems ─────────────────────

function realWorldIntegersQuestion() {
  const scenarios = [
    // Temperature
    () => {
      const start = randInt(-15, 10);
      const change = randInt(1, 20);
      const direction = Math.random() < 0.5 ? "rises" : "drops";
      const end = direction === "rises" ? start + change : start - change;
      const op = direction === "rises" ? "+" : "−";
      return {
        prompt: `The temperature is ${fmt(start)}°C. It ${direction} by ${change}°C. What is the new temperature?`,
        answer: fmt(end),
        working: [
          `${fmt(start)} ${op} ${change} = ${fmt(end)}`,
          `The new temperature is ${fmt(end)}°C.`
        ],
        tags: ["integers", "real-world", "temperature"]
      };
    },
    // Altitude / depth
    () => {
      const depth = randInt(10, 60) * 10;
      const rise = randInt(1, Math.floor(depth / 10)) * 10;
      const start = -depth;
      const end = start + rise;
      return {
        prompt: `A submarine is ${depth} m below sea level (${fmt(start)} m). It rises ${rise} m. What is its new position, as an integer?`,
        answer: `${fmt(end)} m`,
        working: [
          `${fmt(start)} + ${rise} = ${fmt(end)}`,
          `The submarine is now at ${fmt(end)} m.`
        ],
        tags: ["integers", "real-world", "altitude"]
      };
    },
    // Bank balance
    () => {
      const overdraft = randInt(1, 12) * 10;
      const deposit = randInt(overdraft + 10, overdraft + 200);
      const start = -overdraft;
      const end = start + deposit;
      return {
        prompt: `A bank account has an overdraft of $${overdraft} (balance: −$${overdraft}). A deposit of $${deposit} is made. What is the new balance?`,
        answer: `$${fmt(end)}`,
        working: [
          `${fmt(start)} + ${deposit} = ${fmt(end)}`,
          `The new balance is $${fmt(end)}.`
        ],
        tags: ["integers", "real-world", "money"]
      };
    },
    // Score / points
    () => {
      const start = randInt(-20, 5);
      const earn = randInt(5, 30);
      const penalty = randInt(1, earn - 1);
      const end = start + earn - penalty;
      return {
        prompt: `A team starts with ${fmt(start)} points. They earn ${earn} points then lose ${penalty} points. What is their final score?`,
        answer: fmt(end),
        working: [
          `${fmt(start)} + ${earn} − ${penalty}`,
          `= ${fmt(start + earn)} − ${penalty}`,
          `= ${fmt(end)}`
        ],
        tags: ["integers", "real-world", "score"]
      };
    },
    // Floors in a building
    () => {
      const underground = randInt(1, 4);
      const floors = randInt(5, 20);
      const startFloor = -randInt(1, underground);
      const change = randInt(5, underground + floors);
      const endFloor = startFloor + change;
      return {
        prompt: `A lift starts on floor ${fmt(startFloor)} (basement). It goes up ${change} floors. Which floor does it stop on?`,
        answer: `Floor ${fmt(endFloor)}`,
        working: [
          `${fmt(startFloor)} + ${change} = ${fmt(endFloor)}`,
          `The lift stops on floor ${fmt(endFloor)}.`
        ],
        tags: ["integers", "real-world", "floors"]
      };
    },
    // Two-step: time zones
    () => {
      const diff = choice([-10, -9, -8, -7, -6, -5, -4, -3, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
      const utcHour = randInt(8, 20);
      let localHour = utcHour + diff;
      const nextDay = localHour >= 24;
      const prevDay = localHour < 0;
      if (nextDay) localHour -= 24;
      if (prevDay) localHour += 24;
      const dayNote = nextDay ? " (next day)" : prevDay ? " (previous day)" : "";
      const sign = diff >= 0 ? "+" : "−";
      const absDiff = Math.abs(diff);
      return {
        prompt: `A city’s time zone is UTC${sign}${absDiff}. When the time in UTC is ${utcHour}:00, what is the local time?`,
        answer: `${localHour}:00${dayNote}`,
        working: [
          `${utcHour} ${sign} ${absDiff} = ${fmt(utcHour + diff)}`,
          ...(nextDay ? [`${utcHour + diff} − 24 = ${localHour}, on the next day.`] : prevDay ? [`${fmt(utcHour + diff)} + 24 = ${localHour}, on the day before.`] : []),
          `Local time is ${localHour}:00${dayNote}.`
        ],
        tags: ["integers", "real-world", "time zones"]
      };
    }
  ];

  const made = choice(scenarios)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "real-world-integers",
    marks: 2,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.MEDIUM,
    tags: made.tags
  });
}

// ── Add/subtract modelled on a number line ───────────────

function numberLineJumpQuestion() {
  const min = -10, max = 10;
  let start = randInt(-7, 7);
  const jumpCount = choice([1, 1, 2]);
  const jumps = [];
  let current = start;

  for (let i = 0; i < jumpCount; i++) {
    const options = [];
    for (let by = -9; by <= 9; by++) {
      if (by === 0) continue;
      if (current + by >= min && current + by <= max) options.push(by);
    }
    if (!options.length) break;
    const by = choice(options);
    jumps.push({ by });
    current += by;
  }

  const end = current;
  const exprParts = [fmt(start)];
  jumps.forEach(j => exprParts.push(`${j.by >= 0 ? "+" : "−"} ${Math.abs(j.by)}`));
  const expr = exprParts.join(" ");

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "number-line-jump",
    marks: jumpCount === 2 ? 2 : 1,
    prompt: `Use the number line to work out ${expr}.`,
    diagram: {
      engine: "integer-engine",
      caption: "Each arrow shows one jump.",
      config: {
        diagramType: "number-line-jumps",
        min, max, step: 1,
        start,
        jumps,
        labels: [min, -5, 0, 5, max],
        showEnd: false
      }
    },
    answer: fmt(end),
    working: [
      `Start at ${fmt(start)}.`,
      ...jumps.map((j, i) => {
        const after = start + jumps.slice(0, i + 1).reduce((s, x) => s + x.by, 0);
        return `${j.by >= 0 ? "Move right" : "Move left"} ${Math.abs(j.by)} → ${fmt(after)}.`;
      }),
      `${expr} = ${fmt(end)}`
    ],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["integers", "number line", "addition", "subtraction", "diagram task"]
  });
}

// ── Division with remainders (1G) ────────────────────────

function divisionRemainderQuestion() {
  const divisor = randInt(3, 12);
  const quotient = randInt(11, 40);
  const remainder = randInt(1, divisor - 1);
  const dividend = divisor * quotient + remainder;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "division-remainder",
    marks: 2,
    prompt: `Calculate ${dividend} ÷ ${divisor}, giving your answer as a whole number and a remainder.`,
    answer: `${quotient} remainder ${remainder}`,
    working: [
      `${divisor} × ${quotient} = ${divisor * quotient}`,
      `${dividend} − ${divisor * quotient} = ${remainder}`,
      `${dividend} ÷ ${divisor} = ${quotient} remainder ${remainder}`
    ],
    space: SPACE_SIZES.MEDIUM,
    tags: ["integers", "division", "remainder"]
  });
}

// ── Rounding (1H) ────────────────────────────────────────

function roundingQuestion() {
  const place = choice([10, 100, 1000]);
  const placeName = { 10: "ten", 100: "hundred", 1000: "thousand" }[place];
  const n = place === 10 ? randInt(15, 995) : place === 100 ? randInt(150, 9950) : randInt(1500, 98500);
  const rounded = Math.round(n / place) * place;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "rounding",
    marks: 1,
    prompt: `Round ${n} to the nearest ${placeName}.`,
    answer: String(rounded),
    working: [
      `Look at the digit after the ${placeName}s place.`,
      `${n} rounds to ${rounded}.`
    ],
    space: SPACE_SIZES.SMALL,
    tags: ["integers", "rounding"]
  });
}

// ── Estimation by rounding to the leading digit (1H) ─────

function estimationQuestion() {
  const op = choice(["×", "+"]);

  function lead(n) {
    const mag = Math.pow(10, String(n).length - 1);
    return Math.round(n / mag) * mag;
  }

  if (op === "×") {
    const a = randInt(18, 89);
    const b = randInt(21, 79);
    const est = lead(a) * lead(b);
    return createQuestion({
      id: randomId(),
      topic: TOPIC,
      level: "mixed",
      type: "estimation",
      marks: 1,
      prompt: `Estimate ${a} × ${b} by first rounding each number to its leading digit.`,
      answer: `≈ ${est}`,
      working: [
        `${a} ≈ ${lead(a)} and ${b} ≈ ${lead(b)}`,
        `${lead(a)} × ${lead(b)} = ${est}`,
        `(Exact answer: ${a * b}.)`
      ],
      space: SPACE_SIZES.SMALL,
      tags: ["integers", "estimation", "rounding"]
    });
  }

  const a = randInt(180, 890);
  const b = randInt(210, 790);
  const c = randInt(150, 640);
  const est = lead(a) + lead(b) + lead(c);
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "estimation",
    marks: 1,
    prompt: `Estimate ${a} + ${b} + ${c} by first rounding each number to its leading digit.`,
    answer: `≈ ${est}`,
    working: [
      `${a} ≈ ${lead(a)}, ${b} ≈ ${lead(b)}, ${c} ≈ ${lead(c)}`,
      `${lead(a)} + ${lead(b)} + ${lead(c)} = ${est}`,
      `(Exact answer: ${a + b + c}.)`
    ],
    space: SPACE_SIZES.SMALL,
    tags: ["integers", "estimation", "rounding"]
  });
}

// ── Place value of a digit (1B) ──────────────────────────

function placeValueQuestion() {
  const digits = randInt(4, 6);
  let n = "";
  n += String(randInt(1, 9));
  for (let i = 1; i < digits; i++) n += String(randInt(0, 9));
  const num = Number(n);
  const idx = randInt(0, digits - 1);
  const digit = Number(n[idx]);
  const place = Math.pow(10, digits - 1 - idx);
  const value = digit * place;
  const placeNames = { 1: "ones", 10: "tens", 100: "hundreds", 1000: "thousands", 10000: "ten thousands", 100000: "hundred thousands" };

  const headerNames = [];
  for (let i = 0; i < digits; i++) {
    const p = Math.pow(10, digits - 1 - i);
    headerNames.push(placeNames[p] || String(p));
  }

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "place-value",
    marks: 1,
    prompt: `In the number ${num}, what is the value of the digit ${digit} (shown in the ${placeNames[place]} column)?`,
    table: {
      headerRow: true,
      caption: "Place value table",
      rows: [
        headerNames.map(s => s.replace(/^\w/, c => c.toUpperCase())),
        n.split("")
      ]
    },
    answer: String(value),
    working: [`The digit ${digit} is in the ${placeNames[place]} column.`, `Value = ${digit} × ${place} = ${value}.`],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["integers", "place value"]
  });
}

// ── Substitution with negatives (6F) ─────────────────────

function substitutionNegativesQuestion() {
  const a = randInt(-6, 6) || -2;
  const b = randInt(-6, 6) || 3;
  const forms = [
    { expr: "2a − b", val: 2 * a - b, show: `2 × ${paren(a)} − ${paren(b)}` },
    { expr: "a + 3b", val: a + 3 * b, show: `${fmt(a)} + 3 × ${paren(b)}` },
    { expr: "ab", val: a * b, show: `${paren(a)} × ${paren(b)}` },
    { expr: "ab − 4", val: a * b - 4, show: `${paren(a)} × ${paren(b)} − 4` },
    { expr: "a² + b", val: a * a + b, show: `(${fmt(a)})² + ${paren(b)}` }
  ];
  const f = choice(forms);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "substitution-negatives",
    marks: 2,
    prompt: `If a = ${fmt(a)} and b = ${fmt(b)}, evaluate ${f.expr}.`,
    answer: fmt(f.val),
    working: [
      `Substitute a = ${fmt(a)}, b = ${fmt(b)}:`,
      `${f.show}`,
      `= ${fmt(f.val)}`
    ],
    space: SPACE_SIZES.MEDIUM,
    tags: ["integers", "substitution", "negatives"]
  });
}

// ── Temperature with a thermometer diagram ───────────────

function thermometerReadQuestion() {
  const start = randInt(-15, 25);
  const change = randInt(3, 22);
  const dir = Math.random() < 0.5 ? "rises" : "falls";
  const end = dir === "rises" ? start + change : start - change;
  const op = dir === "rises" ? "+" : "−";

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "thermometer-read",
    marks: 2,
    prompt: choice([
      `The thermometer shows the temperature at dawn. By midday it ${dir} by ${change}°C. What is the temperature at midday?`,
      `The thermometer shows this morning's temperature. It ${dir} by ${change}°C during the day. What is the new temperature?`,
      `A weather station recorded the temperature shown. It then ${dir} by ${change}°C. What temperature did it reach?`
    ]),
    diagram: {
      engine: "integer-engine",
      caption: "Temperature at dawn.",
      config: {
        diagramType: "thermometer",
        min: -20, max: 40, step: 10,
        value: start, unit: "°C", showValue: true
      }
    },
    answer: `${fmt(end)}°C`,
    working: [
      `Dawn temperature = ${fmt(start)}°C.`,
      `${fmt(start)} ${op} ${change} = ${fmt(end)}`,
      `Midday temperature = ${fmt(end)}°C.`
    ],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["integers", "temperature", "real-world", "diagram"]
  });
}

// ── True / false reasoning ───────────────────────────────

function trueFalseIntegersQuestion() {
  const a = randInt(-9, 9) || -4;
  const b = randInt(-9, 9) || 5;
  const op = choice(["×", "+", "−"]);
  const correct = op === "×" ? a * b : op === "+" ? a + b : a - b;
  const isTrue = Math.random() < 0.5;
  const shown = isTrue ? correct : correct + choice([-2 * Math.sign(correct) - 1, 2, -3, 4]);
  const exprText = `${paren(a)} ${op} ${paren(b)} = ${fmt(shown)}`;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "true-false-integers",
    marks: 1,
    prompt: `True or false? ${exprText}  (Give the correct value if it is false.)`,
    answer: isTrue ? "True" : `False (${paren(a)} ${op} ${paren(b)} = ${fmt(correct)})`,
    working: [
      `${paren(a)} ${op} ${paren(b)} = ${fmt(correct)}`,
      isTrue ? `The statement is true.` : `The statement is false; the correct value is ${fmt(correct)}.`
    ],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["integers", "reasoning", "true false"]
  });
}

// ── Spot the error (multiple choice) ─────────────────────

function errorSpotQuestion() {
  const scenarios = [
    () => {
      const [a, b] = twoDifferent(2, 9);
      return {
        wrongLine: `${fmt(-a)} − (${fmt(-b)}) = ${fmt(-a - b)}`,
        issue: `subtracting a negative should add`,
        correct: -a + b
      };
    },
    () => {
      const [a, b] = twoDifferent(2, 9);
      return {
        wrongLine: `(${fmt(-a)}) × (${fmt(-b)}) = ${fmt(-(a * b))}`,
        issue: `a negative times a negative is positive`,
        correct: a * b
      };
    },
    () => {
      const [a, b] = twoDifferent(2, 9);
      return {
        wrongLine: `${fmt(-a)} + ${b} = ${fmt(-a - b)}`,
        issue: `adding a positive moves right`,
        correct: -a + b
      };
    }
  ];
  const s = choice(scenarios)();
  // four different values, and never the wrong one that the question gives
  const wrong = Number(s.wrongLine.split(" = ")[1].replace("−", "-"));
  const others = shuffle([-s.correct, s.correct + 1, s.correct - 1, s.correct + 2, s.correct - 2])
    .filter((v, i, arr) => v !== s.correct && v !== wrong && arr.indexOf(v) === i)
    .slice(0, 3);
  const distractors = [s.correct, ...others];
  const choices = shuffle(distractors).map(fmt);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student wrote:  ${s.wrongLine}\nThis is incorrect. What is the correct answer?`,
    choices,
    answer: fmt(s.correct),
    working: [
      `The error: ${s.issue}.`,
      `Correct answer = ${fmt(s.correct)}.`
    ],
    space: SPACE_SIZES.NONE,
    tags: ["integers", "reasoning", "error analysis"]
  });
}

// ── Multi-part structured problem ────────────────────────

function multiPartIntegersQuestion() {
  const scenarios = [
    () => {
      const mon = randInt(-8, -1);
      const drop = randInt(2, 6);
      const tue = mon - drop;
      const rise = randInt(5, 12);
      const wed = tue + rise;
      return {
        prompt: `Over three days the minimum temperature in a town was recorded.`,
        subparts: [
          {
            label: "(a)",
            prompt: `Monday's minimum was ${fmt(mon)}°C. On Tuesday it was ${drop}°C colder. What was Tuesday's minimum?`,
            marks: 1,
            answer: `${fmt(tue)}°C`,
            working: [`${fmt(mon)} − ${drop} = ${fmt(tue)}`]
          },
          {
            label: "(b)",
            prompt: `On Wednesday it was ${rise}°C warmer than Tuesday. What was Wednesday's minimum?`,
            marks: 1,
            answer: `${fmt(wed)}°C`,
            working: [`${fmt(tue)} + ${rise} = ${fmt(wed)}`]
          },
          {
            label: "(c)",
            prompt: `By how many degrees did the minimum temperature change from Monday to Wednesday?`,
            marks: 1,
            answer: `${fmt(wed - mon)}°C`,
            working: [`${fmt(wed)} − (${fmt(mon)}) = ${fmt(wed - mon)}`]
          }
        ]
      };
    },
    () => {
      const depth = randInt(40, 120);
      const up = randInt(15, depth - 10);
      const after1 = -depth + up;
      const down = randInt(10, 40);
      const after2 = after1 - down;
      return {
        prompt: `A diver starts at the surface (0 m).`,
        subparts: [
          {
            label: "(a)",
            prompt: `The diver descends to ${depth} m below the surface. Write this depth as an integer.`,
            marks: 1,
            answer: `${fmt(-depth)} m`,
            working: [`Below the surface is negative: ${fmt(-depth)} m.`]
          },
          {
            label: "(b)",
            prompt: `The diver rises ${up} m. What is the new depth?`,
            marks: 1,
            answer: `${fmt(after1)} m`,
            working: [`${fmt(-depth)} + ${up} = ${fmt(after1)} m`]
          },
          {
            label: "(c)",
            prompt: `The diver then descends ${down} m. What is the final depth?`,
            marks: 1,
            answer: `${fmt(after2)} m`,
            working: [`${fmt(after1)} − ${down} = ${fmt(after2)} m`]
          }
        ]
      };
    }
  ];

  const made = choice(scenarios)();
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-integers",
    marks: made.subparts.reduce((s, p) => s + (p.marks || 1), 0),
    prompt: made.prompt,
    subparts: made.subparts,
    answer: made.subparts.map(p => `${p.label} ${p.answer}`).join("; "),
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["integers", "multi-part", "real-world"]
  });
}

/* ── Added 27 Dec 2026, from the Stage 4 teaching tools ───── */

const NAMES = ["Mia", "Noah", "Ella", "Omar", "Ruby", "Leo", "Priya", "Kai"];
const listAnd = items => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const nonZero = (min, max) => { let v; do v = randInt(min, max); while (v === 0); return v; };
/* two whole numbers that are not the same */
const twoDifferent = (min, max) => { const a = randInt(min, max); let b; do b = randInt(min, max); while (b === a); return [a, b]; };
/* a question with its own wrong choices, for when it is turned into multiple choice */
const withChoices = (question, wrong) => {
  const list = [...new Set(wrong.map(String))].filter(w => w !== String(question.answer));
  return list.length >= 3 ? Object.assign(question, { mcDistractors: list }) : Object.assign(question, { mcEligible: false });
};
const make = fields => createQuestion({ id: randomId(), topic: TOPIC, level: "mixed", ...fields });

// ── Which side of zero, and how far ──────────────────────

const SITUATIONS = [
  [-1, n => `${n} m below sea level`, 5, 90], [1, n => `${n} m above sea level`, 5, 90],
  [-1, n => `${n} degrees below zero`, 2, 18], [1, n => `${n} degrees above zero`, 2, 38],
  [-1, n => `a debt of $${n}`, 5, 80], [1, n => `$${n} in the bank, and nothing owed`, 5, 80],
  [-1, n => `${n} floors below the ground floor`, 2, 5], [-1, n => `${n} seconds before lift-off`, 3, 60], [1, n => `${n} seconds after lift-off`, 3, 60],
  [-1, n => `${n} under par`, 2, 12], [1, n => `${n} over par`, 2, 12]
];

function directionAndSizeQuestion() {
  const form = choice(["word", "word", "further", "opposite", "apart", "halfway"]);
  const base = { type: "direction-and-size", space: SPACE_SIZES.SMALL, tags: ["integers", "direction and size"] };

  if (form === "word") {
    const [sign, words, lo, hi] = choice(SITUATIONS);
    const n = randInt(lo, hi);
    return withChoices(make({ ...base, marks: 1, prompt: `Write as an integer: ${words(n)}.`, answer: fmt(sign * n), working: [`The size is ${n}. It is on the ${sign < 0 ? "negative" : "positive"} side of zero.`, fmt(sign * n)] }), [fmt(-sign * n), "0", fmt(sign * n * 10)]);
  }
  if (form === "further") {
    const [p, q] = twoDifferent(2, 30);
    const a = -Math.max(p, q);
    const b = choice([-1, 1, 1]) * Math.min(p, q);
    const shown = shuffle([a, b]);
    return make({ ...base, marks: 2, prompt: `Look at the integers ${fmt(shown[0])} and ${fmt(shown[1])}. Which one is greater? Which one is further from zero?`, answer: `${fmt(b)} is greater, and ${fmt(a)} is further from zero`, working: [`${fmt(b)} is further to the right on a number line, so it is greater.`, `${fmt(a)} is ${Math.abs(a)} from zero, and ${fmt(b)} is only ${Math.abs(b)} from zero.`], mcEligible: false });
  }
  if (form === "opposite") {
    const n = randInt(3, 40);
    return make({ ...base, marks: 1, prompt: `An integer is ${n} units from zero. Write both of the integers that it could be.`, answer: `${fmt(-n)} and ${n}`, working: [`One is on each side of zero: ${fmt(-n)} and ${n}.`], mcEligible: false });
  }
  if (form === "apart") {
    const n = randInt(4, 30);
    return make({ ...base, marks: 2, prompt: `Two integers are the same distance from zero, and they are ${2 * n} apart. What are they?`, answer: `${fmt(-n)} and ${n}`, working: [`Zero is halfway between them: ${2 * n} ÷ 2 = ${n}.`, `They are ${fmt(-n)} and ${n}.`], mcEligible: false });
  }
  const half = randInt(3, 12);
  const a = -randInt(4, 15);
  const b = a + 2 * half;
  return withChoices(make({ ...base, marks: 2, prompt: `Which integer is halfway between ${fmt(a)} and ${fmt(b)}?`, answer: fmt(a + half), working: [`They are ${2 * half} apart, so go ${half} from ${fmt(a)}.`, `${fmt(a)} + ${half} = ${fmt(a + half)}`] }), [fmt(-(a + half)), fmt(half), fmt(a + half + 1), fmt(a + half - 1)]);
}

// ── Every integer that fits ──────────────────────────────

function integersThatFitQuestion() {
  const base = { type: "integers-that-fit", space: SPACE_SIZES.SMALL, mcEligible: false, tags: ["integers", "comparison"] };
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  if (Math.random() < 0.45) {
    const n = randInt(3, 7);
    const lo = -randInt(2, n - 1);
    const fits = range(lo + 1, n - 1);
    return make({ ...base, marks: 2, prompt: `List every integer that is greater than ${fmt(lo)} and closer to zero than ${choice([-1, 1]) < 0 ? fmt(-n) : n}.`, answer: fits.map(fmt).join(", "), working: [`Closer to zero than ${n} units: from ${fmt(-n + 1)} to ${n - 1}.`, `Of those, the ones greater than ${fmt(lo)} are ${listAnd(fits.map(fmt))}.`] });
  }
  if (Math.random() < 0.4) {
    const a = -randInt(6, 30);
    const b = Math.random() < 0.6 ? randInt(3, 25) : a + randInt(3, -a - 1 > 3 ? -a - 1 : 3);
    const n = b - a - 1;
    return make({ ...base, marks: 1, mcEligible: true, prompt: `How many integers are greater than ${fmt(a)} and less than ${fmt(b)}?`, answer: String(n), working: [`They go from ${fmt(a + 1)} to ${fmt(b - 1)}.`, `The difference is ${fmt(b)} − (${fmt(a)}) = ${b - a}, and the two ends don’t count: ${n}.`] });
  }
  const lo = -randInt(3, 9);
  const hi = lo + randInt(4, 7);
  const fits = range(lo + 1, hi - 1);
  return make({ ...base, marks: 1, prompt: `List every integer that is greater than ${fmt(lo)} and less than ${fmt(hi)}.`, answer: fits.map(fmt).join(", "), working: [`Start just after ${fmt(lo)} and stop just before ${fmt(hi)}.`] });
}

// ── What each minus sign says ────────────────────────────

function meaningOfSignsQuestion() {
  const [p, q] = twoDifferent(2, 12);
  const [sa, op, sb] = choice([[-1, "−", -1], [1, "−", -1], [-1, "−", 1], [-1, "+", -1]]);
  const a = sa * p, b = sb * q;
  const expr = `${fmt(a)} ${op} ${paren(b)}`;
  const base = { type: "meaning-of-signs", tags: ["integers", "signs", "reasoning"] };
  const say = n => n < 0 ? `negative ${-n}` : String(n);
  const words = (x, o, y) => `${say(x)} ${o === "+" ? "add" : "subtract"} ${say(y)}`;
  const flip = op === "+" ? "−" : "+";
  const form = choice(["words", "each", "same"]);

  if (form === "words") {
    return withChoices(make({ ...base, marks: 1, prompt: `Write ${expr} in words, as you would read it aloud.`, answer: words(a, op, b), working: [`The sign between the two numbers says ${op === "+" ? "add" : "subtract"}. A minus that belongs to a number says negative.`], space: SPACE_SIZES.SMALL }), [words(a, flip, b), words(a, op, -b), words(-a, op, b)]);
  }
  if (form === "each") {
    const parts = [];
    if (a < 0) parts.push(`the one in front of ${p} says that the number is negative`);
    if (op === "−") parts.push(`the one between the two numbers says subtract`);
    if (b < 0) parts.push(`the one in front of ${q} says that the number is negative`);
    return make({ ...base, marks: parts.length, prompt: `Look at ${expr}. What does each minus sign say?`, answer: `${parts.join("; ").replace(/^t/, "T")}.`, working: [`Read it aloud: ${words(a, op, b)}.`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  }
  const swap = `${fmt(a)} ${flip} ${paren(-b)}`;
  const wrong = [`${fmt(a)} ${flip} ${paren(b)}`, `${fmt(a)} ${op} ${paren(-b)}`, `${fmt(-a)} ${flip} ${paren(-b)}`];
  return make({ ...base, kind: QUESTION_KINDS.MULTIPLE_CHOICE, marks: 1, prompt: `Which one is always equal to ${expr}?`, choices: shuffle([swap, ...wrong]), answer: swap, working: [`Taking out a number does the same as putting in its opposite: ${expr} = ${swap}.`], space: SPACE_SIZES.NONE });
}

// ── A number sentence for a situation ────────────────────

function numberSentenceSituationQuestion() {
  const who = choice(NAMES);
  const made = choice([
    () => { const up = Math.random() < 0.5, d = randInt(4, 15), s = up ? -randInt(2, 14) : randInt(-6, d - 1) || 2; const e = up ? s + d : s - d; return { p: up ? `It is ${fmt(s)}°C at dawn. By noon the temperature has risen ${d} degrees. What is the temperature at noon?` : `It is ${fmt(s)}°C at sunset. By midnight the temperature has fallen ${d} degrees. What is the temperature at midnight?`, x: `${fmt(s)} ${up ? "+" : "−"} ${d} = ${fmt(e)}`, a: `${fmt(e)}°C`, w: `It starts at ${fmt(s)} and goes ${up ? "up" : "down"} ${d}.` }; },
    () => { const hi = randInt(2, 20), lo = -randInt(2, 15); return { p: `It is ${fmt(hi)}°C at the beach and ${fmt(lo)}°C in the mountains. How much warmer is it at the beach?`, x: `${hi} − (${fmt(lo)}) = ${hi - lo}`, a: `${hi - lo} degrees`, w: `How much more is a subtraction: take the lower one from the higher one.` }; },
    () => { const s = -randInt(10, 60), d = randInt(5, 70); return { p: `${who}’s bank balance is −$${-s}. ${who} earns $${d}. What is the balance now?`, x: `${fmt(s)} + ${d} = ${fmt(s + d)}`, a: `${s + d < 0 ? "−" : ""}$${Math.abs(s + d)}`, w: `It starts at ${fmt(s)}, and $${d} goes in.` }; },
    () => { const s = -randInt(4, 30), d = randInt(3, 25); return { p: `A diver is ${-s} m below sea level, and goes down another ${d} m. Where is the diver now?`, x: `${fmt(s)} − ${d} = ${fmt(s - d)}`, a: `${fmt(s - d)} m`, w: `It starts at ${fmt(s)} and goes down ${d}.` }; },
    () => { const e = -randInt(1, 5), d = randInt(6, 14); return { p: `A lift goes down ${d} floors and stops at floor ${fmt(e)}. At which floor did it start?`, x: `${fmt(e)} + ${d} = ${e + d}`, a: `floor ${fmt(e + d)}`, w: `Go back the other way: up ${d} from ${fmt(e)}.` }; },
    () => { const r = randInt(2, 6), t = randInt(3, 8); return { p: `The temperature falls ${r} degrees every hour. It is 0°C now. What will it be ${t} hours from now?`, x: `${t} × (${fmt(-r)}) = ${fmt(-r * t)}`, a: `${fmt(-r * t)}°C`, w: `There are ${t} falls of ${r} degrees.` }; }
  ])();

  return make({ type: "number-sentence-situation", marks: 2, prompt: `${made.p} Write a number sentence, and work it out.`, answer: `${made.x}, so ${made.a}`, working: [made.w, made.x], space: SPACE_SIZES.MEDIUM, mcEligible: false, tags: ["integers", "real-world", "number sentence"] });
}

// ── Groups of a negative number ──────────────────────────

function repeatedAdditionQuestion() {
  const m = randInt(3, 5);
  let n; do n = randInt(2, 12); while (n === m);
  const sum = [fmt(-n), ...Array(m - 1).fill(`(${fmt(-n)})`)].join(" + ");
  const product = `${m} × (${fmt(-n)})`;
  const base = { type: "repeated-addition", tags: ["integers", "multiplication", "groups"] };
  const form = choice(["to", "to", "from", "opposite"]);

  if (form === "to") return make({ ...base, marks: 2, prompt: `Write ${sum} as a multiplication, and work it out.`, answer: `${product} = ${fmt(-m * n)}`, working: [`There are ${m} groups of ${fmt(-n)}.`, `${product} = ${fmt(-m * n)}`], space: SPACE_SIZES.SMALL, mcEligible: false });
  if (form === "from") return make({ ...base, marks: 2, prompt: `Write ${product} as a repeated addition, and work it out.`, answer: `${sum} = ${fmt(-m * n)}`, working: [`${product} is ${m} groups of ${fmt(-n)}.`], space: SPACE_SIZES.SMALL, mcEligible: false });
  const s = choice([-1, 1]);
  return make({ ...base, marks: 2, prompt: `${m} × ${paren(s * n)} = ${fmt(s * m * n)}. Use this to work out (${fmt(-m)}) × ${paren(s * n)}, and explain your answer.`, answer: `${fmt(-s * m * n)}, because (${fmt(-m)}) × ${paren(s * n)} is the opposite of ${m} × ${paren(s * n)}`, working: [`The minus in front of the ${m} says the opposite of ${m} groups of ${fmt(s * n)}.`, `The opposite of ${fmt(s * m * n)} is ${fmt(-s * m * n)}.`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
}

// ── Missing numbers in × and ÷ ───────────────────────────

function missingNumberMultiplyDivideQuestion() {
  let a, b;
  do { a = nonZero(-12, 12); b = nonZero(-12, 12); } while (Math.abs(a) < 2 || Math.abs(b) < 2 || Math.abs(a) === Math.abs(b) || (a > 0 && b > 0));
  const p = a * b;
  const [text, x, how] = choice([
    [`___ × ${paren(b)} = ${fmt(p)}`, a, `${fmt(p)} ÷ ${paren(b)} = ${fmt(a)}`],
    [`${paren(a)} × ___ = ${fmt(p)}`, b, `${fmt(p)} ÷ ${paren(a)} = ${fmt(b)}`],
    [`${fmt(p)} ÷ ___ = ${fmt(b)}`, a, `${paren(a)} × ${paren(b)} = ${fmt(p)}, so the missing number is ${fmt(a)}`],
    [`___ ÷ ${paren(a)} = ${fmt(b)}`, p, `${paren(b)} × ${paren(a)} = ${fmt(p)}`]
  ]);
  const near = x + (x > 0 ? 1 : -1);
  return withChoices(make({ type: "missing-number-multiply-divide", marks: 1, prompt: `Find the missing number: ${text}`, answer: fmt(x), working: ["Undo it: multiplying and dividing undo each other.", how], space: SPACE_SIZES.SMALL, tags: ["integers", "multiplication", "division", "missing number"] }), [fmt(-x), fmt(near), fmt(-near)]);
}

// ── Brackets: put them in, or leave them out ─────────────

/* the numbers and signs worked out exactly, with a pair of brackets round the numbers from i to j; null when it isn't an integer */
const HIGH = { "×": 2, "÷": 2, "+": 1, "−": 1 };
function rowValue(numbers, signs, pair) {
  if (pair) {
    const [i, j] = pair;
    const inside = rowValue(numbers.slice(i, j + 1), signs.slice(i, j), null);
    return inside === null ? null : rowValue([...numbers.slice(0, i), inside, ...numbers.slice(j + 1)], [...signs.slice(0, i), ...signs.slice(j)], null);
  }
  const N = numbers.slice(), S = signs.slice();
  for (const level of [2, 1]) {
    for (let k = 0; k < S.length;) {
      if (HIGH[S[k]] !== level) { k += 1; continue; }
      const [a, b] = [N[k], N[k + 1]];
      if (S[k] === "÷" && (b === 0 || a % b !== 0)) return null;
      N.splice(k, 2, S[k] === "+" ? a + b : S[k] === "−" ? a - b : S[k] === "×" ? a * b : a / b);
      S.splice(k, 1);
    }
  }
  return N[0];
}
function rowText(numbers, signs, pair) {
  return numbers.map((n, k) => {
    const opens = pair && k === pair[0], closes = pair && k === pair[1];
    return `${k ? ` ${signs[k - 1]} ` : ""}${opens ? "(" : ""}${k === 0 || opens ? fmt(n) : paren(n)}${closes ? ")" : ""}`;
  }).join("");
}

function placeBracketsQuestion() {
  const base = { type: "place-brackets", mcEligible: false, tags: ["integers", "order of operations", "brackets"] };
  const longer = Math.random() < 0.5;
  const size = longer ? 4 : 3;
  const pairs = size === 3 ? [[0, 1], [1, 2]] : [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]];

  for (let t = 0; t < 4000; t++) {
    const numbers = Array.from({ length: size }, () => nonZero(-9, 12));
    const signs = Array.from({ length: size - 1 }, () => choice(["+", "−", "×", "×", "÷"]));
    const sizes = numbers.map(Math.abs);
    if (sizes.includes(1) || new Set(sizes).size < size || numbers.filter(n => n < 0).length > 2 || !numbers.some(n => n < 0) || new Set(signs).size < 2) continue;
    const plain = rowValue(numbers, signs, null);
    const values = pairs.map(pair => rowValue(numbers, signs, pair));
    if (plain === null || values.some(v => v === null || Math.abs(v) > 120)) continue;

    if (Math.random() < 0.7) {
      const options = pairs.map((pair, i) => [pair, values[i]]).filter(([, v]) => v !== plain && v !== 0);
      if (!options.length) continue;
      const [pair, target] = choice(options);
      /* every place that works is in the answer */
      const works = pairs.filter((q, i) => values[i] === target).map(q => rowText(numbers, signs, q));
      if (works.length > 2) continue;
      return make({ ...base, marks: 1, prompt: `Put in one pair of brackets, to make this true: ${rowText(numbers, signs, null)} = ${fmt(target)}`, answer: works.map(w => `${w} = ${fmt(target)}`).join(", or "), working: [`Without brackets it makes ${fmt(plain)}.`, `${rowText(numbers, signs, pair)} = ${fmt(target)}`], space: SPACE_SIZES.SMALL });
    }
    const i = randInt(0, pairs.length - 1);
    const same = values[i] === plain;
    const shown = rowText(numbers, signs, pairs[i]);
    return make({ ...base, marks: 2, prompt: `Do the brackets in ${shown} change the answer? Show how you know.`, answer: same ? `No. It makes ${fmt(plain)} with the brackets, and without them as well` : `Yes. It makes ${fmt(values[i])} with the brackets, but ${fmt(plain)} without them`, working: [`${shown} = ${fmt(values[i])}`, `${rowText(numbers, signs, null)} = ${fmt(plain)}`], space: SPACE_SIZES.MEDIUM });
  }
  return orderOfOperationsQuestion();
}

const GENERATORS = {
  "place-number-line": placeNumberLineQuestion,
  "number-line-jump": numberLineJumpQuestion,
  "integer-calculations": integerCalculationQuestion,
  "direction-and-size": directionAndSizeQuestion,
  "integers-that-fit": integersThatFitQuestion,
  "meaning-of-signs": meaningOfSignsQuestion,
  "number-sentence-situation": numberSentenceSituationQuestion,
  "repeated-addition": repeatedAdditionQuestion,
  "missing-number-multiply-divide": missingNumberMultiplyDivideQuestion,
  "place-brackets": placeBracketsQuestion,
  "division-remainder": divisionRemainderQuestion,
  "rounding": roundingQuestion,
  "estimation": estimationQuestion,
  "place-value": placeValueQuestion,
  "compare-integers": compareIntegersQuestion,
  "ordering-integers": orderingIntegersQuestion,
  "combining-signs": combiningSignsQuestion,
  "order-of-operations": orderOfOperationsQuestion,
  "substitution-negatives": substitutionNegativesQuestion,
  "thermometer-read": thermometerReadQuestion,
  "real-world-integers": realWorldIntegersQuestion,
  "true-false-integers": trueFalseIntegersQuestion,
  "error-spot": errorSpotQuestion,
  "multi-part-integers": multiPartIntegersQuestion
};

export function getIntegerQuestionTypes() {
  return TYPE_LIST;
}

export function generateIntegerQuestions({
  count = 8,
  allowedTypes = null
} = {}) {
  const typeIds = allowedTypes?.length ? allowedTypes : TYPE_LIST.filter(t => !t.extension).map(t => t.id);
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

  return questions;
}
