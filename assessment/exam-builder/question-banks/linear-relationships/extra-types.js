/*
  Mills Maths Tools — Linear relationships: the start, the step, and where lines meet
  ----------------------------------------------------------------------------------
  question-banks/linear-relationships/extra-types.js

  December 2026: the ideas that join a pattern, a table, a set of pairs, a graph
  and an equation. A relationship has a START (y when x = 0, or figure 0) and a
  STEP (what is added each time x goes up by 1). "Gradient" and "y-intercept"
  belong to Stage 5, so these types don't use them. Appended to the registry by
  index.js.
*/

import { SPACE_SIZES, randInt, choice, shuffle, fmt, plural, makeQuestion } from "../_shared/bank-helpers.js";

const TOPIC = "Cartesian Plane and Linear Relationships";
const q = spec => makeQuestion(TOPIC, { tags: ["linear relationships", spec.type], ...spec });

export const EXTRA_LINEAR_TYPES = [
  { id: "figure-zero", label: "Go back to figure 0" },
  { id: "which-figure", label: "Which figure has that many?" },
  { id: "start-and-step", label: "Find the start and the step" },
  { id: "which-doesnt-belong", label: "Which one doesn’t belong? (pattern, table, pairs, equation)" },
  { id: "points-between", label: "Points between two points of a line" },
  { id: "step-race", label: "Step races: when are they level?" },
  { id: "same-step-lines", label: "Lines that never meet" },
  { id: "solve-two-graphs", label: "Solve an equation with two graphs" },
  { id: "compare-deals", label: "Compare two deals" }
];

const M = "−", y = (m, b, x) => Math.round((m * x + b) * 10000) / 10000, sgn = v => (v < 0 ? M : "+") + fmt(Math.abs(v), 4);
function side(m, b) {
  const t = Math.abs(m) === 1 ? "x" : `${fmt(Math.abs(m), 4)}x`;
  if (b === 0) return (m < 0 ? M : "") + t;
  if (m < 0 && b > 0) return `${fmt(b)} ${M} ${t}`;
  return `${m < 0 ? M : ""}${t} ${b < 0 ? M : "+"} ${fmt(Math.abs(b))}`;
}
const eq = (m, b) => `y = ${side(m, b)}`;
const put = (m, b, x) => {
  const v = x < 0 ? `(${fmt(x, 4)})` : fmt(x, 4), t = Math.abs(m) === 1 ? v : `${fmt(Math.abs(m), 4)} × ${v}`;
  if (m < 0 && b > 0) return `${fmt(b)} ${M} ${t}`;
  return `${m < 0 && !(m === -1 && x === 0) ? M : ""}${t}${b ? ` ${b < 0 ? M : "+"} ${fmt(Math.abs(b))}` : ""}`;
};
const pt = (a, b) => `(${fmt(a, 4)}, ${fmt(b, 4)})`;
const tab = (X, Y, a = "x", b = "y") => ({ rows: [[a, ...X.map(v => fmt(v, 4))], [b, ...Y.map(v => typeof v === "number" ? fmt(v, 4) : v)]] });
const tiles = (m, b, F = [1, 2, 3]) => ({ engine: "linear-engine", config: { diagramType: "tile-pattern", figures: F.map(n => ({ n, count: m * n + b })), showCounts: true } });
const plane = (lines, extra = {}) => ({ engine: "linear-engine", config: { diagramType: lines.length > 1 ? "intersecting-lines" : "linear-graph", mode: "completed", xMin: -6, xMax: 6, yMin: -6, yMax: 6, width: 520, height: 500, squareGrid: true, xStep: 1, yStep: 1, xMinorStep: 1, yMinorStep: 1, lines, points: [], showLine: true, showLineLabels: true, showIntersection: false, ...extra } });

/* ---- figure 0: go back one step, or several ---- */
function figureZeroQuestion() {
  const m = randInt(2, 6), b = randInt(1, 7), f = m + b, v = choice(["tiles", "rule", "back"]);
  if (v === "back") {
    const n = randInt(3, 6), k = n + randInt(2, 3), A = m * n + b, B = m * k + b;
    return q({ type: "figure-zero", marks: 2, prompt: `The same number of tiles is added each time. Figure ${n} has ${A} tiles and Figure ${k} has ${B}. How many tiles would Figure 0 have?`, answer: `${b}`,
      working: [`From Figure ${n} to Figure ${k} is ${k - n} steps and ${B - A} tiles, so ${B - A} ÷ ${k - n} = ${m} are added each time.`, `Figure 0: ${A} ${M} ${n} × ${m} = ${b}`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`${b + m}`, `${m}`, `${A - m}`].filter(x => +x !== b) });
  }
  if (v === "rule") return q({ type: "figure-zero", marks: 2, prompt: `The same number of tiles is added each time.\n(a) How many tiles would Figure 0 have?\n(b) Write a rule for the number of tiles, T, in Figure n.`, diagram: tiles(m, b), answer: `(a) ${b}   (b) T = ${m}n + ${b}`,
    working: [`${m} tiles are added each time, so Figure 0 has ${f} ${M} ${m} = ${b}.`, `Start with ${b}, and add ${m} for every step: T = ${m}n + ${b}.`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  return q({ type: "figure-zero", marks: 1, prompt: "The same number of tiles is added each time. How many tiles would Figure 0 have?", diagram: tiles(m, b), answer: `${b}`, working: [`Go back one step from Figure 1: ${f} ${M} ${m} = ${b}.`], space: SPACE_SIZES.SMALL,
    mcDistractors: [`0`, `${m}`, `${f}`, `${b + 1}`].filter(x => +x !== b).slice(0, 3) });
}

/* ---- which figure? take the start off first ---- */
function whichFigureQuestion() {
  const m = randInt(3, 7), b = randInt(1, m - 1), n = randInt(9, 40), v = choice(["which", "which", "over"]);
  if (v === "over") {
    const r = randInt(1, m - 1), t = m * n + b + r;
    return q({ type: "which-figure", marks: 2, prompt: `Tiles are added the same way each time. You have ${t} tiles. What is the biggest figure you can make, and how many tiles are left over?`, diagram: tiles(m, b), answer: `Figure ${n}, with ${r} left over`,
      working: [`Take the start off: ${t} ${M} ${b} = ${t - b}.`, `${t - b} ÷ ${m} is ${n} lots with ${r} left over.`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  }
  const t = m * n + b;
  return q({ type: "which-figure", marks: 2, prompt: `Tiles are added the same way each time. Which figure has exactly ${t} tiles?`, diagram: tiles(m, b), answer: `Figure ${n}`, working: [`Figure 0 would have ${b}, and ${m} more come each time.`, `${t} ${M} ${b} = ${m * n}, and ${m * n} ÷ ${m} = ${n}`], space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`Figure ${n + 1}`, `Figure ${n - 1}`, `Figure ${n + b}`].filter((x, i, L) => L.indexOf(x) === i) });
}

/* ---- the start and the step, wherever they are ---- */
function startAndStepQuestion() {
  const m = choice([2, 3, 4, 5, -2, -3, 0.5, 1.5]), b = m < 0 ? randInt(10, 18) : randInt(1, 9), v = choice(["table", "pairs", "gap", "pattern"]);
  if (m === b) return startAndStepQuestion();
  const ans = `Start ${b}, step ${sgn(m)}`, ds = [`Start ${fmt(Math.abs(m))}, step ${sgn(b)}`, `Start ${fmt(b + m)}, step ${sgn(m)}`, `Start ${b}, step ${sgn(-m)}`];
  const ask = "Find the start (y when x = 0) and the step (how much y changes each time x goes up by 1).";
  if (v === "gap") {
    const X = [2, 4, 6, 8], Y = X.map(x => y(m, b, x));
    return q({ type: "start-and-step", marks: 2, prompt: ask, table: tab(X, Y), answer: ans, working: [`y changes by ${sgn(2 * m)} each time x goes up by 2, so the step is ${sgn(m)}.`, `Go back from x = 2 to x = 0: ${fmt(Y[0])} ${m < 0 ? "+" : M} 2 × ${fmt(Math.abs(m))} = ${b}.`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`Start ${b}, step ${sgn(2 * m)}`, `Start ${fmt(Y[0])}, step ${sgn(m)}`, `Start ${fmt(Y[0])}, step ${sgn(2 * m)}`] });
  }
  const X = [0, 1, 2, 3], Y = X.map(x => y(m, b, x)), w = [`When x = 0, y = ${b}. That is the start.`, `From ${fmt(Y[0])} to ${fmt(Y[1])} is ${sgn(m)}, and so is every other step.`];
  if (v === "table") return q({ type: "start-and-step", marks: 2, prompt: ask, table: tab(X, Y), answer: ans, working: w, space: SPACE_SIZES.SMALL, mcDistractors: ds });
  if (v === "pairs") return q({ type: "start-and-step", marks: 2, prompt: `${ask}\n${X.map((x, i) => pt(x, Y[i])).join(", ")}`, answer: ans, working: w, space: SPACE_SIZES.SMALL, mcDistractors: ds });
  return q({ type: "start-and-step", marks: 2, prompt: `The number pattern ${Y.map(n => fmt(n)).join(", ")}, … begins with Figure 0. Write its rule as an equation, with x for the number of the figure.`, answer: eq(m, b), working: [`It starts with ${b}, and the step is ${sgn(m)}.`, eq(m, b)], space: SPACE_SIZES.SMALL, mcDistractors: [`y = ${side(Math.abs(b), Math.abs(m))}`, eq(m, b + m), eq(-m, b)].filter((x, i, L) => x !== eq(m, b) && L.indexOf(x) === i) });
}

/* ---- four ways of saying it, and one that says something else ---- */
function whichDoesntBelongQuestion() {
  const m = choice([2, 3, 4, 5, -1, -2, -3]), b = m < 0 ? randInt(8, 15) : randInt(1, 8), st = Math.random() < 0.5, d = choice([1, -1, 2]), m2 = st ? m : m + d, b2 = st ? b + d : b, k = randInt(0, 3);
  if (m === b || m2 === 0 || b2 < 0) return whichDoesntBelongQuestion();
  const L = i => i === k ? [m2, b2] : [m, b], at = (i, x) => y(L(i)[0], L(i)[1], x), names = ["The number pattern", "The table", "The pairs", "The equation"];
  const right = [`${[0, 1, 2, 3].map(x => fmt(y(m, b, x))).join(", ")}, …`, `y: ${[0, 1, 2, 3].map(x => fmt(y(m, b, x))).join(", ")}`, [1, 2, 4].map(x => pt(x, y(m, b, x))).join(", "), eq(m, b)][k];
  return q({ type: "which-doesnt-belong", marks: 2, prompt: `Three of these say the same thing, and one of them doesn’t belong.\nNumber pattern from Figure 0: ${[0, 1, 2, 3].map(x => fmt(at(0, x))).join(", ")}, …\nPairs: ${[1, 2, 4].map(x => pt(x, at(2, x))).join(", ")}\nEquation: ${eq(...L(3))}\nThe table is below. Which one doesn’t belong? How can you tell?`, table: tab([0, 1, 2, 3], [0, 1, 2, 3].map(x => at(1, x))),
    answer: names[k], working: [`The other three start at ${b}, with a step of ${sgn(m)}: ${eq(m, b)}.`, `${names[k]} ${st ? `start${k === 2 ? "" : "s"} at ${b2}` : `${k === 2 ? "have" : "has"} a step of ${sgn(m2)}`}. Put right: ${right}`], space: SPACE_SIZES.MEDIUM, mcDistractors: names.filter((x, i) => i !== k) });
}

/* ---- always room for one more ---- */
function pointsBetweenQuestion() {
  const m = choice([2, 3, 4, -2, -3]), b = m < 0 ? randInt(6, 16) : randInt(-4, 6), a = randInt(0, 4), v = choice(["y", "y", "many", "close"]), on = (p, r) => `${pt(p, y(m, b, p))} and ${pt(r, y(m, b, r))} are on the line ${eq(m, b)}.`;
  if (v === "many") return q({ type: "points-between", marks: 2, prompt: `${on(a, a + 1)} Write the coordinates of two more points of the line that are between them. How many could you write?`, answer: `Many answers, such as ${pt(a + 0.5, y(m, b, a + 0.5))} and ${pt(a + 0.25, y(m, b, a + 0.25))}. As many as you like`, working: [`When x = ${fmt(a + 0.5)}, y = ${put(m, b, a + 0.5)} = ${fmt(y(m, b, a + 0.5), 4)}.`, "Between any two points of a line there is always another one."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  const x = v === "y" ? a + choice([0.5, 0.25, 0.1, 0.75]) : a + 0.05;
  return q({ type: "points-between", marks: 1, prompt: `${v === "y" ? on(a, a + 1) : on(a, a + 0.1)} What is y at the point between them with x = ${fmt(x)}?`, answer: `y = ${fmt(y(m, b, x), 4)}`, working: [`y = ${put(m, b, x)} = ${fmt(y(m, b, x), 4)}`], space: SPACE_SIZES.SMALL,
    mcDistractors: [`y = ${fmt(y(m, b, a), 4)}`, `y = ${fmt(y(-m, b, x), 4)}`, `y = ${fmt(y(m, 0, x), 4)}`, `y = ${fmt(y(m, b, a + 1), 4)}`].filter((d, i, L) => d !== `y = ${fmt(y(m, b, x), 4)}` && L.indexOf(d) === i).slice(0, 3) });
}

/* ---- a step race: the gap at the start, and how fast it closes ---- */
function stepRaceQuestion() {
  const d = choice([1, 2, 3]), k = randInt(2, 6), m1 = randInt(1, 4), m2 = m1 + d, b2 = randInt(0, 4), b1 = b2 + d * k, t = n => plural(n, "tile"), table = Math.random() < 0.5;
  const say = `Ana starts on tile ${b1} and takes ${t(m1)} every clap. Ben starts on tile ${b2} and takes ${t(m2)} every clap.`, X = [0, 1, 2, 3, 4, 5, 6].slice(0, Math.max(5, k + 1));
  if (table) return q({ type: "step-race", marks: 3, prompt: `${say}\nComplete the table. After how many claps are they on the same tile?`, table: { rows: [["Claps", ...X.map(String)], ["Ana", ...X.map(() => "")], ["Ben", ...X.map(() => "")]] }, answerTable: { rows: [["Claps", ...X.map(String)], ["Ana", ...X.map(x => String(m1 * x + b1))], ["Ben", ...X.map(x => String(m2 * x + b2))]] }, answer: `After ${k} claps, on tile ${m1 * k + b1}`, working: [`Ana: ${X.map(x => m1 * x + b1).join(", ")}`, `Ben: ${X.map(x => m2 * x + b2).join(", ")}`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  return q({ type: "step-race", marks: 2, prompt: `${say}\nAfter how many claps are they on the same tile?`, answer: `${k}`, working: [`They are ${b1 - b2} tiles apart at the start, and the gap gets ${d} smaller every clap: ${b1 - b2} ÷ ${d} = ${k}.`, `Check: ${b1} + ${m1} × ${k} = ${m1 * k + b1}, and ${b2} + ${m2} × ${k} = ${m2 * k + b2}`], space: SPACE_SIZES.MEDIUM, mcDistractors: [k + 1, k - 1, b1 - b2, b1].filter((x, i, L) => x > 0 && x !== k && L.indexOf(x) === i).slice(0, 3).map(String) });
}

/* ---- the same step: they never meet ---- */
function sameStepLinesQuestion() {
  const m = choice([2, 3, 4, -2, -3]), b = randInt(1, 6), v = choice(["which", "write", "say"]);
  if (m === b) return sameStepLinesQuestion();
  if (v === "write") return q({ type: "same-step-lines", marks: 1, prompt: `A line goes through (0, ${b + 3}) and never meets ${eq(m, b)}. Write its equation.`, answer: eq(m, b + 3), working: [`It never meets ${eq(m, b)}, so it has the same step: ${sgn(m)}.`, `It crosses the y-axis at ${b + 3}: ${eq(m, b + 3)}`], space: SPACE_SIZES.SMALL, mcDistractors: [eq(-m, b + 3), eq(m > 0 ? m + 1 : m - 1, b + 3), eq(m, b + 2)] });
  if (v === "which") {
    const ok = eq(m, b + choice([2, 4, -7])), bad = [eq(m > 0 ? m + 1 : m - 1, b), eq(-m, b), eq(m > 0 ? m + 2 : m - 2, b + 3)];
    return q({ type: "same-step-lines", marks: 1, prompt: `Which of these lines never meets ${eq(m, b)}?\n${shuffle([ok, ...bad]).join("     ")}`, answer: ok, working: [`Two lines never meet when they have the same step and different starts. The step is ${sgn(m)}.`], space: SPACE_SIZES.SMALL, mcDistractors: bad });
  }
  const m2 = m > 0 ? m + 1 : m - 1;
  return q({ type: "same-step-lines", marks: 2, prompt: `Without drawing them, say where ${eq(m, b)} and ${eq(m2, b)} meet. How do you know?`, answer: `(0, ${b})`, working: [`Both give y = ${b} when x = 0, so both go through (0, ${b}).`, "Their steps are different, so they don’t meet again."], space: SPACE_SIZES.MEDIUM, mcDistractors: [`(${b}, 0)`, `(0, ${fmt(m)})`, "They never meet"].filter(x => x !== `(0, ${b})`) });
}

/* ---- x on both sides, solved where two lines meet ---- */
function solveTwoGraphsQuestion() {
  for (let i = 0; i < 400; i++) {
    const x0 = randInt(-3, 3), y0 = randInt(-3, 3), m1 = choice([1, 2, 3, -1]), m2 = choice([-2, -1, 1, 2]); if (m1 === m2 || x0 === y0) continue;
    const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0; if (Math.abs(b1) > 5 || Math.abs(b2) > 5) continue;
    return q({ type: "solve-two-graphs", marks: 1, prompt: `The graphs of ${eq(m1, b1)} and ${eq(m2, b2)} are shown. Use them to solve ${side(m1, b1)} = ${side(m2, b2)}.`, diagram: plane([{ m: m1, b: b1, label: eq(m1, b1) }, { m: m2, b: b2, label: eq(m2, b2) }]), answer: `x = ${fmt(x0)}`,
      working: [`The lines meet at ${pt(x0, y0)}. Both sides are equal there, so x = ${fmt(x0)}.`, `Check: ${put(m1, b1, x0)} = ${fmt(y0)}, and ${put(m2, b2, x0)} = ${fmt(y0)}`], space: SPACE_SIZES.SMALL, mcDistractors: [`x = ${fmt(y0)}`, `x = ${fmt(-x0)}`, `x = ${fmt(x0 + 1)}`, `x = ${fmt(x0 - 1)}`].filter((d, i, L) => d !== `x = ${fmt(x0)}` && L.indexOf(d) === i).slice(0, 3) });
  }
  return null;
}

/* ---- two deals: the same, and then which one? ---- */
const DEALS = [
  { n: ["City Gym", "Park Gym"], a: (f, r) => `City Gym costs $${f} to join and then $${r} a week.`, b: r => `Park Gym costs $${r} a week, with nothing to pay to join.`, u: ["week", "weeks"], f: [4, 10], r: [8, 15], k: [3, 9], x: "w", v: "weeks" },
  { n: ["Harbour Bikes", "Bay Bikes"], a: (f, r) => `Harbour Bikes charges $${f} and then $${r} an hour.`, b: r => `Bay Bikes charges $${r} an hour and nothing else.`, u: ["hour", "hours"], f: [2, 5], r: [4, 8], k: [2, 6], x: "h", v: "hours" },
  { n: ["InkWorks", "Print Shed"], a: (f, r) => `InkWorks charges $${f} to set up and then $${r} a shirt.`, b: r => `Print Shed charges $${r} a shirt, with nothing to set up.`, u: ["shirt", "shirts"], f: [2, 5], r: [5, 12], k: [6, 15], x: "s", v: "shirts" }
];
function compareDealsQuestion() {
  const D = choice(DEALS), d = randInt(...D.f), k = randInt(...D.k), r = randInt(...D.r), f = d * k, r2 = r + d, X = D.x;
  if (f === r || f === r2) return compareDealsQuestion();
  const say = `${D.a(f, r)} ${D.b(r2)}`, w = [`${D.n[0]} costs $${f} more at the start, and the gap gets $${d} smaller each time: ${f} ÷ ${d} = ${k}.`, `Check: ${f} + ${r} × ${k} = ${f + r * k}, and ${r2} × ${k} = ${r2 * k}`];
  if (Math.random() < 0.5) return q({ type: "compare-deals", marks: 2, prompt: `${say}\nFor how many ${D.u[1]} do they cost the same?`, answer: `${k} ${D.u[1]}`, working: w, space: SPACE_SIZES.MEDIUM, mcDistractors: [k + 1, k - 1, k + 2, f].filter((x, i, L) => x > 1 && x !== k && L.indexOf(x) === i).slice(0, 3).map(x => `${x} ${D.u[1]}`) });
  return q({ type: "compare-deals", marks: 4, prompt: `${say}\n(a) Write an equation for the cost, C dollars, of ${X} ${D.v} for each one.\n(b) When do they cost the same?\n(c) Which one would you choose for ${k + 3} ${D.u[1]}? Give a reason.`, answer: `(a) ${D.n[0]}: C = ${r}${X} + ${f}; ${D.n[1]}: C = ${r2}${X}   (b) ${k} ${D.u[1]}   (c) ${D.n[0]}: $${f + r * (k + 3)}, and not $${r2 * (k + 3)}`, working: w, space: SPACE_SIZES.LARGE, mcEligible: false });
}

export const EXTRA_LINEAR_GENERATORS = {
  "figure-zero": figureZeroQuestion,
  "which-figure": whichFigureQuestion,
  "start-and-step": startAndStepQuestion,
  "which-doesnt-belong": whichDoesntBelongQuestion,
  "points-between": pointsBetweenQuestion,
  "step-race": stepRaceQuestion,
  "same-step-lines": sameStepLinesQuestion,
  "solve-two-graphs": solveTwoGraphsQuestion,
  "compare-deals": compareDealsQuestion
};
