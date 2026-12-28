/*
  Mills Maths Tools — Pythagoras' theorem: identifying the hypotenuse
  --------------------------------------------------------------------
  question-banks/pythagoras/extra-types.js

  MA4-PYT-C-01 begins with recognising the hypotenuse as the side opposite
  the right angle (and the longest side), and with stating the theorem for a
  labelled triangle. The original bank goes straight to calculation; this
  type covers the first step. Appended to the registry by index.js.

  December 2026: the theorem as a fact about AREAS. The area of a square and
  its side, the missing square on a right-angled triangle, a tilted square on
  dot paper, three squares that do or don't fit, and exact lengths. The figures
  are drawn in true proportion, so a harness can measure them.
*/

import { SPACE_SIZES, randInt, choice, shuffle, fmt, fixed, makeQuestion } from "../_shared/bank-helpers.js";
import { fitPoints, nameVertices, triangleFromAngles, TRIANGLE_LETTERS } from "../_shared/figure-helpers.js";

const TOPIC = "Pythagoras Theorem";
const q = spec => makeQuestion(TOPIC, spec);

export const EXTRA_PYTHAGORAS_TYPES = [
  { id: "identify-hypotenuse", label: "Identify the hypotenuse and state the theorem" },
  { id: "area-and-side", label: "The area of a square, and its side" },
  { id: "missing-square", label: "The missing square on a right-angled triangle" },
  { id: "tilted-square", label: "The area and side of a tilted square" },
  { id: "squares-fit", label: "Do the squares fit? (right angle, wider or narrower)" },
  { id: "exact-length", label: "Exact lengths" }
];

function rightTriangle(letters) {
  const a = choice([30, 35, 40, 50, 55, 60]);
  // Right angle at the THIRD vertex; rotate so it is not always bottom-left.
  const raw = triangleFromAngles(a, 90 - a, 10);
  return fitPoints(nameVertices(raw, letters), { size: 260, maxH: 190, rotateBy: choice([0, 30, 90, 150, 200, 250]) });
}

function identifyHypotenuseQuestion() {
  const letters = choice(TRIANGLE_LETTERS);
  const [A, B, C] = letters;            // right angle at C, so AB is the hypotenuse
  const points = rightTriangle(letters);
  const variant = choice(["name", "name", "theorem", "lengths"]);
  const base = {
    points,
    polygons: [{ pts: letters }],
    angles: [{ at: C, from: A, to: B, right: true, label: false }]
  };
  if (variant === "name") {
    return q({
      type: "identify-hypotenuse", marks: 1,
      prompt: `Name the hypotenuse of △${letters.join("")}.`,
      diagram: { engine: "geometry-engine", config: base },
      answer: `${A}${B}`,
      working: [`The hypotenuse is opposite the right angle at ${C}.`, `${A}${B}`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [`${A}${C}`, `${B}${C}`, `∠${A}${C}${B}`],
      tags: ["pythagoras", "hypotenuse"]
    });
  }
  if (variant === "theorem") {
    const [p, r, s] = shuffle(["a", "b", "c", "p", "q", "r", "x", "y", "z", "m", "n", "k"]).slice(0, 3);
    const cfg = { ...base, sideLabels: [{ from: A, to: B, text: p }, { from: B, to: C, text: r }, { from: C, to: A, text: s }] };
    return q({
      type: "identify-hypotenuse", marks: 1,
      prompt: "Write Pythagoras' theorem for this triangle using the side labels shown.",
      diagram: { engine: "geometry-engine", config: cfg },
      answer: `${p}² = ${r}² + ${s}²`,
      working: [`${p} is opposite the right angle, so it is the hypotenuse.`, `${p}² = ${r}² + ${s}²`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [`${r}² = ${p}² + ${s}²`, `${s}² = ${p}² + ${r}²`, `${p} = ${r} + ${s}`],
      tags: ["pythagoras", "hypotenuse", "theorem"]
    });
  }
  const triple = choice([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15]]);
  const unit = choice(["cm", "m", "mm"]);
  const shown = shuffle(triple);
  return q({
    type: "identify-hypotenuse", marks: 1,
    prompt: `A right-angled triangle has sides of ${shown[0]} ${unit}, ${shown[1]} ${unit} and ${shown[2]} ${unit}. Which length is the hypotenuse?`,
    answer: `${triple[2]} ${unit}`,
    working: ["The hypotenuse is always the longest side of a right-angled triangle.", `${triple[2]} ${unit}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`${triple[0]} ${unit}`, `${triple[1]} ${unit}`, `${triple[0] + triple[1]} ${unit}`],
    tags: ["pythagoras", "hypotenuse"]
  });
}

/* ---- squares, and the areas inside them ---- */
const TINT = ["#dbeafe", "#ffedd5", "#ede9fe"];
const ASK = "#fce7f3";
const isWhole = v => Math.abs(v - Math.round(v)) < 1e-9;

/* A right-angled triangle with a square on each side: A = the areas on the two
   shorter sides, labels = the words inside (shorter, shorter, hypotenuse). */
function squaresFigure(A, labels, missing) {
  const a = Math.sqrt(A[0]);
  const b = Math.sqrt(A[1]);
  const th = choice([0, 0, 25, 90, 155, 180, 205, 270, 335]) * Math.PI / 180;
  const raw = { R: [0, 0], P: [a, 0], Q: [0, b], _1: [a, -a], _2: [0, -a], _3: [-b, b], _4: [-b, 0], _5: [a + b, a], _6: [b, a + b] };
  const turned = Object.entries(raw).map(([k, p]) => [k, [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)]]);
  const xs = turned.map(([, p]) => p[0]);
  const ys = turned.map(([, p]) => p[1]);
  const k = Math.min(300 / (Math.max(...xs) - Math.min(...xs)), 260 / (Math.max(...ys) - Math.min(...ys)));
  const points = Object.fromEntries(turned.map(([n, p]) => [n, [Math.round((p[0] - Math.min(...xs)) * k), Math.round((Math.max(...ys) - p[1]) * k)]]));
  const squares = [["R", "P", "_1", "_2"], ["R", "Q", "_3", "_4"], ["P", "Q", "_6", "_5"]];
  const mid = names => [0, 1].map(i => names.reduce((t, n) => t + points[n][i], 0) / 4);
  return { engine: "geometry-engine", config: { points, vertexLabels: false, ariaLabel: "A right-angled triangle with a square on each side",
    polygons: squares.map((pts, i) => ({ pts, fill: i === missing ? ASK : TINT[i] })).concat([{ pts: ["R", "P", "Q"], fill: "#ffffff" }]),
    angles: [{ at: "R", from: "P", to: "Q", right: true, label: false }],
    texts: squares.map((names, i) => ({ x: mid(names)[0], y: mid(names)[1], text: labels[i], size: labels[i] === "?" ? 26 : 18, weight: 700 })) } };
}

/* A square on dots, each side a across and b up. */
function tiltedFigure(a, b) {
  const n = a + b + 2;
  const u = Math.min(38, 270 / n);
  const points = {};
  const dots = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { points[`_${i}_${j}`] = [Math.round(i * u), Math.round((n - j) * u)]; dots.push(`_${i}_${j}`); }
  const corners = [[1 + b, 1], [1 + a + b, 1 + b], [1 + a, 1 + a + b], [1, 1 + a]];
  return { engine: "geometry-engine", config: { points, vertexLabels: false, dots, ariaLabel: "A tilted square on dot paper", polygons: [{ pts: corners.map(p => `_${p[0]}_${p[1]}`), fill: "#ede9fe" }] } };
}

/* Two areas whose sides are not too different, so every label fits inside its square. */
function twoAreas(lo, hi) {
  for (;;) {
    const A = randInt(lo, hi);
    const B = randInt(lo, hi);
    if (A !== B && Math.min(A, B) / Math.max(A, B) > 0.34) return [A, B];
  }
}

function areaAndSideQuestion() {
  const n = randInt(3, 15);
  const u = choice(["cm", "m", "mm"]);
  const A = n * n;
  const base = { type: "area-and-side", marks: 1, space: SPACE_SIZES.SMALL, tags: ["pythagoras", "squares", "area"] };
  const variant = choice(["side", "side", "between", "area"]);
  if (variant === "side") {
    return q({ ...base, prompt: `A square has an area of ${A} ${u}². How long is each side?`, answer: `${n} ${u}`,
      working: [`Which number times itself makes ${A}?`, `${n} × ${n} = ${A}, so each side is ${n} ${u}.`],
      mcDistractors: [`${fmt(A / 2)} ${u}`, `${fmt(A / 4)} ${u}`, `${A} ${u}`, `${n + 1} ${u}`].filter(x => x !== `${n} ${u}`) });
  }
  if (variant === "between") {
    let B; do { B = randInt(10, 140); } while (isWhole(Math.sqrt(B)));
    const low = Math.floor(Math.sqrt(B));
    return q({ ...base, prompt: `A square has an area of ${B} cm². Between which two whole numbers is the length of its side?`, answer: `${low} cm and ${low + 1} cm`,
      working: [`${low} × ${low} = ${low * low}, which is too small.`, `${low + 1} × ${low + 1} = ${(low + 1) ** 2}, which is too big.`, `The side is between ${low} cm and ${low + 1} cm.`],
      mcDistractors: [`${low + 1} cm and ${low + 2} cm`, `${low - 1} cm and ${low} cm`, `${Math.floor(B / 2)} cm and ${Math.floor(B / 2) + 1} cm`].filter(x => x !== `${low} cm and ${low + 1} cm`) });
  }
  return q({ ...base, prompt: `Each side of a square is ${n} ${u} long. What is its area?`, answer: `${A} ${u}²`,
    working: [`${n} × ${n} = ${A}`, `The area is ${A} ${u}².`],
    mcDistractors: [`${4 * n} ${u}²`, `${2 * n} ${u}²`, `${A + n} ${u}²`, `${(n + 1) ** 2} ${u}²`].filter(x => x !== `${A} ${u}²`) });
}

function missingSquareQuestion() {
  const [A, B] = twoAreas(6, 70);
  const k = choice([2, 2, 0, 1]);
  const S = [A, B, A + B];
  const u = choice(["cm", "m"]);
  const V = S[k];
  const side = Math.sqrt(V);
  const askSide = Math.random() < 0.5;
  const sum = k === 2 ? `${A} + ${B} = ${V}` : `${A + B} − ${S[1 - k]} = ${V}`;
  const why = k === 2 ? "The missing square is on the hypotenuse, so it is as big as the other two together." : "The missing square is on a shorter side: take the other one from the biggest.";
  const wrong = k === 2 ? Math.abs(A - B) : A + B + S[1 - k];
  const diagram = squaresFigure([A, B], S.map((v, i) => i === k ? "?" : `${v} ${u}²`), k);
  const lead = "There is a square on each side of this right-angled triangle.";
  if (!askSide) {
    return q({ type: "missing-square", marks: 1, prompt: `${lead} Find the area of the missing square.`, diagram, answer: `${V} ${u}²`, working: [why, `${sum}, so its area is ${V} ${u}².`],
      space: SPACE_SIZES.SMALL, mcDistractors: [`${wrong} ${u}²`, `${V + 10} ${u}²`, `${fmt(V / 2)} ${u}²`].filter((x, i, L) => x !== `${V} ${u}²` && L.indexOf(x) === i), tags: ["pythagoras", "squares", "area"] });
  }
  const length = isWhole(side) ? String(Math.round(side)) : fixed(side, 1);
  return q({ type: "missing-square", marks: 2, prompt: `${lead} How long is each side of the missing square${isWhole(side) ? "" : ", correct to 1 decimal place"}?`, diagram, answer: `${length} ${u}`,
    working: [why, `Its area is ${sum} ${u}².`, `Its side is √${V} ${isWhole(side) ? "=" : "≈"} ${length} ${u}.`],
    space: SPACE_SIZES.MEDIUM, mcDistractors: [`${V} ${u}`, `${fmt(V / 2)} ${u}`, `${fixed(Math.sqrt(wrong), 1)} ${u}`].filter(x => x !== `${length} ${u}`), tags: ["pythagoras", "squares", "area"] });
}

function tiltedSquareQuestion() {
  const [a, b] = choice([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [2, 2], [1, 4], [4, 1], [2, 4], [4, 2], [3, 3], [3, 4], [4, 3]]);
  const A = a * a + b * b;
  const s = a + b;
  const corner = a * b / 2;
  const diagram = tiltedFigure(a, b);
  const working = [`The upright square round it is ${s} × ${s} = ${s * s} cm².`, `Each corner is half of a ${Math.max(a, b)} by ${Math.min(a, b)} rectangle: ${fmt(corner)} cm².`, `${s * s} − 4 × ${fmt(corner)} = ${A} cm²`];
  if (isWhole(Math.sqrt(A)) || Math.random() < 0.55) {
    return q({ type: "tilted-square", marks: 2, prompt: "The dots are 1 cm apart. Find the area of the tilted square.", diagram, answer: `${A} cm²`, working,
      space: SPACE_SIZES.MEDIUM, mcDistractors: [`${s * s} cm²`, `${s * s - 4 * a * b === A ? A + 2 : Math.abs(s * s - 4 * a * b)} cm²`, `${A + 1} cm²`, `${2 * s} cm²`].filter(x => x !== `${A} cm²`), tags: ["pythagoras", "squares", "area"] });
  }
  return q({ type: "tilted-square", marks: 2, prompt: "The dots are 1 cm apart. Find the exact length of each side of the tilted square.", diagram, answer: `√${A} cm`, working: [...working, `Each side is √${A} cm.`],
    space: SPACE_SIZES.MEDIUM, mcDistractors: [`${A} cm`, `${s} cm`, `${fmt(A / 2)} cm`].filter(x => x !== `√${A} cm`), tags: ["pythagoras", "squares", "exact"] });
}

function squaresFitQuestion() {
  const kind = choice(["right", "narrow", "wide"]);
  if (Math.random() < 0.5) {
    const [A, B] = twoAreas(6, 50);
    const big = kind === "right" ? A + B : kind === "wide" ? A + B + randInt(2, 6) : Math.max(Math.max(A, B) + 1, A + B - randInt(2, 6));
    const s = shuffle([A, B, big]);
    const ok = big === A + B;
    return q({ type: "squares-fit", marks: 2, prompt: `The squares on the sides of a triangle have areas of ${s[0]} cm², ${s[1]} cm² and ${s[2]} cm². Is the triangle right-angled? Give a reason.`,
      answer: ok ? "Yes" : "No", working: [`The two smaller squares make ${A} + ${B} = ${A + B} cm².`, `The biggest square is ${big} cm².`, ok ? "They are equal, so there is a right angle." : "They are not equal, so there is no right angle."],
      space: SPACE_SIZES.MEDIUM, mcDistractors: [ok ? "No" : "Yes"], tags: ["pythagoras", "converse", "area"] });
  }
  let a, b, c;
  if (kind === "right") [a, b, c] = choice([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25]]);
  else do { a = randInt(3, 14); b = randInt(a, 16); c = kind === "narrow" ? Math.ceil(Math.hypot(a, b)) - 1 : Math.floor(Math.hypot(a, b)) + 1; } while (c <= b || c >= a + b || c * c === a * a + b * b);
  const s = shuffle([a, b, c]);
  const words = { right: "Exactly 90°", narrow: "Less than 90°", wide: "More than 90°" };
  const S = a * a + b * b;
  return q({ type: "squares-fit", marks: 2, prompt: `A triangle has sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm. Is the angle opposite the longest side less than 90°, exactly 90° or more than 90°? Show how you know.`,
    answer: words[kind], working: [`The two smaller squares make ${a * a} + ${b * b} = ${S} cm².`, `The biggest square is ${c} × ${c} = ${c * c} cm².`, kind === "right" ? "They are equal, so it is exactly 90°." : kind === "narrow" ? `${c * c} is less than ${S}, so the angle is less than 90°.` : `${c * c} is more than ${S}, so the angle is more than 90°.`],
    space: SPACE_SIZES.MEDIUM, mcDistractors: Object.values(words).filter(w => w !== words[kind]), tags: ["pythagoras", "converse", "area"] });
}

function exactLengthQuestion() {
  const hyp = Math.random() < 0.55;
  let p, r, A;
  do { p = randInt(2, 11); r = randInt(2, 11); if (!hyp && p <= r) [p, r] = [r + 1, p]; A = hyp ? p * p + r * r : p * p - r * r; } while (p === r || isWhole(Math.sqrt(A)));
  const u = choice(["cm", "m", "mm"]);
  const other = hyp ? Math.abs(p * p - r * r) : p * p + r * r;
  const otherText = isWhole(Math.sqrt(other)) ? `${Math.round(Math.sqrt(other))} ${u}` : `√${other} ${u}`;
  return q({ type: "exact-length", marks: 2,
    prompt: hyp ? `The shorter sides of a right-angled triangle are ${p} ${u} and ${r} ${u}. Find the exact length of the hypotenuse.` : `The hypotenuse of a right-angled triangle is ${p} ${u}, and another side is ${r} ${u}. Find the exact length of the third side.`,
    answer: `√${A} ${u}`, working: [hyp ? `The square on the hypotenuse is ${p * p} + ${r * r} = ${A} ${u}².` : `The missing square is ${p * p} − ${r * r} = ${A} ${u}².`, `So the length is √${A} ${u}.`],
    space: SPACE_SIZES.MEDIUM, mcDistractors: [`${A} ${u}`, otherText, `${hyp ? p + r : p - r} ${u}`].filter((x, i, L) => L.indexOf(x) === i), tags: ["pythagoras", "exact"] });
}

export const EXTRA_PYTHAGORAS_GENERATORS = {
  "area-and-side": areaAndSideQuestion,
  "missing-square": missingSquareQuestion,
  "tilted-square": tiltedSquareQuestion,
  "squares-fit": squaresFitQuestion,
  "exact-length": exactLengthQuestion,
  "identify-hypotenuse": identifyHypotenuseQuestion
};
