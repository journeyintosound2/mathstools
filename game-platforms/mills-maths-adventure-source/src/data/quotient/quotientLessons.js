/**
 * THE QUOTIENT TEMPLE'S TEACHING (2026-12-13) — explicit instruction before
 * any clock: I do (the slides), we do (guided items with the fact family
 * showing and a hint), you do (items on their own, no clock).
 *
 *   SEAL_LESSON   the Seal of Inverses — once, before station 1 (replayable
 *                 in the Scribes' Library): one array read three ways, both
 *                 meanings of division (grouping + sharing), the fact family,
 *                 the words (dividend ÷ divisor = quotient, and the fraction
 *                 bar), then "think multiplication".
 *   SCROLLS       one Strategy Scroll per family (Ms. Mahoney's, in the
 *                 Library; also from every station card): the family's quick
 *                 ways, why they work, and three try-its.
 *
 * PURE data — the cards draw each slide's `visual` (ui/quotient/QuotientTeach.jsx).
 * Visual types: array {rows, cols, mode} · triangle {top, a, b} · family {top, a, b}
 * · digits {from, to} · chain {steps, label} · nines · flips {d} · split {p, d, a, b}
 * · words {top, a, b}.
 */
import { divFact, divQuestion } from "./quotientTables.js";

export const SEAL_HOST = "Alby";

export const SEAL_LESSON = {
  id: "seal",
  title: "The Seal of Inverses",
  host: SEAL_HOST,
  slides: [
    {
      title: "The secret of the Quotient Seal",
      lines: ["Every division fact is hiding inside a times-table fact you already know.", "Here are 56 dots in 7 rows of 8."],
      visual: { type: "array", rows: 7, cols: 8, mode: "plain" },
    },
    {
      title: "Read it as times",
      lines: ["7 rows of 8 dots: 7 × 8 = 56.", "Turn it sideways and it's 8 rows of 7: 8 × 7 = 56. Same dots!"],
      visual: { type: "array", rows: 7, cols: 8, mode: "rows" },
    },
    {
      title: "How many 8s make 56?",
      lines: ["Each row has 8 dots. Count the rows: there are 7.", "So 56 ÷ 8 = 7. Division can mean \"how many groups?\""],
      visual: { type: "array", rows: 7, cols: 8, mode: "groups" },
    },
    {
      title: "Share 56 into 7 rows",
      lines: ["Share 56 dots into 7 equal rows: each row gets 8.", "So 56 ÷ 7 = 8. Division can also mean \"how many in each share?\""],
      visual: { type: "array", rows: 7, cols: 8, mode: "share" },
    },
    {
      title: "One fact family",
      lines: ["One array, four facts. They're a family: 56 on top, 7 and 8 underneath.", "Know one, and you know all four."],
      visual: { type: "family", top: 56, a: 7, b: 8 },
    },
    {
      title: "The words",
      lines: ["56 ÷ 7 = 8: 56 is the dividend, 7 is the divisor and 8 is the QUOTIENT.", "Division can also be written as a fraction: 56/7 means 56 ÷ 7."],
      visual: { type: "words", top: 56, a: 7, b: 8 },
    },
    {
      title: "Think multiplication",
      lines: ["To find 56 ÷ 7, ask yourself: 7 × what = 56?", "You know 7 × 8 = 56 — so 56 ÷ 7 = 8. That's the secret of the whole temple."],
      visual: { type: "triangle", top: 56, a: 7, b: 8, ask: true },
    },
  ],
  // We do — the fact family showing, a hint one tap away.
  guided: [divFact(6, 3), divFact(10, 7), divFact(5, 8)].map((f) => ({ ...divQuestion(f, "mf"), triangle: true })),
  // You do — twelve missing factors from the Anchors, no clock (a baseline).
  practice: (rand = Math.random) => {
    const out = [];
    for (const d of [10, 5, 11]) {
      const qs = [2, 3, 4, 5, 6, 7, 8, 9, 12].sort(() => rand() - 0.5).slice(0, 4);
      for (const q of qs) out.push(divQuestion(divFact(d, q), "mf"));
    }
    return out.sort(() => rand() - 0.5);
  },
};

const tryIts = (pairs) => pairs.map(([d, q]) => divQuestion(divFact(d, q), "div"));

export const SCROLLS = [
  {
    id: "anchors", family: "anchors", title: "The Anchors' Scroll", host: "Ms. Mahoney",
    slides: [
      {
        title: "÷ 10: the digits move",
        lines: ["Dividing by 10 moves every digit one place to the right.", "70 ÷ 10 = 7 · 120 ÷ 10 = 12."],
        visual: { type: "digits", from: 70, to: 7 },
      },
      {
        title: "÷ 5: double it, then ÷ 10",
        lines: ["5 is half of 10, so double the number, then divide by 10.", "35 → 70 → 7, so 35 ÷ 5 = 7."],
        visual: { type: "chain", steps: [35, 70, 7], labels: ["double", "÷ 10"] },
      },
      {
        title: "÷ 11: the repeated digit",
        lines: ["11 × 7 = 77 — the digit repeats! So 77 ÷ 11 = 7.", "Learn the last three by heart: 110 ÷ 11 = 10, 121 ÷ 11 = 11, 132 ÷ 11 = 12."],
        visual: { type: "family", top: 77, a: 11, b: 7 },
      },
    ],
    tries: tryIts([[10, 9], [5, 9], [11, 6]]),
  },
  {
    id: "halving", family: "halving", title: "The Halving Scroll", host: "Ms. Mahoney",
    slides: [
      {
        title: "÷ 2: halve it",
        lines: ["Dividing by 2 is finding half.", "Half of 18 is 9, so 18 ÷ 2 = 9."],
        visual: { type: "chain", steps: [18, 9], labels: ["halve"] },
      },
      {
        title: "÷ 4: halve, then halve again",
        lines: ["4 is 2 × 2, so halve twice.", "36 → 18 → 9, so 36 ÷ 4 = 9."],
        visual: { type: "chain", steps: [36, 18, 9], labels: ["halve", "halve"] },
      },
      {
        title: "÷ 8: halve three times",
        lines: ["8 is 2 × 2 × 2, so halve three times.", "72 → 36 → 18 → 9, so 72 ÷ 8 = 9. Or just think: 8 × 9 = 72."],
        visual: { type: "chain", steps: [72, 36, 18, 9], labels: ["halve", "halve", "halve"] },
      },
    ],
    tries: tryIts([[2, 8], [4, 7], [8, 8]]),
  },
  {
    id: "threes", family: "threes", title: "The Threes Scroll", host: "Ms. Mahoney",
    slides: [
      {
        title: "÷ 3: think 3s",
        lines: ["Ask: 3 × what = 21? You know 3 × 7 = 21.", "So 21 ÷ 3 = 7."],
        visual: { type: "triangle", top: 21, a: 3, b: 7, ask: true },
      },
      {
        title: "÷ 6: halve, then ÷ 3",
        lines: ["6 is 2 × 3, so halve first, then divide by 3.", "42 → 21 → 7, so 42 ÷ 6 = 7."],
        visual: { type: "chain", steps: [42, 21, 7], labels: ["halve", "÷ 3"] },
      },
      {
        title: "÷ 9: think 9s",
        lines: ["9 is one less than 10, so the 9s have a pattern: the answer is the tens digit + 1.", "63 → 6 + 1 = 7, so 63 ÷ 9 = 7. (It works from 9 to 90. Learn 99 ÷ 9 = 11 and 108 ÷ 9 = 12.)"],
        visual: { type: "nines" },
      },
      {
        title: "÷ 12: halve, then ÷ 6",
        lines: ["12 is 2 × 6, so halve, then divide by 6.", "84 → 42 → 7, so 84 ÷ 12 = 7. Or think: 12 × 7 = 70 + 14 = 84."],
        visual: { type: "chain", steps: [84, 42, 7], labels: ["halve", "÷ 6"] },
      },
    ],
    tries: tryIts([[3, 8], [6, 6], [9, 6], [12, 8]]),
  },
  {
    id: "sevens", family: "sevens", title: "The Sevens Scroll", host: "Ms. Mahoney",
    slides: [
      {
        title: "You already know most of them",
        lines: ["14 ÷ 2 = 7, 21 ÷ 3 = 7, 28 ÷ 4 = 7, 35 ÷ 5 = 7 … you've found 7 as the answer ten times already.", "Flip each one: 14 ÷ 7 = 2, 21 ÷ 7 = 3, 28 ÷ 7 = 4, 35 ÷ 7 = 5."],
        visual: { type: "flips", d: 7 },
      },
      {
        title: "Split it into sevens you know",
        lines: ["For a tricky one, split the number into two easy pieces of 7s.", "56 = 35 + 21 → 5 sevens + 3 sevens = 8 sevens. So 56 ÷ 7 = 8."],
        visual: { type: "split", p: 56, d: 7, a: 35, b: 21 },
      },
      {
        title: "Say the family",
        lines: ["The ones to know cold: 42 ÷ 7 = 6, 49 ÷ 7 = 7, 56 ÷ 7 = 8, 63 ÷ 7 = 9.", "Say each fact family out loud once: 7 × 8 = 56, 56 ÷ 7 = 8, 56 ÷ 8 = 7."],
        visual: { type: "family", top: 56, a: 7, b: 8 },
      },
    ],
    tries: tryIts([[7, 6], [7, 9], [7, 12]]),
  },
];
export const SCROLL = Object.fromEntries(SCROLLS.map((s) => [s.id, s]));
export function scrollForFamily(family) {
  return SCROLLS.find((s) => s.family === family) || null;
}
