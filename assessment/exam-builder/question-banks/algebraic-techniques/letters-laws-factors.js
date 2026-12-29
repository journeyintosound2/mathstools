/*
  Mills Maths Tools — Algebraic Techniques: what a pronumeral can be, laws, brackets, words, and factors
  -------------------------------------------------------------------------------------------------------
  question-banks/algebraic-techniques/letters-laws-factors.js

  The dot points of MA4-ALG-C-01 that the bank had nothing for (audit of 29 December 2026): one value, every
  value or none; the commutative and associative properties; what grouping symbols mean; an expression back into
  words; the factors of a term and the highest common factor; a pronumeral as a common factor, with two or three
  terms; and checking a factorisation by expanding it. A negative common factor is in the older "factorise" type.
  Appended by index.js. Test: assessment/exam-builder/tools/stage4-algebra.mjs
*/

import { SPACE_SIZES, choice, gcd, makeQuestion, randInt, shuffle, spaced } from "../_shared/bank-helpers.js";

const q = spec => makeQuestion("Algebraic Techniques", { ...spec, tags: ["algebraic techniques", spec.type] });
const LETTERS = ["x", "n", "a", "k", "m", "y"];
const PAIRS = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]];
const NAMES = ["Mia", "Sam", "Zara", "Tom", "Priya", "Jack", "Hana", "Kai"];
const cv = (n, l) => (n === 1 && l ? l : `${n}${l}`);
const not = (lo, hi, ...bad) => { let v; do v = randInt(lo, hi); while (bad.includes(v)); return v; };
const factorsOf = n => { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; };
const primesOf = n => { const o = []; for (let p = 2; n > 1;) if (n % p === 0) { o.push(p); n /= p; } else p++; return o; };
const listOf = items => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
/* two numbers with nothing in common */
const coprime = (hiA, hiB, loA = 1) => { let a, b; do { a = randInt(loA, hiA); b = randInt(1, hiB); } while (gcd(a, b) !== 1 || a === b); return [a, b]; };

export const LETTER_LAW_TYPES = [
  { id: "one-every-none", label: "True for one value, every value or none" },
  { id: "swap-and-group", label: "Changing the order and the grouping" },
  { id: "meaning-of-brackets", label: "What brackets mean" },
  { id: "expression-to-words", label: "Write an expression in words" },
  { id: "factors-of-a-term", label: "Factors of a term and the HCF" },
  { id: "factorise-pronumeral", label: "Factorise: a pronumeral in common" },
  { id: "factorise-check", label: "Check a factorisation by expanding" }
];

function oneEveryNoneQuestion() {
  const type = "one-every-none", v = choice(LETTERS), a = randInt(2, 9), b = not(2, 9, a), c = randInt(2, 5);
  const [text, answer, why] = choice([
    () => [`${v} + ${a} = ${a + b}`, "One value", `Only ${v} = ${b} makes it true: ${b} + ${a} = ${a + b}.`],
    () => [`${c}${v} = ${c * b}`, "One value", `Only ${v} = ${b} makes it true: ${c} × ${b} = ${c * b}.`],
    () => [`${v} + ${v} = 2${v}`, "Every value", `A number added to itself is always 2 groups of that number.`],
    () => [`${c}${v} + ${v} = ${c + 1}${v}`, "Every value", `${c} groups of ${v} and 1 more group of ${v} are always ${c + 1} groups of ${v}.`],
    () => [`${v} + ${a} = ${a} + ${v}`, "Every value", `Numbers can be added in any order.`],
    () => [`${c}(${v} + ${a}) = ${c}${v} + ${c * a}`, "Every value", `${c} groups of ${v} + ${a} have ${c} groups of ${v} and ${c} groups of ${a}.`],
    () => [`${v} + ${a} = ${v} + ${a + c}`, "No value", `The right side is always ${c} more than the left side.`],
    () => [`${c}(${v} + ${a}) = ${c}${v} + ${a}`, "No value", `The left side is ${c}${v} + ${c * a}, which is always ${c * a - a} more.`]
  ])();
  if (Math.random() < 0.3) {
    const s = randInt(2, 6), t = not(3, 12, s);
    return q({ type, marks: 2, mcEligible: false, prompt: `${v} + ${a} = ${a + b} is an equation, and ${v} + ${a} is an expression. How many values of ${v} make the equation true? Evaluate the expression when ${v} = ${s} and when ${v} = ${t}.`, answer: `One value (${v} = ${b}). The expression is ${s + a} and ${t + a}.`, working: [`Only ${v} = ${b} makes ${v} + ${a} equal to ${a + b}.`, `In the expression, ${v} can be any number: ${s} + ${a} = ${s + a} and ${t} + ${a} = ${t + a}.`], space: SPACE_SIZES.MEDIUM });
  }
  return q({ type, marks: 2, mcEligible: false, prompt: `Is ${text} true for one value of ${v}, every value of ${v}, or no value of ${v}? Give a reason.`, answer: `${answer}. ${why}`, working: [why], space: SPACE_SIZES.SMALL });
}

function swapAndGroupQuestion() {
  const type = "swap-and-group", form = choice(["easy", "easy", "same", "same", "counter", "group"]);
  if (form === "easy") {
    if (Math.random() < 0.5) {
      const [a, b] = choice([[25, 4], [5, 20], [50, 2], [5, 12], [4, 15], [2, 35]]), c = choice([7, 9, 11, 13, 17, 8]);
      const [x, y] = shuffle([a, b]);
      return q({ type, marks: 2, prompt: `Evaluate ${x} × ${c} × ${y} without a calculator, by multiplying in an easier order.`, answer: spaced(a * b * c), working: [`Multiplication can be done in any order: ${x} × ${y} = ${a * b}.`, `Then ${a * b} × ${c} = ${spaced(a * b * c)}.`], space: SPACE_SIZES.SMALL });
    }
    const t = choice([100, 50, 200]), a = not(11, t - 11, 20, 30, 40, 50, 60, 70, 80, 90, 100, 25), c = randInt(13, 48);
    return q({ type, marks: 2, prompt: `Evaluate ${a} + ${c} + ${t - a} without a calculator, by adding in an easier order.`, answer: String(t + c), working: [`Addition can be done in any order: ${a} + ${t - a} = ${t}.`, `Then ${t} + ${c} = ${t + c}.`], space: SPACE_SIZES.SMALL });
  }
  const v = choice(LETTERS), k = randInt(3, 9), [p, r] = choice(PAIRS), m = not(2, 6, k);
  if (form === "same") {
    const [start, right, wrong, why] = choice([
      [`${v} − ${k}`, `−${k} + ${v}`, [`${k} − ${v}`, `${k}${v}`], `Taking ${k} away is the same as adding −${k}, and numbers can be added in any order.`],
      [`${v} + ${k}`, `${k} + ${v}`, [`${k}${v}`, `${v} − ${k}`], `Numbers can be added in any order.`],
      [`${v} × ${k}`, `${k}${v}`, [`${v} + ${k}`, `${v} ÷ ${k}`], `Numbers can be multiplied in any order, and the number is written first.`],
      [`${p}${r}`, `${r}${p}`, [`${p} + ${r}`, `${p} − ${r}`], `Numbers can be multiplied in any order.`],
      [`${m} × (${k} × ${v})`, `${m * k}${v}`, [`${m + k}${v}`, `${m}${v} + ${k}`], `Everything is multiplied, so the two numbers can go together: ${m} × ${k} = ${m * k}.`]
    ]);
    const list = shuffle([right, ...wrong]);
    return q({ type, marks: 1, mcEligible: false, prompt: `Only one of these is equal to ${start} for every value: ${list[0]}, ${list[1]} or ${list[2]}. Which one?`, answer: right, working: [why], space: SPACE_SIZES.SMALL });
  }
  if (form === "counter") {
    const minus = Math.random() < 0.5, b = randInt(2, 6), a = minus ? b + randInt(2, 8) : b * randInt(2, 4), s = minus ? "−" : "÷";
    const back = minus ? `−${a - b}` : `[[frac:${1}:${a / b}]]`;
    return q({ type, marks: 2, mcEligible: false, prompt: `Use ${p} = ${a} and ${r} = ${b} to show that ${p} ${s} ${r} is not always equal to ${r} ${s} ${p}.`, answer: `${a} ${s} ${b} = ${minus ? a - b : a / b}, but ${b} ${s} ${a} = ${back}.`, working: [`One pair of numbers that gives different answers is enough.`, minus ? "Subtraction can’t be done in any order." : "Division can’t be done in any order."], space: SPACE_SIZES.SMALL });
  }
  const c = randInt(2, 5), b = c + randInt(2, 6), a = b + c + randInt(2, 9);
  return q({ type, marks: 2, prompt: `Evaluate (${a} − ${b}) − ${c} and ${a} − (${b} − ${c}). Does the grouping matter for subtraction?`, mcEligible: false, answer: `${a - b - c} and ${a - b + c}. Yes, it matters.`, working: [`(${a} − ${b}) − ${c} = ${a - b} − ${c} = ${a - b - c}.`, `${a} − (${b} − ${c}) = ${a} − ${b - c} = ${a - b + c}.`], space: SPACE_SIZES.SMALL });
}

function meaningOfBracketsQuestion() {
  const type = "meaning-of-brackets", form = choice(["compare", "compare", "groups", "who", "signs"]), v = choice(LETTERS), m = randInt(2, 6), a = not(2, 9, m);
  const e = `${m}(${v} + ${a})`;
  if (form === "compare") {
    const n = not(2, 9, a);
    return q({ type, marks: 2, mcEligible: false, prompt: `Evaluate ${e} and ${m}${v} + ${a} when ${v} = ${n}. Why are they different?`, answer: `${m * (n + a)} and ${m * n + a}. In ${e}, the ${a} is multiplied by ${m} as well.`, working: [`${e} = ${m} × (${n} + ${a}) = ${m} × ${n + a} = ${m * (n + a)}.`, `${m}${v} + ${a} = ${m} × ${n} + ${a} = ${m * n + a}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "groups") {
    const g = choice([2, 3, 4]);
    return q({ type, marks: 2, mcEligible: false, prompt: `Write ${g}(${v} + ${a}) as ${g === 2 ? "two" : g === 3 ? "three" : "four"} equal groups added together. Then collect the like terms.`, answer: `${Array(g).fill(`${v} + ${a}`).join(" + ")} = ${g}${v} + ${g * a}`, working: [`${g}(${v} + ${a}) means ${g} groups of ${v} + ${a}.`, `There are ${g} ${v}’s, and ${g} × ${a} = ${g * a}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "who") {
    const [p, r] = shuffle(NAMES), first = Math.random() < 0.5, add = Math.random() < 0.5;
    const right = add ? e : `${m}${v} + ${a}`, wrong = add ? `${m}${v} + ${a}` : e;
    return q({ type, marks: 2, mcEligible: false, prompt: `“${add ? `Add ${a} to ${v}, then multiply by ${m}` : `Multiply ${v} by ${m}, then add ${a}`}.” ${p} writes ${first ? right : wrong} and ${r} writes ${first ? wrong : right}. Who is correct? Give a reason.`, answer: `${first ? p : r}. ${add ? `The brackets keep ${v} + ${a} together, so all of it is multiplied by ${m}.` : `Only ${v} is multiplied by ${m}, so there are no brackets.`}`, working: [`Try ${v} = 10: ${add ? `10 + ${a} = ${10 + a}, and ${10 + a} × ${m} = ${(10 + a) * m}` : `10 × ${m} = ${10 * m}, and ${10 * m} + ${a} = ${10 * m + a}`}.`], space: SPACE_SIZES.MEDIUM });
  }
  return q({ type, marks: 1, mcEligible: false, prompt: `Write ${e} with every operation sign shown.`, answer: `${m} × (${v} + ${a})`, working: [`A number written next to brackets multiplies everything inside them.`], space: SPACE_SIZES.SMALL });
}

function expressionToWordsQuestion() {
  const type = "expression-to-words", v = choice(LETTERS), a = randInt(3, 12), m = randInt(3, 6), b = not(2, 9, m);
  const T = [null, null, "two", "three", "four", "five", "six"][m];
  const [e, ways] = choice([
    [`${v} − ${a}`, [`${a} less than ${v}`, `${v} minus ${a}`]],
    [`${a + 12} − ${v}`, [`${v} less than ${a + 12}`, `${v} subtracted from ${a + 12}`]],
    [`${m}${v} + ${b}`, [`${b} more than ${T} times ${v}`, `multiply ${v} by ${m}, then add ${b}`]],
    [`${m}${v} − ${b}`, [`${b} less than ${T} times ${v}`, `multiply ${v} by ${m}, then subtract ${b}`]],
    [`${m}(${v} + ${b})`, [`${T} times the sum of ${v} and ${b}`, `add ${b} to ${v}, then multiply by ${m}`]],
    [`${m}(${v} − ${b})`, [`${T} times the difference between ${v} and ${b}`, `subtract ${b} from ${v}, then multiply by ${m}`]],
    [`${v}² + ${b}`, [`${b} more than the square of ${v}`, `square ${v}, then add ${b}`]],
    [`${v} ÷ ${m} + ${b}`, [`${b} more than ${v} divided by ${m}`, `divide ${v} by ${m}, then add ${b}`]],
    [`(${v} + ${b}) ÷ ${m}`, [`the sum of ${v} and ${b}, divided by ${m}`, `add ${b} to ${v}, then divide by ${m}`]]
  ]);
  return q({ type, marks: 1, mcEligible: false, prompt: `Write ${e} in words.`, answer: `For example: ${ways[0]}, or ${ways[1]}.`, working: [`Check it with a number. When ${v} = 10, your words and ${e} have to give the same answer.`], space: SPACE_SIZES.SMALL });
}

const tiles = (n, l) => [...primesOf(n).map(String), ...l].join(" × ");

function factorsOfTermQuestion() {
  const type = "factors-of-a-term", form = choice(["list", "is", "is", "missing", "missing", "hcf", "hcf", "primes"]), v = choice(LETTERS), [x, y] = choice(PAIRS);
  if (form === "list") {
    const n = choice([4, 5, 6, 7, 8, 9, 10]), F = factorsOf(n);
    return q({ type, marks: 2, mcEligible: false, prompt: `List all the factors of ${n}${v}.`, answer: `${F.join(", ")}, ${F.map(d => cv(d, v)).join(", ")}`, working: [`The factors of ${n} are ${listOf(F.map(String))}.`, `Each one is a factor on its own, and with ${v}.`], space: SPACE_SIZES.SMALL });
  }
  const n = choice([12, 18, 20, 24, 30, 36]), T = `${n}${x}${y}`, D = factorsOf(n).filter(d => d > 1 && d < n), d = choice(D);
  if (form === "is") {
    const bad = choice([4, 5, 7, 8, 9, 10].filter(k => n % k)), kind = choice(["yes", "number", "letter"]);
    const f = kind === "yes" ? `${d}${x}` : kind === "number" ? `${bad}${x}` : `${x}²`;
    return q({ type, marks: 1, mcEligible: false, prompt: `Is ${f} a factor of ${T}? Give a reason.`, answer: kind === "yes" ? `Yes, because ${f} × ${cv(n / d, y)} = ${T}.` : kind === "number" ? `No, because ${bad} does not divide exactly into ${n}.` : `No, because ${x}² is ${x} × ${x}, and there is only one ${x} in ${T}.`, working: [`${T} = ${tiles(n, [x, y])}`], space: SPACE_SIZES.SMALL });
  }
  if (form === "missing") {
    const [f, g, wrong] = choice([
      [`${d}${x}`, cv(n / d, y), [String(n / d), y, `${n - d}${y}`, cv(n / d, x)]],
      [cv(d, x + y), String(n / d), [cv(n / d, x), cv(n / d, x + y), String(n - d)]],
      [String(d), cv(n / d, x + y), [String(n / d), x + y, `${n - d}${x}${y}`, cv(n / d, y)]]
    ]);
    return q({ type, marks: 1, prompt: `Complete: ${f} × ____ = ${T}`, answer: g, mcDistractors: shuffle(wrong.filter(w => w !== g)).slice(0, 3), working: [`${T} = ${f} × ${g}`], space: SPACE_SIZES.SMALL });
  }
  if (form === "primes") {
    const sq = Math.random() < 0.5, t = sq ? `${n}${v}²` : T, L = sq ? [v, v] : [x, y];
    return q({ type, marks: 1, mcEligible: false, prompt: `Write ${t} as a product of prime numbers and pronumerals.`, answer: tiles(n, L), working: [`${n} = ${primesOf(n).join(" × ")}`], space: SPACE_SIZES.SMALL });
  }
  const h = randInt(2, 6), [p, r] = coprime(5, 5), sq = Math.random() < 0.4;
  const A = sq ? `${h * p}${v}²` : `${h * p}${x}${y}`, B = sq ? `${h * r}${v}` : `${h * r}${x}`, H = sq ? `${h}${v}` : `${h}${x}`;
  return q({ type, marks: 1, prompt: `Find the highest common factor of ${A} and ${B}.`, answer: H, mcDistractors: shuffle([String(h), sq ? v : x, sq ? `${h}${v}²` : `${h}${x}${y}`, `${h * p * r}${sq ? v : x}`].filter(w => w !== H)).slice(0, 3), working: [`${A} = ${tiles(h * p, sq ? [v, v] : [x, y])}`, `${B} = ${tiles(h * r, [sq ? v : x])}`, `The factors in both are ${tiles(h, [sq ? v : x])} = ${H}.`], space: SPACE_SIZES.SMALL });
}

/* e = f(inside), built from the inside out: parts are [number, letters after the common letter] */
function factorisePronumeralQuestion() {
  const type = "factorise-pronumeral", form = choice(["square", "square", "two", "two", "one", "plain", "three"]), v = choice(LETTERS), [x, y] = choice(PAIRS), s = Math.random() < 0.35 ? "−" : "+";
  let e, f, inside, count = "both terms";
  if (form === "plain") { const a = randInt(2, 9); e = `${v}² ${s} ${a}${v}`; f = v; inside = `${v} ${s} ${a}`; }
  else if (form === "square") { const h = randInt(2, 5), [p, r] = coprime(4, 7); e = `${h * p}${v}² ${s} ${h * r}${v}`; f = `${h}${v}`; inside = `${cv(p, v)} ${s} ${r}`; }
  else if (form === "one") { const h = randInt(2, 6), p = randInt(2, 5); e = `${h * p}${v}² ${s} ${h}${v}`; f = `${h}${v}`; inside = `${p}${v} ${s} 1`; }
  else if (form === "two") { const h = randInt(2, 5), [p, r] = coprime(4, 7); e = `${h * p}${x}${y} ${s} ${h * r}${x}`; f = `${h}${x}`; inside = `${cv(p, y)} ${s} ${r}`; }
  else { const h = randInt(2, 4); let p, r, t; do { p = randInt(1, 4); r = randInt(1, 5); t = randInt(1, 4); } while (gcd(gcd(p, r), t) !== 1 || new Set([p, r, t]).size < 2); e = `${h * p}${x}${y} + ${h * r}${x} ${s} ${h * t}${x}²`; f = `${h}${x}`; inside = `${cv(p, y)} + ${r} ${s} ${cv(t, x)}`; count = "every term"; }
  const answer = `${f}(${inside})`;
  if (Math.random() < 0.3 && /^\d/.test(f) && s === "+") {
    /* one mark, and it can be multiple choice: right but not finished, the second term not divided, and the 1 left out */
    const [n, l] = [f.match(/^\d+/)[0], f.replace(/^\d+/, "")], terms = e.split(" + "), parts = inside.split(" + "), rest = parts.slice(1).join(" + ");
    const byNumber = terms.map(t => t.replace(/^\d+/, k => (Number(k) / n === 1 ? "" : String(Number(k) / n)))).join(" + ");
    const byLetter = terms.map(t => (t.includes("²") ? t.replace("²", "") : t.replace(l, ""))).join(" + ");
    return q({ type, marks: 1, prompt: `Write ${e} in fully factorised form.`, answer, mcDistractors: [`${n}(${byNumber})`, `${l}(${byLetter})`, form === "one" ? `${f}(${parts[0]})` : `${f}(${parts[0]} + ${terms.slice(1).join(" + ")})`, `${f}(${terms[0]} + ${rest})`], working: [`${f} is a factor of ${count}, and nothing more is.`, `${e} = ${answer}`], space: SPACE_SIZES.SMALL });
  }
  return q({ type, marks: 2, prompt: `Factorise: ${e}`, answer, working: [`${f} is a factor of ${count}, and nothing more is.`, form === "one" ? `When ${f} is taken out of ${f}, 1 is left: ${e} = ${answer}` : `${e} = ${answer}`, `Check by expanding: ${answer} = ${e}`], space: SPACE_SIZES.SMALL });
}

function factoriseCheckQuestion() {
  const type = "factorise-check", form = choice(["finish", "finish", "one", "rest", "expand"]), v = choice(LETTERS), who = choice(NAMES);
  if (form === "finish") {
    const h = choice([4, 6, 8, 9, 10, 12]), d = choice(factorsOf(h).filter(k => k > 1 && k < h)), [p, r] = coprime(4, 5), e = `${h * p}${v} + ${h * r}`, g = `${d}(${h / d * p}${v} + ${h / d * r})`;
    return q({ type, marks: 2, mcEligible: false, prompt: `${who} writes ${e} = ${g}. Expand to show that this is correct. Then factorise ${e} fully.`, answer: `${d} × ${h / d * p}${v} = ${h * p}${v} and ${d} × ${h / d * r} = ${h * r}. Fully factorised: ${h}(${cv(p, v)} + ${r})`, working: [`${h / d} is still a factor of both terms in the brackets, so it can come out as well: ${d} × ${h / d} = ${h}.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "one") {
    const h = randInt(2, 7), p = randInt(2, 6), e = `${h * p}${v} + ${h}`;
    return q({ type, marks: 2, mcEligible: false, prompt: `${who} writes ${e} = ${h}(${p}${v}). Expand it to show that this is wrong. Then write the correct answer.`, answer: `${h}(${p}${v}) = ${h * p}${v}. The correct answer is ${h}(${p}${v} + 1).`, working: [`When ${h} is taken out of ${h}, 1 is left, not 0.`], space: SPACE_SIZES.MEDIUM });
  }
  if (form === "rest") {
    const h = randInt(2, 6); let p, r; do [p, r] = coprime(5, 7); while (r === 1); const e = `${h * p}${v} + ${h * r}`;
    return q({ type, marks: 2, mcEligible: false, prompt: `${who} writes ${e} = ${h}(${cv(p, v)} + ${h * r}). Expand it to show that this is wrong. Then write the correct answer.`, answer: `${h}(${cv(p, v)} + ${h * r}) = ${h * p}${v} + ${h * h * r}. The correct answer is ${h}(${cv(p, v)} + ${r}).`, working: [`${h} has to be taken out of both terms: ${h * r} ÷ ${h} = ${r}.`], space: SPACE_SIZES.MEDIUM });
  }
  const h = randInt(2, 5), [p, r] = coprime(4, 7), e = `${h * p}${v}² + ${h * r}${v}`;
  return q({ type, marks: 2, mcEligible: false, prompt: `Factorise ${e}. Check your answer by expanding it.`, answer: `${h}${v}(${cv(p, v)} + ${r})`, working: [`${h}${v} is a factor of both terms: ${e} = ${h}${v}(${cv(p, v)} + ${r})`, `Check: ${h}${v} × ${cv(p, v)} = ${h * p}${v}² and ${h}${v} × ${r} = ${h * r}${v}.`], space: SPACE_SIZES.MEDIUM });
}

export const LETTER_LAW_GENERATORS = {
  "one-every-none": oneEveryNoneQuestion,
  "swap-and-group": swapAndGroupQuestion,
  "meaning-of-brackets": meaningOfBracketsQuestion,
  "expression-to-words": expressionToWordsQuestion,
  "factors-of-a-term": factorsOfTermQuestion,
  "factorise-pronumeral": factorisePronumeralQuestion,
  "factorise-check": factoriseCheckQuestion
};
