/*
  CHHS Exam Builder — Ratios and Rates Question Bank
  --------------------------------------------------
  Save as:

  question-banks/ratios-rates/index.js
*/

import {
  createQuestion,
  QUESTION_KINDS,
  SPACE_SIZES
} from "../../schemas/question.schema.js";

import {
  attachQuestionTranslations
} from "../../utils/translation.js";

const TOPIC = "Ratios and Rates";

const TYPE_LIST = [
  { id: "simplify-ratios", label: "Simplify ratios" },
  { id: "ratio-as-fraction", label: "Express part of a ratio as a fraction of the whole" },
  { id: "ratio-from-fraction", label: "Write a ratio from a fraction of the whole" },
  { id: "equivalent-ratios", label: "Equivalent ratios and missing values" },
  { id: "compare-ratios", label: "Compare two mixes: which is stronger?" },
  { id: "unitary-ratio-method", label: "Unitary method with ratios" },
  { id: "divide-in-ratio", label: "Divide a quantity in a given ratio" },
  { id: "divide-in-ratio-bar", label: "Divide in a ratio (bar model)" },
  { id: "ratio-difference", label: "Ratio problems when the difference is known" },
  { id: "mix-in-ratio", label: "Keep a mix in the same ratio" },
  { id: "scale-drawings", label: "Scale drawings" },
  { id: "find-the-scale", label: "Find the scale of a plan or map" },
  { id: "rate-double-number-line", label: "Rates with a double number line" },
  { id: "real-life-ratio-problems", label: "Real-life ratio problems" },
  { id: "ratio-or-rate", label: "Ratio or rate?" },
  { id: "simplify-rates", label: "Represent information as a simplified rate" },
  { id: "both-unit-rates", label: "Two unit rates from one pair" },
  { id: "convert-rates", label: "Convert between units for rates" },
  { id: "rate-problems", label: "Real-life rate problems" },
  { id: "best-buy-rates", label: "Best buys using rates" },
  { id: "best-buy-two-ways", label: "Best buys: cost of 100 g, or what $1 buys" },
  { id: "compare-rates", label: "Compare two rates: which is faster?" },
  { id: "does-the-rate-work", label: "Does the rate work here? (reasoning)" },
  { id: "speed-distance-time", label: "Speed, distance and time" },
  { id: "distance-time-read", label: "Read distance-time graphs" },
  { id: "distance-time-speed", label: "Calculate speed from distance-time graphs" },
  { id: "distance-time-interpret", label: "Interpret distance-time graphs" },
  { id: "distance-time-construct", label: "Construct distance-time graphs" },
  { id: "error-spot-ratio", label: "Spot the error (reasoning)" },
  { id: "true-false-ratio", label: "Ratios and rates: true or false (reasoning)" },
  { id: "multi-part-ratio", label: "Multi-part ratio problem" }
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(items) {
  return items[randInt(0, items.length - 1)];
}

/* a number from min to max that isn't n */
function differentFrom(n, min, max) {
  let m = randInt(min, max);
  while (m === n) m = randInt(min, max);
  return m;
}

function shuffle(items) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomId(prefix = "ratios-rates") {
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

function simplifyTwo(a, b) {
  const g = gcd(a, b);
  return { a: a / g, b: b / g, g };
}

/* two different numbers, in simplest form */
function twoInRatio(maxA, maxB) {
  for (;;) {
    const a = randInt(1, maxA), b = randInt(1, maxB);
    if (a !== b && gcd(a, b) === 1) return [a, b];
  }
}

/* three numbers in simplest form, not all the same */
function threeInRatio() {
  for (;;) {
    const v = [randInt(1, 5), randInt(1, 6), randInt(1, 7)];
    if (gcd(gcd(v[0], v[1]), v[2]) === 1 && new Set(v).size > 1) return v;
  }
}

function ratio2(a, b) {
  return `${a}:${b}`;
}

function ratio3(a, b, c) {
  return `${a}:${b}:${c}`;
}

function frac(n, d) {
  if (d === 1) return String(n);
  return `[[frac:${n}:${d}]]`;
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function cleanNumber(n, dp = 2) {
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return Number(n.toFixed(dp)).toString();
}

function capitaliseFirst(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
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

function ratiosRatesQuestion({
  type,
  marks = 1,
  prompt,
  answer,
  working = [],
  diagram = null,
  space = SPACE_SIZES.MEDIUM,
  mcDistractors = null
}) {
  const question = createQuestion({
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
    tags: ["ratios rates", type]
  });
  /* wrong answers for a multiple-choice version, when the usual ones could be right as well */
  return mcDistractors ? Object.assign(question, { mcDistractors }) : question;
}

/* -----------------------------
   Ratio generators
----------------------------- */

function simplifyRatiosQuestion() {
  const withUnitConversion = Math.random() < 0.35;

  if (withUnitConversion) {
    const hours = choice([1, 2, 3]);
    const minutes = choice([15, 20, 30, 45, 90, 120].filter(m => m !== hours * 60));
    const hourMinutes = hours * 60;
    const s = simplifyTwo(minutes, hourMinutes);

    return ratiosRatesQuestion({
      type: "simplify-ratios",
      marks: 2,
      prompt: `Simplify the ratio ${minutes} minutes : ${hours} hour${hours === 1 ? "" : "s"}.`,
      answer: ratio2(s.a, s.b),
      working: [
        `${hours} hour${hours === 1 ? "" : "s"} = ${hourMinutes} minutes`,
        `${minutes}:${hourMinutes} simplifies by dividing by ${s.g}.`,
        `Simplified ratio = ${ratio2(s.a, s.b)}`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  // never two equal numbers: 24:24 leaves nothing to think about
  const a = randInt(2, 12);
  const b = differentFrom(a, 2, 12);
  const factor = randInt(2, 8);
  const left = a * factor;
  const right = b * factor;
  const s = simplifyTwo(left, right);

  return ratiosRatesQuestion({
    type: "simplify-ratios",
    marks: 1,
    prompt: `Simplify the ratio ${left}:${right}.`,
    answer: ratio2(s.a, s.b),
    working: [
      `The highest common factor is ${s.g}.`,
      `${left}:${right} = ${ratio2(s.a, s.b)}`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function ratioAsFractionQuestion() {
  const contexts = [
    ["red counters", "blue counters", "counters"],
    ["boys", "girls", "students"],
    ["cats", "dogs", "animals"],
    ["wins", "losses", "games"],
    ["green marbles", "yellow marbles", "marbles"]
  ];

  const [partA, partB, all] = choice(contexts);
  const a = randInt(2, 8);
  const b = differentFrom(a, 2, 8);
  const askA = Math.random() < 0.5;
  const total = a + b;
  const part = askA ? a : b;
  const name = askA ? partA : partB;
  const s = simplifyTwo(part, total);
  const working = [
    `Total parts = ${a} + ${b} = ${total}.`,
    `${capitaliseFirst(name)} are ${part} of the ${total} parts.`
  ];
  if (s.g > 1) working.push(`${frac(part, total)} = ${frac(s.a, s.b)}`);

  const question = ratiosRatesQuestion({
    type: "ratio-as-fraction",
    marks: 1,
    prompt: `The ratio of ${partA} to ${partB} is ${a}:${b}. What fraction of the ${all} are ${name}?${s.g > 1 ? " Give your answer in simplest form." : ""}`,
    answer: frac(s.a, s.b),
    working,
    space: SPACE_SIZES.SMALL
  });

  // the Arabic and Farsi sentences are looked up from the English one, so use the words they know
  const { translations } = attachQuestionTranslations({
    ...question,
    prompt: `The ratio of ${partA} to ${partB} is ${a}:${b}. What fraction of the total is ${name}?`
  });
  return translations ? { ...question, translations } : question;
}

function equivalentRatiosQuestion() {
  const a = randInt(2, 9);
  const b = differentFrom(a, 2, 9);
  const factor = randInt(2, 8);
  const blank = "_______";
  const missingFirst = Math.random() < 0.5;

  if (missingFirst) {
    return ratiosRatesQuestion({
      type: "equivalent-ratios",
      marks: 1,
      prompt: `Complete the equivalent ratio: ${a}:${b} = ${blank}:${b * factor}.`,
      answer: String(a * factor),
      working: [`${b} × ${factor} = ${b * factor}`, `${a} × ${factor} = ${a * factor}`],
      space: SPACE_SIZES.NONE
    });
  }

  return ratiosRatesQuestion({
    type: "equivalent-ratios",
    marks: 1,
    prompt: `Complete the equivalent ratio: ${a}:${b} = ${a * factor}:${blank}.`,
    answer: String(b * factor),
    working: [`${a} × ${factor} = ${a * factor}`, `${b} × ${factor} = ${b * factor}`],
    space: SPACE_SIZES.NONE
  });
}

function unitaryRatioMethodQuestion() {
  const [cordial, water] = choice([[1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [2, 5], [2, 7], [3, 4], [3, 5], [3, 7], [3, 8]]);
  const multiplier = randInt(3, 10);
  const givenWater = water * multiplier;
  const answer = cordial * multiplier;

  return ratiosRatesQuestion({
    type: "unitary-ratio-method",
    marks: 2,
    prompt: `A drink is mixed in the ratio cordial:water = ${cordial}:${water}.\nIf ${givenWater} cups of water are used, how many cups of cordial are needed?`,
    answer: `${answer} cups`,
    working: [
      `${water} parts of water corresponds to ${givenWater} cups.`,
      `1 part = ${givenWater} ÷ ${water} = ${multiplier} cups.`,
      `Cordial = ${cordial} × ${multiplier} = ${answer} cups.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function divideInRatioQuestion() {
  const threePart = Math.random() < 0.35;

  if (threePart) {
    const [a, b, c] = threeInRatio();
    const totalParts = a + b + c;
    const valuePerPart = choice([4, 5, 6, 8, 10, 12]);
    const total = totalParts * valuePerPart;

    return ratiosRatesQuestion({
      type: "divide-in-ratio",
      marks: 2,
      prompt: `Divide ${total} students into groups in the ratio ${ratio3(a, b, c)}.`,
      answer: `${a * valuePerPart}, ${b * valuePerPart}, ${c * valuePerPart}`,
      working: [
        `Total parts = ${a} + ${b} + ${c} = ${totalParts}.`,
        `1 part = ${total} ÷ ${totalParts} = ${valuePerPart}.`,
        `Groups: ${a * valuePerPart}, ${b * valuePerPart}, ${c * valuePerPart}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  const [a, b] = twoInRatio(6, 8);
  const totalParts = a + b;
  const valuePerPart = choice([4, 5, 6, 8, 10, 12, 15]);
  const total = totalParts * valuePerPart;

  return ratiosRatesQuestion({
    type: "divide-in-ratio",
    marks: 2,
    prompt: `Share ${money(total)} in the ratio ${a}:${b}.`,
    answer: `${money(a * valuePerPart)} and ${money(b * valuePerPart)}`,
    working: [
      `Total parts = ${a} + ${b} = ${totalParts}.`,
      `1 part = ${money(total)} ÷ ${totalParts} = ${money(valuePerPart)}.`,
      `Shares: ${money(a * valuePerPart)} and ${money(b * valuePerPart)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function realLifeRatioProblemsQuestion() {
  if (Math.random() < 0.5) {
    const scale = choice([10000, 20000, 50000]);
    const mapCm = randInt(3, 12);
    const realCm = mapCm * scale;
    const realKm = realCm / 100000;

    return ratiosRatesQuestion({
      type: "real-life-ratio-problems",
      marks: 2,
      prompt: `A map uses a scale of 1:${scale}.\nA distance on the map is ${mapCm} cm. Find the real distance in kilometres.`,
      answer: `${cleanNumber(realKm)} km`,
      working: [
        `Real distance = ${mapCm} × ${scale} = ${realCm} cm.`,
        `${realCm} cm = ${cleanNumber(realKm)} km.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  const made = choice(RATIO_STORIES)();

  return ratiosRatesQuestion({
    type: "real-life-ratio-problems",
    marks: 2,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.MEDIUM
  });
}

/* One part is known. Every ratio is in simplest form, and every story is made up. */
const RATIO_STORIES = [
  () => {
    const [flour, sugar] = choice([[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 3], [6, 1]]);
    const batches = randInt(3, 8);
    return {
      prompt: `A recipe uses flour:sugar in the ratio ${flour}:${sugar}.\nIf ${flour * batches} cups of flour are used, how many cups of sugar are needed?`,
      answer: `${sugar * batches} cups`,
      working: [
        `${flour} parts of flour corresponds to ${flour * batches} cups.`,
        `1 part = ${flour * batches} ÷ ${flour} = ${batches} cups.`,
        `Sugar = ${sugar} × ${batches} = ${sugar * batches} cups.`
      ]
    };
  },
  () => {
    const [blue, yellow] = choice([[2, 3], [1, 4], [3, 5], [2, 7], [3, 4], [5, 2]]);
    const one = randInt(2, 9);
    return {
      prompt: `Green paint is mixed from blue and yellow in the ratio ${blue}:${yellow}.\nHow many litres of yellow are needed with ${blue * one} L of blue?`,
      answer: `${yellow * one} L`,
      working: [
        `1 part = ${blue * one} ÷ ${blue} = ${one} L.`,
        `Yellow = ${yellow} × ${one} = ${yellow * one} L.`
      ]
    };
  },
  () => {
    const [cement, sand, gravel] = choice([[1, 2, 3], [1, 2, 4], [1, 3, 5], [2, 3, 6], [1, 3, 4]]);
    const one = randInt(2, 6);
    return {
      prompt: `Concrete is mixed from cement, sand and gravel in the ratio ${ratio3(cement, sand, gravel)}.\nHow many buckets of gravel are needed with ${sand * one} buckets of sand?`,
      answer: `${gravel * one} buckets`,
      working: [
        `1 part = ${sand * one} ÷ ${sand} = ${one} buckets.`,
        `Gravel = ${gravel} × ${one} = ${gravel * one} buckets.`
      ]
    };
  },
  () => {
    const each = choice([8, 9, 12, 15]);
    const adults = randInt(4, 9);
    return {
      prompt: `On an excursion the ratio of adults to students is 1:${each}.\nThere are ${each * adults} students. How many adults are there?`,
      answer: `${adults} adults`,
      working: [
        `${each} parts are ${each * adults} students, so 1 part = ${each * adults} ÷ ${each} = ${adults}.`,
        `Adults = 1 part = ${adults}.`
      ]
    };
  },
  () => {
    const one = choice([5, 6, 8, 10, 12]);
    return {
      prompt: `The ratio of the width of a screen to its height is 16:9.\nThe screen is ${16 * one} cm wide. How high is it?`,
      answer: `${9 * one} cm`,
      working: [
        `1 part = ${16 * one} ÷ 16 = ${one} cm.`,
        `Height = 9 × ${one} = ${9 * one} cm.`
      ]
    };
  },
  () => {
    const petrol = choice([2, 3, 4, 5, 6]);
    const parts = choice([25, 40, 50]);
    return {
      prompt: `A mower needs oil and petrol in the ratio 1:${parts}.\nHow many millilitres of oil are needed with ${petrol} L of petrol?`,
      answer: `${petrol * 1000 / parts} mL`,
      working: [
        `${petrol} L = ${petrol * 1000} mL, so that the units match.`,
        `1 part = ${petrol * 1000} ÷ ${parts} = ${petrol * 1000 / parts} mL.`
      ]
    };
  },
  () => {
    const [more, less] = choice([[5, 3], [5, 2], [7, 4], [4, 1], [3, 1], [7, 3]]);
    const one = choice([4, 5, 6, 8, 10, 12]);
    return {
      prompt: `Ava and Ben share some money in the ratio ${more}:${less}.\nAva gets $${(more - less) * one} more than Ben. How much does Ava get?`,
      answer: `$${more * one}`,
      working: [
        `Ava has ${more} − ${less} = ${more - less} more parts, and they are worth $${(more - less) * one}.`,
        `1 part = $${(more - less) * one} ÷ ${more - less} = $${one}.`,
        `Ava gets ${more} × $${one} = $${more * one}.`
      ]
    };
  }
];

/* -----------------------------
   Rate generators
----------------------------- */

function simplifyRatesQuestion() {
  const templates = [
    () => {
      const minutes = choice([3, 4, 5, 6, 8, 10]);
      const pagesPerMinute = choice([8, 10, 12, 15, 20]);
      const pages = minutes * pagesPerMinute;
      return {
        prompt: `A printer prints ${pages} pages in ${minutes} minutes. Write this as a simplified rate.`,
        answer: `${pagesPerMinute} pages/min`,
        wrong: [`${pagesPerMinute} min/page`, `${pages * minutes} pages/min`, `${pages - minutes} pages/min`],
        working: [`${pages} ÷ ${minutes} = ${pagesPerMinute}`, `Rate = ${pagesPerMinute} pages per minute.`]
      };
    },
    () => {
      const hours = choice([2, 3, 4, 5]);
      const speed = choice([40, 50, 60, 80, 90]);
      const distance = hours * speed;
      return {
        prompt: `A car travels ${distance} km in ${hours} hours. Write this as a simplified rate.`,
        answer: `${speed} km/h`,
        wrong: [`${speed} h/km`, `${distance * hours} km/h`, `${distance - hours} km/h`],
        working: [`${distance} ÷ ${hours} = ${speed}`, `Rate = ${speed} km/h.`]
      };
    },
    () => {
      const kg = choice([2, 3, 4, 5, 6]);
      const cents = choice([250, 300, 350, 400, 450, 600]);
      const fruit = choice(["apples", "mandarins", "pears"]);
      return {
        prompt: `${kg} kg of ${fruit} cost ${money(kg * cents / 100)}. Write this as a simplified rate.`,
        answer: `${money(cents / 100)}/kg`,
        wrong: [`${cleanNumber(cents / 100)} kg/$`, `${money(kg * kg * cents / 100)}/kg`, `${money(kg * cents / 100)}/kg`],
        working: [`${money(kg * cents / 100)} ÷ ${kg} = ${money(cents / 100)}`, `Rate = ${money(cents / 100)} per kilogram.`]
      };
    },
    () => {
      const minutes = choice([3, 4, 5, 6, 8]);
      const perMinute = choice([6, 8, 9, 12, 15]);
      return {
        prompt: `A hose fills a ${minutes * perMinute} L tub in ${minutes} minutes. Write this as a simplified rate.`,
        answer: `${perMinute} L/min`,
        wrong: [`${perMinute} min/L`, `${minutes * minutes * perMinute} L/min`, `${minutes * perMinute - minutes} L/min`],
        working: [`${minutes * perMinute} ÷ ${minutes} = ${perMinute}`, `Rate = ${perMinute} L per minute.`]
      };
    },
    () => {
      const litres = choice([2, 3, 4, 5, 6]);
      const perLitre = choice([8, 10, 12, 14, 16]);
      return {
        prompt: `${litres} L of paint covers ${litres * perLitre} m². Write this as a simplified rate.`,
        answer: `${perLitre} m²/L`,
        wrong: [`${perLitre} L/m²`, `${litres * litres * perLitre} m²/L`, `${litres * perLitre - litres} m²/L`],
        working: [`${litres * perLitre} ÷ ${litres} = ${perLitre}`, `Rate = ${perLitre} m² per litre.`]
      };
    }
  ];

  const made = choice(templates)();

  return ratiosRatesQuestion({
    type: "simplify-rates",
    marks: 1,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.SMALL,
    mcDistractors: made.wrong
  });
}

/* the usual pair, km/h and m/s, comes up most often */
const RATE_CONVERSIONS = [
  () => {
    const kmh = choice([18, 36, 54, 72, 90, 108]);
    return {
      prompt: `Convert ${kmh} km/h to m/s.`,
      answer: `${kmh * 1000 / 3600} m/s`,
      working: [
        `${kmh} km = ${kmh * 1000} m.`,
        `1 hour = 60 × 60 = 3600 seconds.`,
        `${kmh} km/h = ${kmh * 1000} ÷ 3600 = ${kmh * 1000 / 3600} m/s.`
      ]
    };
  },
  () => {
    const ms = choice([5, 10, 15, 20, 25, 30]);
    return {
      prompt: `Convert ${ms} m/s to km/h.`,
      answer: `${ms * 3600 / 1000} km/h`,
      working: [
        `1 hour = 60 × 60 = 3600 seconds, so ${ms} m in 1 second is ${ms} × 3600 = ${ms * 3600} m in 1 hour.`,
        `${ms * 3600} m = ${ms * 3600 / 1000} km.`,
        `${ms} m/s = ${ms * 3600 / 1000} km/h.`
      ]
    };
  },
  () => {
    const kmh = choice([30, 60, 90, 120]);
    return {
      prompt: `Convert ${kmh} km/h to m/min.`,
      answer: `${kmh * 1000 / 60} m/min`,
      working: [
        `${kmh} km = ${kmh * 1000} m.`,
        `1 hour = 60 minutes.`,
        `${kmh} km/h = ${kmh * 1000} ÷ 60 = ${kmh * 1000 / 60} m/min.`
      ]
    };
  },
  () => {
    const ms = choice([2, 3, 4, 5, 6, 8, 10]);
    return {
      prompt: `Convert ${ms} m/s to m/min.`,
      answer: `${ms * 60} m/min`,
      working: [`1 minute = 60 seconds.`, `${ms} m/s = ${ms} × 60 = ${ms * 60} m/min.`]
    };
  },
  () => {
    const lmin = choice([3, 6, 9, 12, 15]);
    return {
      prompt: `Convert ${lmin} L/min to mL/s.`,
      answer: `${lmin * 1000 / 60} mL/s`,
      working: [
        `${lmin} L = ${lmin * 1000} mL.`,
        `1 minute = 60 seconds.`,
        `${lmin} L/min = ${lmin * 1000} ÷ 60 = ${lmin * 1000 / 60} mL/s.`
      ]
    };
  }
];

function convertRatesQuestion() {
  const made = RATE_CONVERSIONS[choice([0, 0, 0, 1, 1, 1, 2, 3, 4])]();

  return ratiosRatesQuestion({
    type: "convert-rates",
    marks: 2,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.MEDIUM
  });
}

function rateProblemsQuestion() {
  const templates = [
    () => {
      const litresPerMinute = choice([3, 4, 5, 6, 8, 10]);
      const knownMinutes = randInt(3, 8);
      const targetMinutes = randInt(9, 18);
      const litres = litresPerMinute * knownMinutes;
      const answer = litresPerMinute * targetMinutes;
      return {
        prompt: `A tap fills ${litres} L in ${knownMinutes} minutes. How many litres will it fill in ${targetMinutes} minutes?`,
        answer: `${answer} L`,
        working: [`Rate = ${litres} ÷ ${knownMinutes} = ${litresPerMinute} L/min.`, `${litresPerMinute} × ${targetMinutes} = ${answer} L.`]
      };
    },
    () => {
      const hourly = choice([18, 22, 25, 30, 35, 40]);
      const knownHours = randInt(3, 8);
      const targetHours = randInt(9, 14);
      const pay = hourly * knownHours;
      const answer = hourly * targetHours;
      return {
        prompt: `A worker earns ${money(pay)} for ${knownHours} hours. How much would they earn for ${targetHours} hours?`,
        answer: money(answer),
        working: [`Hourly rate = ${money(pay)} ÷ ${knownHours} = ${money(hourly)} per hour.`, `${money(hourly)} × ${targetHours} = ${money(answer)}.`]
      };
    },
    () => {
      const seconds = choice([10, 15, 20, 30]);
      const perMin = choice([60, 72, 84, 90, 96, 108, 120].filter(b => b * seconds % 60 === 0));
      const beats = perMin * seconds / 60;
      return {
        prompt: `Sam counts ${beats} heartbeats in ${seconds} seconds. How many beats is that in 1 minute?`,
        answer: `${perMin} beats`,
        working: [`60 ÷ ${seconds} = ${60 / seconds}, so 1 minute is ${60 / seconds} times as long.`, `${beats} × ${60 / seconds} = ${perMin} beats.`]
      };
    },
    () => {
      const cents = choice([280, 320, 350, 420, 450, 560]);
      const kg = choice([2, 3, 4]);
      const target = kg + choice([1, 2, 3]);
      return {
        prompt: `${kg} kg of apples cost ${money(cents * kg / 100)}. How much do ${target} kg cost?`,
        answer: money(cents * target / 100),
        working: [`1 kg costs ${money(cents * kg / 100)} ÷ ${kg} = ${money(cents / 100)}.`, `${money(cents / 100)} × ${target} = ${money(cents * target / 100)}.`]
      };
    },
    () => {
      const per100 = choice([6, 7, 8, 9, 12]);
      const km = choice([200, 250, 300, 350, 450, 500].filter(d => Number.isInteger(per100 * d / 100)));
      return {
        prompt: `A car uses ${per100} L of petrol for every 100 km. How much petrol does it use to travel ${km} km?`,
        answer: `${per100 * km / 100} L`,
        working: [`${km} ÷ 100 = ${cleanNumber(km / 100)}`, `${per100} × ${cleanNumber(km / 100)} = ${per100 * km / 100} L.`]
      };
    },
    () => {
      const perLitre = choice([8, 10, 12, 14, 16]);
      const litres = randInt(3, 9);
      return {
        prompt: `Paint covers ${perLitre} m² per litre. How many litres are needed to paint ${perLitre * litres} m²?`,
        answer: `${litres} L`,
        working: [`Every litre covers ${perLitre} m².`, `${perLitre * litres} ÷ ${perLitre} = ${litres} L.`]
      };
    },
    () => {
      const perSecond = choice([4, 5, 8, 12, 15, 20]);
      const minutes = choice([1, 2, 3, 5]);
      return {
        prompt: `A game downloads at ${perSecond} MB/s. How many megabytes is that in ${minutes} minute${minutes === 1 ? "" : "s"}?`,
        answer: `${perSecond * 60 * minutes} MB`,
        working: [`${minutes} minute${minutes === 1 ? "" : "s"} = ${60 * minutes} seconds.`, `${perSecond} × ${60 * minutes} = ${perSecond * 60 * minutes} MB.`]
      };
    },
    () => {
      const rate = choice([90, 95, 110, 120]);
      const dollars = choice([20, 40, 50, 60, 80, 200]);
      return {
        prompt: `A bank gives ${rate} Japanese yen for 1 Australian dollar. How many yen is that for $${dollars}?`,
        answer: `${rate * dollars} yen`,
        working: [`${rate} yen for each dollar.`, `${rate} × ${dollars} = ${rate * dollars} yen.`]
      };
    }
  ];

  const made = choice(templates)();

  return ratiosRatesQuestion({
    type: "rate-problems",
    marks: 2,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.MEDIUM
  });
}


const BEST_BUY_CONTEXTS = [
  {
    noun: "cereal",
    unit: "g",
    quantities: [375, 500, 750, 900],
    base: 100,
    rateLabel: "per 100 g",
    lowCents: 70,
    highCents: 150,
    describe(quantity) {
      return `${quantity} g box of cereal`;
    }
  },
  {
    noun: "milk",
    unit: "mL",
    quantities: [600, 1000, 2000, 3000],
    base: 1000,
    rateLabel: "per litre",
    lowCents: 180,
    highCents: 360,
    describe(quantity) {
      return `${quantity} mL bottle of milk`;
    }
  },
  {
    noun: "juice",
    unit: "mL",
    quantities: [600, 1000, 1250, 2000],
    base: 1000,
    rateLabel: "per litre",
    lowCents: 160,
    highCents: 420,
    describe(quantity) {
      return `${quantity} mL bottle of juice`;
    }
  },
  {
    noun: "rice",
    unit: "kg",
    quantities: [1, 2, 5],
    base: 1,
    rateLabel: "per kg",
    lowCents: 180,
    highCents: 420,
    describe(quantity) {
      return `${quantity} kg bag of rice`;
    }
  },
  {
    noun: "pens",
    unit: "items",
    quantities: [4, 6, 10, 12, 20],
    base: 1,
    rateLabel: "per pen",
    lowCents: 45,
    highCents: 130,
    describe(quantity) {
      return `pack of ${quantity} pens`;
    }
  },
  {
    noun: "printer paper",
    unit: "sheets",
    quantities: [100, 250, 500],
    base: 100,
    rateLabel: "per 100 sheets",
    lowCents: 120,
    highCents: 340,
    describe(quantity) {
      return `${quantity}-sheet pack of printer paper`;
    }
  }
];

function makeBestBuyScenario() {
  const context = choice(BEST_BUY_CONTEXTS);
  const quantities = shuffle(context.quantities).slice(0, 2).sort((a, b) => a - b);
  const quantityA = quantities[0];
  const quantityB = quantities[1];
  const unitPriceCents = randInt(context.lowCents, context.highCents);

  const adjustmentA = randInt(-40, 80);
  const adjustmentB = randInt(-90, 70);

  let priceA = Number(((quantityA / context.base) * unitPriceCents / 100 + adjustmentA / 100).toFixed(2));
  let priceB = Number(((quantityB / context.base) * unitPriceCents / 100 + adjustmentB / 100).toFixed(2));

  priceA = Math.max(0.50, priceA);
  priceB = Math.max(0.50, priceB);

  let rateA = priceA / (quantityA / context.base);
  let rateB = priceB / (quantityB / context.base);

  // two prices for the same amount that look equal once they are rounded leave nothing to choose
  while (money(rateA) === money(rateB)) {
    priceB = Number((priceB + 0.25).toFixed(2));
    rateB = priceB / (quantityB / context.base);
  }

  const best = rateA < rateB ? "Option A" : "Option B";

  return {
    prompt: [
      "Which is better value?",
      `• Option A: ${context.describe(quantityA)} for ${money(priceA)}`,
      `• Option B: ${context.describe(quantityB)} for ${money(priceB)}`
    ].join("\n"),
    answer: best,
    working: [
      `Option A: ${money(priceA)} ÷ ${quantityA / context.base} = ${money(rateA)} ${context.rateLabel}.`,
      `Option B: ${money(priceB)} ÷ ${quantityB / context.base} = ${money(rateB)} ${context.rateLabel}.`,
      `${best} is better value.`
    ]
  };
}

function bestBuyRatesQuestion() {
  const made = makeBestBuyScenario();

  return ratiosRatesQuestion({
    type: "best-buy-rates",
    marks: 2,
    prompt: made.prompt,
    answer: made.answer,
    working: made.working,
    space: SPACE_SIZES.MEDIUM
  });
}

function speedDistanceTimeQuestion() {
  const mode = choice(["speed", "distance", "time"]);

  if (mode === "speed") {
    const time = choice([2, 3, 4, 5]);
    const speed = choice([12, 14, 15, 16, 18, 20, 24]);
    const distance = time * speed;

    return ratiosRatesQuestion({
      type: "speed-distance-time",
      marks: 2,
      prompt: `A cyclist travels ${distance} km in ${time} hours.\nFind the average speed.`,
      answer: `${speed} km/h`,
      working: [`Speed = distance ÷ time`, `${distance} ÷ ${time} = ${speed} km/h.`],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (mode === "distance") {
    const time = choice([2, 3, 4, 5]);
    const speed = choice([40, 50, 60, 80, 90]);
    const distance = time * speed;

    return ratiosRatesQuestion({
      type: "speed-distance-time",
      marks: 2,
      prompt: `A car travels at ${speed} km/h for ${time} hours.\nHow far does it travel?`,
      answer: `${distance} km`,
      working: [`Distance = speed × time`, `${speed} × ${time} = ${distance} km.`],
      space: SPACE_SIZES.MEDIUM
    });
  }

  const time = choice([2, 3, 4, 5]);
  const speed = choice([40, 50, 60, 80, 90]);
  const distance = time * speed;

  return ratiosRatesQuestion({
    type: "speed-distance-time",
    marks: 2,
    prompt: `A bus travels ${distance} km at ${speed} km/h.\nHow long does it take?`,
    answer: `${time} hours`,
    working: [`Time = distance ÷ speed`, `${distance} ÷ ${speed} = ${time} hours.`],
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Distance-time graphs
----------------------------- */

function stepTime(values) {
  return choice(values);
}

function buildGraphTemplateA() {
  const t1 = stepTime([10, 15]);
  const stop1 = stepTime([5, 10]);
  const t2 = stepTime([10, 15, 20]);
  const stop2 = stepTime([5, 10]);
  const t3 = stepTime([10, 15, 20]);

  const d1 = choice([80, 100, 120, 150]);
  const d2 = d1 + choice([60, 80, 100, 120, 150]);

  const p1 = { x: t1, y: d1 };
  const p2 = { x: t1 + stop1, y: d1 };
  const p3 = { x: p2.x + t2, y: d2 };
  const p4 = { x: p3.x + stop2, y: d2 };
  const p5 = { x: p4.x + t3, y: 0 };

  return {
    points: [{ x: 0, y: 0 }, p1, p2, p3, p4, p5],
    description: `a person walks ${d1} m from home in ${t1} minutes, stops for ${stop1} minutes, walks further to ${d2} m from home in ${t2} minutes, stops for ${stop2} minutes, then returns home in ${t3} minutes`
  };
}

function buildGraphTemplateB() {
  const t1 = stepTime([10, 15]);
  const stop1 = stepTime([5, 10]);
  const t2 = stepTime([10, 15]);
  const stop2 = stepTime([5, 10]);
  const t3 = stepTime([10, 15]);

  const d1 = choice([120, 150, 180, 200]);
  const d2 = choice([40, 60, 80, 100]);
  const d3 = d2 + choice([60, 80, 100, 120]);

  const p1 = { x: t1, y: d1 };
  const p2 = { x: t1 + stop1, y: d1 };
  const p3 = { x: p2.x + t2, y: d2 };
  const p4 = { x: p3.x + stop2, y: d2 };
  const p5 = { x: p4.x + t3, y: 0 };

  return {
    points: [{ x: 0, y: 0 }, p1, p2, p3, p4, p5],
    description: `a person walks ${d1} m from home in ${t1} minutes, stops for ${stop1} minutes, walks back until they are ${d2} m from home in ${t2} minutes, stops for ${stop2} minutes, then returns home in ${t3} minutes`
  };
}

function buildGraphTemplateC() {
  const t1 = stepTime([5, 10]);
  const t2 = stepTime([10, 15]);
  const stop1 = stepTime([5, 10]);
  const t3 = stepTime([10, 15]);

  const d1 = choice([50, 80, 100]);
  const d2 = d1 + choice([100, 120, 150, 180]);
  const d3 = d2 + choice([40, 50, 60, 80]);

  const p1 = { x: t1, y: d1 };
  const p2 = { x: t1 + t2, y: d2 };
  const p3 = { x: p2.x + stop1, y: d2 };
  const p4 = { x: p3.x + t3, y: d3 };
  const p5 = { x: p4.x + stepTime([10, 15, 20]), y: 0 };

  return {
    points: [{ x: 0, y: 0 }, p1, p2, p3, p4, p5],
    description: `a person walks ${d1} m from home in ${t1} minutes, continues until they are ${d2} m from home after another ${t2} minutes, stops for ${stop1} minutes, walks further to ${d3} m from home in ${t3} minutes, then returns home in ${p5.x - p4.x} minutes`
  };
}

function finaliseGraph(raw) {
  const maxY = Math.max(...raw.points.map(p => p.y));
  const lastX = raw.points[raw.points.length - 1].x;
  return {
    xMax: Math.ceil(lastX / 10) * 10,
    yMax: Math.max(200, Math.ceil(maxY / 100) * 100),
    xStep: 10,
    yStep: maxY <= 250 ? 50 : 100,
    points: raw.points,
    description: raw.description
  };
}

function makeDistanceTimeGraph() {
  const builder = choice([
    buildGraphTemplateA,
    buildGraphTemplateB,
    buildGraphTemplateC
  ]);
  return finaliseGraph(builder());
}

function distanceTimeDiagram(graph, mode = "completed") {
  return {
    engine: "rates-engine",
    config: {
      diagramType: "distance-time",
      mode,
      xLabel: "Time (minutes)",
      yLabel: "Distance from home (m)",
      xMax: graph.xMax,
      yMax: graph.yMax,
      xStep: graph.xStep,
      yStep: graph.yStep,
      xMinorStep: 5,
      yMinorStep: graph.yStep / 2,
      points: mode === "completed" ? graph.points : [],
      answerPoints: graph.points
    }
  };
}

function distanceTimeReadQuestion() {
  const graph = makeDistanceTimeGraph();
  const point = choice(graph.points.slice(1, -1));

  return ratiosRatesQuestion({
    type: "distance-time-read",
    marks: 1,
    prompt: `Use the distance-time graph below to answer the question below.\nHow far from home was the person after ${point.x} minutes?`,
    diagram: distanceTimeDiagram(graph),
    answer: `${point.y} m`,
    working: [`At ${point.x} minutes, the graph shows ${point.y} m from home.`],
    space: SPACE_SIZES.SMALL,
    // other heights on the same graph, or the time in place of the distance
    mcDistractors: [...new Set([...graph.points.map(p => p.y), point.x, point.y + graph.yStep, point.y + 2 * graph.yStep, point.y + 3 * graph.yStep])]
      .filter(y => y > 0 && y !== point.y).slice(0, 3).map(y => `${y} m`)
  });
}

function distanceTimeSpeedQuestion() {
  const graph = makeDistanceTimeGraph();
  const segments = [];

  for (let i = 0; i < graph.points.length - 1; i++) {
    const a = graph.points[i];
    const b = graph.points[i + 1];
    const dt = b.x - a.x;
    const dd = Math.abs(b.y - a.y);
    if (dt > 0 && dd > 0) {
      segments.push({ a, b, speed: dd / dt });
    }
  }

  const seg = choice(segments);

  return ratiosRatesQuestion({
    type: "distance-time-speed",
    marks: 2,
    prompt: `Use the distance-time graph below to answer the question below.\nFind the average speed between ${seg.a.x} and ${seg.b.x} minutes.`,
    diagram: distanceTimeDiagram(graph),
    answer: `${cleanNumber(seg.speed)} m/min`,
    working: [
      `Change in distance = |${seg.b.y} − ${seg.a.y}| = ${Math.abs(seg.b.y - seg.a.y)} m.`,
      `Change in time = ${seg.b.x} − ${seg.a.x} = ${seg.b.x - seg.a.x} minutes.`,
      `Speed = ${Math.abs(seg.b.y - seg.a.y)} ÷ ${seg.b.x - seg.a.x} = ${cleanNumber(seg.speed)} m/min.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function distanceTimeInterpretQuestion() {
  const graph = makeDistanceTimeGraph();
  const flatSegments = [];

  for (let i = 0; i < graph.points.length - 1; i++) {
    const a = graph.points[i];
    const b = graph.points[i + 1];
    if (a.y === b.y) flatSegments.push({ a, b });
  }

  const intervals = flatSegments.map(seg => `${seg.a.x} to ${seg.b.x} minutes`);
  const plural = intervals.length > 1;

  return ratiosRatesQuestion({
    type: "distance-time-interpret",
    marks: plural ? 2 : 1,
    prompt: `Use the distance-time graph below to answer the question below.\n${plural ? "During which time intervals was the person stopped?" : "During which time interval was the person stopped?"}`,
    diagram: distanceTimeDiagram(graph),
    answer: intervals.join("; "),
    working: [
      `A horizontal line means the distance did not change.`,
      plural
        ? `The person was stopped from ${intervals.join(" and from ")}.`
        : `The person was stopped from ${intervals[0]}.`
    ],
    space: SPACE_SIZES.SMALL
  });
}

function distanceTimeConstructQuestion() {
  const graph = makeDistanceTimeGraph();

  return ratiosRatesQuestion({
    type: "distance-time-construct",
    marks: 2,
    prompt: `Construct a distance-time graph for this journey.\n${capitaliseFirst(graph.description)}.`,
    diagram: distanceTimeDiagram(graph, "blank"),
    answer: "Graph should match the described journey.",
    working: [
      `Plot the key points from the description and join them with straight-line segments.`,
      `Make sure any stop is shown by a horizontal segment and any return journey is shown by a decreasing segment.`
    ],
    space: SPACE_SIZES.NONE
  });
}

// ── Divide in a ratio with a bar model (diagram) ─────────

function divideInRatioBarQuestion() {
  const [a, b] = twoInRatio(4, 5);
  const totalParts = a + b;
  const valuePerPart = choice([4, 5, 6, 8, 10, 12]);
  const total = totalParts * valuePerPart;

  return ratiosRatesQuestion({
    type: "divide-in-ratio-bar",
    marks: 2,
    prompt: `The bar model shows ${money(total)} shared in the ratio ${a}:${b}. Find each share.`,
    diagram: {
      engine: "rates-engine",
      caption: "Each cell is one equal part.",
      config: {
        diagramType: "ratio-bar",
        parts: [{ label: "A", units: a }, { label: "B", units: b }],
        totalLabel: money(total)
      }
    },
    answer: `A = ${money(a * valuePerPart)}, B = ${money(b * valuePerPart)}`,
    working: [
      `Total parts = ${a} + ${b} = ${totalParts}.`,
      `1 part = ${money(total)} ÷ ${totalParts} = ${money(valuePerPart)}.`,
      `A = ${money(a * valuePerPart)}, B = ${money(b * valuePerPart)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

// ── Scale drawings (6C) ──────────────────────────────────

function scaleDrawingsQuestion() {
  const scale = choice([50, 100, 200, 500]);
  const planLenCm = choice([4, 5, 6, 8]);
  const planWidCm = choice([3, 4, 5]);
  const realLenCm = planLenCm * scale;
  const realWidCm = planWidCm * scale;
  const realLenM = realLenCm / 100;
  const realWidM = realWidCm / 100;
  const toReal = Math.random() < 0.6;

  if (toReal) {
    return ratiosRatesQuestion({
      type: "scale-drawings",
      marks: 2,
      prompt: `A floor plan is drawn to a scale of 1:${scale}. On the plan a room is ${planLenCm} cm long. How long is the real room, in metres?`,
      diagram: {
        engine: "rates-engine",
        config: { diagramType: "scale-drawing", title: "Floor plan", lengthLabel: `${planLenCm} cm`, widthLabel: `${planWidCm} cm`, scale: `1:${scale}` }
      },
      answer: `${cleanNumber(realLenM)} m`,
      working: [
        `Real length = ${planLenCm} cm × ${scale} = ${realLenCm} cm.`,
        `${realLenCm} cm = ${cleanNumber(realLenM)} m.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  return ratiosRatesQuestion({
    type: "scale-drawings",
    marks: 2,
    prompt: `A room is ${cleanNumber(realLenM)} m long. It is drawn on a plan to a scale of 1:${scale}. How long is the room on the plan, in centimetres?`,
    diagram: {
      engine: "rates-engine",
      config: { diagramType: "scale-drawing", title: "Floor plan", lengthLabel: "? cm", widthLabel: `${planWidCm} cm`, scale: `1:${scale}` }
    },
    answer: `${planLenCm} cm`,
    working: [
      `Real length = ${cleanNumber(realLenM)} m = ${realLenCm} cm.`,
      `Plan length = ${realLenCm} cm ÷ ${scale} = ${planLenCm} cm.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

// ── Rates with a double number line (diagram) ────────────

function rateDoubleNumberLineQuestion() {
  const unitsBought = choice([2, 3, 4, 5]);
  const unitCost = choice([2, 3, 4, 6]);
  const cost = unitsBought * unitCost;
  const target = unitsBought + choice([1, 2, 3]);
  const targetCost = target * unitCost;
  const maxUnits = target;
  const ticks = maxUnits;

  return ratiosRatesQuestion({
    type: "rate-double-number-line",
    marks: 2,
    prompt: `${unitsBought} drinks cost ${money(cost)}. Use the double number line to find the cost of ${target} drinks.`,
    diagram: {
      engine: "rates-engine",
      config: { diagramType: "double-number-line", topLabel: "drinks", bottomLabel: "cost ($)", topMax: maxUnits, bottomMax: maxUnits * unitCost, ticks, bottomShown: [0, unitsBought], ask: target }
    },
    answer: money(targetCost),
    working: [
      `1 drink costs ${money(cost)} ÷ ${unitsBought} = ${money(unitCost)}.`,
      `${target} drinks cost ${target} × ${money(unitCost)} = ${money(targetCost)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

// ── Reasoning: spot the error ────────────────────────────

/* What the student wrote is always wrong, and each one has its own wrong choices */
const RATIO_ERRORS = [
  () => {   // took the same from both
    const [a, b] = choice([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
    const k = choice([2, 3, 4]);
    return {
      wrong: `${a * k}:${b * k} simplifies to ${a * k - k}:${b * k - k}`,
      issue: `they took ${k} from both numbers. Divide both by ${k} instead`,
      correct: `${a}:${b}`,
      others: [`${b}:${a}`, `${a * k}:${b}`, `${a}:${b * k}`]
    };
  },
  () => {   // divided only one number
    const [a, b] = choice([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3]]);
    const k = choice([3, 4, 5, 6]);
    return {
      wrong: `${a * k}:${b * k} simplifies to ${a}:${b * k}`,
      issue: `they divided only the first number by ${k}. Divide both`,
      correct: `${a}:${b}`,
      others: [`${b}:${a}`, `${a * k}:${b}`, `${a}:${b * (k + 1)}`]
    };
  },
  () => {   // stopped too soon
    const [a, b] = choice([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
    const k = choice([4, 6, 8]);
    return {
      wrong: `${a * k}:${b * k} in simplest form is ${a * k / 2}:${b * k / 2}`,
      issue: `${a * k / 2}:${b * k / 2} can still be divided by ${k / 2}. Divide by the highest common factor, ${k}`,
      correct: `${a}:${b}`,
      others: [`${b}:${a}`, `${a * 2}:${b * 2}`, `${a * k}:${b}`]
    };
  },
  () => {   // out of the other part, not the whole
    const [a, b] = choice([[2, 3], [3, 4], [1, 3], [3, 5], [2, 5], [1, 4]]);
    return {
      wrong: `In the ratio ${a}:${b}, the first quantity is ${frac(a, b)} of the total`,
      issue: `the total is ${a} + ${b} = ${a + b} parts, not ${b}`,
      correct: `${frac(a, a + b)} of the total`,
      others: [`${frac(b, a + b)} of the total`, `${a === 1 ? frac(1, b + 3) : frac(b, a)} of the total`, `${frac(1, a + b + 1)} of the total`]
    };
  },
  () => {   // the units don't match
    const [cm, m, a, b] = choice([[40, 2, 1, 5], [50, 2, 1, 4], [60, 3, 1, 5], [80, 2, 2, 5], [30, 3, 1, 10]]);
    const g = gcd(cm, m);
    return {
      wrong: `${cm} cm : ${m} m = ${cm / g}:${m / g}`,
      issue: `the units don't match. ${m} m = ${m * 100} cm, so the ratio is ${cm}:${m * 100}`,
      correct: `${a}:${b}`,
      others: [`${b}:${a}`, `${m / g}:${cm / g}`, `${a}:${b * 10}`]
    };
  },
  () => {   // the order of the words
    const [a, b] = choice([[5, 3], [7, 4], [5, 2], [8, 3], [7, 5]]);
    return {
      wrong: `There are ${a} dogs and ${b} cats, so the ratio of cats to dogs is ${a}:${b}`,
      issue: "cats are named first, so their number goes first",
      correct: `${b}:${a}`,
      others: [`${b}:${a + b}`, `${a}:${a + b}`, `${a - b}:${a}`]
    };
  },
  () => {   // added instead of multiplied
    const [a, b] = choice([[2, 3], [3, 4], [2, 5], [3, 5]]);
    const k = choice([3, 4, 5]);
    const more = a * k - a;
    return {
      wrong: `${a}:${b} = ${a * k}:${b + more}`,
      issue: `they added ${more} to both numbers. ${a} was multiplied by ${k}, so multiply ${b} by ${k} too`,
      correct: `${a}:${b} = ${a * k}:${b * k}`,
      others: [`${a}:${b} = ${a * k}:${b}`, `${a}:${b} = ${a * k}:${b * k + 1}`, `${a}:${b} = ${a * k}:${b * (k + 1)}`]
    };
  },
  () => {   // divided by one share, not by all of the parts
    const [a, b] = choice([[3, 5], [2, 3], [3, 4], [1, 4], [2, 5]]);
    const one = b * choice([1, 2, 3]);
    const total = (a + b) * one;
    return {
      wrong: `$${total} is shared in the ratio ${a}:${b}, so one part is $${total} ÷ ${b} = $${total / b}`,
      issue: `there are ${a} + ${b} = ${a + b} parts altogether, so divide by ${a + b}`,
      correct: `One part is $${one}`,
      others: [total / a !== one && Number.isInteger(total / a) ? `One part is $${total / a}` : `One part is $${one + 1}`, `One part is $${total}`, `One part is $${one * 2 === total / b ? one * 3 : one * 2}`]
    };
  },
  () => {   // minutes and hours
    const km = choice([1, 2, 3]);
    const min = choice([2, 3, 4, 5, 6]);
    const right = km * 60 / min;
    return {
      wrong: `${km} km in ${min} minutes is a speed of ${cleanNumber(km / min)} km/h`,
      issue: `that is the distance in 1 minute. 1 hour is 60 minutes, so ${km} × ${60 / min} = ${right}`,
      correct: `${right} km/h`,
      others: [`${km * min} km/h`, `${right * 10} km/h`, `${km * 60} km/h`]
    };
  },
  () => {   // divided the wrong way round
    const [n, d] = choice([[4, 10], [5, 20], [2, 5], [8, 20], [4, 5], [10, 25]]);
    const right = d / n;
    const show = x => (Number.isInteger(x) ? `$${x}` : money(x));
    return {
      wrong: `${n} kg costs $${d}, so 1 kg costs ${show(n / d)}`,
      issue: `that is how many kilograms $1 buys. For the cost of 1 kg, divide the cost by ${n}`,
      correct: `1 kg costs ${show(right)}`,
      others: [`1 kg costs $${d - n}`, `1 kg costs $${n * d}`, `1 kg costs ${show(right * 2 === d - n ? right * 3 : right * 2)}`]
    };
  },
  () => {   // the time as well as the distance
    const [kmh, ms] = choice([[18, 5], [36, 10], [54, 15], [72, 20], [90, 25]]);
    return {
      wrong: `${kmh} km/h is ${kmh * 1000} m/s, because 1 km = 1000 m`,
      issue: `that is the distance in 1 hour. 1 hour = 3600 s, so ${kmh * 1000} ÷ 3600 = ${ms}`,
      correct: `${ms} m/s`,
      others: [`${kmh * 60} m/s`, `${cleanNumber(kmh * 3.6, 1)} m/s`, `${ms * 60} m/s`]
    };
  }
];

function errorSpotRatioQuestion() {
  let s = choice(RATIO_ERRORS)();
  while (new Set([s.correct, ...s.others]).size < 4 || s.others.some(x => s.wrong.endsWith(x))) s = choice(RATIO_ERRORS)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot-ratio",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student wrote:  ${s.wrong}\nThis is incorrect. What is the correct answer?`,
    choices: shuffle([s.correct, ...s.others]),
    answer: s.correct,
    working: [`The error: ${s.issue}.`, `Correct answer: ${s.correct}.`],
    space: SPACE_SIZES.NONE,
    tags: ["ratios rates", "reasoning", "error analysis"]
  });
}

function trueFalseRatioQuestion() {
  const items = [
    { stmt: "The ratio 2:3 is the same as the ratio 3:2.", val: false, reason: "Order matters in a ratio, so 2:3 ≠ 3:2." },
    { stmt: "The ratio 4:6 simplifies to 2:3.", val: true, reason: "Divide both parts by the HCF, 2." },
    { stmt: "A rate of 60 km/h is the same as 1 km/min.", val: true, reason: "60 km in 60 min = 1 km/min." },
    { stmt: "In the ratio 1:4, one part out of five is the first quantity.", val: true, reason: "Total = 1 + 4 = 5 parts." },
    { stmt: "A unit rate always has 1 in the second quantity.", val: true, reason: "A unit rate is per one unit, e.g. $/kg." },
    { stmt: "Adding 2 to both numbers of 4:6 gives a ratio that is the same.", val: false, reason: "4:6 = 2:3, but 6:8 = 3:4. Multiplying both by the same number keeps a ratio." },
    { stmt: `If the ratio of cats to dogs is 2:3, then ${frac(2, 3)} of the animals are cats.`, val: false, reason: `There are 2 + 3 = 5 parts, so ${frac(2, 5)} are cats.` },
    { stmt: "A drink that is 1 part cordial to 4 parts water is stronger than one that is 2 parts to 9 parts.", val: true, reason: "1:4 = 9:36 and 2:9 = 8:36, so the first one has more cordial for the same water." },
    { stmt: "On a map with a scale of 1 : 10 000, 1 cm is 1 km.", val: false, reason: "10 000 cm = 100 m." },
    { stmt: "In the ratio 3:5, the second amount is always 2 more than the first.", val: false, reason: "It is 2 parts more. If 1 part is 10, it is 20 more." },
    { stmt: "The ratio 20 cm to 1 m is 1:5.", val: true, reason: "1 m = 100 cm, and 20:100 = 1:5." },
    { stmt: "3 kg of rice costs $6, so $1 buys 2 kg.", val: false, reason: "1 kg costs $2, so $1 buys 0.5 kg." },
    { stmt: "36 km/h is the same speed as 10 m/s.", val: true, reason: "36 km = 36 000 m and 1 hour = 3600 s, and 36 000 ÷ 3600 = 10." },
    { stmt: "On a distance-time graph, a flat part means that the person is walking on level ground.", val: false, reason: "The distance isn't changing, so the person has stopped." },
    { stmt: "On a distance-time graph, the steepest part is the fastest part.", val: true, reason: "It is the most distance for the same time." },
    { stmt: "A 500 g box for $4 and a 250 g box for $2 are the same value.", val: true, reason: "Both cost $0.80 for each 100 g." }
  ];
  const it = choice(items);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "true-false-ratio",
    marks: 1,
    prompt: `True or false? ${it.stmt}  (Give a reason.)`,
    answer: it.val ? "True" : "False",
    working: [it.reason],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["ratios rates", "reasoning", "true false"]
  });
}

// ── Added 28 December 2026: comparing, back from a fraction, the difference, mixes, scales ──

function compareRatiosQuestion() {
  const drink = Math.random() < 0.6;
  let a, b, c, d;
  do {
    [a, b] = [randInt(1, 4), randInt(2, 9)];
    [c, d] = [randInt(1, 5), randInt(2, 9)];
  } while (a >= b || c >= d || gcd(a, b) !== 1 || gcd(c, d) !== 1 || b === d || a === c || a * d === c * b || b * d / gcd(b, d) > 45);
  const L = b * d / gcd(b, d), A = a * L / b, C = c * L / d, first = A > C;
  const [things, one, two, unit, strong] = drink
    ? [["Jug A", "Jug B"], "cordial", "water", "cups", "tastes stronger"]
    : [["Green A", "Green B"], "blue", "yellow", "litres", "is a bluer green"];
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "compare-ratios",
    marks: 2,
    prompt: `${things[0]} is ${one} to ${two} ${ratio2(a, b)}. ${things[1]} is ${one} to ${two} ${ratio2(c, d)}. Which one ${strong}? Show how you know.`,
    answer: things[first ? 0 : 1],
    working: [
      `Use the same amount of ${two} in both: ${L} ${unit}.`,
      `${things[0]}: ${ratio2(a, b)} = ${ratio2(A, L)}. ${things[1]}: ${ratio2(c, d)} = ${ratio2(C, L)}.`,
      `${Math.max(A, C)} is more ${one} than ${Math.min(A, C)}, so it is ${things[first ? 0 : 1]}.`
    ],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["ratios rates", "compare-ratios", "reasoning"]
  });
}

function ratioFromFractionQuestion() {
  const [one, two, all, where] = choice([
    ["goats", "sheep", "animals", "On a farm"],
    ["juniors", "seniors", "members", "In a swimming club"],
    ["red beads", "blue beads", "beads", "In a box"],
    ["novels", "comics", "books", "On a shelf"]
  ]);
  if (Math.random() < 0.4) {
    let p, q;
    do { q = randInt(2, 8); p = q + randInt(1, 4); } while (gcd(p, q) !== 1 || p > 2 * q + 1);
    const whole = Math.floor(p / q), rest = p - whole * q;
    return ratiosRatesQuestion({
      type: "ratio-from-fraction",
      marks: 1,
      prompt: `${where}, there are ${rest ? `${whole}${frac(rest, q)}` : whole} times as many ${one} as ${two}. Write the ratio of ${one} to ${two} in simplest form.`,
      answer: ratio2(p, q),
      mcDistractors: [ratio2(q, p), ratio2(p, p + q), ratio2(p + q, q)],
      working: [`For every ${q} ${two} there are ${p} ${one}.`, `${capitaliseFirst(one)} to ${two} is ${ratio2(p, q)}.`],
      space: SPACE_SIZES.SMALL
    });
  }
  let n, d;
  do { d = randInt(3, 12); n = randInt(1, d - 1); } while (gcd(n, d) !== 1 || 2 * n === d);
  return ratiosRatesQuestion({
    type: "ratio-from-fraction",
    marks: 1,
    prompt: `${where}, ${frac(n, d)} of the ${all} are ${one}. The rest are ${two}. Write the ratio of ${one} to ${two}.`,
    answer: ratio2(n, d - n),
    mcDistractors: [ratio2(d - n, n), ratio2(n, d), ratio2(d, n)],
    working: [`Think of ${d} equal parts, with ${n} for the ${one}.`, `That leaves ${d} − ${n} = ${d - n} for the ${two}.`, `${capitaliseFirst(one)} to ${two} is ${ratio2(n, d - n)}.`],
    space: SPACE_SIZES.SMALL
  });
}

function ratioDifferenceQuestion() {
  const [a, b] = twoInRatio(7, 9), hi = Math.max(a, b), lo = Math.min(a, b), diff = hi - lo;
  const part = choice([4, 5, 6, 8, 9, 10, 12, 15]);
  const askTotal = Math.random() < 0.4;
  const P = shuffle(["Ava", "Ben", "Mia", "Leo", "Zoe", "Sam"]).slice(0, 2);
  const moneyKind = Math.random() < 0.55;
  const [one, two] = moneyKind ? P : choice([["goats", "sheep"], ["juniors", "seniors"], ["red beads", "blue beads"], ["cars", "bikes"]]);
  const v = n => moneyKind ? money(n) : String(n), big = a > b ? one : two, small = a > b ? two : one;
  const prompt = moneyKind
    ? `${one} and ${two} share some money in the ratio ${ratio2(a, b)}. ${big} gets ${money(diff * part)} more than ${small}. ${askTotal ? "How much money is there altogether?" : `How much does ${small} get?`}`
    : `The ratio of ${one} to ${two} is ${ratio2(a, b)}. There are ${diff * part} more ${big} than ${small}. ${askTotal ? `How many ${one} and ${two} are there altogether?` : `How many ${small} are there?`}`;
  const ans = askTotal ? (a + b) * part : lo * part;
  return ratiosRatesQuestion({
    type: "ratio-difference",
    marks: 2,
    prompt,
    answer: v(ans),
    working: [
      `The difference is ${hi} − ${lo} = ${diff} ${diff === 1 ? "part" : "parts"}.`,
      diff === 1 ? `1 part = ${v(part)}.` : `1 part = ${v(diff * part)} ÷ ${diff} = ${v(part)}.`,
      askTotal ? `Altogether = ${a + b} × ${v(part)} = ${v(ans)}.` : `${capitaliseFirst(small)}: ${lo} × ${v(part)} = ${v(ans)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function mixInRatioQuestion() {
  const [one, two, unit] = choice([["cement", "sand", "buckets"], ["cordial", "water", "cups"], ["blue paint", "yellow paint", "litres"], ["oil", "vinegar", "spoonfuls"]]);
  let a, b, k, have;
  do {
    [a, b] = twoInRatio(4, 7);
    k = randInt(2, 6);
    have = randInt(1, b * k - 1);
  } while (a >= b || b * k - have < 2 || have === a * k || have < 2);
  const name = t => t.replace(" paint", "");
  if (Math.random() < 0.6) {
    return ratiosRatesQuestion({
      type: "mix-in-ratio",
      marks: 2,
      prompt: `A mix needs ${one} and ${two} in the ratio ${ratio2(a, b)}. You have ${a * k} ${unit} of ${one} and ${have} ${unit} of ${two}, and you use all of the ${one}. How many more ${unit} of ${two} do you need?`,
      answer: `${b * k - have} ${unit}`,
      working: [
        a === 1 ? `1 part of ${one} is ${k} ${unit}.` : `${a} parts of ${one} is ${a * k} ${unit}, so 1 part = ${a * k} ÷ ${a} = ${k} ${unit}.`,
        `${capitaliseFirst(name(two))} needed = ${b} × ${k} = ${b * k} ${unit}.`,
        `${b * k} − ${have} = ${b * k - have} ${unit} more.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }
  /* what runs out first: the other one has at least one more part than it can use */
  const more = randInt(1, 3), oneFirst = Math.random() < 0.5, A = a * (oneFirst ? k : k + more), B = b * (oneFirst ? k + more : k);
  return ratiosRatesQuestion({
    type: "mix-in-ratio",
    marks: 3,
    prompt: `A mix needs ${one} and ${two} in the ratio ${ratio2(a, b)}. You have ${A} ${unit} of ${one} and ${B} ${unit} of ${two}. What is the most you can make?`,
    answer: `${(a + b) * k} ${unit}`,
    working: [
      `${capitaliseFirst(name(one))}: ${A} ÷ ${a} = ${A / a} ${unit} in each part. ${capitaliseFirst(name(two))}: ${B} ÷ ${b} = ${B / b} ${unit} in each part.`,
      `The ${oneFirst ? one : two} runs out first, so 1 part = ${k} ${unit}.`,
      `Altogether = ${a + b} × ${k} = ${(a + b) * k} ${unit}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function findTheScaleQuestion() {
  const map = Math.random() < 0.5;
  const cm = map ? choice([2, 3, 4, 5, 6, 8]) : choice([3, 4, 5, 6, 8, 9, 12]);
  const scale = map ? choice([10000, 20000, 25000, 50000, 100000]) : choice([20, 50, 100, 200, 500]);
  const real = cm * scale, km = real >= 100000 && real % 10000 === 0;
  const told = km ? `${cleanNumber(real / 100000)} km` : `${cleanNumber(real / 100)} m`;
  const [thing, drawing] = map ? [choice(["A bike path", "A river", "A fire trail", "A road"]), "map"] : [choice(["A hallway", "A classroom", "A garden bed", "A shed"]), "plan"];
  const big = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, n >= 10000 ? " " : "");
  return ratiosRatesQuestion({
    type: "find-the-scale",
    marks: 2,
    prompt: `${thing} is ${told} long. It is ${cm} cm long on a ${drawing}. What is the scale of the ${drawing}? Write it as 1 : ____.`,
    answer: `1 : ${big(scale)}`,
    working: [
      `Use centimetres for both: ${told} = ${big(real)} cm.`,
      `1 cm on the ${drawing} is ${big(real)} ÷ ${cm} = ${big(scale)} cm.`,
      `The scale is 1 : ${big(scale)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

// ── Added 28 December 2026: rates ──

/* three comparisons; at least one of each kind */
function ratioOrRateQuestion() {
  const RATIO = [
    () => `${choice([2, 3, 4])} cups of rice to ${choice([5, 7, 9])} cups of water`,
    () => `${choice([12, 14, 16])} girls to ${choice([11, 13, 15])} boys`,
    () => `${choice([3, 5])} blue tiles to ${choice([4, 8])} white tiles`,
    () => `${choice([20, 30, 40])} cm of ribbon to ${choice([50, 70, 90])} cm of string`,
    () => `${choice([2, 3])} L of red paint to ${choice([5, 7])} L of white paint`
  ];
  const RATE = [
    () => `$${choice([12, 15, 18])} for 3 kg of apples`,
    () => `${choice([150, 180, 240])} km in 3 hours`,
    () => `${choice([40, 48, 60])} L in 4 minutes`,
    () => `$${choice([50, 75, 100])} for 2 hours of work`,
    () => `${choice([80, 90, 100])} words in 2 minutes`
  ];
  const kinds = shuffle(choice([["rate", "ratio", "ratio"], ["rate", "rate", "ratio"]]));
  const A = shuffle(RATIO), B = shuffle(RATE);
  const lines = kinds.map((k, i) => (k === "ratio" ? A : B)[i]());
  const say = v => v.join(", ");
  const swap = i => kinds.map((k, j) => (j === i ? (k === "rate" ? "ratio" : "rate") : k));
  return ratiosRatesQuestion({
    type: "ratio-or-rate",
    marks: 1,
    prompt: `Is each one a ratio or a rate? Write them in order.\n${lines.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
    answer: say(kinds),
    working: kinds.map((k, i) => `${i + 1}. ${k === "ratio" ? "The same kind of amount in both places, so it is a ratio." : "Two different units, so it is a rate."}`),
    space: SPACE_SIZES.SMALL,
    mcDistractors: [0, 1, 2].map(i => say(swap(i)))
  });
}

/* what goes with 1 of each: one pair, two questions, two answers */
function bothUnitRatesQuestion() {
  const PAIRS = [[2, 5], [4, 5], [5, 4], [2, 8], [4, 10], [8, 10], [5, 2], [10, 4], [4, 20], [5, 20], [2, 20], [10, 25], [4, 2], [10, 8]];
  const made = choice([
    () => {
      const [n, d] = choice(PAIRS);
      const [thing, per] = choice([["kg of potatoes", "kg"], ["m of ribbon", "m"], ["L of juice", "L"]]);
      return {
        told: `${n} ${thing} cost $${d}.`,
        a: [`How much does 1 ${per} cost?`, money(d / n), `$${d} ÷ ${n} = ${money(d / n)}`],
        b: [`How much does $1 buy?`, `${cleanNumber(n / d)} ${per}`, `${n} ÷ ${d} = ${cleanNumber(n / d)} ${per}`]
      };
    },
    () => {
      const [t, l] = choice([[2, 5], [4, 10], [5, 20], [2, 20], [5, 25], [4, 20], [2, 8], [10, 40]]);
      return {
        told: `A tap fills ${l} L in ${t} minutes.`,
        a: [`How many litres does it fill in 1 minute?`, `${cleanNumber(l / t)} L`, `${l} ÷ ${t} = ${cleanNumber(l / t)} L`],
        b: [`How long does it take to fill 1 L?`, `${cleanNumber(t / l)} minutes`, `${t} ÷ ${l} = ${cleanNumber(t / l)} minutes`]
      };
    }
  ])();
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "both-unit-rates",
    marks: 2,
    prompt: made.told,
    subparts: [
      { label: "(a)", prompt: made.a[0], marks: 1, answer: made.a[1], working: [`${made.a[2]}.`] },
      { label: "(b)", prompt: made.b[0], marks: 1, answer: made.b[1], working: [`${made.b[2]}.`] }
    ],
    answer: `(a) ${made.a[1]}; (b) ${made.b[1]}`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["ratios rates", "both-unit-rates"]
  });
}

/* the same choice, by the cost of 100 g or by what $1 buys: exact both times */
function bestBuyTwoWaysQuestion() {
  const [thing, unit] = choice([["muesli", "g"], ["rice crackers", "g"], ["juice", "mL"], ["shampoo", "mL"]]);
  const dollar = Math.random() < 0.5;
  let A, B;
  if (dollar) {
    const each = shuffle([80, 100, 120, 125, 150, 160, 200, 250]).slice(0, 2);
    const cost = shuffle([2, 3, 4, 5, 6]).slice(0, 2);
    [A, B] = each.map((g, i) => ({ n: g * cost[i], d: cost[i], r: g }));
  } else {
    const n = shuffle([200, 300, 400, 500, 600, 800]).slice(0, 2);
    const c = shuffle([60, 70, 75, 80, 90, 110, 120, 140]).slice(0, 2);
    [A, B] = n.map((g, i) => ({ n: g, d: g * c[i] / 10000, r: c[i] / 100 }));
  }
  if (A.n === B.n || A.d === B.d) return bestBuyTwoWaysQuestion();
  const show = x => (Number.isInteger(x) ? `$${x}` : money(x));
  const first = dollar ? A.r > B.r : A.r < B.r;
  const say = x => (dollar ? `${x.r} ${unit}` : money(x.r));
  const line = x => (dollar ? `${x.n} ÷ ${x.d} = ${x.r}` : `${show(x.d)} ÷ ${x.n / 100} = ${money(x.r)}`);
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "best-buy-two-ways",
    marks: 3,
    prompt: `Pack A is ${A.n} ${unit} of ${thing} for ${show(A.d)}. Pack B is ${B.n} ${unit} of the same ${thing} for ${show(B.d)}.`,
    subparts: [
      { label: "(a)", prompt: dollar ? `How many ${unit === "g" ? "grams" : "millilitres"} does $1 buy, for each pack?` : `How much does 100 ${unit} cost, for each pack?`, marks: 2, answer: `A: ${say(A)}, B: ${say(B)}`, working: [`A: ${line(A)}. B: ${line(B)}.`] },
      { label: "(b)", prompt: "Which pack is the better buy? Give a reason.", marks: 1, answer: `Pack ${first ? "A" : "B"}`, working: [dollar ? "It gives more for each dollar." : `It costs less for the same 100 ${unit}.`] }
    ],
    answer: `(a) A: ${say(A)}, B: ${say(B)}; (b) Pack ${first ? "A" : "B"}`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["ratios rates", "best-buy-two-ways", "reasoning"]
  });
}

/* neither the amount nor the time is the same, so both need a rate */
function compareRatesQuestion() {
  const CTX = [
    { r: [40, 45, 50, 55, 60, 65], t: [2, 3, 4, 5], names: ["Mia", "Tom"], say: (w, n, t) => `${w} types ${n} words in ${t} minutes.`, ask: "Who types faster?", unit: "words/min" },
    { r: [12, 14, 15, 16, 18, 20], t: [2, 3, 4, 5], names: ["Ava", "Leo"], say: (w, n, t) => `${w} rides ${n} km in ${t} hours.`, ask: "Who rides faster?", unit: "km/h" },
    { r: [6, 8, 9, 10, 12, 15], t: [3, 4, 5, 6, 8], names: ["Tap A", "Tap B"], say: (w, n, t) => `${w} fills ${n} L in ${t} minutes.`, ask: "Which tap is faster?", unit: "L/min" },
    { r: [20, 24, 25, 30, 32, 36], t: [2, 3, 4, 5], names: ["Printer A", "Printer B"], say: (w, n, t) => `${w} prints ${n} pages in ${t} minutes.`, ask: "Which printer is faster?", unit: "pages/min" }
  ];
  const c = choice(CTX);
  let r, t;
  do { r = shuffle(c.r).slice(0, 2); t = shuffle(c.t).slice(0, 2); } while (r[0] * t[0] === r[1] * t[1]);
  const i = r[0] > r[1] ? 0 : 1;
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "compare-rates",
    marks: 2,
    prompt: `${c.say(c.names[0], r[0] * t[0], t[0])} ${c.say(c.names[1], r[1] * t[1], t[1])} ${c.ask} Show how you know.`,
    answer: c.names[i],
    working: [
      `${c.names[0]}: ${r[0] * t[0]} ÷ ${t[0]} = ${r[0]} ${c.unit}.`,
      `${c.names[1]}: ${r[1] * t[1]} ÷ ${t[1]} = ${r[1]} ${c.unit}.`,
      `${r[i]} is more than ${r[1 - i]}, and both are for 1 ${c.unit.endsWith("/h") ? "hour" : "minute"}, so it is ${c.names[i]}.`
    ],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["ratios rates", "compare-rates", "reasoning"]
  });
}

/* a charge to start with means that twice as far isn't twice the cost */
function doesTheRateWorkQuestion() {
  const [start, each] = [choice([3, 4, 5, 6, 8, 10]), choice([2, 3, 4, 5])];
  const [n, k] = [choice([4, 5, 6, 10]), choice([2, 3])];
  const c = choice([
    { told: `A taxi charges $${start} to start and then $${each} for each kilometre.`, one: "km", costs: m => `A trip of ${m} km costs`, thing: "kilometre" },
    { told: `A bowling alley charges $${start} for shoes and then $${each} for each game.`, one: "games", costs: m => `${m} games cost`, thing: "game" },
    { told: `A bike shop charges $${start} for a helmet and then $${each} for each hour.`, one: "hours", costs: m => `A bike for ${m} hours costs`, thing: "hour" }
  ]);
  const at = m => start + each * m;
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "does-the-rate-work",
    marks: 2,
    prompt: `${c.told} ${c.costs(n)} $${at(n)}. Sam says that ${n * k} ${c.one} must cost ${k} × $${at(n)} = $${k * at(n)}. Is Sam right? Explain.`,
    answer: `No, it costs $${at(n * k)}`,
    working: [
      `Only the $${each} for each ${c.thing} grows. The $${start} is paid once, not ${k === 2 ? "twice" : "three times"}.`,
      `${each} × ${n * k} = ${each * n * k}, and ${each * n * k} + ${start} = ${at(n * k)}, so it costs $${at(n * k)}.`
    ],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["ratios rates", "does-the-rate-work", "reasoning"]
  });
}

function multiPartRatioQuestion() {
  // Recipe scaling.
  const [flour, sugar] = choice([[2, 1], [3, 1], [4, 1], [3, 2], [5, 2]]);     // cups per batch
  const batchServes = choice([4, 6]);
  const wantServes = batchServes * choice([2, 3]);
  const factor = wantServes / batchServes;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-ratio",
    marks: 3,
    prompt: `A muffin recipe for ${batchServes} muffins uses flour and sugar in the ratio ${flour}:${sugar} (in cups).`,
    subparts: [
      { label: "(a)", prompt: `How many cups of flour and sugar are used in total for one batch?`, marks: 1, answer: `${flour + sugar} cups`, working: [`${flour} + ${sugar} = ${flour + sugar} cups.`] },
      { label: "(b)", prompt: `You want to make ${wantServes} muffins. By what factor must you scale the recipe?`, marks: 1, answer: `× ${factor}`, working: [`${wantServes} ÷ ${batchServes} = ${factor}.`] },
      { label: "(c)", prompt: `How many cups of flour are needed for ${wantServes} muffins?`, marks: 1, answer: `${flour * factor} cups`, working: [`${flour} × ${factor} = ${flour * factor} cups.`] }
    ],
    answer: `(a) ${flour + sugar} cups; (b) × ${factor}; (c) ${flour * factor} cups`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["ratios rates", "multi-part", "real-world"]
  });
}

const GENERATORS = {
  "simplify-ratios": simplifyRatiosQuestion,
  "ratio-as-fraction": ratioAsFractionQuestion,
  "equivalent-ratios": equivalentRatiosQuestion,
  "unitary-ratio-method": unitaryRatioMethodQuestion,
  "divide-in-ratio": divideInRatioQuestion,
  "divide-in-ratio-bar": divideInRatioBarQuestion,
  "scale-drawings": scaleDrawingsQuestion,
  "rate-double-number-line": rateDoubleNumberLineQuestion,
  "real-life-ratio-problems": realLifeRatioProblemsQuestion,
  "simplify-rates": simplifyRatesQuestion,
  "convert-rates": convertRatesQuestion,
  "rate-problems": rateProblemsQuestion,
  "best-buy-rates": bestBuyRatesQuestion,
  "speed-distance-time": speedDistanceTimeQuestion,
  "distance-time-read": distanceTimeReadQuestion,
  "distance-time-speed": distanceTimeSpeedQuestion,
  "distance-time-interpret": distanceTimeInterpretQuestion,
  "distance-time-construct": distanceTimeConstructQuestion,
  "error-spot-ratio": errorSpotRatioQuestion,
  "true-false-ratio": trueFalseRatioQuestion,
  "multi-part-ratio": multiPartRatioQuestion,
  "compare-ratios": compareRatiosQuestion,
  "ratio-from-fraction": ratioFromFractionQuestion,
  "ratio-difference": ratioDifferenceQuestion,
  "mix-in-ratio": mixInRatioQuestion,
  "find-the-scale": findTheScaleQuestion,
  "ratio-or-rate": ratioOrRateQuestion,
  "both-unit-rates": bothUnitRatesQuestion,
  "best-buy-two-ways": bestBuyTwoWaysQuestion,
  "compare-rates": compareRatesQuestion,
  "does-the-rate-work": doesTheRateWorkQuestion
};

export function getRatiosRatesQuestionTypes() {
  return TYPE_LIST.slice();
}

export function generateRatiosRatesQuestions({ count = 8, allowedTypes = null } = {}) {
  const typeIds = Array.isArray(allowedTypes) && allowedTypes.length
    ? allowedTypes.filter(id => GENERATORS[id])
    : TYPE_LIST.map(t => t.id);

  const plan = makeBalancedPlan(typeIds, count);
  return plan.map(type => GENERATORS[type]()).map(attachQuestionTranslations);
}
