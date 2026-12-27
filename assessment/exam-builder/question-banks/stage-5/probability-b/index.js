/*
  Mills Maths Tools — Stage 5 Question Bank: Probability B
  ---------------------------------------------------------
  question-banks/stage-5/probability-b/index.js

  NSW Mathematics K–10 (2022), Stage 5, MA5-PRO-P-01 (Path):
    solves problems involving Venn diagrams, two-way tables and conditional
    probability.

  Content:
    - Venn diagrams with two and three sets: reading counts, completing a
      diagram from information, union, intersection, complement
    - "and", "or", "not", "only", "neither"; shading regions
    - two-way tables: completing and reading, converting to and from Venn
      diagrams
    - mutually exclusive events; the addition rule
      P(A or B) = P(A) + P(B) − P(A and B)
    - conditional probability P(A | B) from Venn diagrams and tables, and
      the language "given", "of those who", "if … then"
    - sets from a rule and their symbols; the fewest and the most in both;
      "or" from a list; complementary or only mutually exclusive
    - saying a conditional statement another way, "if … then" turned round,
      a percentage of a percentage, showing that a claim is not valid,
      whether knowing something changes a chance, a small share of a big group

  Venn diagrams are drawn by the probability engine from the same region
  counts used in the answers.
*/

import {
  SPACE_SIZES, randInt, choice, shuffle, makeQuestion, generateFromRegistry, gcd, capitalise as capFirst
} from "../../_shared/bank-helpers.js";

const TOPIC = "Probability B";

const TYPE_LIST = [
  { id: "sort-venn", label: "Sort numbers into a Venn diagram" },
  { id: "list-set", label: "List a set: ∩, ∪ and ′" },
  { id: "read-venn", label: "Read a Venn diagram" },
  { id: "complete-venn", label: "Complete a Venn diagram from information" },
  { id: "venn-probability", label: "Probabilities from a Venn diagram" },
  { id: "shade-venn", label: "Describe or shade a Venn region" },
  { id: "three-set-venn", label: "Three-set Venn diagrams" },
  { id: "two-way-table", label: "Complete and read a two-way table" },
  { id: "table-to-venn", label: "Two-way tables and Venn diagrams" },
  { id: "fewest-most", label: "The fewest and the most in both" },
  { id: "or-words", label: "Or, but not both, at least and at most" },
  { id: "or-from-list", label: "“Or”: count the overlap once" },
  { id: "addition-rule", label: "The addition rule" },
  { id: "mutually-exclusive", label: "Mutually exclusive events" },
  { id: "complementary", label: "Complementary or only mutually exclusive?" },
  { id: "conditional-venn", label: "Conditional probability from a Venn diagram" },
  { id: "conditional-table", label: "Conditional probability from a table" },
  { id: "say-another-way", label: "Say it another way: given, of, if … then" },
  { id: "turned-round", label: "“If … then …” turned round" },
  { id: "percent-of-percent", label: "A percentage of a group" },
  { id: "show-not-valid", label: "Show that a claim is not valid" },
  { id: "knowing-changes", label: "Whether knowing it changes the chance" },
  { id: "small-share", label: "A small share of a big group" }
];

// a drawing question brings its finished picture for the answer key
const q = ({ answerDiagram, ...spec }) => { const out = makeQuestion(TOPIC, { ...spec, tags: ["stage5", "probability", ...(spec.tags || [])] }); if (answerDiagram) out.answerDiagram = answerDiagram; return out; };
const prob = config => ({ engine: "probability-engine", config });
const fr = (n, d) => { if (n === 0) return "0"; const g = gcd(n, d); return d / g === 1 ? String(n / g) : `[[frac:${n / g}:${d / g}]]`; };

// not simplified, for a line of working
const rawFr = (n, d) => gcd(n, d) === 1 ? fr(n, d) : `[[frac:${n}:${d}]] = ${fr(n, d)}`;
// goes through a list in a new order before anything comes up again
const deck = list => { let left = []; return () => { if (!left.length) left = shuffle(list); return left.pop(); }; };

const PAIRS = [
  { A: "Soccer", B: "Tennis", who: "students", verbA: "play soccer", verbB: "play tennis", nA: "Not soccer", nB: "Not tennis", two: "play both", none: "play neither" },
  { A: "Cat", B: "Dog", who: "families", verbA: "own a cat", verbB: "own a dog", nA: "No cat", nB: "No dog", two: "own both", none: "own neither" },
  { A: "Maths", B: "Music", who: "students", verbA: "study Maths Extension", verbB: "study Music", nA: "Not Maths", nB: "Not Music", two: "study both", none: "study neither" },
  { A: "Tea", B: "Coffee", who: "people", verbA: "drink tea", verbB: "drink coffee", nA: "No tea", nB: "No coffee", two: "drink both", none: "drink neither" },
  { A: "Dodgems", B: "Big wheel", who: "people", verbA: "rode the dodgems", verbB: "rode the big wheel", nA: "Not dodgems", nB: "Not big wheel", two: "rode both", none: "rode neither" },
  { A: "Popcorn", B: "Fairy floss", who: "people", verbA: "had popcorn", verbB: "had fairy floss", nA: "No popcorn", nB: "No fairy floss", two: "had both", none: "had neither" },
  { A: "Juggle", B: "Whistle", who: "students", verbA: "can juggle", verbB: "can whistle", nA: "Can’t juggle", nB: "Can’t whistle", two: "can do both", none: "can do neither" },
  { A: "Chess", B: "Drums", who: "students", verbA: "play chess", verbB: "play the drums", nA: "No chess", nB: "No drums", two: "play both", none: "play neither" }
];

function vennCounts() { const only1 = randInt(4, 18); const only2 = randInt(4, 18); const both = randInt(2, 10); const none = randInt(1, 9); return { A: only1, B: only2, AB: both, none }; }
const totalOf = c => c.A + c.B + c.AB + c.none;

function readVennQuestion() {
  const P = choice(PAIRS); const c = vennCounts(); const T = totalOf(c);
  return q({
    type: "read-venn", marks: 3,
    prompt: `The Venn diagram shows ${T} ${P.who} and whether they ${P.verbA} or ${P.verbB}.`,
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    subparts: [
      { label: "(a)", prompt: `How many ${P.verbA} but not ${P.verbB.replace(/^\w+ /, "")}?`, marks: 1, answer: String(c.A), working: [`Read the part of the ${P.A} circle that is outside the ${P.B} circle.`] },
      { label: "(b)", prompt: `How many ${P.verbA} or ${P.verbB} (or both)?`, marks: 1, answer: String(c.A + c.B + c.AB), working: [`Add the three parts inside the circles: ${c.A} + ${c.AB} + ${c.B} = ${c.A + c.AB + c.B}`] },
      { label: "(c)", prompt: `How many ${P.none}?`, marks: 1, answer: String(c.none), working: ["Read the number outside both circles."] }
    ],
    answer: `(a) ${c.A}; (b) ${c.A + c.B + c.AB}; (c) ${c.none}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["Venn"]
  });
}

function completeVennQuestion() {
  const P = choice(PAIRS); const c = vennCounts(); const T = totalOf(c);
  const nA = c.A + c.AB; const nB = c.B + c.AB;
  return q({
    type: "complete-venn", marks: 3,
    prompt: `Of ${T} ${P.who}, ${nA} ${P.verbA}, ${nB} ${P.verbB} and ${c.AB} ${P.two}. Complete the Venn diagram.`,
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: { A: null, B: null, AB: null, none: null } }),
    answer: `${P.A} only ${c.A}; both ${c.AB}; ${P.B} only ${c.B}; neither ${c.none}`,
    answerDiagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    working: [`Both: ${c.AB}`, `${P.A} only: ${nA} − ${c.AB} = ${c.A}`, `${P.B} only: ${nB} − ${c.AB} = ${c.B}`, `Neither: ${T} − (${c.A} + ${c.AB} + ${c.B}) = ${c.none}`],
    space: "none",
    mcEligible: false,
    tags: ["Venn", "complete"]
  });
}

function vennProbabilityQuestion() {
  const P = choice(PAIRS); const c = vennCounts(); const T = totalOf(c);
  const asks = [
    [`P(${P.A} and ${P.B})`, c.AB], [`P(${P.A} or ${P.B})`, c.A + c.B + c.AB], [`P(${P.A} only)`, c.A], [`P(neither)`, c.none], [`P(not ${P.B})`, c.A + c.none], [`P(exactly one)`, c.A + c.B]
  ];
  const [txt, n] = choice(asks);
  return q({
    type: "venn-probability", marks: 1,
    prompt: `One of the ${T} ${P.who} in the Venn diagram is chosen at random. Find ${txt}.`,
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    answer: fr(n, T),
    working: [`${n} of the ${T} ${P.who}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: asks.filter(a => a[1] !== n).slice(0, 3).map(a => fr(a[1], T)),
    tags: ["Venn", "probability"]
  });
}

const REGIONS = [
  [["AB"], "A ∩ B (A and B)", "“And” means in both circles at once: the overlap."], [["A", "B", "AB"], "A ∪ B (A or B)", "“Or” means in A, in B or in both: everything inside the two circles."], [["A"], "A only (A and not B)", "Inside circle A, but outside circle B."], [["B", "none"], "not A (A′)", "Everything outside circle A."], [["none"], "neither A nor B", "Outside both circles."], [["A", "B"], "exactly one of A or B", "Inside one circle but not the other, so the overlap is left out."]
];

function shadeVennQuestion() {
  const [regs, desc, w] = choice(REGIONS);
  const describe = Math.random() < 0.5;
  if (describe) {
    return q({ type: "shade-venn", marks: 1, prompt: "Describe the shaded region in words or set notation.", diagram: prob({ diagramType: "venn", sets: ["A", "B"], counts: {}, shade: regs }), answer: desc, working: [w], space: SPACE_SIZES.SMALL, mcDistractors: shuffle(REGIONS.filter(r => r[1] !== desc)).slice(0, 3).map(r => r[1]), tags: ["Venn", "notation"] });
  }
  return q({ type: "shade-venn", marks: 1, prompt: `Shade the region ${desc} on the Venn diagram.`, diagram: prob({ diagramType: "venn", sets: ["A", "B"], counts: {} }), answerDiagram: prob({ diagramType: "venn", sets: ["A", "B"], counts: {}, shade: regs }), answer: `Shade: ${regs.map(r => ({ AB: "the overlap", A: "A only", B: "B only", none: "outside both circles" }[r])).join(", ")}`, working: [w], space: "none", mcEligible: false, tags: ["Venn", "notation"] });
}

function threeSetVennQuestion() {
  const c = { A: randInt(2, 9), B: randInt(2, 9), C: randInt(2, 9), AB: randInt(1, 5), AC: randInt(1, 5), BC: randInt(1, 5), ABC: randInt(1, 4), none: randInt(1, 6) };
  const T = Object.values(c).reduce((a, b) => a + b, 0);
  const sets = ["Art", "Band", "Coding"];
  const asks = [
    ["take all three", c.ABC], ["take Art and Band but not Coding", c.AB], ["take exactly one activity", c.A + c.B + c.C], ["take Coding", c.C + c.AC + c.BC + c.ABC], ["take at least two activities", c.AB + c.AC + c.BC + c.ABC]
  ];
  const [txt, n] = choice(asks);
  return q({
    type: "three-set-venn", marks: 2,
    prompt: `The Venn diagram shows the activities of ${T} students. A student is chosen at random. Find the probability that they ${txt}.`,
    diagram: prob({ diagramType: "venn", sets, counts: c }),
    answer: fr(n, T),
    working: [`${n} students out of ${T}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: asks.filter(a => a[1] !== n).slice(0, 3).map(a => fr(a[1], T)),
    tags: ["Venn", "three sets"]
  });
}

function tableCounts() { const a = randInt(5, 20); const b = randInt(5, 20); const c = randInt(5, 20); const d = randInt(5, 20); return { a, b, c, d }; }

function twoWayTableQuestion() {
  const t = tableCounts();
  const rows = [["", "Walked", "Other", "Total"], ["Adults", String(t.a), "", String(t.a + t.b)], ["Children", "", String(t.d), ""], ["Total", String(t.a + t.c), "", String(t.a + t.b + t.c + t.d)]];
  const T = t.a + t.b + t.c + t.d;
  return q({
    type: "two-way-table", marks: 3,
    prompt: "The two-way table shows how adults and children came to the school fair.",
    table: { headerRow: true, rows },
    subparts: [
      { label: "(a)", prompt: "Complete the table.", marks: 2, answer: `Adults, other ${t.b}; children who walked ${t.c}; children in all ${t.c + t.d}; other in all ${t.b + t.d}`, working: ["Each row and column must add to its total."] },
      { label: "(b)", prompt: "One of these people is chosen at random. Find the probability that they are a child who walked.", marks: 1, answer: fr(t.c, T), working: [`${t.c} of the ${T} people are children who walked.`] }
    ],
    answer: `(b) ${fr(t.c, T)}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["two-way table"]
  });
}

function tableToVennQuestion() {
  const P = choice(PAIRS); const c = vennCounts();
  const rows = [["", P.B, P.nB, "Total"], [P.A, String(c.AB), String(c.A), String(c.AB + c.A)], [P.nA, String(c.B), String(c.none), String(c.B + c.none)], ["Total", String(c.AB + c.B), String(c.A + c.none), String(totalOf(c))]];
  return q({
    type: "table-to-venn", marks: 2,
    prompt: "Use the two-way table to complete the Venn diagram.",
    table: { headerRow: true, rows },
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: { A: null, B: null, AB: null, none: null } }),
    answer: `${P.A} only ${c.A}; both ${c.AB}; ${P.B} only ${c.B}; neither ${c.none}`,
    answerDiagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    working: [`The box for ${P.A} and ${P.B} is the overlap: ${c.AB}.`, `The box for ${P.A} and “${P.nB}” is ${P.A} only: ${c.A}. The box for ${P.B} and “${P.nA}” is ${P.B} only: ${c.B}.`, `The box with two noes goes outside the circles: ${c.none}.`],
    space: "none",
    mcEligible: false,
    tags: ["two-way table", "Venn"]
  });
}

function additionRuleQuestion() {
  const v = choice(["find-or", "find-and"]);
  const d = choice([20, 25, 40, 50, 100]);
  const pA = randInt(Math.round(d * 0.2), Math.round(d * 0.6)); const pB = randInt(Math.round(d * 0.2), Math.round(d * 0.5)); const pAB = randInt(1, Math.min(pA, pB) - 1);
  if (pA + pB - pAB > d) return additionRuleQuestion();
  const f = n => fr(n, d);
  if (v === "find-or") return q({ type: "addition-rule", marks: 2, prompt: `P(A) = ${f(pA)}, P(B) = ${f(pB)} and P(A and B) = ${f(pAB)}. Find P(A or B).`, answer: f(pA + pB - pAB), working: ["P(A or B) = P(A) + P(B) − P(A and B): the overlap is in both, so take it away once.", `[[frac:${pA}:${d}]] + [[frac:${pB}:${d}]] − [[frac:${pAB}:${d}]] = ${rawFr(pA + pB - pAB, d)}`], space: SPACE_SIZES.SMALL, mcDistractors: [f(pA + pB), f(pAB), f(pA + pB - 2 * pAB)].filter(x => x !== f(pA + pB - pAB)), tags: ["addition rule"] });
  return q({ type: "addition-rule", marks: 2, prompt: `P(A) = ${f(pA)}, P(B) = ${f(pB)} and P(A or B) = ${f(pA + pB - pAB)}. Find P(A and B).`, answer: f(pAB), working: ["P(A and B) = P(A) + P(B) − P(A or B): whatever was counted twice is the overlap.", `[[frac:${pA}:${d}]] + [[frac:${pB}:${d}]] − [[frac:${pA + pB - pAB}:${d}]] = ${rawFr(pAB, d)}`], space: SPACE_SIZES.SMALL, mcDistractors: [f(Math.abs(pA - pB) || 1), f(pA + pB - pAB), f(Math.min(pA, pB))].filter(x => x !== f(pAB)), tags: ["addition rule"] });
}

const ME = [
  ["rolling a 2 and rolling an odd number on one die", true, "2 is even."], ["rolling an even number and rolling a number greater than 3 on one die", false, "4 and 6 are both."],
  ["rolling a square number and rolling a prime number on one die", true, "The squares are 1 and 4. The primes are 2, 3 and 5."], ["rolling an even number and rolling a prime number on one die", false, "2 is both."],
  ["getting a head and getting a tail on one toss of a coin", true, "One toss has only one result."], ["it raining today and it being cold today", false, "A day can be both wet and cold."],
  ["drawing a multiple of 4 and drawing a multiple of 6 from tickets numbered 1 to 20", false, "12 is both."], ["drawing a multiple of 4 and drawing a multiple of 6 from tickets numbered 1 to 10", true, "The first number that is both is 12."],
  ["drawing a multiple of 5 and drawing a square number from tickets numbered 1 to 20", true, "The first number that is both is 25."], ["drawing a multiple of 5 and drawing an odd number from tickets numbered 1 to 20", false, "5 and 15 are both."],
  ["a person riding the dodgems at the fair and riding the big wheel at the fair", false, "Somebody can go on both rides."], ["one game ending in a win and the same game ending in a draw", true, "A game has only one result."]
];
const nextME = deck(ME);

function mutuallyExclusiveQuestion() {
  const [e, me, w] = nextME();
  return q({ type: "mutually-exclusive", marks: 1, prompt: `Are these events mutually exclusive? Explain: ${e}.`, answer: me ? `Yes: they cannot happen at the same time. ${w}` : `No: both can happen at the same time. ${w}`, working: [], space: SPACE_SIZES.SMALL, mcDistractors: [me ? "No: both can happen at the same time." : "Yes: they cannot happen at the same time."], tags: ["mutually exclusive"] });
}

/* ---------- sets made by a rule ---------- */
const isPrime = n => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
const RULES = {
  even: { s: "Even", many: "even numbers", one: "an even number", f: n => n % 2 === 0 },
  odd: { s: "Odd", many: "odd numbers", one: "an odd number", f: n => n % 2 === 1 },
  prime: { s: "Prime", many: "prime numbers", one: "a prime number", f: isPrime },
  square: { s: "Square", many: "square numbers", one: "a square number", f: n => Number.isInteger(Math.sqrt(n)) },
  ...Object.fromEntries([3, 4, 5, 6, 8].map(k => [`m${k}`, { s: `Multiple of ${k}`, many: `multiples of ${k}`, one: `a multiple of ${k}`, f: n => n % k === 0 }])),
  ...Object.fromEntries([10, 12, 18, 20].map(k => [`f${k}`, { s: `Factor of ${k}`, many: `factors of ${k}`, one: `a factor of ${k}`, f: n => k % n === 0 }]))
};
const upTo = n => Array.from({ length: n }, (_, i) => i + 1);
const words = L => L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`;
function regions(a, b, n) { const out = { A: [], B: [], AB: [], none: [] }; upTo(n).forEach(k => { const x = RULES[a].f(k); const y = RULES[b].f(k); out[x && y ? "AB" : x ? "A" : y ? "B" : "none"].push(k); }); return out; }

const SORTS = [["even", "m3", 9], ["even", "m3", 10], ["odd", "f12", 10], ["square", "even", 9], ["prime", "odd", 9], ["m3", "f18", 9], ["even", "f18", 10], ["prime", "f12", 7], ["f10", "even", 8], ["odd", "m3", 9], ["square", "odd", 9], ["f20", "even", 10]];
const shortIn = R => R.none.length <= 3 && R.AB.length > 0 && R.AB.length <= 3 && R.A.length > 0 && R.B.length > 0;
function sortVennQuestion() {
  const [a, b, n] = choice(SORTS.filter(z => shortIn(regions(...z)))); const R = regions(a, b, n); const S = [RULES[a].s, RULES[b].s]; const put = L => L.length ? L.join(", ") : "none";
  return q({
    type: "sort-venn", marks: 2,
    prompt: `Write each whole number from 1 to ${n} in the right region of the Venn diagram.`,
    diagram: prob({ diagramType: "venn", sets: S, counts: {} }),
    answerDiagram: prob({ diagramType: "venn", sets: S, counts: { A: R.A.join(", "), B: R.B.join(", "), AB: R.AB.join(", "), none: R.none.join(", ") } }),
    answer: `${S[0]} only: ${put(R.A)}; both: ${put(R.AB)}; ${S[1]} only: ${put(R.B)}; outside both circles: ${put(R.none)}`,
    working: ["Ask two questions about each number. Two yeses go in the overlap. Two noes go outside the circles."],
    space: "none", mcEligible: false, tags: ["Venn", "sets"]
  });
}

const SETS = [["even", "m3", 12], ["even", "f12", 12], ["odd", "prime", 12], ["m3", "f18", 12], ["even", "m5", 15], ["square", "even", 16], ["prime", "f20", 12], ["m3", "m4", 15], ["f12", "f18", 12], ["square", "odd", 12]];
function listSetQuestion() {
  const [a, b, n] = choice(SETS); const R = regions(a, b, n); const A = RULES[a]; const B = RULES[b]; const at = f => upTo(n).filter(k => f(A.f(k), B.f(k)));
  const ALL = [["A ∩ B", at((x, y) => x && y), "in A and in B"], ["A ∪ B", at((x, y) => x || y), "in A, in B or in both"], ["A ∩ B′", R.A, "in A but not in B"], ["A′ ∩ B", R.B, "in B but not in A"], ["(A ∪ B)′", R.none, "in neither A nor B"], ["A′", at(x => !x), "not in A"], ["B′", at((x, y) => !y), "not in B"]].filter(z => z[1].length > 0 && z[1].length <= 9);
  const [sym, L, said] = choice(ALL); const intro = `Use the whole numbers from 1 to ${n}. A is the set of ${A.many}, and B is the set of ${B.many}.`;
  const why = [`A is ${words(at(x => x))}.`, `B is ${words(at((x, y) => y))}.`, `${sym} means ${said}.`];
  if (Math.random() < 0.3) return q({ type: "list-set", marks: 2, prompt: `${intro} How many numbers are in ${sym}?`, answer: String(L.length), working: [...why, `They are ${words(L)}.`].map(w => L.length === 1 ? w.replace("They are", "It is") : w), space: SPACE_SIZES.SMALL, mcDistractors: [...new Set(ALL.map(z => z[1].length).concat([at(x => x).length + at((x, y) => y).length, L.length + 1]))].filter(k => k !== L.length).slice(0, 3).map(String), tags: ["sets", "notation"] });
  return q({ type: "list-set", marks: 2, prompt: `${intro} List the numbers in ${sym}.`, answer: L.join(", "), working: why, space: SPACE_SIZES.SMALL, mcDistractors: shuffle(ALL.map(z => z[1].join(", ")).filter(x => x !== L.join(", "))).slice(0, 3), tags: ["sets", "notation"] });
}

function fewestMostQuestion() {
  const P = choice(PAIRS); const tight = Math.random() < 0.8; let T; let a; let b;
  do { T = choice([20, 24, 25, 30, 32, 40]); a = randInt(Math.round(T * 0.3), Math.round(T * 0.85)); b = randInt(Math.round(T * 0.3), Math.round(T * 0.85)); } while (a === b || (tight ? a + b <= T + 1 : a + b >= T));
  const lo = Math.max(0, a + b - T); const hi = Math.min(a, b);
  return q({
    type: "fewest-most", marks: 2,
    prompt: `Of ${T} ${P.who}, ${a} ${P.verbA} and ${b} ${P.verbB}. Nobody says how many are in both groups.`,
    subparts: [
      { label: "(a)", prompt: "What is the smallest number that could be in both?", marks: 1, answer: String(lo), working: [lo ? `${a} + ${b} = ${a + b}. That is ${lo} more than ${T}, so at least ${lo} were counted twice.` : `${a} + ${b} = ${a + b}, and there are ${T} ${P.who}. So the two groups can be kept apart.`] },
      { label: "(b)", prompt: "What is the largest number that could be in both?", marks: 1, answer: String(hi), working: [`All ${hi} of the smaller group could be in the larger group as well.`] }
    ],
    answer: `(a) ${lo}; (b) ${hi}`, working: [], space: SPACE_SIZES.SMALL, tags: ["Venn", "reasoning"]
  });
}

// the same two circles, and words that ask for different people
const CALLS = [
  { t: P => `${P.verbA} or ${P.verbB}, or both`, f: c => [c.A, c.AB, c.B], w: "“Or both” keeps the overlap in. This is what “or” means in probability: the inclusive or." },
  { t: P => `${P.verbA} or ${P.verbB}, but not both`, f: c => [c.A, c.B], w: "“But not both” leaves the overlap out: the exclusive or." },
  { t: P => `do at least one of the two`, f: c => [c.A, c.AB, c.B], w: "“At least one” means one or two, so the overlap is in." },
  { t: P => `do at most one of the two`, f: c => [c.none, c.A, c.B], w: "“At most one” means none or one, so only the overlap is left out." },
  { t: P => `do exactly one of the two`, f: c => [c.A, c.B], w: "“Exactly one” leaves the overlap out." }
];
const nextCall = deck(CALLS);
function orWordsQuestion() {
  const P = choice(PAIRS.filter(p => /^(play|study)/.test(p.verbA))); const c = vennCounts(); const T = totalOf(c); const z = nextCall(); const L = z.f(c); const n = L.reduce((a, b) => a + b, 0);
  const count = Math.random() < 0.6; const others = [...new Set(CALLS.map(k => k.f(c).reduce((a, b) => a + b, 0)).concat([c.A + c.B + 2 * c.AB, c.AB]))].filter(k => k !== n && k <= T);
  return q({
    type: "or-words", marks: count ? 1 : 2,
    prompt: `The Venn diagram shows ${T} ${P.who}. ${count ? `How many ${z.t(P)}?` : `One of them is chosen at random. Find the probability that they ${z.t(P)}.`}`,
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    answer: count ? String(n) : fr(n, T),
    working: [z.w, `${L.join(" + ")} = ${n}`, ...(count ? [] : [`${n} of the ${T} ${P.who}: ${rawFr(n, T)}`])],
    space: SPACE_SIZES.SMALL,
    mcDistractors: shuffle(others).slice(0, 3).map(k => count ? String(k) : fr(k, T)),
    tags: ["Venn", "or", "at least", "at most"]
  });
}

const ORS = [["even", "m5"], ["even", "m3"], ["m3", "m4"], ["m3", "m5"], ["square", "even"], ["prime", "odd"], ["m4", "m6"], ["square", "f18"], ["f12", "f20"], ["prime", "f20"], ["m5", "odd"], ["m3", "square"]];
function orFromListQuestion() {
  const [a, b] = shuffle(choice(ORS)); const n = choice([12, 15, 20, 24, 30]); const R = regions(a, b, n); const nA = R.A.length + R.AB.length; const nB = R.B.length + R.AB.length; const or = nA + nB - R.AB.length;
  if (!R.AB.length || !R.A.length || !R.B.length || R.none.length < 2) return orFromListQuestion();
  const list = k => words(upTo(n).filter(RULES[k].f));
  return q({
    type: "or-from-list", marks: 2,
    prompt: `Tickets are numbered 1 to ${n}, and one is drawn at random. Find the probability that the number is ${RULES[a].one} or ${RULES[b].one}.`,
    answer: fr(or, n),
    working: [`${capFirst(RULES[a].many)}: ${list(a)}. That is ${nA}.`, `${capFirst(RULES[b].many)}: ${list(b)}. That is ${nB}.`, `${words(R.AB)} ${R.AB.length === 1 ? "is in both lists, so count it" : "are in both lists, so count them"} once: ${nA} + ${nB} − ${R.AB.length} = ${or}.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [nA + nB <= n ? fr(nA + nB, n) : null, fr(R.AB.length, n), fr(R.A.length + R.B.length, n), fr(nA, n), fr(R.none.length, n)].filter((x, i, L) => x && x !== fr(or, n) && L.indexOf(x) === i).slice(0, 3),
    tags: ["addition rule", "or"]
  });
}

const COMP = ["complementary", "mutually exclusive, but not complementary", "not mutually exclusive"];
const PAIR_EVENTS = [
  ["A die is rolled once.", "an even number", "an odd number", 0, "Every number is one or the other, and never both."], ["A die is rolled once.", "4 or less", "5 or more", 0, "Every number is one or the other, and never both."],
  ["A die is rolled once.", "an even number", "a 5", 1, "Both can’t happen, but a 1 or a 3 is neither."], ["A die is rolled once.", "less than 3", "more than 4", 1, "Both can’t happen, but a 3 or a 4 is neither."],
  ["A die is rolled once.", "a square number", "a prime number", 1, "Both can’t happen, but a 6 is neither."], ["A die is rolled once.", "an even number", "a prime number", 2, "A 2 is both."],
  ["A die is rolled once.", "an odd number", "less than 4", 2, "A 1 or a 3 is both."], ["Tickets are numbered 1 to 20, and one is drawn.", "a multiple of 10", "an odd number", 1, "Both can’t happen, but 2 is neither."],
  ["Tickets are numbered 1 to 20, and one is drawn.", "10 or less", "more than 10", 0, "Every number is one or the other, and never both."], ["Tickets are numbered 1 to 20, and one is drawn.", "a multiple of 5", "an even number", 2, "10 and 20 are both."],
  ["Two coins are tossed.", "two heads", "at least one tail", 0, "If it isn’t two heads, there is a tail somewhere."], ["Two coins are tossed.", "two heads", "two tails", 1, "Both can’t happen, but one head and one tail is neither."],
  ["Two coins are tossed.", "at least one head", "at least one tail", 2, "One head and one tail is both."], ["A game can end in a win, a loss or a draw.", "a win", "a loss", 1, "Both can’t happen, but a draw is neither."],
  ["A game can end in a win, a loss or a draw.", "a win", "not a win", 0, "Every game is one or the other, and never both."]
];
const nextEvents = deck(PAIR_EVENTS);
function complementaryQuestion() {
  const [s, a, b, k, w] = nextEvents();
  return q({ type: "complementary", marks: 1, prompt: `${s} Think about the events “${a}” and “${b}”. Are they complementary, mutually exclusive but not complementary, or not mutually exclusive?`, answer: capFirst(COMP[k]), working: [w], space: SPACE_SIZES.SMALL, mcDistractors: COMP.filter((_, i) => i !== k).map(capFirst), tags: ["mutually exclusive", "complementary"] });
}

/* ---------- given, of, if … then ---------- */
// one person, many people
const DOES = [
  { one: "student", many: "students", a1: "plays the drums", a: "play the drums", b1: "plays chess", b: "play chess", n1: "doesn’t play chess" },
  { one: "student", many: "students", a1: "can whistle", a: "can whistle", b1: "can juggle", b: "can juggle", n1: "can’t juggle" },
  { one: "visitor", many: "visitors", a1: "rode the big wheel", a: "rode the big wheel", b1: "had popcorn", b: "had popcorn", n1: "didn’t have popcorn" },
  { one: "player", many: "players", a1: "won a prize", a: "won a prize", b1: "wore a cap", b: "wore a cap", n1: "didn’t wear a cap" },
  { one: "visitor", many: "visitors", a1: "found the tent", a: "found the tent", b1: "had a map", b: "had a map", n1: "didn’t have a map" }
];
const turn = z => ({ ...z, a1: z.b1, a: z.b, b1: z.a1, b: z.a, n1: z.a1.startsWith("plays") ? "doesn’t play the drums" : z.a1.startsWith("can") ? "can’t whistle" : z.a1.startsWith("rode") ? "didn’t ride the big wheel" : z.a1.startsWith("won") ? "didn’t win a prize" : "didn’t find the tent" });
function sayAnotherWayQuestion() {
  const z = Math.random() < 0.5 ? choice(DOES) : turn(choice(DOES)); const p = choice([15, 20, 30, 35, 40, 60, 65, 70, 80]);
  const given = (x, y) => `The chance that a ${z.one} ${x}, given that they ${y}, is ${p}%.`; const they = t => t.replace(/^plays /, "play ").replace(/^doesn’t /, "don’t ");
  const of = (x, y) => `${p}% of the ${z.many} who ${y} ${x}`; const iff = (x, y) => `If a ${z.one} ${y}, the chance that they ${they(x)} is ${p}%`; const know = (x, y) => `Knowing that a ${z.one} ${y}, the chance that they ${they(x)} is ${p}%`;
  const v = choice(["of", "if", "know", "given"]);
  const said = v === "given" ? `${of(z.a, z.b)}.` : given(z.a1, they(z.b1)); const word = { of: "of", if: "if", know: "knowing that", given: "given that" }[v];
  const right = { of: of(z.a, z.b), if: iff(z.a1, z.b1), know: know(z.a1, z.b1), given: `The chance that a ${z.one} ${z.a1}, given that they ${they(z.b1)}, is ${p}%` }[v];
  const wrong = { of: [of(z.b, z.a), `${p}% of the ${z.many} ${z.b}, and they ${z.a} too`, `${p}% of the ${z.many} ${z.a}`], if: [iff(z.b1, z.a1), iff(z.a1, z.n1), `If a ${z.one} ${z.b1}, then they ${they(z.a1)}`], know: [know(z.b1, z.a1), know(z.a1, z.n1), `Knowing that a ${z.one} ${z.a1}, it is certain that they ${they(z.b1)}`], given: [`The chance that a ${z.one} ${z.b1}, given that they ${they(z.a1)}, is ${p}%`, `The chance that a ${z.one} ${z.a1}, given that they ${they(z.n1)}, is ${p}%`, `The chance that a ${z.one} ${z.b1} and ${z.a1} is ${p}%`] }[v];
  return q({ type: "say-another-way", marks: 1, prompt: `${said} Say the same thing again, using the word${word.includes(" ") ? "s" : ""} “${word}”.`, answer: right, working: [`Only the ${z.many} who ${z.b} count. The other way round is about a different group: the ${z.many} who ${z.a}.`], space: SPACE_SIZES.SMALL, mcDistractors: wrong, tags: ["conditional", "language"] });
}

const TURNS = [
  { s: "If a number is a multiple of 10, then it is even.", yes: "4 is even, but it isn’t a multiple of 10", no: ["20 is a multiple of 10, and it is even", "15 isn’t a multiple of 10, and it isn’t even", "Every even number ends in 0, 2, 4, 6 or 8"] },
  { s: "If a number is a multiple of 6, then it is a multiple of 3.", yes: "9 is a multiple of 3, but it isn’t a multiple of 6", no: ["12 is a multiple of 6, and it is a multiple of 3", "10 isn’t a multiple of 6, and it isn’t a multiple of 3", "6 is twice as big as 3"] },
  { s: "If a shape is a square, then it is a rectangle.", yes: "A rectangle 3 cm by 5 cm isn’t a square", no: ["A square 4 cm by 4 cm is a rectangle", "A triangle isn’t a square, and it isn’t a rectangle", "Squares and rectangles both have 4 sides"] },
  { s: "If a number is prime and greater than 2, then it is odd.", yes: "9 is odd, but it isn’t prime", no: ["7 is prime, and it is odd", "8 isn’t prime, and it isn’t odd", "2 is prime, and it is even"] },
  { s: "If you are in Sydney, then you are in New South Wales.", yes: "Somebody in Dubbo is in New South Wales, but not in Sydney", no: ["Somebody at the Sydney Opera House is in Sydney and in New South Wales", "Somebody in Perth isn’t in Sydney, and isn’t in New South Wales", "Sydney is the capital of New South Wales"] },
  { s: "If an animal is a kangaroo, then it is a marsupial.", yes: "A koala is a marsupial, but it isn’t a kangaroo", no: ["A red kangaroo is a kangaroo and a marsupial", "A dolphin isn’t a kangaroo, and it isn’t a marsupial", "Kangaroos and koalas both live in Australia"] },
  { s: "If a die shows 6, then it shows an even number.", yes: "A roll of 2 is even, but it isn’t 6", no: ["A roll of 6 is an even number", "A roll of 3 isn’t 6, and it isn’t even", "A roll of 6 has a chance of 1 in 6"] },
  { s: "If it is raining, then there are clouds in the sky.", yes: "Some cloudy days have no rain", no: ["Every rainy day has clouds", "A day with a clear blue sky has no rain", "Clouds are made of tiny drops of water"] }
];
const nextTurn = deck(TURNS);
function turnedRoundQuestion() {
  const z = nextTurn();
  return q({ type: "turned-round", marks: 1, prompt: `This is always true: “${z.s}” Give an example to show that it isn’t always true the other way round.`, answer: z.yes, working: ["The example has to fit the second part, but not the first part.", "One example is enough. Other examples are right too."], space: SPACE_SIZES.SMALL, mcDistractors: z.no, tags: ["conditional", "language", "converse"] });
}

const GROUPS_ = [
  { all: "people at the fair", b: "have a hat", a: "have a balloon", ab: "have a hat and a balloon", bw: "with a hat", do2: "have both" }, { all: "visitors", b: "have a map", a: "have a pass", ab: "have a map and a pass", bw: "with a map", do2: "have both" },
  { all: "students", b: "play chess", a: "play the drums", ab: "play chess and the drums", bw: "who play chess", do2: "do both" }, { all: "people", b: "rode the dodgems", a: "rode the big wheel", ab: "rode the dodgems and the big wheel", bw: "who rode the dodgems", do2: "rode both" }
];
function percentOfPercentQuestion() {
  const z = choice(GROUPS_); let g; let s; do { g = choice([20, 25, 30, 40, 50, 60, 75, 80]); s = choice([10, 20, 25, 30, 40, 50, 60, 75]); } while (g * s % 100 !== 0 || g === s);
  const both = g * s / 100;
  if (Math.random() < 0.6) return q({ type: "percent-of-percent", marks: 2, prompt: `${g}% of the ${z.all} ${z.b}. ${s}% of the ones ${z.bw} also ${z.a}. What percentage of all the ${z.all} ${z.do2}?`, answer: `${both}%`, working: [`${s}% of the ${g}%, not ${s}% of everybody.`, `Of 100 people, ${g} ${z.b}. ${s}% of ${g} is ${both}.`], space: SPACE_SIZES.SMALL, mcDistractors: [`${g + s}%`, `${Math.abs(g - s)}%`, `${s}%`, `${Math.round((g + s) / 2)}%`].filter(x => x !== `${both}%`), tags: ["conditional", "percentages"] });
  return q({ type: "percent-of-percent", marks: 2, prompt: `${g}% of the ${z.all} ${z.b}. ${both}% of the ${z.all} ${z.ab}. What percentage of the ones ${z.bw} also ${z.a}?`, answer: `${s}%`, working: [`Of 100 people, ${g} ${z.b}, and ${both} of those also ${z.a}.`, `${both} out of ${g} is ${s}%.`], space: SPACE_SIZES.SMALL, mcDistractors: [`${both}%`, `${g - both}%`, `${g + both}%`, `${100 - s}%`].filter(x => x !== `${s}%`), tags: ["conditional", "percentages"] });
}

/* a two-way table about two things people did or had */
const ASKS = [
  { many: "visitors", one: "A visitor", a: "found the tent", b: "had a map", A: "Found the tent", nA: "Didn’t find it", B: "Had a map", nB: "No map", nb: "didn’t have a map" },
  { many: "players", one: "A player", a: "won a prize", b: "wore a cap", A: "Won a prize", nA: "Didn’t win", B: "Wore a cap", nB: "No cap", nb: "didn’t wear a cap" },
  { many: "students", one: "A student", a: "passed the test", b: "studied", A: "Passed", nA: "Didn’t pass", B: "Studied", nB: "Didn’t study", nb: "didn’t study" },
  { many: "seeds", one: "A gardener", a: "grew", b: "were in the sun", A: "Grew", nA: "Didn’t grow", B: "In the sun", nB: "In the shade", nb: "were in the shade" }
];
const twoWay = (z, t) => ({ headerRow: true, rows: [["", z.A, z.nA, "Total"], [z.B, t.a, t.b, t.a + t.b], [z.nB, t.c, t.d, t.c + t.d], ["Total", t.a + t.c, t.b + t.d, t.a + t.b + t.c + t.d]].map(r => r.map(String)) });
function showNotValidQuestion() {
  const z = choice(ASKS); const c = randInt(2, 8); const a = c + randInt(3, 9); const b = a + randInt(4, 16); const d = randInt(3, 15); const T = a + b + c + d;
  const W = z.many === "seeds" ? "that" : "who"; const of = (n, x, k, y) => `Of the ${n} ${z.many} ${W} ${x}, ${k} ${y}`;
  return q({
    type: "show-not-valid", marks: 2,
    prompt: `${z.one} says, “Most of the ${z.many} ${W} ${z.a} ${z.b}. So most of the ${z.many} ${W} ${z.b} ${z.a}.” Use numbers from the table to show that this is not valid.`,
    table: twoWay(z, { a, b, c, d }),
    answer: of(a + b, z.b, a, z.a),
    working: [`${a} is less than half of ${a + b}, so it isn’t “most”.`, `The first sentence is about a different group: the ${a + c} ${z.many} ${W} ${z.a}.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [of(a + c, z.a, a, z.b), `Of all ${T} ${z.many}, ${a + c} ${z.a}`, of(c + d, z.nb, c, z.a)],
    tags: ["conditional", "two-way table", "claims"]
  });
}

function knowingChangesQuestion() {
  const z = choice(ASKS.slice(0, 3)); const v = choice(["same", "up", "down"]); let t; let g = 0;
  do {
    if (v === "same") { const [p, w] = choice([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]); const m = randInt(2, 6); const n = randInt(2, 6); t = { a: p * m, b: (w - p) * m, c: p * n, d: (w - p) * n }; if (m === n) t.a = 0; } else { t = { a: randInt(3, 20), b: randInt(3, 20), c: randInt(3, 20), d: randInt(3, 20) }; }
    g = t.a / (t.a + t.b) - (t.a + t.c) / (t.a + t.b + t.c + t.d);
  } while (t.a < 2 || (v === "same" ? Math.abs(g) > 1e-9 : v === "up" ? g < 0.08 : g > -0.08));
  const T = t.a + t.b + t.c + t.d; const before = fr(t.a + t.c, T); const after = fr(t.a, t.a + t.b); const one = z.one.toLowerCase();
  return q({
    type: "knowing-changes", marks: 3,
    prompt: `One of the ${z.many} is chosen at random. Then you find out that they ${z.b}. Does the chance that they ${z.a} go up, go down or stay the same? Show both chances.`,
    table: twoWay(z, t),
    answer: v === "same" ? `It stays the same: ${before} both times` : `It goes ${v}: from ${before} to ${after}`,
    working: [`Before: ${t.a + t.c} of all ${T} ${z.a}, so ${before}.`, `After: only the ${t.a + t.b} who ${z.b} count, and ${t.a} of them ${z.a}, so ${after}.`, v === "same" ? "Knowing it makes no difference: the two events are independent." : "Knowing it makes a difference: the two events are dependent."],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: ["It stays the same", "It goes up", "It goes down"].filter((_, i) => i !== ["same", "up", "down"].indexOf(v)),
    tags: ["conditional", "two-way table"]
  });
}

const RARE = [
  { s: (p, f, g) => `Out of 1,000 emails, ${p}% are spam. The word FREE is in ${f}% of the spam, and in ${g}% of the other emails. An email has the word FREE.`, ask: "What is the probability that it is spam?", S: "spam emails", N: "other emails", h: "have the word FREE" },
  { s: (p, f, g) => `Out of 1,000 toys, ${p}% are faulty. A machine beeps for ${f}% of the faulty toys, and for ${g}% of the good ones. It beeps for one toy.`, ask: "What is the probability that the toy is faulty?", S: "faulty toys", N: "good toys", h: "make it beep" },
  { s: (p, f, g) => `Out of 1,000 days, it rains on ${p}% of them. The rain siren goes off on ${f}% of the wet days, and on ${g}% of the dry days. The siren goes off.`, ask: "What is the probability that it is a wet day?", S: "wet days", N: "dry days", h: "have the siren" }
];
function smallShareQuestion() {
  const z = choice(RARE); const p = choice([2, 4, 5, 10]); const f = choice([80, 90]); const g = choice([5, 10, 20]); const S = 10 * p; const x = S * f / 100; const y = (1000 - S) * g / 100;
  if (!Number.isInteger(x) || !Number.isInteger(y)) return smallShareQuestion();
  return q({
    type: "small-share", marks: 3,
    prompt: `${z.s(p, f, g)} ${z.ask}`,
    answer: fr(x, x + y),
    working: [`${S} ${z.S}: ${f}% is ${x}.`, `${1000 - S} ${z.N}: ${g}% is ${y}.`, `So ${x} + ${y} = ${x + y} ${z.h}, and ${x} of those are ${z.S}.`, ...(y > x ? ["Here a small share of the big group is more than a big share of the small group."] : [])],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [fr(f, 100), fr(x, 1000), fr(p, 100), fr(y, x + y)].filter((k, i, L) => k !== fr(x, x + y) && L.indexOf(k) === i).slice(0, 3),
    tags: ["conditional", "percentages"]
  });
}

function conditionalVennQuestion() {
  const P = choice(PAIRS); const c = vennCounts();
  const given = choice(["B", "A"]);
  const den = given === "B" ? c.B + c.AB : c.A + c.AB;
  return q({
    type: "conditional-venn", marks: 2,
    prompt: `One of the ${totalOf(c)} ${P.who} in the Venn diagram is chosen at random. Given that they ${given === "B" ? P.verbB : P.verbA}, find the probability that they also ${given === "B" ? P.verbA : P.verbB}.`,
    diagram: prob({ diagramType: "venn", sets: [P.A, P.B], counts: c }),
    answer: fr(c.AB, den),
    working: [`Only the ${den} who ${given === "B" ? P.verbB : P.verbA} count now.`, `Of those, ${c.AB} also ${given === "B" ? P.verbA : P.verbB}: ${rawFr(c.AB, den)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [fr(c.AB, totalOf(c)), fr(c.AB, given === "B" ? c.A + c.AB : c.B + c.AB), fr(given === "B" ? c.B : c.A, den)].filter(x => x !== fr(c.AB, den)),
    tags: ["conditional"]
  });
}

function conditionalTableQuestion() {
  const t = tableCounts(); const T = t.a + t.b + t.c + t.d;
  const rows = [["", "Passed", "Failed", "Total"], ["Studied", String(t.a), String(t.b), String(t.a + t.b)], ["Did not study", String(t.c), String(t.d), String(t.c + t.d)], ["Total", String(t.a + t.c), String(t.b + t.d), String(T)]];
  const v = choice(["pass-given-study", "study-given-pass", "fail-given-not"]);
  const [num, den, txt, grp, did] = v === "pass-given-study" ? [t.a, t.a + t.b, "passed, given that they studied", "studied", "passed"] : v === "study-given-pass" ? [t.a, t.a + t.c, "studied, given that they passed", "passed", "studied"] : [t.d, t.c + t.d, "failed, given that they did not study", "did not study", "failed"];
  return q({
    type: "conditional-table", marks: 2,
    prompt: `A student is chosen at random. Use the table to find the probability that the student ${txt}.`,
    table: { headerRow: true, rows },
    answer: fr(num, den),
    working: [`Only the ${den} students who ${grp} count now.`, `Of those, ${num} ${did}: ${rawFr(num, den)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [fr(num, T), fr(num, v === "pass-given-study" ? t.a + t.c : t.a + t.b), fr(den - num, den)].filter(x => x !== fr(num, den)),
    tags: ["conditional", "two-way table"]
  });
}

const GENERATORS = {
  "sort-venn": sortVennQuestion,
  "list-set": listSetQuestion,
  "read-venn": readVennQuestion,
  "complete-venn": completeVennQuestion,
  "venn-probability": vennProbabilityQuestion,
  "shade-venn": shadeVennQuestion,
  "three-set-venn": threeSetVennQuestion,
  "two-way-table": twoWayTableQuestion,
  "table-to-venn": tableToVennQuestion,
  "addition-rule": additionRuleQuestion,
  "mutually-exclusive": mutuallyExclusiveQuestion,
  "conditional-venn": conditionalVennQuestion,
  "conditional-table": conditionalTableQuestion,
  "fewest-most": fewestMostQuestion,
  "or-words": orWordsQuestion,
  "or-from-list": orFromListQuestion,
  "complementary": complementaryQuestion,
  "say-another-way": sayAnotherWayQuestion,
  "turned-round": turnedRoundQuestion,
  "percent-of-percent": percentOfPercentQuestion,
  "show-not-valid": showNotValidQuestion,
  "knowing-changes": knowingChangesQuestion,
  "small-share": smallShareQuestion
};

export function getProbabilityBQuestionTypes() { return TYPE_LIST; }
export function generateProbabilityBQuestions({ count = 6, allowedTypes = null } = {}) {
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes });
}
