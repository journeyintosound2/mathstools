/* Length — MA4-LEN-C-01 — whole-topic quiz bank.
   Content statements: solve problems involving the perimeter of various
   quadrilaterals and simple composite figures · describe the relationships
   between the features of circles (radius, diameter, circumference, arcs,
   sectors) and use them to find circumferences and perimeters.
   Polygons are drawn by the geometry engine with their equal-side marks, so
   a student has to USE the properties (opposite sides of a parallelogram,
   the two pairs of a kite) rather than add whatever numbers they see. */
const C = window.MMTQCore;
const { ri, pick, shuffle, fmt, round } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const M = s => `<span class="m">${s}</span>`;
const UNITS = ["cm", "m", "mm"];
const PI_ALTS = (f, dp) => [round(f(3.14), dp), round(f(22 / 7), dp)];

/* ---------- figures ---------- */
const geo = (cfg, scale = 1.05) => ({ engine: "geometry-engine", config: Object.assign({ vertexLabels: false }, cfg), scale });
function polyFig(kind, s) {
  // y-down coordinates, about 300 wide
  const P = {
    square: { A: [0, 220], B: [220, 220], C: [220, 0], D: [0, 0] },
    rectangle: { A: [0, 170], B: [320, 170], C: [320, 0], D: [0, 0] },
    parallelogram: { A: [0, 160], B: [260, 160], C: [330, 0], D: [70, 0] },
    rhombus: { A: [0, 173], B: [200, 173], C: [300, 0], D: [100, 0] },
    kite: { A: [150, 0], B: [260, 90], C: [150, 300], D: [40, 90] },
    trapezium: { A: [0, 170], B: [340, 170], C: [250, 0], D: [70, 0] },
    isosceles: { A: [0, 220], B: [260, 220], C: [130, 0] }
  }[kind];
  const ring = Object.keys(P);
  const cfg = { points: P, polygons: [{ pts: ring }], ticks: [], parallel: [], angles: [], sideLabels: [] };
  return { cfg, ring };
}

/* Rectilinear composite (L or U), in units, drawn by the length engine. */
function rectilinear(kind) {
  let pts, sides, perim;
  if (kind === "L") {
    let W, H, cw, ch, k;   // a step wide enough for a label under it and one beside it
    do { W = ri(8, 20); H = ri(6, 16); cw = ri(2, W - 3); ch = ri(2, H - 3); k = Math.min(420 / W, 300 / H); } while (cw * k < 62 || ch * k < 30 || (H - ch) * k < 46);
    pts = [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]];
    perim = 2 * (W + H);
    sides = [W - cw, ch, cw, H - ch, W, H];
  } else {
    let W, H, a, nw, nd, k;   // a notch wide enough for a label against each wall
    do { W = ri(14, 24); H = ri(8, 16); a = ri(3, 6); nw = ri(5, W - a - 4); nd = ri(2, H - 4); k = Math.min(420 / W, 300 / H); } while (nw * k < 132 || nd * k < 34 || (H - nd) * k < 46);
    pts = [[0, 0], [a, 0], [a, nd], [a + nw, nd], [a + nw, 0], [W, 0], [W, H], [0, H]];
    perim = 2 * (W + H) + 2 * nd;
    sides = [a, nd, nw, nd, W - a - nw, H, W, H];
  }
  return { pts, sides, perim, kind };
}
function rectDiagram(r, unit, show) {
  const xs = r.pts.map(p => p[0]), ys = r.pts.map(p => p[1]);
  const W = Math.max(...xs), H = Math.max(...ys), k = Math.min(420 / W, 300 / H);
  const ox = 360 - W * k / 2, oy = 215 - H * k / 2;
  const points = r.pts.map(([x, y]) => ({ x: Math.round(ox + x * k), y: Math.round(oy + y * k) }));
  const n = points.length;
  const edgeLabels = [];
  for (let i = 0; i < n; i++) {
    if (!show[i]) continue;
    const a = r.pts[i], b = r.pts[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    // clockwise in y-down: outward normal is (dy, -dx)
    const nx = dy / len, ny = -dx / len;
    // inner edges of a notch (outward normal pointing back over the shape) sit closer
    const inner = r.kind === "U" && (i === 1 || i === 3), floor = i === 2;   // the step, or the floor of the notch, is labelled just under it: beside it there is another label
    edgeLabels.push({ edge: [i, (i + 1) % n], text: `${r.sides[i]} ${unit}`, dx: nx * (Math.abs(nx) > 0.5 ? (inner ? 46 : 62) : 0), dy: ny * (Math.abs(ny) > 0.5 ? (floor ? -28 : 40) : 0), className: "shape-label" });
  }
  return { engine: "length-engine", config: { diagramType: "composite-rectilinear", points, edgeLabels, labelOffsetScale: 0.72 }, scale: 1.0, maxH: 330 };
}

/* ================================ BASIC ================================ */
add("basic", "b-perim-shape", "Perimeter of quadrilaterals and triangles", () => {
  const kind = pick(["square", "rectangle", "parallelogram", "rhombus", "kite", "trapezium", "isosceles"]);
  const u = pick(UNITS);
  const { cfg } = polyFig(kind);
  const L = (from, to, v) => cfg.sideLabels.push({ from, to, text: `${v} ${u}`, offset: C.labelOffset(cfg.points[from], cfg.points[to], `${v} ${u}`) });
  const tk = (from, to, count) => cfg.ticks.push({ from, to, count });
  let P, why, name = kind === "isosceles" ? "isosceles triangle" : kind;
  if (kind === "square") { const s = ri(3, 25); ["AB", "BC", "CD", "DA"].forEach(e => tk(e[0], e[1], 1)); L("A", "B", s); cfg.angles.push({ at: "A", from: "D", to: "B", right: true }); P = 4 * s; why = `All four sides are ${s} ${u}: 4 × ${s} = ${P} ${u}.`; }
  if (kind === "rectangle") { const l = ri(6, 30), w = ri(2, l - 1); tk("A", "B", 1); tk("C", "D", 1); tk("B", "C", 2); tk("D", "A", 2); L("A", "B", l); L("B", "C", w); ["A", "B", "C", "D"].forEach((v, i, a) => cfg.angles.push({ at: v, from: a[(i + 3) % 4], to: a[(i + 1) % 4], right: true })); P = 2 * (l + w); why = `Opposite sides are equal: 2 × (${l} + ${w}) = ${P} ${u}.`; }
  if (kind === "parallelogram") { const l = ri(6, 25), w = ri(3, 15); tk("A", "B", 1); tk("C", "D", 1); tk("B", "C", 2); tk("D", "A", 2); L("A", "B", l); L("B", "C", w); P = 2 * (l + w); why = `Opposite sides of a parallelogram are equal: 2 × (${l} + ${w}) = ${P} ${u}.`; }
  if (kind === "rhombus") { const s = ri(3, 25); ["AB", "BC", "CD", "DA"].forEach(e => tk(e[0], e[1], 1)); L("A", "B", s); P = 4 * s; why = `A rhombus has four equal sides: 4 × ${s} = ${P} ${u}.`; }
  if (kind === "kite") { const a = ri(4, 15), b = a + ri(3, 12); tk("A", "B", 1); tk("D", "A", 1); tk("B", "C", 2); tk("C", "D", 2); L("A", "B", a); L("B", "C", b); P = 2 * (a + b); why = `A kite has two pairs of equal adjacent sides: 2 × (${a} + ${b}) = ${P} ${u}.`; }
  if (kind === "trapezium") { const bot = ri(14, 30), top = ri(5, bot - 6), l = ri(5, 14), r = ri(5, 14); L("A", "B", bot); L("C", "D", top); L("D", "A", l); L("B", "C", r); cfg.parallel.push({ from: "A", to: "B" }, { from: "D", to: "C" }); P = bot + top + l + r; why = `Add all four sides: ${bot} + ${r} + ${top} + ${l} = ${P} ${u}.`; }
  if (kind === "isosceles") { const s = ri(6, 20); let b; do { b = ri(4, 2 * s - 2); } while (b === s); /* a base equal to the legs would be equilateral */ tk("B", "C", 1); tk("C", "A", 1); L("A", "B", b); L("C", "A", s); P = 2 * s + b; why = `Two sides are ${s} ${u} (they are marked equal): ${s} + ${s} + ${b} = ${P} ${u}.`; }
  return { prompt: `Find the perimeter of this ${name}.`, diagram: geo(cfg), mode: "num", value: P, unit: u, why };
});
add("basic", "b-composite", "Perimeter of a composite figure", () => {
  const r = rectilinear(pick(["L", "L", "U"])), u = pick(UNITS);
  return { prompt: `Find the perimeter of this shape. All corners are right angles.`, diagram: rectDiagram(r, u, r.sides.map(() => true)), mode: "num", value: r.perim, unit: u, why: `Add every side: ${r.sides.join(" + ")} = ${r.perim} ${u}.` };
}, q => null);
const FEATURES = ["radius", "diameter", "chord", "arc", "sector", "segment", "tangent"];
add("basic", "b-circle-parts", "Parts of a circle", () => {
  const f = pick(FEATURES);
  const opts = shuffle([f, ...shuffle(FEATURES.filter(x => x !== f)).slice(0, 3)]);
  const what = { radius: "an interval from the centre to the circle", diameter: "an interval through the centre with both ends on the circle", chord: "an interval joining two points on the circle", arc: "part of the circumference", sector: "a region bounded by two radii and an arc", segment: "a region between a chord and an arc", tangent: "a line that touches the circle at one point only" };
  return { prompt: `What is the name of the part of the circle marked with a question mark (?)`, diagram: { engine: "length-engine", config: { diagramType: "circle-features", feature: f }, scale: 1.0 }, mode: "mc", options: opts.map(o => o[0].toUpperCase() + o.slice(1)), correct: opts.indexOf(f), why: `A ${f} is ${what[f]}.` };
});
add("basic", "b-radius-diameter", "Radius and diameter", () => {
  const u = pick(UNITS);
  if (Math.random() < 0.5) { const r = ri(2, 40) + pick([0, 0, 0.5]); return { prompt: `A circle has a radius of ${fmt(r)} ${u}. What is its diameter?`, mode: "num", value: 2 * r, unit: u, why: `The diameter is twice the radius: 2 × ${fmt(r)} = ${fmt(2 * r)} ${u}.` }; }
  const d = ri(3, 60); return { prompt: `A circle has a diameter of ${d} ${u}. What is its radius?`, mode: "num", value: d / 2, unit: u, why: `The radius is half the diameter: ${d} ÷ 2 = ${fmt(d / 2)} ${u}.` };
});
add("basic", "b-circumference-pi", "Circumference in terms of π", () => {
  const u = pick(UNITS), byD = Math.random() < 0.5, v = ri(2, 30);
  const k = byD ? v : 2 * v;
  return { prompt: `Find the circumference of the circle. Give your answer in terms of π.`, diagram: { engine: "length-engine", config: { diagramType: "circle-measure", given: byD ? "diameter" : "radius", value: v, unit: u, [byD ? "diameter" : "radius"]: v }, scale: 0.95 }, mode: "pi", k, unit: u, answerHTML: M(`${k}π ${u}`), why: byD ? `C = πd = π × ${v} = ${k}π ${u}.` : `C = 2πr = 2 × π × ${v} = ${k}π ${u}.` };
});
add("basic", "b-convert", "Convert units of length", () => {
  const items = [
    () => { const v = pick([1.5, 2, 3.5, 4.2, 0.8, 6, 0.25]); return [`${fmt(v)} m`, "cm", v * 100, `1 m = 100 cm, so × 100`]; },
    () => { const v = pick([250, 400, 75, 1200, 35, 600]); return [`${fmt(v)} cm`, "m", v / 100, `100 cm = 1 m, so ÷ 100`]; },
    () => { const v = pick([45, 120, 8, 350, 62]); return [`${fmt(v)} mm`, "cm", v / 10, `10 mm = 1 cm, so ÷ 10`]; },
    () => { const v = pick([3.5, 12, 0.7, 25, 4.8]); return [`${fmt(v)} cm`, "mm", v * 10, `1 cm = 10 mm, so × 10`]; },
    () => { const v = pick([2.5, 0.6, 7, 1.25, 0.04]); return [`${fmt(v)} km`, "m", v * 1000, `1 km = 1000 m, so × 1000`]; },
    () => { const v = pick([4500, 800, 12000, 350, 2750]); return [`${fmt(v)} m`, "km", v / 1000, `1000 m = 1 km, so ÷ 1000`]; }
  ];
  const [from, to, val, rule] = pick(items)();
  return { prompt: `Convert ${M(from)} to ${to}.`, mode: "num", value: round(val, 6), unit: to, why: `${rule}: ${fmt(round(val, 6))} ${to}.` };
});

/* ======================= WHAT IS ON THE EDGE? ==========================
   The types that go with the five Length tools: which sides are equal, what a
   cut does, 3 and a bit (no π), part of the way round, and which lines are on
   the edge. The whole-topic worksheet uses these too. Their pictures are drawn
   here, so they need no engine. */
const INK = "#0f172a", LAB = "#b45309", FILL = "#fff7ed", BLUE = "#eff6ff";
const tx = (x, y, t, o = {}) => `<text x="${round(x, 1)}" y="${round(y, 1)}" text-anchor="${o.at || "middle"}" dominant-baseline="middle" font-size="${o.size || 18}" font-weight="700" fill="${o.fill || LAB}" style="font-family:var(--mathFont,'STIX Two Math','Cambria Math',serif);paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${t}</text>`;
const pth = (d, o = {}) => `<path d="${d}" fill="${o.fill || "none"}" stroke="${o.st || INK}" stroke-width="${o.w || 2.8}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
const pic = (w, h, inner, aria) => ({ html: `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${aria}" style="max-width:100%;height:auto">${inner}</svg>`, fit: 0.66 });
const poly = pts => "M" + pts.map(p => p.map(v => round(v, 1)).join(" ")).join("L") + "Z";
/* n marks across the middle of a side */
const tick = (a, b, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let h = ""; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 6, m = [(a[0] + b[0]) / 2 + u[0] * k, (a[1] + b[1]) / 2 + u[1] * k]; h += pth(`M${round(m[0] - u[1] * 8, 1)} ${round(m[1] + u[0] * 8, 1)}L${round(m[0] + u[1] * 8, 1)} ${round(m[1] - u[0] * 8, 1)}`, { w: 2.2, st: "#334155" }); } return h; };
const reg = (n, r, cx, cy) => Array.from({ length: n }, (_, i) => [cx + r * Math.sin(2 * Math.PI * (i + (n % 2 ? 0 : .5)) / n), cy - r * Math.cos(2 * Math.PI * (i + (n % 2 ? 0 : .5)) / n)]);
/* [name, corners, which sides are equal (same number), the reason] */
const EQS = [
  ["a rhombus", [[10, 150], [163, 150], [243, 20], [90, 20]], [1, 1, 1, 1], "All four sides of a rhombus are equal, so one of them is enough."],
  ["a parallelogram", [[10, 140], [230, 140], [290, 20], [70, 20]], [1, 2, 1, 2], "Opposite sides of a parallelogram are equal, so two are enough: one of each pair."],
  ["a rectangle", [[10, 150], [270, 150], [270, 20], [10, 20]], [1, 2, 1, 2], "Opposite sides of a rectangle are equal, so two are enough: one of each pair."],
  ["a kite", [[110, 10], [190, 80], [110, 230], [30, 80]], [1, 2, 2, 1], "A kite has two pairs of equal sides, so two are enough: one of each pair."],
  ["an isosceles trapezium", [[10, 150], [270, 150], [210, 20], [70, 20]], [1, 2, 3, 2], "The two sloping sides are equal, but the top and the bottom are not. That is three to measure."],
  ["an isosceles triangle", [[10, 190], [170, 190], [90, 15]], [1, 2, 2], "Two of its sides are equal, so two are enough: one of that pair, and the other side."],
  ["a regular hexagon", reg(6, 105, 125, 110), [1, 1, 1, 1, 1, 1], "Every side of a regular hexagon is the same length, so one of them is enough."],
  ["a regular pentagon", reg(5, 105, 120, 115), [1, 1, 1, 1, 1], "Every side of a regular pentagon is the same length, so one of them is enough."]
];
add("basic", "b-fewest", "How few sides can you measure?", () => {
  const [name, P, E, why] = pick(EQS), n = P.length, m = new Set(E).size;
  const inner = pth(poly(P), { fill: FILL }) + E.map((e, i) => E.filter(x => x === e).length > 1 ? tick(P[i], P[(i + 1) % n], e) : "").join("");
  return { prompt: `This is ${name}. You want its perimeter, and you have a ruler. What is the <b>smallest</b> number of sides that you have to measure?`, diagram: pic(300, 240, inner, name[0].toUpperCase() + name.slice(1)), mode: "num", value: m, why };
});
/* a rectangle with a piece gone: corner (the same), notch (longer), end (shorter) */
function cutPic(k, W, H, a, b, lab) {
  const s = Math.min(270 / W, 170 / H), X = v => 64 + v * s, Y = v => 200 - v * s;
  const P = k === "corner" ? [[0, 0], [W, 0], [W, H - b], [W - a, H - b], [W - a, H], [0, H]] : k === "notch" ? (x0 => [[0, 0], [W, 0], [W, H], [x0 + a, H], [x0 + a, H - b], [x0, H - b], [x0, H], [0, H]])(Math.round((W - a) * .42 * 2) / 2) : [[0, 0], [W - a, 0], [W - a, H], [0, H]];
  let h = pth(poly(P.map(p => [X(p[0]), Y(p[1])])), { fill: FILL });
  if (k === "corner") h += pth(`M${X(W - a)} ${Y(H)}H${X(W)}V${Y(H - b)}`, { dash: "6 6", st: "#94a3b8", w: 2 });
  if (k === "end") h += pth(`M${X(W - a)} ${Y(H)}H${X(W)}V${Y(0)}H${X(W - a)}`, { dash: "6 6", st: "#94a3b8", w: 2 });
  if (k === "notch" && lab !== "sizes") h += pth(`M${X(P[6][0])} ${Y(H)}H${X(P[3][0])}`, { dash: "6 6", st: "#94a3b8", w: 2 });
  if (lab) h += tx(X(W / 2), Y(0) + 18, `${W} cm`) + tx(X(0) - 6, Y(H / 2), `${H} cm`, { at: "end" });
  if (k === "corner" && lab) h += tx(X(W - a / 2), Y(H - b) + 15, a) + tx(X(W - a) + 9, Y(H - b / 2), b, { at: "start" });
  if (k === "notch" && lab) h += tx(X(P[4][0]) - 8, Y(H - b / 2), b, { at: "end" });
  return pic(352, 236, h, k === "notch" ? "A rectangle with a notch cut into its top" : k === "corner" ? "A rectangle with a piece cut from a corner" : "A rectangle with one end cut off");
}
add("basic", "b-cut", "What does a cut do to the perimeter?", () => {
  const k = pick(["corner", "corner", "notch", "end"]), W = ri(9, 14), H = ri(6, 9), a = k === "end" ? ri(2, 4) : ri(3, 4), b = k === "corner" ? ri(2, H - 3) : ri(2, 4);
  const O = ["It got longer", "It got shorter", "It stayed the same"], c = k === "corner" ? 2 : k === "notch" ? 0 : 1;
  return { prompt: `A piece has been cut from this rectangle. What happened to its <b>perimeter</b>?`, diagram: cutPic(k, W, H, a, b), mode: "mc", options: O, correct: c,
    why: k === "corner" ? "The two new sides are as long as the two that went, so the perimeter is the same. The area is smaller." : k === "notch" ? "The floor of the notch is as long as the piece of side that went, and its two walls are extra. So the perimeter is longer." : "The new side is as long as the one that went, but the top and the bottom are both shorter." };
});
const CYL = [["glass", 6, 8, 9, 15], ["vase", 7, 11, 18, 30], ["tin", 7, 10, 8, 14], ["jar", 7, 10, 12, 20], ["water bottle", 6, 8, 20, 28], ["candle", 5, 8, 10, 24]];
add("basic", "b-round-or-up", "Once round, or up?", () => {
  for (;;) {
    const [o, d0, d1, h0, h1] = pick(CYL), d = ri(d0, d1), h = ri(h0, h1);
    if (h > 3 * d - 2 && h < 3.3 * d + 2) continue;   // too close to judge without a calculator
    const s = Math.min(150 / h, 110 / d), w = d * s, t = h * s, x = 70, y = 26, e = w * .13;
    const inner = pth(`M${x} ${y}V${round(y + t, 1)}A${round(w / 2, 1)} ${round(e, 1)} 0 0 0 ${round(x + w, 1)} ${round(y + t, 1)}V${y}`, { fill: BLUE }) + `<ellipse cx="${round(x + w / 2, 1)}" cy="${y}" rx="${round(w / 2, 1)}" ry="${round(e, 1)}" fill="#fff" stroke="${INK}" stroke-width="2.8"/>` + tx(x + w + 14, y + t / 2, `${h} cm`, { at: "start" }) + tx(x + w / 2, y + t + e + 17, `${d} cm`, { fill: "#1d4ed8" });
    return { prompt: `This ${o} is ${d} cm across and ${h} cm high. Which is further? You don’t need a calculator.`, diagram: pic(x + w + 90, y + t + e + 32, inner, `A ${o}, ${d} cm across and ${h} cm high`), mode: "mc", options: ["Once round it", "From the bottom to the top", "They are the same"], correct: h < 3 * d ? 0 : 1,
      why: h < 3 * d ? `Once round is a bit more than 3 times across: more than 3 × ${d} = ${3 * d} cm. It is only ${h} cm high.` : `Once round is a bit more than 3 times across, and less than 4 times. 3 × ${d} = ${3 * d} cm and a bit is still less than ${h} cm.` };
  }
});
add("basic", "b-three-bit", "Three times across, and a bit more", () => {
  const [o, L] = pick([["dinner plate", [24, 26, 28]], ["pizza", [30, 35, 40]], ["clock", [20, 25, 30]], ["round table", [90, 100, 120]], ["bike wheel", [60, 65, 70]]]), d = pick(L), C0 = Math.round(Math.PI * d);
  const opts = shuffle([`${2 * d} cm`, `${3 * d} cm`, `${C0} cm`, `${4 * d} cm`]);
  return { prompt: `A ${o} is ${d} cm across. Which one is closest to the distance once round it? You don’t need a calculator.`, mode: "mc", options: opts, correct: opts.indexOf(`${C0} cm`), why: `Once round a circle is a bit more than 3 times across it. 3 × ${d} = ${3 * d}, so it is a little more than ${3 * d} cm: ${C0} cm.` };
});
/* part of a circle: the angle is measured from a random start */
const PT = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)], pt1 = p => p.map(v => round(v, 1)).join(" ");
function arcPic(ang, o = {}) {
  const r = 82, cx = 120, cy = 112, s = pick([10, 40, 100, 160, 200, 250]), A = PT(cx, cy, r, s), B = PT(cx, cy, r, s + ang), big = ang > 180 ? 1 : 0, m = s + ang / 2, L1 = PT(cx, cy, ang < 40 ? 62 : ang < 60 ? 48 : 42, m), a1 = PT(cx, cy, 22, s), b1 = PT(cx, cy, 22, s + ang);
  const O = PT(cx, cy, r + 15, m), side = Math.cos(m * Math.PI / 180);
  return pic(260, 224, `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#94a3b8" stroke-width="2.2"/>` + pth(`M${cx} ${cy}L${pt1(A)}M${cx} ${cy}L${pt1(B)}`, { st: "#1d4ed8", w: 2.4 }) + pth(`M${pt1(a1)}A22 22 0 ${big} 0 ${pt1(b1)}`, { st: "#475569", w: 1.8 }) + pth(`M${pt1(A)}A${r} ${r} 0 ${big} 0 ${pt1(B)}`, { st: "#6d28d9", w: 5 }) + `<circle cx="${cx}" cy="${cy}" r="3.6" fill="${INK}"/>` + tx(L1[0], L1[1], `${ang}°`, { fill: "#334155", size: 16 }) + (o.lab ? tx(O[0], O[1], o.lab, { fill: "#6d28d9", at: side > .4 ? "start" : side < -.4 ? "end" : "middle" }) : ""), `A circle with an angle of ${ang} degrees at the centre, and its arc marked`);
}
add("basic", "b-part-round", "Part of the way round", () => {
  const [ang, n, w] = pick([[180, 2, "half"], [120, 3, "a third"], [90, 4, "a quarter"], [72, 5, "a fifth"], [60, 6, "a sixth"], [45, 8, "an eighth"], [30, 12, "a twelfth"]]), v = ri(2, 9), all = v * n;
  const [thing, u] = all > 60 ? ["a round lawn", "m"] : pick([["a pond", "m"], ["a round lawn", "m"], ["a circular path", "m"]]);
  return { prompt: `It is ${all} ${u} all the way round ${thing}. How long is the marked part of the edge?`, diagram: arcPic(ang, { lab: "?" }), mode: "num", value: v, unit: u, why: `${ang}° is ${w} of 360°, so the arc is ${w} of the way round: ${all} ÷ ${n} = ${v} ${u}. You don’t need the radius, or π.` };
});
add("basic", "b-slice", "All the way round a slice", () => {
  const r = ri(9, 18), ang = pick([40, 50, 60, 70, 80]), arc = Math.round(ang / 360 * 2 * Math.PI * r), k = 150 / r, R = r * k, h = ang / 2 * Math.PI / 180, cx = 130, cy = 176, a = [cx - R * Math.sin(h), cy - R * Math.cos(h)], b = [cx + R * Math.sin(h), cy - R * Math.cos(h)], f = pick(["pizza", "pie", "cake"]);
  const inner = pth(`M${cx} ${cy}L${pt1(a)}A${R} ${R} 0 0 1 ${pt1(b)}Z`, { fill: FILL }) + tx(cx, cy - R - 13, `about ${arc} cm`, { fill: "#6d28d9" }) + tx((cx + b[0]) / 2 + 12, (cy + b[1]) / 2 + 8, `${r} cm`, { at: "start", fill: "#1d4ed8" });
  return { prompt: `This is a slice of ${f}, seen from above. The curved edge is about ${arc} cm long. About how far is it <b>all the way round</b> the slice?`, diagram: pic(270, 192, inner, `A slice: the curved edge is about ${arc} cm and each straight cut is ${r} cm`), mode: "num", value: arc + 2 * r, unit: "cm", why: `An ant that walks all the way round goes along the curved edge and both straight cuts: ${arc} + ${r} + ${r} = ${arc + 2 * r} cm.` };
});
add("basic", "b-not-on-edge", "Which line is not on the edge?", () => {
  const k = pick(["semi", "tri", "two"]); let h = "", L, bad;
  const X = 50, Y = 40, W = 150, H = 110;
  if (k === "semi") { h = pth(`M${X} ${Y}H${X + W}V${Y + H}H${X}Z`, { fill: FILL }) + pth(`M${X + W} ${Y}A55 55 0 0 1 ${X + W} ${Y + H}`, { fill: BLUE }) + pth(`M${X + W} ${Y}V${Y + H}`); L = [[X + W / 2, Y - 14], [X - 15, Y + H / 2], [X + W - 15, Y + H / 2], [X + W + 70, Y + H / 2]]; bad = 2; }
  else if (k === "tri") { h = pth(`M${X} ${Y + 40}H${X + W}V${Y + H + 40}H${X}Z`, { fill: FILL }) + pth(`M${X} ${Y + 40}L${X + W / 2} ${Y - 34}L${X + W} ${Y + 40}Z`, { fill: BLUE }); L = [[X + W / 2, Y + H + 56], [X + W / 2, Y + 58], [X + W + 15, Y + H / 2 + 44], [X + 24, Y - 6]]; bad = 1; }
  else { h = pth(`M${X} ${Y}H${X + 90}V${Y + H + 20}H${X}Z`, { fill: FILL }) + pth(`M${X + 90} ${Y + 60}H${X + 200}V${Y + H + 20}H${X + 90}Z`, { fill: BLUE }); L = [[X + 45, Y - 14], [X + 145, Y + 46], [X + 215, Y + 96], [X + 74, Y + 96]]; bad = 3; }
  const o = shuffle([0, 1, 2, 3]), at = o.map(i => L[i]), c = o.indexOf(bad);
  return { prompt: "Two shapes have been joined to make a new one. Which line is <b>not</b> on the edge of the new shape?", diagram: pic(300, 220, h + at.map((p, i) => tx(p[0], p[1], "ABCD"[i], { fill: INK, size: 20 })).join(""), "Two shapes joined to make one, with four of the lines labelled A to D"), mode: "mc", options: ["A", "B", "C", "D"], correct: c, why: `Line ${"ABCD"[c]} is where the two shapes meet. It is inside the new shape, so it isn’t part of the perimeter.` };
});

/* =============================== EXPECTED ============================== */
add("expected", "e-composite-missing", "Composite figures with missing sides", () => {
  const r = rectilinear(pick(["L", "U"])), u = pick(UNITS);
  const show = r.sides.map(() => true);
  if (r.kind === "L") { show[1] = false; show[2] = false; }   // the inner step: found from the outer sides
  else { show[4] = false; show[5] = false; }                     // a top piece and the right side
  return { prompt: `Find the perimeter of this shape. All corners are right angles.`, diagram: rectDiagram(r, u, show), mode: "num", value: r.perim, unit: u,
    why: r.kind === "L" ? `Find the two unlabelled sides from the others first. The perimeter is the same as the surrounding rectangle: 2 × (${r.sides[4]} + ${r.sides[5]}) = ${r.perim} ${u}.` : `Missing sides: right side = ${r.sides[5]}, top right = ${r.sides[6]} − ${r.sides[0]} − ${r.sides[2]} = ${r.sides[4]}. Add all eight sides: ${r.perim} ${u}.` };
});
add("expected", "e-missing-side", "Work backwards from a perimeter", () => {
  const u = pick(UNITS), k = pick([0, 1, 2, 3]);
  if (k === 0) { const l = ri(8, 30), w = ri(3, l - 1); return { prompt: `A rectangle has a perimeter of ${2 * (l + w)} ${u} and a length of ${l} ${u}. Find its width.`, mode: "num", value: w, unit: u, why: `Length + width = ${2 * (l + w)} ÷ 2 = ${l + w}. Width = ${l + w} − ${l} = ${w} ${u}.` }; }
  if (k === 1) { const s = ri(3, 30) + pick([0, 0.5]); return { prompt: `A square has a perimeter of ${fmt(4 * s)} ${u}. How long is each side?`, mode: "num", value: s, unit: u, why: `${fmt(4 * s)} ÷ 4 = ${fmt(s)} ${u}.` }; }
  if (k === 2) { const s = ri(5, 20), b = ri(4, 2 * s - 2); return { prompt: `An isosceles triangle has a perimeter of ${2 * s + b} ${u}. Its base is ${b} ${u}. How long is each of the equal sides?`, mode: "num", value: s, unit: u, why: `${2 * s + b} − ${b} = ${2 * s}, shared between two equal sides: ${s} ${u}.` }; }
  const a = ri(4, 12), b = a + ri(2, 10); return { prompt: `A kite has a perimeter of ${2 * (a + b)} ${u}. Its two shorter sides are each ${a} ${u}. How long is each longer side?`, mode: "num", value: b, unit: u, why: `${2 * (a + b)} − 2 × ${a} = ${2 * b}, so each longer side is ${b} ${u}.` };
});
add("expected", "e-circumference", "Circumference to 1 decimal place", () => {
  const u = pick(UNITS), byD = Math.random() < 0.5, v = ri(3, 40) + pick([0, 0, 0.5]);
  const f = p => byD ? p * v : 2 * p * v;
  return { prompt: `Find the circumference of the circle, correct to 1 decimal place.`, diagram: { engine: "length-engine", config: { diagramType: "circle-measure", given: byD ? "diameter" : "radius", value: fmt(v), unit: u, [byD ? "diameter" : "radius"]: v }, scale: 0.95 }, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: u, why: byD ? `C = πd = π × ${fmt(v)} = ${fmt(f(Math.PI), 3)}… ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` : `C = 2πr = 2 × π × ${fmt(v)} = ${fmt(f(Math.PI), 3)}… ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` };
});
add("expected", "e-from-circumference", "Find the radius or diameter from the circumference", () => {
  const u = pick(UNITS), d = 2 * ri(2, 25), askR = Math.random() < 0.5;
  if (Math.random() < 0.5) return { prompt: `A circle has a circumference of ${M(`${d}π ${u}`)}. Find its ${askR ? "radius" : "diameter"}.`, mode: "num", value: askR ? d / 2 : d, unit: u, why: `C = πd, so d = ${d}π ÷ π = ${d} ${u}${askR ? `, and r = ${d / 2} ${u}` : ""}.` };
  const C0 = round(Math.PI * d, 1);
  return { prompt: `A circle has a circumference of ${C0.toFixed(1)} ${u}. Find its ${askR ? "radius" : "diameter"}, correct to the nearest whole number.`, mode: "num", value: askR ? d / 2 : d, dp: 0, unit: u, why: `d = C ÷ π = ${C0.toFixed(1)} ÷ π ≈ ${fmt(C0 / Math.PI, 2)}${askR ? `, so r ≈ ${fmt(C0 / Math.PI / 2, 2)}` : ""} → ${askR ? d / 2 : d} ${u}.` };
});
add("expected", "e-arc", "Arc length", () => {
  const u = pick(UNITS), ang = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300]), r = pick([4, 6, 8, 9, 10, 12, 15, 18, 20, 24]);
  const frac = ang / 360, k = round(2 * r * frac, 6);
  const diagram = { engine: "length-engine", config: { diagramType: "sector", radius: r, angle: ang, unit: u }, scale: 1.25 };
  if (Number.isInteger(k * 2) && Math.random() < 0.5) return { prompt: `Find the length of the arc. Give your answer in terms of π.`, diagram, mode: "pi", k, unit: u, answerHTML: M(`${fmt(k)}π ${u}`), why: `Arc = ${ang}/360 × 2π × ${r} = ${fmt(k)}π ${u}.` };
  const f = p => frac * 2 * p * r;
  return { prompt: `Find the length of the arc, correct to 1 decimal place.`, diagram, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: u, why: `Arc = ${ang}/360 × 2π × ${r} ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` };
});
add("expected", "e-semi-quad", "Perimeter of semicircles and quadrants", () => {
  const u = pick(UNITS), shape = pick(["semicircle", "quadrant"]), r = ri(3, 20);
  const f = p => shape === "semicircle" ? p * r + 2 * r : p * r / 2 + 2 * r;
  return { prompt: `Find the perimeter of the ${shape}, correct to 1 decimal place.`, diagram: { engine: "length-engine", config: { diagramType: "partial-circle", shape, radius: r, unit: u }, scale: 1.25 }, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: u,
    why: shape === "semicircle" ? `Curved part = ½ × 2π × ${r} = ${fmt(Math.PI * r, 3)}…; plus the diameter ${2 * r}. Total ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` : `Curved part = ¼ × 2π × ${r} = ${fmt(Math.PI * r / 2, 3)}…; plus two radii, 2 × ${r}. Total ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` };
});
add("expected", "e-sector-perimeter", "Perimeter of a sector", () => {
  const u = pick(UNITS), ang = pick([40, 60, 72, 100, 120, 150, 200, 240]), r = ri(4, 18);
  const f = p => ang / 360 * 2 * p * r + 2 * r;
  return { prompt: `Find the perimeter of the sector, correct to 1 decimal place.`, diagram: { engine: "length-engine", config: { diagramType: "sector", radius: r, angle: ang, unit: u }, scale: 1.25 }, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: u, why: `Arc = ${ang}/360 × 2π × ${r} ≈ ${fmt(f(Math.PI) - 2 * r, 2)}. Add the two radii: + ${2 * r}. Perimeter ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u}.` };
});
add("expected", "e-wheel", "Circumference problems", () => {
  if (Math.random() < 0.5) {
    const d = pick([50, 56, 60, 65, 70, 72]), n = pick([10, 20, 50, 100, 250]);
    const f = p => p * d * n / 100;
    return { prompt: `A bicycle wheel has a diameter of ${d} cm. How far does the bike travel, in metres, when the wheel turns ${n} times? Give your answer to 1 decimal place.`, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: "m", why: `One turn = π × ${d} ≈ ${fmt(Math.PI * d, 2)} cm. ${n} turns ≈ ${fmt(Math.PI * d * n, 1)} cm = ${round(f(Math.PI), 1).toFixed(1)} m.` };
  }
  const r = pick([10, 12, 15, 20, 25, 30]);
  const f = p => 2 * p * r;
  return { prompt: `A circular garden bed has a radius of ${r} m. Edging is placed all the way around it. How many metres of edging are needed, to 1 decimal place?`, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: "m", why: `C = 2πr = 2 × π × ${r} ≈ ${round(f(Math.PI), 1).toFixed(1)} m.` };
});

/* ------------------ which way is quicker, and what is on the edge ------------------ */
add("expected", "e-notch", "A notch: which lengths matter?", () => {
  const W = ri(10, 16), H = ri(7, 10), b = ri(2, 4), a = pick([3, 4]), P = 2 * (W + H) + 2 * b;
  return { prompt: `A notch ${b} cm deep has been cut into this rectangle. All corners are right angles. Find the perimeter.`, diagram: cutPic("notch", W, H, a, b, "sizes"), mode: "num", value: P, unit: "cm", why: `Push the floor of the notch up to the top: it finishes the rectangle, 2 × (${W} + ${H}) = ${2 * (W + H)} cm. The two walls are left over: 2 × ${b} = ${2 * b}. Altogether ${P} cm. How wide the notch is doesn’t matter.` };
});
add("expected", "e-which-sum", "Which sum gives the perimeter?", () => {
  const notch = Math.random() < .5, W = ri(10, 15), H = ri(7, 10), a = ri(3, 4), b = ri(2, notch ? 4 : H - 4), base = `2 × (${W} + ${H})`;
  const O = notch ? [[`${base} + 2 × ${b}`, 1], [base], [`${W} × ${H} − ${a} × ${b}`], [`${base} − 2 × ${b}`]] : [[base, 1], [`${base} − ${a + b}`], [`${W} × ${H} − ${a} × ${b}`], [`${base} + ${a + b}`]], S_ = shuffle(O);
  return { prompt: "Which sum gives the perimeter of this shape? All corners are right angles.", diagram: cutPic(notch ? "notch" : "corner", W, H, a, b, "sizes"), mode: "mc", options: S_.map(x => `<span class="m" style="white-space:normal">${x[0]}</span>`), correct: S_.findIndex(x => x[1]), why: notch ? `The floor of the notch finishes the rectangle, ${base}, and its two walls are extra: 2 × ${b}. ${W} × ${H} would be an area.` : `The two cut sides push out to finish the rectangle, so nothing is added or taken away: ${base}. ${W} × ${H} would be an area.` };
});
const ASN = [["Two rectangles with the same perimeter have the same area.", 1, "A 5 by 5 square and a 9 by 1 rectangle are both 20 round, but their areas are 25 and 9. Two copies of one rectangle do match."],
  ["Cutting a rectangle out of the corner of a bigger rectangle leaves its perimeter the same.", 0, "The two new sides are as long as the two that went."],
  ["A chord is longer than the radius.", 1, "A chord can be tiny, or as long as the diameter."],
  ["A chord is longer than the diameter of the same circle.", 2, "The diameter is the longest chord."],
  ["The circumference of a circle is more than 3 times its diameter.", 0, "It is π times the diameter, and π is a bit more than 3."],
  ["The perimeter of a sector is as long as its arc.", 2, "Its two radii are on the edge as well."],
  ["Two lengths are enough to find the perimeter of a kite.", 0, "It has two pairs of equal sides. One of each pair is enough."],
  ["Doubling the radius of a circle doubles its circumference.", 0, "C = 2πr, so twice the radius gives twice the circumference."],
  ["A shape with a bigger area has a longer perimeter.", 1, "A 6 by 6 square has more area than a 10 by 1 rectangle, and is longer round too. But a 5 by 5 square (area 25) is 20 round, and a 10 by 1 rectangle (area 10) is 22."],
  ["When two shapes are joined along a side, the perimeter of the new shape is the two perimeters added.", 2, "The side where they meet was in both perimeters, and now it is inside."],
  ["An arc of 60° is longer than an arc of 90°.", 1, "It depends on the radius: 60° of a big circle can be longer than 90° of a small one."]];
add("expected", "e-always", "Always, sometimes or never true?", () => { const [t, c, why] = pick(ASN); return { prompt: `Is this always true, sometimes true or never true?<br><b>${t}</b>`, mode: "mc", options: ["Always true", "Sometimes true", "Never true"], correct: c, why }; });
/* a shape with a curve, and its exact perimeter as k π + c */
function curvePic(k, d, h) {
  const s = Math.min(170 / d, 130 / (k === "win" || k === "bite" ? h : d)), w = d * s, t = h * s, X = 60;
  if (k === "win") { const Y = 16 + w / 2; return pic(X + w + 80, Y + t + 34, pth(`M${X} ${Y}V${Y + t}H${X + w}V${Y}`, { fill: FILL }) + pth(`M${X} ${Y}A${w / 2} ${w / 2} 0 0 1 ${X + w} ${Y}`, { fill: BLUE }) + pth(`M${X} ${Y}H${X + w}`, { dash: "5 6", st: "#94a3b8", w: 1.8 }) + tx(X + w / 2, Y + t + 18, `${d} cm`) + tx(X + w + 9, Y + t / 2, `${h} cm`, { at: "start" }), "A half circle on top of a rectangle"); }
  if (k === "bite") { const Y = 14; return pic(X + w + 80, Y + t + 34, pth(`M${X} ${Y}A${w / 2} ${w / 2} 0 0 0 ${X + w} ${Y}V${Y + t}H${X}Z`, { fill: FILL }) + pth(`M${X} ${Y}H${X + w}`, { dash: "5 6", st: "#94a3b8", w: 1.8 }) + tx(X + w / 2, Y + t + 18, `${d} cm`) + tx(X + w + 9, Y + t / 2, `${h} cm`, { at: "start" }), "A rectangle with a half circle cut out of its top"); }
  if (k === "quad") { const R = 150, Y = 14; return pic(X + R + 60, Y + R + 34, pth(`M${X} ${Y + R}V${Y}A${R} ${R} 0 0 1 ${X + R} ${Y + R}Z`, { fill: FILL }) + pth(`M${X} ${Y + R - 13}H${X + 13}V${Y + R}`, { w: 1.8 }) + tx(X + R / 2, Y + R + 18, `${d} cm`), "A quarter of a circle"); }
  const r = 48, L = Math.min(170, h * 48 / (d / 2)); return pic(X + L + 2 * r + 40, 2 * r + 60, pth(`M${X} 20H${X + L}A${r} ${r} 0 0 1 ${X + L} ${20 + 2 * r}H${X}A${r} ${r} 0 0 1 ${X} 20Z`, { fill: FILL }) + pth(`M${X} 20V${20 + 2 * r}`, { dash: "5 6", st: "#94a3b8", w: 1.8 }) + tx(X + 10, 20 + r, `${d} m`, { at: "start" }) + tx(X + L / 2, 20 + 2 * r + 18, `${h} m`), "A track with two straight sides and a half circle at each end");
}
add("expected", "e-exact-edge", "The exact perimeter of a shape with a curve", () => {
  const k = pick(["win", "bite", "quad", "track"]);
  const d = k === "track" ? pick([20, 30, 40, 50]) : k === "quad" ? pick([4, 6, 8, 10, 12]) : pick([4, 6, 8, 10]), h = k === "track" ? pick([60, 70, 80, 90]) : ri(d / 2 + 3, d + 4), u = k === "track" ? "m" : "cm";
  const p = k === "track" ? d : d / 2, c = k === "track" ? 2 * h : k === "quad" ? 2 * d : d + 2 * h;
  const wrong = k === "track" ? [`${d}π + ${2 * h + 2 * d}`, `${d}π + ${h}`, `${d / 2}π + ${2 * h}`] : k === "quad" ? [`${p}π`, `${p}π + ${d}`, `${2 * d}π + ${2 * d}`] : [`${p}π + ${2 * d + 2 * h}`, `${d}π + ${c}`, `${p}π + ${2 * h}`];
  const O = shuffle([[`${p}π + ${c}`, 1]].concat(wrong.map(w => [w])));
  return { prompt: k === "win" ? "This window is a rectangle with half a circle on top. What is its exact perimeter?" : k === "bite" ? "Half a circle has been cut out of the top of this rectangle. What is the exact perimeter of the shape that is left?" : k === "quad" ? "This is a quarter of a circle. What is its exact perimeter?" : "This track has two straight sides and a half circle at each end. How long is one lap, exactly?", diagram: curvePic(k, d, h), mode: "mc", options: O.map(x => M(`${x[0]} ${u}`)), correct: O.findIndex(x => x[1]),
    why: k === "track" ? `The two half circles make one whole circle, ${d} m across: ${d}π. Add the two straight sides: 2 × ${h} = ${c}. One lap is ${p}π + ${c} m.` : k === "quad" ? `The curve is a quarter of 2π × ${d}, which is ${p}π. Both straight sides are on the edge too: 2 × ${d} = ${c}. That is ${p}π + ${c} cm.` : `The curve is half of ${d}π, which is ${p}π. The dashed line isn’t on the edge, so the straight sides are ${d} + ${h} + ${h} = ${c}. That is ${p}π + ${c} cm.` };
});
add("expected", "e-whole-turns", "How many whole turns?", () => {
  for (;;) {
    const [o, L] = pick([["bike wheel", [60, 64, 66, 68]], ["scooter wheel", [20, 22, 25]], ["trolley wheel", [10, 12]], ["wheelbarrow wheel", [36, 40]]]), d = pick(L), m = pick([20, 50, 100, 200]), v = m * 100 / (Math.PI * d), f = v - Math.floor(v), v3 = m * 100 / (3.14 * d);
    if (f < .15 || f > .85 || v < 8 || Math.floor(v3) !== Math.floor(v)) continue;
    return { prompt: `A ${o} is ${d} cm across. It rolls ${m} m. How many <b>whole</b> turns does it finish?`, mode: "num", value: Math.floor(v), why: `One turn is once round the wheel: π × ${d} ≈ ${fmt(Math.PI * d, 1)} cm. ${m} m is ${m * 100} cm, and ${m * 100} ÷ (π × ${d}) ≈ ${fmt(v, 1)}. So it finishes ${Math.floor(v)} whole turns.` };
  }
});
add("expected", "e-further-out", "Further out all the way round", () => {
  const k = pick(["track", "cloth", "path"]), g = k === "cloth" ? pick([5, 10, 15, 20]) : pick([1, 1.2, 1.5, 2, 3]), u = k === "cloth" ? "cm" : "m", f = p => 2 * p * g;
  const q = k === "track" ? `Mia and Ben run one lap of a track with two straight sides and a half circle at each end. Ben is ${fmt(g)} m further out than Mia all the way round. How much further does he run, to 1 decimal place?` : k === "cloth" ? `A round tablecloth is made ${g} cm wider all the way round, so its radius is ${g} cm longer. How much longer is its edge, to 1 decimal place?` : `A path goes round a circular pond, ${fmt(g)} m from the edge all the way. How much longer is the path than the edge of the pond, to 1 decimal place?`;
  return { prompt: q, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: u, why: `${k === "track" ? "The straight sides are the same, and the two bends make one circle. " : ""}The radius is ${fmt(g)} ${u} longer, so once round is 2 × π × ${fmt(g)} ≈ ${round(f(Math.PI), 1).toFixed(1)} ${u} longer. You don’t need to know how big the ${k === "track" ? "track" : k === "cloth" ? "cloth" : "pond"} is.` };
});

MMTQ.run({
  id: "length", title: "Length", outcome: "MA4-LEN-C-01",
  toolId: "length-quiz", tool: "length-student-quiz", mastery: "length",
  levels: {
    basic: { sub: "Perimeter of quadrilaterals, triangles and simple composite shapes, what a cut does, parts of a circle, 3 times across and a bit more, part of the way round, circumference in terms of π, units." },
    expected: { sub: "Composite figures with missing sides, notches, working backwards, circumference and arc length, turns of a wheel, exact perimeters, and the perimeters of sectors, semicircles, quadrants and joined shapes." }
  },
  related: [
    { href: "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/", label: "Perimeter of Plane Shapes", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/", label: "Circumference of a Circle", small: "Teaching tool" },
    { href: "/online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html", label: "Perimeter of Plane Shapes", small: "Focused quiz" }
  ],
  types: T
});
