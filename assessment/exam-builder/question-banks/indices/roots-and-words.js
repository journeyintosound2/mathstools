/*
  Mills Maths Tools — Indices: the words, roots of products, exact or about, and which powers can be joined
  -----------------------------------------------------------------------------------------------------------
  question-banks/indices/roots-and-words.js

  The dot points of MA4-IND-C-01 that the bank had nothing for (audit of 28 December 2026): base, index and
  exponent; (ab)² = a²b² and √(ab) = √a × √b with numbers; exact and approximate roots; an estimate closer than
  "between 6 and 7"; and powers that can't be joined. Every base is a number. Appended by index.js.
  Test: assessment/exam-builder/tools/stage4-indices.mjs
*/

import { SPACE_SIZES, choice, makeQuestion, randInt, shuffle } from "../_shared/bank-helpers.js";

const q = spec => makeQuestion("Indices", { ...spec, tags: ["indices", spec.type] });
const sup = n => String(n).split("").map(d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
const pow = (b, n) => (n === 1 ? String(b) : `${b}${sup(n)}`);
const times = (b, n) => Array.from({ length: n }, () => b).join(" × ");
const WORD = ["zero", "one", "two", "three", "four", "five", "six"];
/* no floating point tails: 5.4² is 29.16 */
const dec = v => String(Number(v.toFixed(6)));
const isPower = v => { for (let n = 2; n < 40; n++) { const r = Math.round(v ** (1 / n)); for (const b of [r - 1, r, r + 1]) if (b > 1 && b ** n === v) return true; } return false; };

export const ROOT_WORD_TYPES = [
  { id: "index-words", label: "Base, index and exponent" },
  { id: "square-of-product", label: "The square of a product" },
  { id: "root-of-product", label: "The square root of a product" },
  { id: "estimate-roots-decimal", label: "Estimate a root to one decimal place" },
  { id: "exact-or-about", label: "Exact or approximate roots" },
  { id: "join-powers", label: "Which powers can be joined?" }
];

function indexWordsQuestion() {
  const type = "index-words";
  const b = randInt(2, 12);
  const n = choice([3, 4, 5].filter(e => e !== b && b ** e < 3000).concat(2 === b ? [] : [2]));
  const v = b ** n;
  const form = choice(["name", "write", "say"]);
  if (form === "name") {
    return q({ type, marks: 1, mcEligible: false, prompt: `In ${pow(b, n)}, which number is the base and which number is the index?`, answer: `Base ${b}, index ${n}`, working: [`${pow(b, n)} is ${WORD[n]} ${b}s multiplied: ${times(b, n)}.`, `The base is the number that is multiplied. The index counts how many of them there are.`], space: SPACE_SIZES.SMALL });
  }
  if (form === "say") {
    const k = choice([2, 3]);
    const c = k === 2 ? randInt(3, 15) : randInt(2, 10);
    return q({ type, marks: 2, prompt: `Write “${c} ${k === 2 ? "squared" : "cubed"}” in index notation, then evaluate it.`, answer: `${pow(c, k)} = ${c ** k}`, working: [`“${k === 2 ? "Squared" : "Cubed"}” is an index of ${k}: ${pow(c, k)} = ${times(c, k)} = ${c ** k}.`], space: SPACE_SIZES.SMALL });
  }
  return q({ type, marks: 2, prompt: `A power has a base of ${b} and ${choice(["an exponent", "an index"])} of ${n}. Write it in index notation, then evaluate it.`, answer: `${pow(b, n)} = ${v}`, working: [`The base is the number that is multiplied, and the index (or exponent) counts how many: ${pow(b, n)} = ${times(b, n)} = ${v}.`], space: SPACE_SIZES.SMALL });
}

function twoNumbers(most) {
  for (;;) {
    const a = randInt(2, 10), b = randInt(2, 12);
    if (a < b && a * b <= most) return [a, b];
  }
}

function squareOfProductQuestion() {
  const type = "square-of-product";
  const [a, b] = twoNumbers(36);
  const p = a * b;
  if (Math.random() < 0.5) {
    return q({ type, marks: 2, prompt: `Write (${a} × ${b})² as two square numbers multiplied, then evaluate it.`, answer: `${pow(a, 2)} × ${pow(b, 2)} = ${a * a} × ${b * b} = ${p * p}`, mcEligible: false, working: [`The index belongs to everything in the brackets, so both numbers are squared: ${pow(a, 2)} × ${pow(b, 2)} = ${a * a} × ${b * b} = ${p * p}.`, `Check: ${a} × ${b} = ${p}, and ${pow(p, 2)} = ${p * p}.`], space: SPACE_SIZES.MEDIUM });
  }
  return q({ type, marks: 2, mcEligible: false, prompt: `Show that (${a} × ${b})² = ${pow(a, 2)} × ${pow(b, 2)} by working out each side.`, answer: `Both sides are ${p * p}.`, working: [`Left: (${a} × ${b})² = ${pow(p, 2)} = ${p * p}.`, `Right: ${pow(a, 2)} × ${pow(b, 2)} = ${a * a} × ${b * b} = ${p * p}.`], space: SPACE_SIZES.MEDIUM });
}

function rootOfProductQuestion() {
  const type = "root-of-product";
  const form = choice(["find", "find", "use", "use", "show", "add"]);
  if (form === "add") {
    const [a, b, c] = choice([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    const flip = Math.random() < 0.5, x = flip ? b : a, y = flip ? a : b;
    return q({ type, marks: 2, mcEligible: false, prompt: `Is √(${x * x} + ${y * y}) equal to √${x * x} + √${y * y}? Show your working.`, answer: `No. The first is ${c} and the second is ${x + y}.`, working: [`√(${x * x} + ${y * y}) = √${c * c} = ${c}.`, `√${x * x} + √${y * y} = ${x} + ${y} = ${x + y}.`, `A root can be split when numbers are multiplied, but not when they are added.`], space: SPACE_SIZES.MEDIUM });
  }
  const [a, b] = twoNumbers(form === "use" ? 60 : 40);
  const A = a * a, B = b * b, r = a * b, N = A * B;
  if (form === "show") {
    return q({ type, marks: 2, mcEligible: false, prompt: `Show that √(${A} × ${B}) = √${A} × √${B} by working out each side.`, answer: `Both sides are ${r}.`, working: [`Left: √(${A} × ${B}) = √${N} = ${r}.`, `Right: √${A} × √${B} = ${a} × ${b} = ${r}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "use") {
    return q({ type, marks: 2, prompt: `${N} = ${A} × ${B}. Use this to find √${N} without a calculator.`, answer: String(r), working: [`√${N} = √${A} × √${B} = ${a} × ${b} = ${r}.`, `Check: ${r} × ${r} = ${N}.`], space: SPACE_SIZES.SMALL });
  }
  return q({ type, marks: 1, prompt: `Evaluate √(${A} × ${B}).`, answer: String(r), working: [`Take the root of each number: √${A} × √${B} = ${a} × ${b} = ${r}.`], space: SPACE_SIZES.SMALL });
}

function estimateDecimalQuestion() {
  const type = "estimate-roots-decimal";
  for (;;) {
    const cube = Math.random() < 0.25, k = cube ? 3 : 2, sign = cube ? "∛" : "√";
    const n = cube ? randInt(10, 340) : randInt(11, 150);
    const v = n ** (1 / k);
    if (Math.abs(v - Math.round(v)) < 1e-9) continue;
    const lo = Math.floor(v * 10 + 1e-9) / 10, hi = Number((lo + 0.1).toFixed(1));
    const L = lo ** k, H = hi ** k;
    /* one of the two is clearly nearer, both to the number and to its root, and neither is a whole number */
    if (Number.isInteger(lo) || Number.isInteger(hi) || Math.abs(n - L - (H - n)) < (cube ? 1 : 0.25)) continue;
    const near = n - L < H - n ? lo : hi;
    if (near !== Number(v.toFixed(1))) continue;
    const p = x => `${x}${sup(k)} = ${dec(x ** k)}`;
    if (Math.random() < 0.6) {
      return q({ type, marks: 1, prompt: `${p(lo)} and ${p(hi)}. Use these to write ${sign}${n} to one decimal place.`, answer: near.toFixed(1), working: [`${n} is ${dec(n - L)} more than ${dec(L)}, and ${dec(H - n)} less than ${dec(H)}.`, `${dec(near ** k)} is nearer, so ${sign}${n} ≈ ${near.toFixed(1)}.`], space: SPACE_SIZES.SMALL });
    }
    const w = Math.floor(v);
    return q({ type, marks: 2, mcEligible: false, prompt: `${sign}${n} is between ${w} and ${w + 1}. Find ${sign}${n} to one decimal place by trying numbers with one decimal place. Do not use the ${sign} key.`, answer: near.toFixed(1), working: [`${p(lo)}, which is too small.`, `${p(hi)}, which is too large.`, `${dec(near ** k)} is nearer to ${n}, so ${sign}${n} ≈ ${near.toFixed(1)}.`], space: SPACE_SIZES.MEDIUM });
  }
}

function exactOrAboutQuestion() {
  const type = "exact-or-about";
  let n; do { n = randInt(5, 150); } while (Number.isInteger(Math.sqrt(n)) || Math.abs((Math.sqrt(n) * 100) % 1 - 0.5) < 0.03 || Math.abs((Math.sqrt(n) * 10) % 1 - 0.5) < 0.03);
  const v = Math.sqrt(n), two = v.toFixed(2), one = v.toFixed(1), cut = (Math.floor(v * 1000 + 1e-9) / 1000).toFixed(3);
  const form = choice(["calc", "side", "say"]);
  if (form === "calc") {
    return q({ type, marks: 2, mcEligible: false, prompt: `A calculator shows √${n} = ${cut}… Write √${n} to two decimal places, using the sign ≈. Then say which one is exact: √${n} or your decimal.`, answer: `√${n} ≈ ${two}. √${n} is exact.`, working: [`${cut}… rounds to ${two}, so √${n} ≈ ${two}.`, `The decimal was rounded: ${two} × ${two} = ${dec(Number(two) ** 2)}, not ${n}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "side") {
    return q({ type, marks: 2, mcEligible: false, calculatorAllowed: true, prompt: `A square has an area of ${n} cm². Write the exact length of its side. Then use a calculator to write the length to one decimal place.`, answer: `√${n} cm, which is about ${one} cm`, working: [`The side squared is ${n}, so the side is exactly √${n} cm.`, `√${n} = ${cut}…, so it is about ${one} cm.`], space: SPACE_SIZES.MEDIUM });
  }
  const whole = Math.random() < 0.35;
  if (whole) {
    const r = randInt(4, 15);
    return q({ type, marks: 1, mcEligible: false, prompt: `A student writes √${r * r} = ${r}. Is ${r} exact or approximate? Give a reason.`, answer: `Exact, because ${r} × ${r} = ${r * r}.`, working: [`${r * r} is a square number, so its root is a whole number and nothing was rounded.`], space: SPACE_SIZES.SMALL });
  }
  return q({ type, marks: 1, mcEligible: false, prompt: `A student writes √${n} = ${two}. Is ${two} exact or approximate? Give a reason.`, answer: `Approximate, because ${two} × ${two} = ${dec(Number(two) ** 2)}, not ${n}.`, working: [`The student should write √${n} ≈ ${two}.`], space: SPACE_SIZES.SMALL });
}

function joinPowersQuestion() {
  const type = "join-powers";
  const [b, c] = shuffle([2, 3, 5]).slice(0, 2);
  const n = randInt(2, 4), m = choice([2, 3, 4].filter(e => e !== n));
  const other = b ** n * c ** m, sum = b ** n + b ** m;
  if (isPower(other) || isPower(sum)) return joinPowersQuestion();
  if (Math.random() < 0.55) {
    const divide = Math.random() < 0.4, hi = Math.max(n, m) + 2, lo = Math.min(n, m);
    const yes = divide ? `${pow(b, hi)} ÷ ${pow(b, lo)}` : `${pow(b, n)} × ${pow(b, m)}`, one = divide ? pow(b, hi - lo) : pow(b, n + m);
    const list = shuffle([yes, `${pow(b, n)} × ${pow(c, m)}`, `${pow(b, n)} + ${pow(b, m)}`]);
    return q({ type, marks: 2, mcEligible: false, prompt: `Only one of these can be written as a single power: ${list[0]}, ${list[1]} or ${list[2]}. Which one? Write it as a single power.`, answer: `${yes} = ${one}`, working: [divide ? `Same base, and divided: subtract the indices. ${hi} − ${lo} = ${hi - lo}.` : `Same base, and multiplied: add the indices. ${n} + ${m} = ${n + m}.`, `${pow(b, n)} × ${pow(c, m)} has different bases: ${b ** n} × ${c ** m} = ${other}.`, `${pow(b, n)} + ${pow(b, m)} is added, not multiplied: ${b ** n} + ${b ** m} = ${sum}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (Math.random() < 0.5) {
    return q({ type, marks: 2, mcEligible: false, prompt: `A student writes ${pow(b, n)} × ${pow(c, m)} = ${pow(b * c, n + m)}. Show that this is wrong by working out each side.`, answer: `The left side is ${other}, and the right side is ${(b * c) ** (n + m)}.`, working: [`Left: ${b ** n} × ${c ** m} = ${other}.`, `Right: ${pow(b * c, n + m)} = ${(b * c) ** (n + m)}.`, `The bases are different, so the indices can’t be added.`], space: SPACE_SIZES.MEDIUM });
  }
  return q({ type, marks: 2, mcEligible: false, prompt: `A student writes ${pow(b, n)} + ${pow(b, m)} = ${pow(b, n + m)}. Show that this is wrong by working out each side.`, answer: `The left side is ${sum}, and the right side is ${b ** (n + m)}.`, working: [`Left: ${b ** n} + ${b ** m} = ${sum}.`, `Right: ${pow(b, n + m)} = ${b ** (n + m)}.`, `The indices are added when powers are multiplied, not when they are added.`], space: SPACE_SIZES.MEDIUM });
}

export const ROOT_WORD_GENERATORS = {
  "index-words": indexWordsQuestion,
  "square-of-product": squareOfProductQuestion,
  "root-of-product": rootOfProductQuestion,
  "estimate-roots-decimal": estimateDecimalQuestion,
  "exact-or-about": exactOrAboutQuestion,
  "join-powers": joinPowersQuestion
};
