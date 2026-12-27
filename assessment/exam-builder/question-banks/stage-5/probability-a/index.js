/*
  Mills Maths Tools — Stage 5 Question Bank: Probability A
  ---------------------------------------------------------
  question-banks/stage-5/probability-a/index.js

  NSW Mathematics K–10 (2022), Stage 5, MA5-PRO-C-01 (Core):
    solves problems involving the probabilities of multistage chance
    experiments, with and without replacement.

  Content:
    - sample spaces for two- and three-stage experiments: lists, tables
      (grids) and tree diagrams
    - independent events: multiply along branches, add the paths
    - dependent events: drawing without replacement
    - "at least one" through the complement
    - expected frequency and relative frequency; simulations
    - designing a simulation: a device with the same chance, what one go is,
      reading random digits, things that are not put back, and judging a result

  Trees are drawn by the probability engine; every probability in an answer
  is the exact product/sum of the fractions on the drawn branches.
*/

import {
  SPACE_SIZES, randInt, choice, shuffle, makeQuestion, generateFromRegistry, gcd
} from "../../_shared/bank-helpers.js";

const TOPIC = "Probability A";

const TYPE_LIST = [
  { id: "list-sample-space", label: "List the sample space" },
  { id: "two-dice-grid", label: "Two-dice (grid) probabilities" },
  { id: "complete-tree", label: "Complete a probability tree" },
  { id: "tree-independent", label: "Tree diagrams: independent events" },
  { id: "tree-without-replacement", label: "Tree diagrams: without replacement" },
  { id: "with-vs-without", label: "With or without replacement?" },
  { id: "at-least-one", label: "At least one (complement)" },
  { id: "three-stage", label: "Three-stage experiments" },
  { id: "expected-frequency", label: "Expected frequency" },
  { id: "relative-frequency", label: "Relative frequency and simulation" },
  { id: "choose-stand-in", label: "Choose a stand-in for a simulation" },
  { id: "one-go", label: "Say what one go of a simulation is" },
  { id: "random-digits", label: "Read random digits and estimate" },
  { id: "repeated-number", label: "Simulate without replacement" },
  { id: "judge-simulation", label: "Judge the result of a simulation" },
  { id: "design-simulation", label: "Design a simulation" }
];

const q = spec => makeQuestion(TOPIC, { ...spec, tags: ["stage5", "probability", ...(spec.tags || [])] });
const prob = config => ({ engine: "probability-engine", config });

/* fractions */
const F = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
const fr = (n, d) => { if (n === 0) return "0"; const [a, b] = F(n, d); return b === 1 ? String(a) : `[[frac:${a}:${b}]]`; };
const ft = (n, d) => { const [a, b] = F(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
const mulF = (...ps) => ps.reduce((acc, p) => [acc[0] * p[0], acc[1] * p[1]], [1, 1]);
const addF = (...ps) => ps.reduce((acc, p) => [acc[0] * p[1] + p[0] * acc[1], acc[1] * p[1]], [0, 1]);

function listSampleSpaceQuestion() {
  const v = choice(["coin-die", "three-coins", "spinner-coin"]);
  if (v === "coin-die") return q({ type: "list-sample-space", marks: 2, prompt: "A coin is tossed and a six-sided die is rolled. List the sample space and find P(a head and an even number).", answer: "H1, H2, H3, H4, H5, H6, T1, T2, T3, T4, T5, T6; P = [[frac:3:12]] = [[frac:1:4]]", working: ["12 equally likely outcomes; H2, H4, H6 are favourable."], space: SPACE_SIZES.MEDIUM, mcEligible: false, tags: ["sample space"] });
  if (v === "three-coins") { const k = randInt(0, 3); const counts = [1, 3, 3, 1]; return q({ type: "list-sample-space", marks: 2, prompt: `Three coins are tossed. List the sample space and find P(exactly ${k} head${k === 1 ? "" : "s"}).`, answer: `HHH, HHT, HTH, THH, HTT, THT, TTH, TTT; P = ${fr(counts[k], 8)}`, working: [`${counts[k]} of the 8 outcomes have exactly ${k} heads.`], space: SPACE_SIZES.MEDIUM, mcEligible: false, tags: ["sample space"] }); }
  const cols = shuffle(["red", "blue", "green"]);
  return q({ type: "list-sample-space", marks: 2, prompt: `A spinner with three equal sections (red, blue, green) is spun and a coin is tossed. List the sample space and find P(${cols[0]} and a tail).`, answer: `RH, RT, BH, BT, GH, GT; P = [[frac:1:6]]`, working: ["6 equally likely outcomes, 1 favourable."], space: SPACE_SIZES.MEDIUM, mcEligible: false, tags: ["sample space"] });
}

function twoDiceGridQuestion() {
  const v = choice(["sum", "sumAtLeast", "double", "product"]);
  let count = 0; let desc = "";
  const target = randInt(4, 10); const at = randInt(8, 11); const pr = choice([6, 12, 4]);
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    if (v === "sum" && a + b === target) count++;
    if (v === "sumAtLeast" && a + b >= at) count++;
    if (v === "double" && a === b) count++;
    if (v === "product" && a * b === pr) count++;
  }
  desc = v === "sum" ? `a total of ${target}` : v === "sumAtLeast" ? `a total of at least ${at}` : v === "double" ? "a double" : `a product of ${pr}`;
  return q({
    type: "two-dice-grid", marks: 2,
    prompt: `Two fair six-sided dice are rolled. Draw a grid (table) of outcomes and find the probability of ${desc}.`,
    answer: fr(count, 36),
    working: ["36 equally likely outcomes in a 6 × 6 grid", `${count} are favourable: ${count}/36 = ${ft(count, 36)}`],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [fr(count, 12), fr(count + 1, 36), fr(count, 11)].filter(x => x !== fr(count, 36)),
    tags: ["grid", "dice"]
  });
}

function binTree(pA, labels, twoStage = true) {
  const [a, b] = labels;
  const pa = `${pA[0]}/${pA[1]}`; const pb = `${pA[1] - pA[0]}/${pA[1]}`;
  const kids = () => [{ label: a, short: a[0], p: pa }, { label: b, short: b[0], p: pb }];
  return [{ label: a, short: a[0], p: pa, children: twoStage ? kids() : [] }, { label: b, short: b[0], p: pb, children: twoStage ? kids() : [] }];
}

const INDEP = [
  { ctx: "A basketballer makes a free throw with probability {p}. She takes two shots.", labels: ["Score", "Miss"], ps: [[3, 5], [7, 10], [4, 5], [2, 3]] },
  { ctx: "The probability that it rains on any day is {p}. Consider two days.", labels: ["Rain", "No rain"], ps: [[1, 4], [2, 5], [3, 10], [1, 3]] },
  { ctx: "A biased coin lands heads with probability {p}. It is tossed twice.", labels: ["Head", "Tail"], ps: [[2, 3], [3, 5], [3, 4]] }
];

function completeTreeQuestion() {
  const c = choice(INDEP); const p = choice(c.ps);
  const tree = binTree(p, c.labels);
  // blank some branches
  tree[1].p = null; tree[0].children[1].p = null; tree[1].children[0].p = null;
  return q({
    type: "complete-tree", marks: 2,
    prompt: `${c.ctx.replace("{p}", fr(...p))} Complete the probability tree.`,
    diagram: prob({ diagramType: "tree", branches: tree, stageNames: ["1st", "2nd"] }),
    answer: `Missing: ${c.labels[1]} ${fr(p[1] - p[0], p[1])} (first stage and second-stage branches); ${c.labels[0]} ${fr(...p)}`,
    working: ["Branches from each point add to 1.", "Independent: second-stage probabilities are the same as the first."],
    space: "none",
    mcEligible: false,
    tags: ["tree", "complete"]
  });
}

function treeIndependentQuestion() {
  const c = choice(INDEP); const p = choice(c.ps);
  const P = [p[0], p[1]]; const Q = [p[1] - p[0], p[1]];
  const ask = choice(["both", "neither", "exactly-one", "second"]);
  const res = ask === "both" ? mulF(P, P) : ask === "neither" ? mulF(Q, Q) : ask === "exactly-one" ? addF(mulF(P, Q), mulF(Q, P)) : P;
  const [A, B] = c.labels;
  const txt = { both: `${A.toLowerCase()} both times`, neither: `${A.toLowerCase()} neither time`, "exactly-one": `${A.toLowerCase()} exactly once`, second: "" }[ask];
  const prompt = ask === "second" ? `${c.ctx.replace("{p}", fr(...p))} Use the tree to find P(${A.toLowerCase()} on the second trial).` : `${c.ctx.replace("{p}", fr(...p))} Use the tree to find P(${txt}).`;
  return q({
    type: "tree-independent", marks: 2,
    prompt,
    diagram: prob({ diagramType: "tree", branches: binTree(p, c.labels), outcomes: true }),
    answer: fr(...res),
    working: ask === "both" ? [`${ft(...P)} × ${ft(...P)} = ${ft(...res)}`] : ask === "neither" ? [`${ft(...Q)} × ${ft(...Q)} = ${ft(...res)}`] : ask === "exactly-one" ? [`${ft(...P)} × ${ft(...Q)} + ${ft(...Q)} × ${ft(...P)} = ${ft(...res)}`] : [`${ft(...P)} × ${ft(...P)} + ${ft(...Q)} × ${ft(...P)} = ${ft(...P)}`, "(Independent: the first trial does not matter.)"],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [fr(...mulF(P, P)), fr(...mulF(P, Q)), fr(...addF(mulF(P, P), mulF(Q, Q))), fr(...mulF(Q, Q))].filter(x => x !== fr(...res)),
    tags: ["tree", "independent"]
  });
}

function treeWithoutReplacementQuestion() {
  const r = randInt(3, 7); const b = randInt(2, 6); const n = r + b;
  const ask = choice(["both-red", "same", "one-each", "both-blue"]);
  const RR = [r * (r - 1), n * (n - 1)]; const BB = [b * (b - 1), n * (n - 1)]; const RB = [r * b, n * (n - 1)];
  const res = ask === "both-red" ? RR : ask === "both-blue" ? BB : ask === "same" ? addF(RR, BB) : addF(RB, RB);
  const tree = [
    { label: "Red", short: "R", p: `${r}/${n}`, children: [{ label: "Red", short: "R", p: `${r - 1}/${n - 1}` }, { label: "Blue", short: "B", p: `${b}/${n - 1}` }] },
    { label: "Blue", short: "B", p: `${b}/${n}`, children: [{ label: "Red", short: "R", p: `${r}/${n - 1}` }, { label: "Blue", short: "B", p: `${b - 1}/${n - 1}` }] }
  ];
  const desc = { "both-red": "both red", "both-blue": "both blue", same: "the same colour", "one-each": "one of each colour" }[ask];
  return q({
    type: "tree-without-replacement", marks: 3,
    prompt: `A bag holds ${r} red and ${b} blue counters. Two are taken out, one after the other, without replacement. Find P(${desc}).`,
    diagram: prob({ diagramType: "tree", branches: tree, outcomes: true, stageNames: ["1st", "2nd"] }),
    answer: fr(...res),
    working: ["The second-draw fractions have denominator " + (n - 1) + " because one counter has gone.", ask === "both-red" ? `${r}/${n} × ${r - 1}/${n - 1} = ${ft(...RR)}` : ask === "both-blue" ? `${b}/${n} × ${b - 1}/${n - 1} = ${ft(...BB)}` : ask === "same" ? `${ft(...RR)} + ${ft(...BB)} = ${ft(...res)}` : `${r}/${n} × ${b}/${n - 1} + ${b}/${n} × ${r}/${n - 1} = ${ft(...res)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: ask === "both-red" ? [fr(r * r, n * n), fr(2 * r - 1, 2 * n - 1)] : ask === "both-blue" ? [fr(b * b, n * n)] : ask === "same" ? [fr(r * r + b * b, n * n)] : [fr(r * b, n * (n - 1)), fr(2 * r * b, n * n)],
    tags: ["tree", "without replacement"]
  });
}

function withVsWithoutQuestion() {
  const r = randInt(3, 6); const b = randInt(2, 5); const n = r + b;
  const w = fr(r * r, n * n); const wo = fr(r * (r - 1), n * (n - 1));
  return q({
    type: "with-vs-without", marks: 3,
    prompt: `A box holds ${r} green and ${b} yellow balls. Two balls are drawn. Find P(both green) (a) with replacement and (b) without replacement. Explain why they differ.`,
    answer: `(a) ${w}; (b) ${wo}. Without replacement the second draw has one fewer green ball and one fewer ball in total, so it is less likely.`,
    working: [`(a) ${r}/${n} × ${r}/${n}`, `(b) ${r}/${n} × ${r - 1}/${n - 1}`],
    space: SPACE_SIZES.MEDIUM,
    mcEligible: false,
    tags: ["replacement"]
  });
}

function atLeastOneQuestion() {
  const v = choice(["dice", "coins", "shots"]);
  if (v === "dice") { const k = choice([2, 3]); return q({ type: "at-least-one", marks: 2, prompt: `${k} fair dice are rolled. Find the probability of at least one six.`, answer: fr(6 ** k - 5 ** k, 6 ** k), working: [`P(no sixes) = (5/6)${k === 2 ? "²" : "³"} = ${5 ** k}/${6 ** k}`, `P(at least one) = 1 − ${5 ** k}/${6 ** k} = ${ft(6 ** k - 5 ** k, 6 ** k)}`], space: SPACE_SIZES.SMALL, mcDistractors: [fr(k, 6), fr(1, 6 ** k), fr(5 ** k, 6 ** k)], tags: ["complement"] }); }
  if (v === "coins") { const k = choice([3, 4]); return q({ type: "at-least-one", marks: 2, prompt: `A coin is tossed ${k} times. Find P(at least one head).`, answer: fr(2 ** k - 1, 2 ** k), working: [`P(no heads) = (1/2)${k === 3 ? "³" : "⁴"} = 1/${2 ** k}`, `1 − 1/${2 ** k} = ${ft(2 ** k - 1, 2 ** k)}`], space: SPACE_SIZES.SMALL, mcDistractors: [fr(1, 2), fr(k, 2 ** k), fr(1, 2 ** k)], tags: ["complement"] }); }
  const p = choice([[1, 3], [2, 5], [1, 4]]); const Qp = [p[1] - p[0], p[1]];
  return q({ type: "at-least-one", marks: 2, prompt: `The probability that an archer hits the target is ${fr(...p)}. She shoots twice. Find P(she hits at least once).`, answer: fr(...addF([1, 1], [-Qp[0] * Qp[0], Qp[1] * Qp[1]])), working: [`P(miss both) = ${ft(...Qp)} × ${ft(...Qp)} = ${ft(Qp[0] ** 2, Qp[1] ** 2)}`, `1 − ${ft(Qp[0] ** 2, Qp[1] ** 2)}`], space: SPACE_SIZES.SMALL, mcDistractors: [fr(...mulF(p, p)), fr(2 * p[0], p[1])], tags: ["complement"] });
}

function threeStageQuestion() {
  const p = choice([[1, 2], [1, 3], [2, 5]]); const Qp = [p[1] - p[0], p[1]];
  const labels = p[0] * 2 === p[1] ? ["Boy", "Girl"] : ["Win", "Lose"];
  const node = (depth) => depth === 0 ? [] : [{ label: labels[0], short: labels[0][0], p: `${p[0]}/${p[1]}`, children: node(depth - 1) }, { label: labels[1], short: labels[1][0], p: `${Qp[0]}/${Qp[1]}`, children: node(depth - 1) }];
  const exactly2 = mulF([3, 1], mulF(p, p, Qp));
  return q({
    type: "three-stage", marks: 3,
    prompt: labels[0] === "Boy" ? "A family has three children. Assume a boy and a girl are equally likely. Use the tree to find P(exactly two boys)." : `A team wins each game with probability ${fr(...p)}, independently. It plays three games. Use the tree to find P(exactly two wins).`,
    diagram: prob({ diagramType: "tree", branches: node(3), outcomes: true }),
    answer: fr(...exactly2),
    working: [`Three paths have exactly two: ${labels[0][0]}${labels[0][0]}${labels[1][0]}, ${labels[0][0]}${labels[1][0]}${labels[0][0]}, ${labels[1][0]}${labels[0][0]}${labels[0][0]}`, `3 × ${ft(...p)} × ${ft(...p)} × ${ft(...Qp)} = ${ft(...exactly2)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [fr(...mulF(p, p, Qp)), fr(2, 3), fr(...mulF(p, p))].filter(x => x !== fr(...exactly2)),
    tags: ["tree", "three stages"]
  });
}

function expectedFrequencyQuestion() {
  const v = choice(["dice", "spinner", "tree"]);
  if (v === "dice") { const n = choice([180, 360, 720]); return q({ type: "expected-frequency", marks: 1, prompt: `Two dice are rolled ${n} times. How many times would you expect a total of 7?`, answer: String(n / 6), working: ["P(total 7) = 6/36 = 1/6", `${n} × 1/6 = ${n / 6}`], space: SPACE_SIZES.SMALL, mcDistractors: [String(n / 12), String(n / 36 * 7), String(n / 2)], tags: ["expected"] }); }
  if (v === "spinner") { const n = choice([100, 200, 400]); const p = choice([[1, 4], [2, 5], [3, 10]]); return q({ type: "expected-frequency", marks: 1, prompt: `A spinner lands on blue with probability ${fr(...p)}. How many blues would you expect in ${n} spins?`, answer: String((n * p[0]) / p[1]), working: [`${n} × ${ft(...p)}`], space: SPACE_SIZES.SMALL, mcDistractors: [String(n / p[1]), String(n - (n * p[0]) / p[1])], tags: ["expected"] }); }
  const n = choice([80, 200, 400]); const pr = [3, 10]; const e = n * (pr[0] * pr[0]) / (pr[1] * pr[1]);
  return q({ type: "expected-frequency", marks: 2, prompt: `The probability a light turns red as you arrive is ${fr(...pr)}. Each morning you pass two such lights (independent). In ${n} mornings, how many times would you expect both to be red?`, answer: String(e), working: [`P(both) = ${ft(...pr)} × ${ft(...pr)} = 9/100`, `${n} × 9/100 = ${e}`], space: SPACE_SIZES.SMALL, mcDistractors: [String(n * 3 / 10), String(n * 6 / 10)], tags: ["expected"] });
}

function relativeFrequencyQuestion() {
  const trials = choice([50, 80, 100, 200]); const hits = randInt(Math.round(trials * 0.2), Math.round(trials * 0.45));
  return q({
    type: "relative-frequency", marks: 3,
    prompt: `A simulation of a game was run ${trials} times and the player won ${hits} times.`,
    subparts: [
      { label: "(a)", prompt: "Find the relative frequency of a win.", marks: 1, answer: fr(hits, trials), working: [`${hits} wins in ${trials} games = ${fr(hits, trials)}`] },
      { label: "(b)", prompt: "Estimate how many wins there would be in 1000 games.", marks: 1, answer: String(Math.round(1000 * hits / trials)), working: [`1000 × ${ft(hits, trials)} ${1000 * hits % trials ? "≈" : "="} ${Math.round(1000 * hits / trials)}`] },
      { label: "(c)", prompt: "How could the estimate be made more reliable?", marks: 1, answer: "Run more trials: relative frequency gets closer to the true probability as the number of trials increases.", working: [] }
    ],
    answer: `(a) ${fr(hits, trials)}; (b) ${Math.round(1000 * hits / trials)}; (c) more trials`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["relative frequency", "simulation"]
  });
}

/* ── designing and using simulations ─────────────────────── */

const WORDS = ["zero", "one", "two", "three", "four", "five"];
// what happens, how often it works out, and the word for it
const HAPPENS = [
  { s: n => `A player gets ${n} in every 10 free throws in.`, w: "it goes in", one: "one free throw" },
  { s: n => `${n} in every 10 of these seeds grow.`, w: "it grows", one: "one seed" },
  { s: n => `A bus is on time ${n} days in every 10.`, w: "it’s on time", one: "one day" },
  { s: n => `${n} in every 10 packets have a prize.`, w: "a prize", one: "one packet" }
];
const HUNDRED = [
  { s: n => `${n}% of shots go in.`, w: "it goes in", one: "one shot" },
  { s: n => `It rains on ${n}% of days in one month.`, w: "it rains", one: "one day" },
  { s: n => `${n}% of visitors buy a ticket.`, w: "a ticket", one: "one visitor" }
];
const DIE = [
  { s: "1 in every 3 cups has a star underneath.", w: "a star", one: "one cup", k: 2 },
  { s: "1 in every 6 packets has a gold sticker.", w: "a gold sticker", one: "one packet", k: 1 },
  { s: "2 in every 3 calls are answered.", w: "it’s answered", one: "one call", k: 4 }
];
const digs = (n, w) => `One digit, 0 to 9: ${n === 1 ? "0 means" : n === 2 ? "0 and 1 mean" : `0 to ${n - 1} mean`} ${w}`;
const faces = (k, w) => `One roll of a die: ${k === 1 ? "6 means" : k === 2 ? "1 and 2 mean" : `1 to ${k} mean`} ${w}`;

function chooseStandInQuestion() {
  const v = choice(["ten", "ten", "hundred", "die"]); const coin = w => `One flip of a coin: heads means ${w}`;
  const make = (C, story, answer, wrong, why) => q({
    type: "choose-stand-in", marks: 1,
    prompt: `${story} Which device can stand in for ${C.one} in a simulation, with exactly the same chance?`,
    answer, working: [why], space: SPACE_SIZES.SMALL, mcDistractors: wrong, tags: ["simulation"]
  });
  if (v === "die") { const C = choice(DIE); return make(C, C.s, faces(C.k, C.w), [faces(C.k + 1, C.w), coin(C.w), digs(C.k === 4 ? 6 : 3, C.w)], `${C.k} of the 6 faces is ${fr(C.k, 6)} of the rolls, on average. A spinner with 6 equal parts works too.`); }
  if (v === "hundred") {
    const C = choice(HUNDRED); const n = choice([15, 24, 35, 45, 62, 65, 85]); const two = k => `Two digits, 00 to 99: 00 to ${k} mean ${C.w}`;
    return make(C, C.s(n), two(n - 1), [two(n), two(n + 9), digs(Math.round(n / 10) === n / 10 ? 1 : Math.max(2, Math.floor(n / 10)), C.w)], `00 to ${n - 1} is ${n} of the 100 numbers. 00 to ${n} is ${n + 1} of them. Tickets numbered 1 to 100 work too.`);
  }
  const C = choice(HAPPENS); const n = choice([2, 3, 4, 6, 7, 8, 9]);
  return make(C, C.s(n), digs(n, C.w), [digs(n + 1, C.w), coin(C.w), faces(n > 5 ? 5 : 2, C.w)].filter(x => x !== digs(10, C.w)).concat(n === 9 ? [digs(8, C.w)] : []), `${n === 2 ? "0 and 1 are" : `0 to ${n - 1} is`} ${n} of the 10 digits. 0 to ${n} is ${n + 1} of them. A spinner with 10 equal parts works too.`);
}

const GOES = [
  () => { const m = choice([2, 3, 4]); return { p: `A player gets 7 in every 10 free throws in. The simulation finds the chance that ${m === 2 ? "both of the next two" : `all of the next ${WORDS[m]}`} go in. Each random digit is one free throw.`, a: `${m === 2 ? "Two" : m === 3 ? "Three" : "Four"} digits, one for each free throw`, w: ["One digit, for the first free throw", "Ten digits, one for each free throw in ten", "Digits until one free throw goes in"], y: `The question is about ${WORDS[m]} free throws, so one go has ${WORDS[m]} digits.` }; },
  () => { const m = choice([3, 4, 5]); return { p: `8 in every 10 seeds grow, and a pot has ${WORDS[m]} seeds. The simulation finds the chance that at least ${WORDS[m - 1]} of them grow. Each random digit is one seed.`, a: `${m === 3 ? "Three" : m === 4 ? "Four" : "Five"} digits, one for each seed in the pot`, w: ["One digit, for the first seed in the pot", "Eight digits, one for each seed that grows", "Ten digits, one for each seed in ten"], y: `The question is about one pot of ${WORDS[m]} seeds.` }; },
  () => ({ p: "Every packet has one of six different stickers, all equally likely. The simulation finds how many packets it takes to get all six. Each roll of a die is one packet.", a: "Roll the die until every number has come up", w: ["Roll the die once, for one packet", "Roll the die six times, once for each sticker", "Roll the die 100 times, for a good estimate"], y: "One go tells the whole story once: it stops when the set is full." }),
  () => ({ p: "Two teams play until one of them has won three games, and each game is 50–50. The simulation finds how many games they need. Each flip of a coin is one game.", a: "Flip the coin until one side has come up three times", w: ["Flip the coin once, for one game", "Flip the coin three times, once for each win", "Flip the coin until it lands on heads"], y: "One go tells the whole story once: it stops when one team has three wins." })
];
function oneGoQuestion() {
  const g = choice(GOES)();
  return q({ type: "one-go", marks: 1, prompt: `${g.p} What is one go of the simulation?`, answer: g.a, working: [g.y], space: SPACE_SIZES.SMALL, mcDistractors: g.w, tags: ["simulation"] });
}

function randomDigitsQuestion() {
  const k = choice([3, 4, 6, 7]); const m = choice([2, 3, 3]);
  const E = m === 2 ? [["both go in", c => c === 2], ["exactly one goes in", c => c === 1], ["at least one goes in", c => c >= 1]] : [["all three go in", c => c === 3], ["exactly two go in", c => c === 2], ["at least two go in", c => c >= 2]];
  const [ev, f] = choice(E); const go = () => Array.from({ length: m }, () => randInt(0, 9));
  let G; let n; let t = 0;
  do { G = Array.from({ length: 10 }, go); n = G.filter(g => f(g.filter(d => d < k).length)).length; t += 1; } while ((n < 2 || n > 8) && t < 200);
  const yes = G.filter(g => f(g.filter(d => d < k).length)).map(g => g.join("")); const one = G.map(g => g.join(""));
  return q({
    type: "random-digits", marks: 2,
    prompt: `A player gets ${k} in every 10 free throws in, and has ${WORDS[m]} left. In a simulation, the digits 0 to ${k - 1} mean in, and each group of ${WORDS[m]} digits is one go. Here are 10 goes. Estimate the chance that ${ev}, as a percentage.`,
    table: { headerRow: false, rows: [["Goes 1 to 5", ...one.slice(0, 5)], ["Goes 6 to 10", ...one.slice(5)]] },
    answer: `${n * 10}%`,
    working: [`The goes that say yes: ${yes.join(", ")}.`, `${n} of the 10 goes: ${n * 10}%`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: shuffle([(10 - n) * 10, k * 10, n * 10 + 10, n * 10 - 10, n]).filter((x, i, L) => x !== n * 10 && x > 0 && L.indexOf(x) === i).slice(0, 3).map(x => `${x}%`),
    tags: ["simulation", "estimate"]
  });
}

function repeatedNumberQuestion() {
  const mine = choice([2, 3, 4]); const d = randInt(1, 8);
  const S = choice([
    { p: `A box has 10 raffle tickets, numbered 0 to 9, and ${WORDS[mine]} of them are yours. Two tickets are drawn, and the first ticket is not put back.`, it: "ticket" },
    { p: `A team has 10 players, numbered 0 to 9. A captain is chosen at random, and then a different player is chosen as vice-captain.`, it: "player" },
    { p: `A bag has 10 counters, numbered 0 to 9, and ${WORDS[mine]} of them are red. Two counters are taken, and the first counter is kept.`, it: "counter" }
  ]);
  return q({
    type: "repeated-number", marks: 1,
    prompt: `${S.p} In a simulation, each random digit is one ${S.it}. The first digit is ${d}, and the next digit is ${d} again. What should you do?`,
    answer: `Leave out the second ${d} and take another digit`,
    working: [`${S.it[0].toUpperCase()}${S.it.slice(1)} ${d} has gone, so it can’t come up again in this go.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`Count ${S.it} ${d} twice`, `Use ${d + 1}, because it is next`, "Stop, because the digits aren’t random"],
    tags: ["simulation", "without replacement"]
  });
}

function judgeSimulationQuestion() {
  const p = choice([5, 6, 7, 8]); const e = p * p; const far = Math.random() < 0.5;
  const got = far ? 100 - (10 - p) * (10 - p) + choice([-0.8, 0.6, 1.1]) : e + choice([-1.7, -1.2, 0.9, 1.4, 1.8]); const g = `${got.toFixed(1)}%`;
  return q({
    type: "judge-simulation", marks: 1,
    prompt: `A player gets ${p} in every 10 free throws in, and one throw doesn’t change the next. The exact chance that both of the next two go in is ${e}%. A simulation of 1,000 goes gives ${g}. What does that tell you?`,
    answer: far ? "The plan probably has a mistake: 1,000 goes should be much closer" : "The plan looks right: a small difference is luck",
    working: [far ? `${g} is a long way from ${e}%. It is about the chance that at least one goes in, so the wrong goes may have been counted.` : `With 1,000 goes, a result within about 3 percentage points of ${e}% is usual.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: far ? ["It is only luck, so the plan is right", "The exact chance must be wrong", "Ten more goes will fix it"] : [`The plan has a mistake, because it isn’t exactly ${e}%`, "The exact chance must be wrong", `The next 1,000 goes will give ${g} as well`],
    tags: ["simulation", "reasonableness"]
  });
}

function designSimulationQuestion() {
  const D = choice([
    { p: "Each question in a quiz has four choices, and you guess three questions. What is the chance that at least one is right?", a: "Two flips of a coin: two heads mean right. Or a spinner with 4 equal parts, and one part means right", b: "One turn for each question, so three turns", c: "Goes with at least one right" },
    { p: "A player gets 60% of shots in, and one shot doesn’t change the next. What is the chance that at least two of the next three go in?", a: "The digits 0 to 9: 0 to 5 mean in", b: "Three digits, one for each shot", c: "Goes with two or three digits from 0 to 5" },
    { p: "About half of the babies born are girls. A family has four children. What is the chance that exactly two are girls?", a: "One flip of a coin: heads means a girl", b: "Four flips, one for each child", c: "Goes with exactly two heads" },
    { p: "Every packet has one of six different stickers, all equally likely. How many packets does it usually take to get all six?", a: "One roll of a die: each number is a sticker", b: "Roll until every number has come up", c: "The number of rolls in each go, and then their mean" },
    { p: "A machine works on 85% of days, and one day doesn’t change the next. What is the chance that it works on all five days of one week?", a: "Two digits, 00 to 99: 00 to 84 mean that it works", b: "Five pairs of digits, one for each day", c: "Goes where all five are from 00 to 84" }
  ]);
  const d = "As many as you can, such as 200 or more: with more goes, luck matters less";
  return q({
    type: "design-simulation", marks: 4,
    prompt: `${D.p} Design a simulation to estimate the answer.`,
    subparts: [
      { label: "(a)", prompt: "Which device will you use, and what does each result mean?", marks: 1, answer: D.a, working: [] },
      { label: "(b)", prompt: "What is one go?", marks: 1, answer: D.b, working: [] },
      { label: "(c)", prompt: "What will you count or write down?", marks: 1, answer: D.c, working: [] },
      { label: "(d)", prompt: "How many goes will you do, and why?", marks: 1, answer: d, working: [] }
    ],
    answer: `(a) ${D.a}; (b) ${D.b}; (c) ${D.c}; (d) ${d}. Other devices with the same chance are right too.`,
    working: [],
    space: SPACE_SIZES.MEDIUM,
    tags: ["simulation", "design"]
  });
}

const GENERATORS = {
  "list-sample-space": listSampleSpaceQuestion,
  "two-dice-grid": twoDiceGridQuestion,
  "complete-tree": completeTreeQuestion,
  "tree-independent": treeIndependentQuestion,
  "tree-without-replacement": treeWithoutReplacementQuestion,
  "with-vs-without": withVsWithoutQuestion,
  "at-least-one": atLeastOneQuestion,
  "three-stage": threeStageQuestion,
  "expected-frequency": expectedFrequencyQuestion,
  "relative-frequency": relativeFrequencyQuestion,
  "choose-stand-in": chooseStandInQuestion,
  "one-go": oneGoQuestion,
  "random-digits": randomDigitsQuestion,
  "repeated-number": repeatedNumberQuestion,
  "judge-simulation": judgeSimulationQuestion,
  "design-simulation": designSimulationQuestion
};

export function getProbabilityAQuestionTypes() { return TYPE_LIST; }
export function generateProbabilityAQuestions({ count = 6, allowedTypes = null } = {}) {
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes });
}
