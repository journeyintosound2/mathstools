/*
  Mills Maths Tools — Stage 4 Question Bank: Probability, added types
  --------------------------------------------------------------------
  question-banks/probability/extra-types.js   (28 December 2026)

  Six more types for MA4-PRO-C-01, to go with the teaching tools Are You In?,
  Which Bag?, Everyone Else and Count It or Try It?:
    fair-or-biased · combine-results · random-numbers (chance experiments)
    complement-forms · complementary-or-not · table-could-be-right
    (complementary events, and probabilities that share 1)

  index.js spreads EXTRA_TYPES into its list and EXTRA_GENERATORS into its
  generators. tools/stage4-probability.mjs works every answer out again.
*/

import { SPACE_SIZES, randInt, choice, shuffle, makeQuestion, fmt, frac, gcd } from "../_shared/bank-helpers.js";

const q = spec => makeQuestion("Probability", spec);
const plain = s => String(s).replace(/\[\[frac:(\d+):(\d+)\]\]/g, "$1/$2");

export const EXTRA_TYPES = [
  { id: "fair-or-biased", label: "Fair or biased?" },
  { id: "combine-results", label: "Combine the results of several groups" },
  { id: "random-numbers", label: "Random numbers on a calculator" },
  { id: "complement-forms", label: "A complement in another form" },
  { id: "complementary-or-not", label: "Are the events complementary?" },
  { id: "table-could-be-right", label: "Could these be the probabilities?" }
];

/* Rolls of a die: near what we expect, far from it, or too few to say. */
function fairOrBiasedQuestion() {
  const kind = choice(["fair", "biased", "few"]);
  const n = kind === "few" ? 12 : choice([60, 120]);
  const e = n / 6;
  let f; let t = 0; let good;
  do {
    f = [0, 0, 0, 0, 0, 0];
    const b = randInt(0, 5);
    for (let i = 0; i < n; i++) f[kind === "biased" && Math.random() < 0.35 ? b : randInt(0, 5)]++;
    const hi = Math.max(...f); const lo = Math.min(...f);
    good = kind === "fair" ? hi <= e * 1.4 && lo >= e * 0.6 : kind === "biased" ? hi >= e * 2.3 && f.filter(v => v > e * 1.5).length === 1 : hi === 4 || hi === 5;
  } while (!good && ++t < 5000);
  const hi = Math.max(...f); const face = f.indexOf(hi) + 1;
  const say = kind === "fair" ? `It looks fair: every number came up close to ${e} times, and a fair die doesn’t give exactly ${e} of each`
    : kind === "biased" ? `It looks biased: ${face} came up ${hi} times, far more than ${e}`
    : `We can’t tell yet: with only 12 rolls, luck can easily give ${hi} of one number. Roll it many more times`;
  return q({
    type: "fair-or-biased", marks: 2,
    prompt: `A die is rolled ${n} times. How many times would you expect each number from a fair die? Do the results suggest that this die is fair, that it is biased, or that you can’t tell yet? Give a reason.`,
    table: { headerRow: true, rows: [["Number", "1", "2", "3", "4", "5", "6"], ["Times", ...f.map(String)]] },
    answer: `${e} of each. ${say}.`,
    working: [`Expected: ${n} ÷ 6 = ${e} of each number`, `${say}.`],
    space: SPACE_SIZES.MEDIUM,
    tags: ["probability", "fair", "biased", "observed", kind]
  });
}

/* Groups of different sizes: use every drop, don't average the shares. */
function combineResultsQuestion() {
  for (;;) {
    const g = choice([3, 4]);
    const N = Array.from({ length: g }, () => choice([10, 20, 40, 50]));
    const p = randInt(4, 7) / 10;
    const k = N.map(v => Math.max(1, Math.min(v - 1, Math.round(v * p) + randInt(-Math.ceil(v / 10), Math.ceil(v / 10)))));
    const n = N.reduce((a, b) => a + b, 0); const s = k.reduce((a, b) => a + b, 0);
    const mean = k.reduce((a, v, i) => a + v / N[i], 0) / g;
    if (new Set(N).size < 2 || (s * 100) % n || Math.abs(mean - s / n) < 0.015) continue;
    return q({
      type: "combine-results", marks: 2,
      prompt: `${g === 3 ? "Three" : "Four"} groups drop the same paper cup and count how often it lands on its side. Use all of the drops to estimate the probability that it lands on its side. Write your answer as a decimal.`,
      table: { headerRow: true, rows: [["Group", ...N.map((_, i) => String(i + 1))], ["On its side", ...k.map(String)], ["Drops", ...N.map(String)]] },
      answer: fmt(s / n, 2),
      working: [`On its side: ${k.join(" + ")} = ${s}`, `Drops: ${N.join(" + ")} = ${n}`, `${s} ÷ ${n} = ${fmt(s / n, 2)}`],
      space: SPACE_SIZES.MEDIUM,
      tags: ["probability", "observed", "relative frequency"]
    });
  }
}

/* RanInt#(1, n): how many numbers can come up, and how many of them win? */
function randomNumbersQuestion() {
  const ask = choice(["win", "win", "chance", "zero"]);
  if (ask === "zero") {
    const m = choice([5, 9, 10, 12, 20]);
    return q({
      type: "random-numbers", marks: 1,
      prompt: `On a calculator, RanInt#(0, ${m}) gives a random whole number from 0 to ${m}. How many different numbers can it give?`,
      answer: String(m + 1),
      working: [`1 to ${m} is ${m} numbers, and 0 is one more.`, `${m} + 1 = ${m + 1}`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [String(m), String(m - 1), String(m + 2)],
      tags: ["probability", "random numbers", "sample space"]
    });
  }
  const hi = choice([10, 20, 25, 50, 100]); const w = randInt(2, Math.floor(hi * 0.9));
  if (ask === "chance") return q({
    type: "random-numbers", marks: 1,
    prompt: `RanInt#(1, ${hi}) gives a random whole number from 1 to ${hi}, and every number is equally likely. You win with the numbers 1 to ${w}. What is the probability of a win?`,
    answer: frac(w, hi),
    working: [`${w} of the ${hi} numbers win.`, `P(win) = ${w}/${hi}${gcd(w, hi) > 1 ? ` = ${plain(frac(w, hi))}` : ""}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [...new Set([frac(hi - w, hi), frac(1, hi), frac(w + 1, hi), frac(w - 1, hi), frac(1, w)])].filter(x => x !== frac(w, hi)).slice(0, 4),
    tags: ["probability", "random numbers"]
  });
  const p = Math.random() < 0.5 ? fmt(w / hi, 2) : `${fmt(w / hi * 100, 0)}%`;
  return q({
    type: "random-numbers", marks: 1,
    prompt: `RanInt#(1, ${hi}) gives a random whole number from 1 to ${hi}, and every number is equally likely. You want the probability of a win to be ${p}, so you win with 1, 2, 3 and so on. What is the last number that wins?`,
    answer: String(w),
    working: [`${p} of ${hi} numbers = ${w} numbers`, `Win with 1 to ${w}.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [...new Set([String(hi - w), String(w + 1), String(w - 1), String(w + 2)])].filter(x => x !== String(w)).slice(0, 4),
    tags: ["probability", "random numbers"]
  });
}

function complementFormsQuestion() {
  const d = choice([4, 5, 10, 20, 25]);
  let n; do n = randInt(1, d - 1); while (gcd(n, d) > 1);
  const show = (a, form) => form === "fraction" ? frac(a, d) : form === "decimal" ? fmt(a / d, 2) : `${fmt(a / d * 100, 0)}%`;
  const from = choice(["fraction", "decimal", "percentage"]);
  const to = choice(["fraction", "decimal", "percentage"].filter(x => x !== from));
  const [ev, no] = choice([["a train is on time", "a train is not on time"], ["a kick is a goal", "a kick is not a goal"], ["it rains tomorrow", "it does not rain tomorrow"], ["a ticket wins a prize", "a ticket does not win a prize"]]);
  const right = show(d - n, to);
  const wrong = [show(n, to), show(d - n > 1 ? d - n - 1 : d - n + 1, to), show(Math.max(1, n - 1), to), show(Math.min(d - 1, n + 1), to), show(1, to), show(d - 1, to), show(Math.floor(d / 2), to)];
  return q({
    type: "complement-forms", marks: 1,
    prompt: `The probability that ${ev} is ${show(n, from)}. Write the probability that ${no} as a ${to}.`,
    answer: right,
    working: ["The two probabilities make 1.", `${from === "percentage" ? "100%" : "1"} − ${plain(show(n, from))} = ${plain(show(d - n, from))} = ${plain(right)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [...new Set(wrong)].filter(x => x !== right).slice(0, 4),
    tags: ["probability", "complement", to]
  });
}

/* Everybody is in exactly one of two complementary events. */
function complementaryOrNotQuestion() {
  const k = randInt(5, 14); const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const [a, b, why] = choice([
    [`more than ${k}`, `${k} or less`, ""], [`at least ${k}`, `less than ${k}`, ""], [`at most ${k}`, `more than ${k}`, ""], ["odd", "even", ""],
    [`more than ${k}`, `less than ${k}`, `${k} is in neither of them`], [`at least ${k}`, `at most ${k}`, `${k} is in both of them`], ["prime", "odd", "3 is in both of them, and 4 is in neither"],
    ["a multiple of 2", "a multiple of 3", "6 is in both of them, and 1 is in neither"], ["less than 10", "more than 15", "12 is in neither of them"]
  ]);
  const ans = why ? `No: ${why}.` : "Yes: every number from 1 to 20 is in exactly one of them.";
  return q({
    type: "complementary-or-not", marks: 2,
    prompt: `One number is picked at random from 1 to 20. Event A is “${a}” and event B is “${b}”. Are A and B complementary? Give a reason.`,
    answer: ans,
    working: ["For complementary events, every outcome is in exactly one of the two.", why ? `${cap(why)}.` : ans.slice(5).replace(/^./, c => c.toUpperCase())],
    space: SPACE_SIZES.MEDIUM,
    tags: ["probability", "complementary events", "reasoning", why ? "not complementary" : "complementary"]
  });
}

function tableCouldBeRightQuestion() {
  const kind = choice(["right", "over", "under", "big"]);
  const W = choice([["Win", "Draw", "Lose"], ["Early", "On time", "Late"], ["Red", "Blue", "Green"], ["Sunny", "Cloudy", "Wet"]]);
  for (;;) {
    let a = randInt(2, 14) * 5; let b = randInt(1, 12) * 5; let c = 100 - a - b;
    if (c < 5) continue;
    if (kind === "over") c += choice([5, 10, 15]);
    if (kind === "under") c -= choice([5, 10, 15]);
    if (c < 5) continue;
    if (kind === "big") { a = choice([110, 120, 150]); b = 15; c = 10; }
    const pct = Math.random() < 0.4; const f = v => pct ? `${v}%` : fmt(v / 100, 2); const one = pct ? "100%" : "1";
    const L = kind === "big" ? shuffle([a, b, c]) : [a, b, c]; const s = L.reduce((x, y) => x + y, 0);
    const ans = kind === "right" ? `Yes: each one is from 0 to ${one}, and together they make ${one}.` : kind === "big" ? `No: ${f(a)} is more than ${one}, and a probability can’t be more than ${one}.` : `No: together they make ${f(s)}, not ${one}.`;
    return q({
      type: "table-could-be-right", marks: 2,
      prompt: "One of these always happens, and never two at once. Could these be their probabilities? Give a reason.",
      table: { headerRow: true, rows: [["Result", ...W], ["Probability", ...L.map(f)]] },
      answer: ans,
      working: kind === "big" ? [`Each probability has to be from 0 to ${one}.`, `${f(a)} is more than ${one}.`] : [`${L.map(f).join(" + ")} = ${f(s)}`, `Together they have to make exactly ${one}.`],
      space: SPACE_SIZES.MEDIUM,
      tags: ["probability", "sum to 1", "reasoning", kind]
    });
  }
}

export const EXTRA_GENERATORS = {
  "fair-or-biased": fairOrBiasedQuestion,
  "combine-results": combineResultsQuestion,
  "random-numbers": randomNumbersQuestion,
  "complement-forms": complementFormsQuestion,
  "complementary-or-not": complementaryOrNotQuestion,
  "table-could-be-right": tableCouldBeRightQuestion
};
