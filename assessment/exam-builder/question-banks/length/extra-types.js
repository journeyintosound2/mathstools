/*
  Mills Maths Tools — Length: what is on the edge?
  -------------------------------------------------
  question-banks/length/extra-types.js

  December 2026. MA4-LEN-C-01 asks for the perimeter of quadrilaterals and
  simple composite figures, and for the relationships between the features of
  circles. The original bank goes from a formula to an answer. These types ask
  what comes first: which sides are equal, what a cut does to the edge, once
  round is 3 and a bit times across, part of the way round, which lines are
  still on the edge when shapes are joined, exact answers, and what happens
  further out all the way round. Appended to the registry by index.js.

  The figures are polygons in true proportion (a curve is a polygon with many
  short sides), so a harness can measure them: tools/stage4-gapfill.mjs.
*/

import { SPACE_SIZES, randInt, choice, shuffle, fmt, fixed, makeQuestion } from "../_shared/bank-helpers.js";

const TOPIC = "Length";
const q = spec => makeQuestion(TOPIC, { tags: ["length", spec.type], ...spec });

export const EXTRA_LENGTH_TYPES = [
  { id: "fewest-lengths", label: "The fewest sides you have to measure" },
  { id: "cut-and-perimeter", label: "What a cut does to the perimeter" },
  { id: "which-method", label: "Two ways to a perimeter: who is right?" },
  { id: "joined-shapes-edge", label: "Joined shapes: what is still on the edge?" },
  { id: "always-sometimes-length", label: "Always, sometimes or never true (reasoning)" },
  { id: "once-round-or-up", label: "Once round, or up? (3 and a bit)" },
  { id: "part-way-round", label: "Part of the way round (no π needed)" },
  { id: "exact-curved-edge", label: "Exact perimeters with a curve" },
  { id: "further-out", label: "Further out all the way round" }
];

/* ---- figures ---- */
const FILL = "#fff7ed";
/* deal a list like a pack of cards, so one paper doesn't print the same one twice */
const dealer = list => { let pack = []; return () => { if (!pack.length) pack = shuffle(list); return pack.pop(); }; };
const names = (P, pre = "_") => P.map((_, i) => `${pre}${i}`);

/* a polygon from corners in y-down units; extras are added to the config */
function shape(P, extra = {}, fill = FILL) {
  const N = names(P);
  const points = Object.fromEntries(P.map((p, i) => [N[i], [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]]));
  return { engine: "geometry-engine", config: { points: { ...points, ...(extra.points || {}) }, vertexLabels: false, polygons: [{ pts: N, fill }, ...(extra.polygons || [])], ticks: extra.ticks || [], segments: extra.segments || [], sideLabels: extra.sideLabels || [], angles: extra.angles || [], circles: extra.circles || [], texts: extra.texts || [], ariaLabel: extra.ariaLabel || "A shape" } };
}
const word = (x, y, text) => ({ x, y, text, size: 18, weight: 600 });
const regular = (n, r = 105) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * (i + (n % 2 ? 0 : 0.5)) / n; return [r + r * Math.sin(a), r - r * Math.cos(a)]; });
/* corners along part of a circle, from angle a to angle b (degrees, anticlockwise from the right) */
const arcPts = (cx, cy, r, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; });

/* [name, corners, which sides are equal, why] */
const EQUAL = [
  ["a rhombus", [[0, 130], [153, 130], [233, 0], [80, 0]], [1, 1, 1, 1], "All four sides of a rhombus are equal."],
  ["a parallelogram", [[0, 120], [220, 120], [280, 0], [60, 0]], [1, 2, 1, 2], "Opposite sides of a parallelogram are equal."],
  ["a rectangle", [[0, 130], [260, 130], [260, 0], [0, 0]], [1, 2, 1, 2], "Opposite sides of a rectangle are equal."],
  ["a kite", [[80, 0], [160, 70], [80, 220], [0, 70]], [1, 2, 2, 1], "A kite has two pairs of equal sides."],
  ["an isosceles trapezium", [[0, 130], [260, 130], [200, 0], [60, 0]], [1, 2, 3, 2], "The two sloping sides are equal. The top and the bottom are not."],
  ["an isosceles triangle", [[0, 175], [160, 175], [80, 0]], [1, 2, 2], "Two of the sides are equal."],
  ["a regular hexagon", regular(6), [1, 1, 1, 1, 1, 1], "Every side of a regular hexagon is equal."],
  ["a regular pentagon", regular(5), [1, 1, 1, 1, 1], "Every side of a regular pentagon is equal."]
];

const nextEqual = dealer(EQUAL);

function fewestLengthsQuestion() {
  const [name, P, E, why] = nextEqual();
  const n = P.length;
  const N = names(P);
  const m = new Set(E).size;
  const ticks = E.map((e, i) => ({ from: N[i], to: N[(i + 1) % n], count: e })).filter((t, i) => E.filter(x => x === E[i]).length > 1);
  return q({
    type: "fewest-lengths", marks: 1,
    prompt: `This is ${name}. What is the smallest number of sides you need to measure to find its perimeter?`,
    diagram: shape(P, { ticks, ariaLabel: `${name[0].toUpperCase()}${name.slice(1)} with its equal sides marked` }),
    answer: String(m),
    working: [why, m === 1 ? "One side is enough." : `Measure one of each different length: ${m} sides.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: ["1", "2", "3", "4", String(n)].filter((x, i, L) => x !== String(m) && L.indexOf(x) === i).slice(0, 3)
  });
}

/* a W by H rectangle with a piece gone, in true proportion */
function cutFigure(kind, W, H, a, b, labels) {
  const s = Math.min(260 / W, 160 / H);
  const at = p => [p[0] * s, (H - p[1]) * s];
  const x0 = Math.round((W - a) * 0.8) / 2;
  const raw = kind === "corner" ? [[0, 0], [W, 0], [W, H - b], [W - a, H - b], [W - a, H], [0, H]]
    : kind === "notch" ? [[0, 0], [W, 0], [W, H], [x0 + a, H], [x0 + a, H - b], [x0, H - b], [x0, H], [0, H]]
    : [[0, 0], [W - a, 0], [W - a, H], [0, H]];
  const ghost = kind === "corner" ? [[W - a, H], [W, H], [W, H - b]] : kind === "end" ? [[W - a, H], [W, H], [W, 0], [W - a, 0]] : [];
  const points = Object.fromEntries(ghost.map((p, i) => [`g${i}`, at(p)]));
  const segments = ghost.slice(1).map((_, i) => ({ from: `g${i}`, to: `g${i + 1}`, dashed: true }));
  const texts = !labels ? [] : [word(at([W / 2, 0])[0], at([W / 2, 0])[1] + 20, `${W} cm`), word(-30, at([0, H / 2])[1], `${H} cm`)];
  if (labels && kind === "corner") texts.push(word(at([W - a / 2, H - b])[0], at([W - a / 2, H - b])[1] + 16, String(a)), word(at([W - a, H - b / 2])[0] + 14, at([W - a, H - b / 2])[1], String(b)));
  if (labels && kind === "notch") texts.push(word(at([x0 + a, H - b / 2])[0] - 14, at([x0 + a, H - b / 2])[1], String(b)));
  return shape(raw.map(at), { points, segments, texts, ariaLabel: kind === "notch" ? "A rectangle with a notch cut into its top" : kind === "corner" ? "A rectangle with a piece cut from a corner" : "A rectangle with one end cut off" });
}

function cutAndPerimeterQuestion() {
  const W = randInt(10, 16);
  const H = randInt(7, 10);
  const depth = randInt(2, 4);
  if (Math.random() < 0.5) {
    const kind = choice(["corner", "corner", "end"]);
    const same = kind === "corner";
    return q({
      type: "cut-and-perimeter", marks: 2,
      prompt: "A rectangular piece has been cut from this rectangle, along the solid line. Is the perimeter of what is left longer, shorter or the same as before? Give a reason.",
      diagram: cutFigure(kind, W, H, randInt(3, 4), same ? randInt(2, H - 3) : 0, false),
      answer: same ? "The same. The two new sides are as long as the two that were cut away." : "Shorter. The new side is as long as the one that went, but the top and the bottom are both shorter.",
      working: [],
      space: SPACE_SIZES.MEDIUM, mcEligible: false
    });
  }
  const P = 2 * (W + H) + 2 * depth;
  return q({
    type: "cut-and-perimeter", marks: 2,
    prompt: `A notch ${depth} cm deep has been cut into a rectangle that is ${W} cm by ${H} cm. Find the perimeter of the shape.`,
    diagram: cutFigure("notch", W, H, randInt(3, 4), depth, true),
    answer: `${P} cm`,
    working: [`The floor of the notch finishes the rectangle: 2 × (${W} + ${H}) = ${2 * (W + H)} cm.`, `The two walls of the notch are extra: 2 × ${depth} = ${2 * depth} cm.`, `${2 * (W + H)} + ${2 * depth} = ${P} cm. The width of the notch isn't needed.`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`${2 * (W + H)} cm`, `${2 * (W + H) - 2 * depth} cm`, `${2 * (W + H) + depth} cm`]
  });
}

const PEOPLE = ["Ava", "Ben", "Chloe", "Daniel", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Mia", "Noah", "Priya", "Zara"];

function whichMethodQuestion() {
  const [A, B] = shuffle(PEOPLE);
  const W = randInt(10, 15);
  const H = randInt(7, 10);
  const a = randInt(3, 4);
  const notch = Math.random() < 0.5;
  const b = notch ? randInt(2, 4) : randInt(2, H - 4);
  const base = `2 × (${W} + ${H})`;
  const right = notch ? `${base} + 2 × ${b}` : base;
  const wrong = notch ? base : `${base} − ${a} − ${b}`;
  const P = 2 * (W + H) + (notch ? 2 * b : 0);
  const good = Math.random() < 0.5;
  const long = notch ? "every side, one at a time" : "all six sides, one at a time";
  return q({
    type: "which-method", marks: 2,
    prompt: good ? `${A} adds ${long}, and gets ${P} cm. ${B} works out ${right}. Is ${B} correct? Explain.` : `${A} adds ${long}, and gets ${P} cm. ${B} works out ${wrong}. What has ${B} done wrong?`,
    diagram: cutFigure(notch ? "notch" : "corner", W, H, a, b, true),
    answer: good ? `Yes. ${right} = ${P}. ${notch ? "The floor of the notch finishes the rectangle, and the two walls are added." : "The two cut sides push out to finish the rectangle."}`
      : notch ? `${B} has left out the two walls of the notch, 2 × ${b} = ${2 * b} cm.` : `${B} has taken off the two cut sides, but they are as long as the two that went. Nothing should be taken off.`,
    working: [`${base} = ${2 * (W + H)}`, notch ? `${2 * (W + H)} + ${2 * b} = ${P} cm` : `The perimeter is ${P} cm.`],
    space: SPACE_SIZES.MEDIUM, mcEligible: false
  });
}

/* regular shapes joined along one whole side */
const JOIN = [["a square", 4], ["an equilateral triangle", 3], ["a regular hexagon", 6], ["a regular pentagon", 5]];
/* a regular n-sided shape on the side from A to B, on the side that is away from the centre `c` */
function on(A, B, n, c) {
  const turn = 2 * Math.PI / n;
  const mk = sg => { const P = [A, B]; let d = [B[0] - A[0], B[1] - A[1]]; for (let i = 2; i < n; i++) { const co = Math.cos(sg * turn); const si = Math.sin(sg * turn); d = [d[0] * co - d[1] * si, d[0] * si + d[1] * co]; const last = P[P.length - 1]; P.push([last[0] + d[0], last[1] + d[1]]); } return P; };
  const far = P => { const m = [0, 1].map(k => P.reduce((t, p) => t + p[k], 0) / P.length); return Math.hypot(m[0] - c[0], m[1] - c[1]); };
  const [u, v] = [mk(1), mk(-1)];
  return far(u) > far(v) ? u : v;
}
function joinedShapesQuestion() {
  const [[n1, k1], [n2, k2]] = shuffle(JOIN);
  const s = randInt(3, 12);
  const u = choice(["cm", "m"]);
  const side = 74;
  const first = on([0, 0], [side, 0], k1, [side / 2, 1000]);
  const c = [0, 1].map(k => first.reduce((t, p) => t + p[k], 0) / k1);
  const j = Math.floor(k1 / 2);
  const second = on(first[j], first[(j + 1) % k1], k2, c);
  const total = (k1 + k2 - 2) * s;
  const all = [...first, ...second];
  const mx = Math.min(...all.map(p => p[0]));
  const my = Math.min(...all.map(p => p[1]));
  const mv = P => P.map(p => [p[0] - mx, p[1] - my]);
  const S2 = mv(second);
  const N2 = names(S2, "k");
  return q({
    type: "joined-shapes-edge", marks: 2,
    prompt: `${n1[0].toUpperCase()}${n1.slice(1)} and ${n2} both have sides ${s} ${u} long. They are joined along one side. Find the perimeter of the new shape.`,
    diagram: shape(mv(first), { points: Object.fromEntries(S2.map((p, i) => [N2[i], [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]])), polygons: [{ pts: N2, fill: "#eff6ff" }], ariaLabel: `${n1} and ${n2} joined along one side` }),
    answer: `${total} ${u}`,
    working: [`The side where they meet is inside the new shape, so it isn't on the edge.`, `That leaves ${k1} − 1 = ${k1 - 1} sides of one shape and ${k2} − 1 = ${k2 - 1} sides of the other: ${k1 + k2 - 2} sides.`, `${k1 + k2 - 2} × ${s} = ${total} ${u}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`${(k1 + k2) * s} ${u}`, `${(k1 + k2 - 1) * s} ${u}`, `${(k1 + k2 - 3) * s} ${u}`]
  });
}

/* 0 always, 1 sometimes, 2 never */
const STATEMENTS = [
  ["Two rectangles with the same perimeter have the same area.", 1, "A 5 by 5 square and a 9 by 1 rectangle both have a perimeter of 20, but areas of 25 and 9."],
  ["Cutting a rectangle out of the corner of a bigger rectangle leaves the perimeter the same.", 0, "The two new sides are as long as the two that were cut away."],
  ["A chord is longer than the radius of the same circle.", 1, "A chord can be very short, or as long as the diameter."],
  ["A chord is longer than the diameter of the same circle.", 2, "The diameter is the longest chord."],
  ["The circumference of a circle is more than 3 times its diameter.", 0, "C = πd, and π is a little more than 3."],
  ["The perimeter of a sector is the same as its arc length.", 2, "The two radii are on the edge as well."],
  ["If the radius of a circle is doubled, the circumference is doubled.", 0, "C = 2πr, so twice the radius gives twice the circumference."],
  ["When two shapes are joined along a whole side, the perimeter is the two perimeters added.", 2, "The side where they meet was counted in both perimeters, and now it is inside."],
  ["An arc of 60° is longer than an arc of 90°.", 1, "It depends on the radius. In the same circle it is shorter, but 60° of a big circle can be longer than 90° of a small one."]
];
const ASN = ["Always true", "Sometimes true", "Never true"];

const nextStatement = dealer(STATEMENTS);

function alwaysSometimesQuestion() {
  const [text, k, why] = nextStatement();
  return q({
    type: "always-sometimes-length", marks: 2,
    prompt: `Is this statement always true, sometimes true or never true? Give a reason or examples.\n${text}`,
    answer: `${ASN[k]}. ${why}`,
    working: [],
    space: SPACE_SIZES.MEDIUM, mcEligible: false
  });
}

const THINGS = [["glass", 6, 8, 9, 15], ["vase", 7, 11, 18, 40], ["tin", 7, 10, 8, 14], ["jar", 7, 10, 12, 20], ["water bottle", 6, 8, 20, 30], ["candle", 5, 8, 10, 30]];

/* a cylinder d across and h high, in proportion: its ends are flat ellipses */
function cylinderFigure(name, d, h) {
  const s = Math.min(150 / h, 100 / d);
  const w = d * s;
  const t = h * s;
  const e = w * 0.13;
  const oval = (cy, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const k = (a + (b - a) * i / n) * Math.PI / 180; return [w / 2 + w / 2 * Math.cos(k), cy + e * Math.sin(k)]; });
  const top = oval(e, 0, 360, 48).slice(0, -1);
  const N = names(top, "e");
  return shape([[w, e], ...oval(e + t, 0, 180, 24), [0, e], ...oval(e, 180, 360, 24)], { points: Object.fromEntries(top.map((p, i) => [N[i], p.map(v => Math.round(v * 10) / 10)])), polygons: [{ pts: N, fill: "#ffffff" }], texts: [word(w + 34, e + t / 2, `${h} cm`), word(w / 2, 2 * e + t + 20, `${d} cm`)], ariaLabel: `A ${name}, ${d} cm across and ${h} cm high` }, "#eff6ff");
}

function onceRoundQuestion() {
  if (Math.random() < 0.45) {
    const [o, L] = choice([["dinner plate", [24, 26, 28]], ["pizza", [30, 35, 40]], ["wall clock", [20, 25, 30]], ["round table", [90, 100, 120]], ["bike wheel", [60, 65, 70]]]);
    const d = choice(L);
    const near = Math.round(Math.PI * d);
    return q({
      type: "once-round-or-up", marks: 1,
      prompt: `A ${o} is ${d} cm across. Without a calculator, choose the best estimate of its circumference: ${shuffle([2 * d, 3 * d, near, 4 * d]).map(v => `${v} cm`).join(", ")}.`,
      answer: `${near} cm`,
      working: ["Once round a circle is a little more than 3 times across it.", `3 × ${d} = ${3 * d}, so it is a little more than ${3 * d} cm: ${near} cm.`],
      space: SPACE_SIZES.SMALL, mcEligible: false
    });
  }
  let o, d, h;
  do { const [n, d0, d1, h0, h1] = choice(THINGS); o = n; d = randInt(d0, d1); h = randInt(h0, h1); } while (h > 3 * d - 2 && h < 3.3 * d + 2);
  const round = h < 3 * d;
  return q({
    type: "once-round-or-up", marks: 2,
    prompt: `A ${o} is a cylinder ${d} cm across and ${h} cm high. Without a calculator, which is further: once round it, or from the bottom to the top? Explain how you know.`,
    diagram: cylinderFigure(o, d, h),
    answer: round ? `Once round. It is more than 3 × ${d} = ${3 * d} cm, and the ${o} is only ${h} cm high.` : `From the bottom to the top. Once round is a little more than 3 × ${d} = ${3 * d} cm, which is less than ${h} cm.`,
    working: [],
    space: SPACE_SIZES.MEDIUM, mcEligible: false
  });
}

const PARTS = [[180, 2], [120, 3], [90, 4], [72, 5], [60, 6], [45, 8], [30, 12]];

function partWayRoundQuestion() {
  const [ang, n] = choice(PARTS);
  const v = randInt(3, 12);
  const u = choice(["m", "cm"]);
  const r = 88;
  const s = choice([10, 40, 100, 160, 200, 250]);
  const at = (a, k = r) => [Math.round((r + k * Math.cos(a * Math.PI / 180)) * 10) / 10, Math.round((r - k * Math.sin(a * Math.PI / 180)) * 10) / 10];
  const back = Math.random() < 0.35;
  const O = at(s + ang / 2, r + 20);
  const bits = Math.round(ang / 5);   // the arc itself, drawn thicker
  const rim = Object.fromEntries(Array.from({ length: bits + 1 }, (_, i) => [`r${i}`, at(s + ang * i / bits)]));
  const thick = Array.from({ length: bits }, (_, i) => ({ from: `r${i}`, to: `r${i + 1}`, width: 6 }));
  const diagram = { engine: "geometry-engine", config: { points: { O: [r, r], A: at(s), B: at(s + ang), ...rim }, vertexLabels: false, circles: [{ centre: "O", through: "A", fill: "#ffffff" }], segments: [{ from: "O", to: "A" }, { from: "O", to: "B" }, ...thick], angles: ang === 90 ? [{ at: "O", from: "A", to: "B", right: true, label: false }] : ang === 180 ? [] : [{ at: "O", from: "A", to: "B", label: `${ang}°` }], texts: [word(O[0], O[1], back ? `${v} ${u}` : "?")], ariaLabel: `A circle with an angle of ${ang} degrees at its centre` } };
  const how = ang === 180 ? "The line is a diameter, so the arc is half of the circle." : ang === 90 ? "The angle is a right angle, so the arc is a quarter of the circle." : `${ang}° is [[frac:1:${n}]] of 360°, so the arc is [[frac:1:${n}]] of the circumference.`;
  return q({
    type: "part-way-round", marks: 1,
    prompt: back ? `The marked arc is ${v} ${u} long. How long is the whole circumference?` : `The circumference of this circle is ${n * v} ${u}. How long is the marked arc?`,
    diagram,
    answer: back ? `${n * v} ${u}` : `${v} ${u}`,
    working: [how, back ? `${n} × ${v} = ${n * v} ${u}` : `${n * v} ÷ ${n} = ${v} ${u}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: (back ? [`${(n + 1) * v} ${u}`, `${2 * n * v} ${u}`, `${(n - 1) * v} ${u}`, `${n * v + n} ${u}`] : [`${2 * v} ${u}`, `${v + 1} ${u}`, `${v + 5} ${u}`, `${3 * v} ${u}`]).filter((x, i, L) => x !== (back ? `${n * v} ${u}` : `${v} ${u}`) && L.indexOf(x) === i).slice(0, 3)
  });
}

function exactCurvedEdgeQuestion() {
  const kind = choice(["top", "bite", "track", "ends"]);
  const d = kind === "track" ? choice([20, 30, 40, 50]) : choice([4, 6, 8, 10, 12]);
  const h = kind === "track" ? choice([60, 70, 80, 90]) : randInt(d / 2 + 3, d + 5);
  const u = kind === "track" ? "m" : "cm";
  const s = kind === "track" ? 2.4 : Math.min(150 / d, 130 / h);
  const w = d * s;
  const t = h * s;
  let fig, p, c, prompt, work;
  if (kind === "top") {
    fig = shape([[0, w / 2 + t], [w, w / 2 + t], ...arcPts(w / 2, w / 2, w / 2, 0, 180)], { points: { a: [0, w / 2], b: [w, w / 2] }, segments: [{ from: "a", to: "b", dashed: true }], texts: [word(w / 2, w / 2 + t + 20, `${d} cm`), word(w + 32, w / 2 + t / 2, `${h} cm`)], ariaLabel: "A half circle on top of a rectangle" });
    p = d / 2; c = d + 2 * h; prompt = "A window is a rectangle with a semicircle on top. Find its exact perimeter.";
    work = [`The curve is half of π × ${d}: ${p}π cm.`, `The dashed line isn't on the edge. The straight sides are ${d} + ${h} + ${h} = ${c} cm.`];
  } else if (kind === "bite") {
    fig = shape([[0, t], [w, t], ...arcPts(w / 2, 0, w / 2, 360, 180)], { points: { a: [0, 0], b: [w, 0] }, segments: [{ from: "a", to: "b", dashed: true }], texts: [word(w / 2, t + 20, `${d} cm`), word(w + 32, t / 2, `${h} cm`)], ariaLabel: "A rectangle with a half circle cut out of its top" });
    p = d / 2; c = d + 2 * h; prompt = "A semicircle has been cut from the top of this rectangle. Find the exact perimeter of the shape that is left.";
    work = [`The curve is half of π × ${d}: ${p}π cm.`, `The dashed line isn't there any more. The straight sides are ${d} + ${h} + ${h} = ${c} cm.`];
  } else if (kind === "track") {
    const L = h * 2;
    fig = shape([...arcPts(w / 2 + L, w / 2, w / 2, -90, 90), ...arcPts(w / 2, w / 2, w / 2, 90, 270)], { points: { a: [w / 2, 0], b: [w / 2, w] }, segments: [{ from: "a", to: "b", dashed: true }], texts: [word(w / 2 + 30, w / 2, `${d} m`), word(w / 2 + L / 2, w + 20, `${h} m`)], ariaLabel: "A track with two straight sides and a half circle at each end" });
    p = d; c = 2 * h; prompt = "A running track has two straight sides and a semicircle at each end. Find the exact length of one lap.";
    work = [`The two semicircles make one circle, ${d} m across: ${d}π m.`, `The two straight sides are 2 × ${h} = ${c} m.`];
  } else {
    const r = d;
    const R = 150;
    fig = shape([[0, R], ...arcPts(0, R, R, 0, 90)], { texts: [word(R / 2, R + 20, `${r} cm`)], angles: [{ at: "_0", from: "_1", to: "_49", right: true, label: false }], ariaLabel: "A quarter of a circle" });
    p = r / 2; c = 2 * r; prompt = "Find the exact perimeter of this quadrant.";
    work = [`The curve is a quarter of 2π × ${r}: ${p}π cm.`, `Both straight sides are on the edge: 2 × ${r} = ${c} cm.`];
  }
  const A = `${p}π + ${c} ${u}`;
  return q({
    type: "exact-curved-edge", marks: 2, prompt, diagram: fig, answer: A, working: [...work, `Perimeter = ${A}`], space: SPACE_SIZES.MEDIUM,
    mcDistractors: kind === "track" ? [`${p}π + ${h} ${u}`, `${p}π + ${c + 2 * d} ${u}`, `${p / 2}π + ${c} ${u}`] : kind === "ends" ? [`${p}π ${u}`, `${p}π + ${d} ${u}`, `${2 * d}π + ${c} ${u}`] : [`${p}π + ${c + d} ${u}`, `${2 * p}π + ${c} ${u}`, `${p}π + ${2 * h} ${u}`]
  });
}

function furtherOutQuestion() {
  const kind = choice(["track", "cloth", "path"]);
  const g = kind === "cloth" ? choice([5, 10, 15, 20]) : choice([1, 1.2, 1.5, 2, 3]);
  const u = kind === "cloth" ? "cm" : "m";
  const v = 2 * Math.PI * g;
  const [A, B] = shuffle(PEOPLE);
  const prompt = kind === "track" ? `${A} and ${B} run one lap of a track that has two straight sides and a semicircle at each end. ${B} is ${fmt(g)} m further out than ${A} all the way round. How much further does ${B} run? Give your answer correct to 1 decimal place.`
    : kind === "cloth" ? `The radius of a round tablecloth is made ${g} cm longer. How much longer is its edge? Give your answer correct to 1 decimal place.`
    : `A path goes round a circular pond, ${fmt(g)} m from the edge of the water all the way. How much longer is the path than the edge of the pond? Give your answer correct to 1 decimal place.`;
  return q({
    type: "further-out", marks: 2, prompt, answer: `${fixed(v, 1)} ${u}`,
    working: [...(kind === "track" ? ["The straight sides are the same. The two bends make one circle."] : []), `The radius is ${fmt(g)} ${u} longer, so the diameter is ${fmt(2 * g)} ${u} longer.`, `π × ${fmt(2 * g)} ≈ ${fixed(v, 1)} ${u}. The size of the ${kind === "track" ? "track" : kind === "cloth" ? "cloth" : "pond"} isn't needed.`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`${fmt(g)} ${u}`, `${fixed(Math.PI * g, 1)} ${u}`, `${fixed(4 * Math.PI * g, 1)} ${u}`]
  });
}

export const EXTRA_LENGTH_GENERATORS = {
  "fewest-lengths": fewestLengthsQuestion,
  "cut-and-perimeter": cutAndPerimeterQuestion,
  "which-method": whichMethodQuestion,
  "joined-shapes-edge": joinedShapesQuestion,
  "always-sometimes-length": alwaysSometimesQuestion,
  "once-round-or-up": onceRoundQuestion,
  "part-way-round": partWayRoundQuestion,
  "exact-curved-edge": exactCurvedEdgeQuestion,
  "further-out": furtherOutQuestion
};
