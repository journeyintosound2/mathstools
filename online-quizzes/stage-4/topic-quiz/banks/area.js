/* Area — MA4-ARE-C-01 — whole-topic quiz bank.
   Content statements: develop and use formulas for the area of rectangles,
   triangles and parallelograms · the area of circles and sectors · the area
   of trapeziums, rhombuses and kites · choose appropriate units of area and
   convert between them. */
const C = window.MMTQCore;
const { ri, pick, shuffle, fmt, round } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const M = s => `<span class="m">${s}</span>`;
const UNITS = ["cm", "m", "mm"];
const sqU = u => `${u}²`;
const PI_ALTS = (f, dp) => [round(f(3.14), dp), round(f(22 / 7), dp)];
const A = (config, scale = 1.05, maxH = 320) => ({ engine: "area-engine", config, scale, maxH });
/* triangles with a right angle and whole sides: [height, how far along its foot is, sloping side] */
const SLOPES = [[4, 3, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [8, 15, 17], [3, 4, 5]];
/* four choices, each worth something different; the first one is right */
function mc(list) { const o = shuffle(list.slice()); return { mode: "mc", options: o, correct: o.indexOf(list[0]) }; }

/* Joined shapes and cut-outs with a kite, a parallelogram or a triangle in them: the picture, the area, the sum, and sums that are wrong.
   a and b are the two areas; the picture is drawn close to its own proportions. */
function joined() {
  const u = pick(["cm", "m"]), k = pick(["kite", "par", "arrow"]), S = v => `${v} ${u}`;
  const cfg = (points, more) => A(Object.assign({ diagramType: "composite-straight", points }, more), 1);
  if (k === "kite") {
    const w = pick([14, 16, 18, 20]), h = pick([10, 12]), x = pick([6, 8, 10]), y = pick([6, 8]);
    const s = 380 / w, x0 = 170, y0 = 90, cx = x0 + w * s / 2, ty = y0 + (h - y) * s / 2, cy = ty + y * s * 0.38;
    return { u, say: `A kite is cut out of a rectangle.`, area: w * h - x * y / 2,
      why: `Rectangle ${w} × ${h} = ${w * h}. The kite is half of a rectangle that is ${x} by ${y}: ½ × ${x} × ${y} = ${x * y / 2}. ${w * h} − ${x * y / 2} = ${w * h - x * y / 2} ${sqU(u)}.`,
      sums: [`${w} × ${h} − ½ × ${x} × ${y}`, `${w} × ${h} − ${x} × ${y}`, `${w} × ${h} + ½ × ${x} × ${y}`, `½ × ${w} × ${h} − ${x} × ${y}`],
      diagram: cfg([{ x: x0, y: y0 }, { x: x0 + w * s, y: y0 }, { x: x0 + w * s, y: y0 + h * s }, { x: x0, y: y0 + h * s }], {
        holes: [[{ x: cx, y: ty }, { x: cx + x * s / 2, y: cy }, { x: cx, y: ty + y * s }, { x: cx - x * s / 2, y: cy }]],
        internalLines: [{ from: { x: cx - x * s / 2, y: cy }, to: { x: cx + x * s / 2, y: cy }, className: "area-dash" }, { from: { x: cx, y: ty }, to: { x: cx, y: ty + y * s }, className: "area-dash" }],
        edgeLabels: [{ edge: [0, 1], text: S(w), dx: 0, dy: -26 }, { edge: [1, 2], text: S(h), dx: 46, dy: 0 }],
        pointLabels: [{ x: cx - x * s / 4 + 2, y: cy - 12, text: String(x) }, { x: cx + 14, y: ty + y * s * 0.68, text: String(y) }] }) };
  }
  if (k === "par") {
    const w = pick([10, 12, 14, 16]), h = pick([4, 5, 6]), [g, lean, side] = pick([[4, 3, 5], [3, 4, 5]]);
    const s = Math.min(330 / (w + lean), 250 / (h + g)), x0 = 230, y0 = 80 + g * s;
    return { u, say: `A parallelogram sits on a rectangle.`, area: w * h + w * g,
      why: `Rectangle ${w} × ${h} = ${w * h}. Parallelogram: base × height = ${w} × ${g} = ${w * g}. The sloping side, ${side} ${u}, isn’t needed. ${w * h} + ${w * g} = ${w * h + w * g} ${sqU(u)}.`,
      sums: [`${w} × ${h} + ${w} × ${g}`, `${w} × ${h} + ${w} × ${side}`, `${w} × ${h} + ½ × ${w} × ${g}`, `${w} × ${h} × ${g}`],
      diagram: cfg([{ x: x0 + lean * s, y: y0 - g * s }, { x: x0 + (lean + w) * s, y: y0 - g * s }, { x: x0 + w * s, y: y0 }, { x: x0 + w * s, y: y0 + h * s }, { x: x0, y: y0 + h * s }, { x: x0, y: y0 }], {
        edgeLabels: [{ edge: [3, 4], text: S(w), dx: 0, dy: 30 }, { edge: [1, 2], text: S(side), dx: 46, dy: 8 }],
        internalLines: [{ from: { x: x0, y: y0 }, to: { x: x0 + w * s, y: y0 }, className: "area-dash" }],
        dimensionArrows: [{ from: { x: x0 - 34, y: y0 - g * s }, to: { x: x0 - 34, y: y0 }, text: S(g), offset: -14, vertical: true }, { from: { x: x0 - 34, y: y0 }, to: { x: x0 - 34, y: y0 + h * s }, text: S(h), offset: -14, vertical: true }] }) };
  }
  const l = pick([12, 14, 16, 18]), h = pick([6, 8, 10]), p = pick([3, 5, 7]);
  const s = Math.min(420 / (l + p), 210 / h), x0 = 360 - (l + p) * s / 2, y0 = 110;
  return { u, say: `A triangle is joined to one end of a rectangle.`, area: l * h + h * p / 2,
    why: `Rectangle ${l} × ${h} = ${l * h}. Triangle ½ × ${h} × ${p} = ${h * p / 2}. ${l * h} + ${h * p / 2} = ${l * h + h * p / 2} ${sqU(u)}.`,
    sums: [`${l} × ${h} + ½ × ${h} × ${p}`, `${l} × ${h} + ${h} × ${p}`, `${l} × ${h} + ½ × ${l} × ${p}`, `½ × ${l} × ${h} + ${h} × ${p}`],
    diagram: cfg([{ x: x0, y: y0 }, { x: x0 + l * s, y: y0 }, { x: x0 + (l + p) * s, y: y0 + h * s / 2 }, { x: x0 + l * s, y: y0 + h * s }, { x: x0, y: y0 + h * s }], {
      edgeLabels: [{ edge: [0, 1], text: S(l), dx: 0, dy: -26 }, { edge: [4, 0], text: S(h), dx: -46, dy: 0 }],
      internalLines: [{ from: { x: x0 + l * s, y: y0 }, to: { x: x0 + l * s, y: y0 + h * s }, className: "area-dash" }],
      dimensionArrows: [{ from: { x: x0 + l * s, y: y0 + h * s + 34 }, to: { x: x0 + (l + p) * s, y: y0 + h * s + 34 }, text: S(p), offset: 18 }] }) };
}
const worth = s => Function("return " + s.replace(/½/g, "0.5").replace(/×/g, "*").replace(/−/g, "-"))();

/* ================================ BASIC ================================ */
add("basic", "b-rectangle", "Area of rectangles and squares", () => {
  const u = pick(UNITS), a = ri(3, 25), c = Math.random() < 0.2 ? a : ri(2, 20);
  const l = Math.max(a, c), w = Math.min(a, c); // the drawing is landscape, so the longer side runs along it
  return { prompt: `Find the area of this ${l === w ? "square" : "rectangle"}.`, diagram: A({ diagramType: "rectangle", shape: l === w ? "square" : undefined, lengthLabel: `${l} ${u}`, widthLabel: `${w} ${u}` }), mode: "num", value: l * w, unit: sqU(u), why: `A = l × w = ${l} × ${w} = ${l * w} ${sqU(u)}.` };
});
add("basic", "b-triangle", "Area of triangles", () => {
  // The picture is drawn wider than tall, so the numbers are too (height 30%–100% of the base).
  const u = pick(UNITS), b = ri(4, 24), h = ri(Math.max(2, Math.ceil(b * 0.3)), b);
  return { prompt: `Find the area of this triangle.`, diagram: A({ diagramType: "triangle", baseLabel: `${b} ${u}`, heightLabel: `${h} ${u}`, oblique: Math.random() < 0.5 }), mode: "num", value: b * h / 2, unit: sqU(u), why: `A = ½ × b × h = ½ × ${b} × ${h} = ${fmt(b * h / 2)} ${sqU(u)}.` };
});
add("basic", "b-parallelogram", "Area of parallelograms", () => {
  const u = pick(UNITS), b = ri(4, 24), h = ri(Math.max(2, Math.ceil(b * 0.3)), Math.min(b, 16));
  return { prompt: `Find the area of this parallelogram.`, diagram: A({ diagramType: "parallelogram", baseLabel: `${b} ${u}`, heightLabel: `${h} ${u}` }), mode: "num", value: b * h, unit: sqU(u), why: `A = b × h (the perpendicular height) = ${b} × ${h} = ${b * h} ${sqU(u)}.` };
});
add("basic", "b-circle-pi", "Area of a circle in terms of π", () => {
  const u = pick(UNITS), byD = Math.random() < 0.4, r = ri(2, 15);
  const cfg = byD ? { diagramType: "circle", given: "diameter", diameter: 2 * r, diameterLabel: `${2 * r} ${u}`, unit: u } : { diagramType: "circle", given: "radius", radius: r, radiusLabel: `${r} ${u}`, unit: u };
  return { prompt: `Find the area of the circle. Give your answer in terms of π.`, diagram: A(cfg, 1.25), mode: "pi", k: r * r, unit: sqU(u), answerHTML: M(`${r * r}π ${sqU(u)}`), why: `${byD ? `r = ${2 * r} ÷ 2 = ${r}. ` : ""}A = πr² = π × ${r}² = ${r * r}π ${sqU(u)}.` };
});
/* No unit is wrong for a thing: a desk top can be given in m² or in cm². It is the size that can be right or not. */
add("basic", "b-units", "Units of area: which size makes sense?", () => {
  const [thing, right, wrong, size] = pick([
    ["a postage stamp", "12 cm²", ["12 mm²", "12 m²", "1.2 m²"], "about 3 cm by 4 cm"],
    ["a classroom floor", "60 m²", ["60 cm²", "60 ha", "600 cm²"], "about 10 m by 6 m"],
    ["a phone screen", "100 cm²", ["100 mm²", "100 m²", "1 m²"], "about 7 cm by 14 cm"],
    ["a desk top", "0.7 m²", ["0.7 cm²", "70 m²", "0.7 ha"], "about 1.2 m by 0.6 m"],
    ["a football field", "0.7 ha", ["70 m²", "7 km²", "7000 cm²"], "about 100 m by 70 m"],
    ["a door", "16 000 cm²", ["16 000 mm²", "16 000 m²", "160 cm²"], "about 2 m by 0.8 m"],
    ["a sheet of A4 paper", "620 cm²", ["620 mm²", "620 m²", "6.2 m²"], "about 21 cm by 30 cm"],
    ["a netball court", "465 m²", ["465 cm²", "465 ha", "4.65 m²"], "about 30 m by 15 m"],
    ["a farm that is 2 km long and 2 km wide", "400 ha", ["400 m²", "4 ha", "400 km²"], "2 km by 2 km, which is 4 km², and 1 km² is 100 ha"],
    ["a fingernail", "100 mm²", ["100 cm²", "1 mm²", "0.1 m²"], "about 1 cm by 1 cm"]
  ]);
  return { prompt: `Which of these could be the area of <b>${thing}</b>?`, ...mc([right, ...wrong]), why: `It is ${size}. So ${right} makes sense, and the others are much too big or much too small.` };
});
add("basic", "b-extra-length", "Areas when one length isn’t needed", () => {
  const u = pick(UNITS), [h, along, side] = pick(SLOPES), tri = Math.random() < 0.5;
  if (tri) {
    const b = along + ri(3, 12);
    return { prompt: `Find the area of this triangle. One of the lengths isn’t needed.`, diagram: A({ diagramType: "triangle", baseLabel: `${b} ${u}`, heightLabel: `${h} ${u}`, sideLabel: `${side} ${u}`, foot: along / b }), mode: "num", value: b * h / 2, unit: sqU(u), why: `The height meets the base at a right angle, so it is ${h} ${u}. The sloping side, ${side} ${u}, isn’t needed. ½ × ${b} × ${h} = ${fmt(b * h / 2)} ${sqU(u)}.` };
  }
  const b = Math.max(6, along + ri(3, 12));
  return { prompt: `Find the area of this parallelogram. One of the lengths isn’t needed.`, diagram: A({ diagramType: "parallelogram", baseLabel: `${b} ${u}`, heightLabel: `${h} ${u}`, sideLabel: `${side} ${u}`, lean: along / b }), mode: "num", value: b * h, unit: sqU(u), why: `The height meets the base at a right angle, so it is ${h} ${u}. The sloping side, ${side} ${u}, isn’t needed. ${b} × ${h} = ${b * h} ${sqU(u)}.` };
});
add("basic", "b-same-area", "Base and height: what changes the area?", () => pick([
  () => { const b = ri(4, 14), h = ri(3, 12), u = pick(["cm", "m"]); return { prompt: `A triangle has a base of ${b} ${u} and a height of ${h} ${u}. Its top corner slides along a line that is parallel to the base. What happens to its area?`, ...mc(["It stays the same", "It gets bigger", "It gets smaller", "It doubles"]), why: `The base is still ${b} ${u} and the height is still ${h} ${u}, so the area is still ½ × ${b} × ${h} = ${fmt(b * h / 2)} ${sqU(u)}.` }; },
  () => { const a = ri(6, 14), c = ri(4, a - 1); return { prompt: `A rectangle is made from four strips, ${a} cm and ${c} cm long, with a pin at each corner. It is pushed over into a parallelogram. What happens to its area?`, ...mc(["It gets smaller, because its height gets smaller", "It stays the same, because its sides stay the same", "It gets bigger, because it gets longer", "It stays the same, because its perimeter does"]), why: `The base is still ${a} cm, but the height is less than ${c} cm now. Area is base × height.` }; },
  () => { const b = ri(4, 14), h = ri(3, 12), u = pick(["cm", "m"]); return { prompt: `A triangle and a parallelogram both have a base of ${b} ${u} and a height of ${h} ${u}. How much of the parallelogram’s area is the triangle’s area?`, ...mc(["Half of it", "All of it", "A quarter of it", "Twice as much"]), why: `Two of the triangles make the parallelogram: ½ × ${b} × ${h} = ${fmt(b * h / 2)}, and ${b} × ${h} = ${b * h}.` }; }
])());
add("basic", "b-fraction-circle", "What fraction of the circle?", () => {
  const [ang, n, d] = pick([[180, 1, 2], [90, 1, 4], [270, 3, 4], [120, 1, 3], [60, 1, 6], [45, 1, 8], [72, 1, 5], [36, 1, 10], [240, 2, 3], [30, 1, 12]]);
  return { prompt: `What fraction of a circle is a sector with an angle of ${ang}°?`, diagram: A({ diagramType: "sector", angle: ang, radius: 5, radiusLabel: "", unit: "cm" }, 1.25), mode: "frac", n, d, answerHTML: C.frac(n, d), why: `A whole turn is 360°, and ${ang}/360 = ${n}/${d}.` };
});
add("basic", "b-missing", "Find a missing length from the area", () => {
  const u = pick(UNITS), k = pick([0, 1]);
  if (k === 0) { const l = ri(4, 15), w = ri(2, 12); return { prompt: `A rectangle has an area of ${l * w} ${sqU(u)} and a length of ${l} ${u}. Find its width.`, mode: "num", value: w, unit: u, why: `w = A ÷ l = ${l * w} ÷ ${l} = ${w} ${u}.` }; }
  const b = ri(3, 14), h = ri(2, 12); return { prompt: `A parallelogram has an area of ${b * h} ${sqU(u)} and a base of ${b} ${u}. Find its perpendicular height.`, mode: "num", value: h, unit: u, why: `h = A ÷ b = ${b * h} ÷ ${b} = ${h} ${u}.` };
});

/* =============================== EXPECTED ============================== */
add("expected", "e-trapezium", "Area of trapeziums", () => {
  const u = pick(UNITS), b = ri(8, 24), a = ri(3, b - 2), h = ri(Math.max(3, Math.ceil(b * 0.3)), Math.max(4, Math.round(b * 0.7))); // drawn about half as tall as wide
  return { prompt: `Find the area of this trapezium.`, diagram: A({ diagramType: "trapezium", topLabel: `${a} ${u}`, bottomLabel: `${b} ${u}`, heightLabel: `${h} ${u}` }), mode: "num", value: (a + b) * h / 2, unit: sqU(u), why: `A = ½ × (a + b) × h = ½ × (${a} + ${b}) × ${h} = ${fmt((a + b) * h / 2)} ${sqU(u)}.` };
});
add("expected", "e-rhombus-kite", "Area of rhombuses and kites", () => {
  const u = pick(UNITS), kind = pick(["rhombus", "kite"]), x = ri(4, 24), y = ri(4, 20);
  return { prompt: `The diagonals of this ${kind} are ${x} ${u} and ${y} ${u} long. Find its area.`, diagram: A({ diagramType: kind, diagonalXLabel: `${x} ${u}`, diagonalYLabel: `${y} ${u}` }), mode: "num", value: x * y / 2, unit: sqU(u), why: `A = ½ × x × y (half the product of the diagonals) = ½ × ${x} × ${y} = ${fmt(x * y / 2)} ${sqU(u)}.` };
});
add("expected", "e-circle-dp", "Area of a circle (1 decimal place)", () => {
  const u = pick(UNITS), byD = Math.random() < 0.5, r = ri(2, 20) + (byD ? 0 : pick([0, 0, 0.5]));
  const f = p => p * r * r;
  const cfg = byD ? { diagramType: "circle", given: "diameter", diameter: 2 * r, diameterLabel: `${fmt(2 * r)} ${u}`, unit: u } : { diagramType: "circle", given: "radius", radius: r, radiusLabel: `${fmt(r)} ${u}`, unit: u };
  return { prompt: `Find the area of the circle, correct to 1 decimal place.`, diagram: A(cfg, 1.25), mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: sqU(u), why: `${byD ? `r = ${fmt(2 * r)} ÷ 2 = ${fmt(r)}. ` : ""}A = πr² = π × ${fmt(r)}² ≈ ${round(f(Math.PI), 1).toFixed(1)} ${sqU(u)}.` };
});
add("expected", "e-sector", "Area of sectors", () => {
  const u = pick(UNITS), ang = pick([30, 45, 60, 90, 120, 135, 150, 240, 270, 300]), r = pick([2, 3, 4, 6, 8, 9, 10, 12]);
  const fr = ang / 360, k = round(fr * r * r, 6);
  const diagram = A({ diagramType: "sector", angle: ang, radius: r, radiusLabel: `${r} ${u}`, unit: u }, 1.25);
  if (Number.isInteger(k * 4) && Math.random() < 0.5) return { prompt: `Find the area of the sector. Give your answer in terms of π.`, diagram, mode: "pi", k, unit: sqU(u), answerHTML: M(`${fmt(k)}π ${sqU(u)}`), why: `A = ${ang}/360 × π × ${r}² = ${fmt(k)}π ${sqU(u)}.` };
  const f = p => fr * p * r * r;
  return { prompt: `Find the area of the sector, correct to 1 decimal place.`, diagram, mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: sqU(u), why: `A = ${ang}/360 × π × ${r}² ≈ ${round(f(Math.PI), 1).toFixed(1)} ${sqU(u)}.` };
});
add("expected", "e-semi-quad", "Area of semicircles and quadrants", () => {
  const u = pick(UNITS), shape = pick(["semicircle", "quadrant"]), r = ri(2, 18);
  const f = p => (shape === "semicircle" ? 0.5 : 0.25) * p * r * r;
  return { prompt: `Find the area of the ${shape}, correct to 1 decimal place.`, diagram: A({ diagramType: "partial-circle", shape, radius: r, radiusLabel: `${r} ${u}`, unit: u }, 1.25), mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: sqU(u), why: `A = ${shape === "semicircle" ? "½" : "¼"} × π × ${r}² ≈ ${round(f(Math.PI), 1).toFixed(1)} ${sqU(u)}.` };
});
/* L-shaped composite: drawn by the length engine with just the sides needed */
function lShape(u) {
  const W = ri(8, 20), H = ri(6, 16), cw = ri(2, W - 3), ch = ri(2, H - 3);
  const pts = [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]];
  const sides = [W - cw, ch, cw, H - ch, W, H];
  const show = [true, true, false, true, true, true];
  const k = Math.min(420 / W, 300 / H), ox = 360 - W * k / 2, oy = 215 - H * k / 2;
  const points = pts.map(([x, y]) => ({ x: Math.round(ox + x * k), y: Math.round(oy + y * k) }));
  const edgeLabels = [];
  pts.forEach((a, i) => {
    if (!show[i]) return; const b = pts[(i + 1) % 6];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len;
    edgeLabels.push({ edge: [i, (i + 1) % 6], text: `${sides[i]} ${u}`, dx: nx * 62, dy: ny * 40, className: "shape-label" });
  });
  return { area: W * H - cw * ch, W, H, cw, ch, diagram: { engine: "length-engine", config: { diagramType: "composite-rectilinear", points, edgeLabels, labelOffsetScale: 0.72 }, scale: 1, maxH: 320 } };
}
add("expected", "e-composite", "Area of composite shapes", () => {
  const u = pick(UNITS), k = pick(["L", "L", "rs", "ring", "j", "j"]);
  if (k === "j") { const J = joined(); return { prompt: `${J.say} Find ${/cut out/.test(J.say) ? "the shaded area" : "the area of the whole shape"}.`, diagram: J.diagram, mode: "num", value: J.area, unit: sqU(J.u), why: J.why }; }
  if (k === "L") { const L = lShape(u); return { prompt: `Find the area of this shape. All corners are right angles.`, diagram: L.diagram, mode: "num", value: L.area, unit: sqU(u), why: `Take the cut-out corner from the big rectangle: ${L.W} × ${L.H} − ${L.cw} × ${L.ch} = ${L.W * L.H} − ${L.cw * L.ch} = ${L.area} ${sqU(u)}.` }; }
  if (k === "rs") {
    const h = 2 * ri(2, 6), w = h + 2 * ri(1, 6);
    const f = p => w * h + 0.5 * p * (h / 2) ** 2;
    return { prompt: `The shape is a rectangle with a semicircle on one end. Find its area, correct to 1 decimal place.`, diagram: A({ diagramType: "curved-composite", shape: "rectangle-semicircle", width: w, height: h, widthLabel: `${w} ${u}`, heightLabel: `${h} ${u}`, unit: u }, 1.0), mode: "num", value: f(Math.PI), dp: 1, alts: PI_ALTS(f, 1), unit: sqU(u),
      why: `Rectangle ${w} × ${h} = ${w * h}. Semicircle radius ${h / 2}: ½ × π × ${h / 2}² ≈ ${fmt(0.5 * Math.PI * (h / 2) ** 2, 2)}. Total ≈ ${round(f(Math.PI), 1).toFixed(1)} ${sqU(u)}.` };
  }
  const R = ri(4, 12), r = ri(2, R - 2);
  return { prompt: `Find the area of the shaded ring. Give your answer in terms of π.`, diagram: A({ diagramType: "curved-composite", shape: "annulus", outerLabel: `${R} ${u}`, innerLabel: `${r} ${u}` }, 1.0), mode: "pi", k: R * R - r * r, unit: sqU(u), answerHTML: M(`${R * R - r * r}π ${sqU(u)}`), why: `Big circle − small circle = π × ${R}² − π × ${r}² = ${R * R}π − ${r * r}π = ${R * R - r * r}π ${sqU(u)}.` };
});
add("expected", "e-convert", "Convert units of area", () => {
  const items = [
    () => { const v = pick([3, 4.5, 0.6, 12, 2.25]); return [`${fmt(v)} cm²`, "mm²", v * 100, "1 cm² = 10 × 10 = 100 mm²"]; },
    () => { const v = pick([450, 1200, 85, 3000]); return [`${fmt(v)} mm²`, "cm²", v / 100, "100 mm² = 1 cm²"]; },
    () => { const v = pick([2, 0.5, 3.6, 1.25]); return [`${fmt(v)} m²`, "cm²", v * 10000, "1 m² = 100 × 100 = 10 000 cm²"]; },
    () => { const v = pick([25000, 8000, 150000, 4500]); return [`${fmt(v)} cm²`, "m²", v / 10000, "10 000 cm² = 1 m²"]; },
    () => { const v = pick([3, 0.8, 12.5, 2.4]); return [`${fmt(v)} ha`, "m²", v * 10000, "1 ha = 10 000 m²"]; },
    () => { const v = pick([45000, 120000, 6500, 250000]); return [`${fmt(v)} m²`, "ha", v / 10000, "10 000 m² = 1 ha"]; },
    () => { const v = pick([2, 7.5, 0.3, 15]); return [`${fmt(v)} km²`, "ha", v * 100, "1 km² = 100 ha"]; }
  ];
  const [from, to, val, rule] = pick(items)();
  return { prompt: `Convert ${M(from)} to ${to}.`, mode: "num", value: round(val, 6), unit: to, why: `${rule}, so ${fmt(round(val, 6))} ${to}.` };
});
add("expected", "e-missing", "Work backwards from an area", () => {
  const u = pick(UNITS), k = pick([0, 1, 2]);
  if (k === 0) { const b = ri(4, 20), h = ri(3, 16); return { prompt: `A triangle has an area of ${fmt(b * h / 2)} ${sqU(u)} and a base of ${b} ${u}. Find its perpendicular height.`, mode: "num", value: h, unit: u, why: `½ × ${b} × h = ${fmt(b * h / 2)}, so h = 2 × ${fmt(b * h / 2)} ÷ ${b} = ${h} ${u}.` }; }
  if (k === 1) { const s = ri(3, 20); return { prompt: `A square has an area of ${s * s} ${sqU(u)}. How long is each side?`, mode: "num", value: s, unit: u, why: `s = √${s * s} = ${s} ${u}.` }; }
  const a = ri(3, 10), b = a + ri(2, 10), h = 2 * ri(2, 8);
  return { prompt: `A trapezium has parallel sides of ${a} ${u} and ${b} ${u}, and an area of ${(a + b) * h / 2} ${sqU(u)}. Find its perpendicular height.`, mode: "num", value: h, unit: u, why: `½ × (${a} + ${b}) × h = ${(a + b) * h / 2}, so ${(a + b) / 2} × h = ${(a + b) * h / 2} and h = ${h} ${u}.` };
});

add("expected", "e-which-sum", "Joined shapes: which calculation is right?", () => {
  let J; do { J = joined(); } while (new Set(J.sums.map(worth)).size < 4 || J.sums.some(s => worth(s) <= 0));
  return { prompt: `${J.say} Which calculation gives ${/cut out/.test(J.say) ? "the shaded area" : "the area of the whole shape"}, in ${sqU(J.u)}?`, diagram: J.diagram, ...mc(J.sums), why: J.why };
});
add("expected", "e-why", "Why the formulas work", () => pick([
  () => { const x = ri(6, 16), y = ri(5, 14); return { prompt: `A kite has diagonals of ${x} cm and ${y} cm. A rectangle, ${x} cm by ${y} cm, fits exactly round it. How much of the rectangle does the kite cover?`, diagram: A({ diagramType: "kite", diagonalXLabel: `${x} cm`, diagonalYLabel: `${y} cm` }), ...mc(["Half of it", "A quarter of it", "Two thirds of it", "It depends on where the diagonals cross"]), why: `The diagonals cut the rectangle into four smaller rectangles, and the kite is half of each one. So its area is ½ × ${x} × ${y} = ${fmt(x * y / 2)} cm².` }; },
  () => { const a = ri(3, 10), b = a + 2 * ri(1, 5), h = ri(3, 9), m = (a + b) / 2; return { prompt: `A trapezium has parallel sides of ${a} cm and ${b} cm and a height of ${h} cm. Which rectangle, also ${h} cm high, has the same area?`, diagram: A({ diagramType: "trapezium", topLabel: `${a} cm`, bottomLabel: `${b} cm`, heightLabel: `${h} cm` }), ...mc([`One that is ${m} cm wide`, `One that is ${a + b} cm wide`, `One that is ${b} cm wide`, `One that is ${a} cm wide`]), why: `Halfway up, the trapezium is ${m} cm wide: halfway between ${a} and ${b}. The part that sticks out below fits into the gap above.` }; },
  () => { const s = ri(2, 12); return { prompt: `A circle with a radius of ${s} cm is cut into thin slices. The slices are put side by side, up and down in turn, and nearly make a rectangle that is ${s} cm high. About how wide is it?`, ...mc(["Half of the circumference", "The circumference", "The diameter", "Twice the circumference"]), why: `Half of the slices have their curved edge at the top and half at the bottom. So it is about π × ${s} cm wide, and its area is π × ${s} × ${s}.` }; },
  () => { const b = ri(6, 14), h = ri(4, 10); return { prompt: `A triangle has a base of ${b} cm and a height of ${h} cm. Another of its sides is used as the base instead. What happens to the area that you work out?`, ...mc(["It is the same, because that side has its own height", "It is different, because the base is different", "It is only the same if the triangle has equal sides", "It can’t be worked out from another side"]), why: `The triangle hasn’t changed. A longer base has a shorter height, and ½ × base × height comes to ${fmt(b * h / 2)} cm² each time.` }; }
])());
add("expected", "e-any-side", "Use another side as the base", () => {
  const u = pick(["cm", "m"]), tri = Math.random() < 0.6, [b, h, c] = pick([[12, 8, 16], [15, 8, 10], [10, 6, 12], [14, 12, 21], [20, 9, 15], [18, 10, 20], [16, 9, 12], [12, 10, 15], [24, 10, 16], [25, 12, 20]]);
  const g = b * h / c, area = tri ? b * h / 2 : b * h, name = tri ? "triangle" : "parallelogram";
  return { prompt: `One side of a ${name} is ${b} ${u} long, and the height to that side is ${h} ${u}. Another side is ${c} ${u} long. What is the height to the side that is ${c} ${u} long?`, mode: "num", value: g, unit: u, why: `The area is ${tri ? "½ × " : ""}${b} × ${h} = ${fmt(area)} ${sqU(u)}, whichever side is the base. ${tri ? "½ × " : ""}${c} × height = ${fmt(area)}, so the height is ${fmt(g)} ${u}.` };
});
add("expected", "e-sector-angle", "Work backwards to the angle of a sector", () => {
  const r = pick([3, 4, 5, 6, 8, 9, 10, 12]), u = pick(["cm", "m"]), list = [[1, 2, 180], [1, 4, 90], [3, 4, 270], [1, 3, 120], [1, 6, 60], [1, 8, 45], [1, 5, 72], [1, 10, 36], [2, 3, 240], [1, 9, 40], [2, 5, 144]];
  if (Math.random() < 0.5) { const [n, d, ang] = pick(list); return { prompt: `A sector covers ${C.frac(n, d)} of its circle. What is its angle, in degrees?`, mode: "num", value: ang, unit: "°", why: `${n}/${d} of 360° = 360 ÷ ${d}${n > 1 ? ` × ${n}` : ""} = ${ang}°.` }; }
  const [n, d, ang] = pick(list.filter(z => (r * r * z[0]) % z[1] === 0)), k = r * r * n / d;
  return { prompt: `A sector has a radius of ${r} ${u} and an area of ${k === 1 ? "" : k}π ${sqU(u)}. What is its angle, in degrees?`, mode: "num", value: ang, unit: "°", why: `The whole circle is π × ${r}² = ${r * r}π ${sqU(u)}. The sector is ${k}/${r * r} = ${n}/${d} of it, and ${n}/${d} of 360° = ${ang}°.` };
});
add("expected", "e-scale", "Twice as long: how many times the area?", () => {
  const k = pick([2, 3, 4, 10]), times = { 2: "twice", 3: "3 times", 4: "4 times", 10: "10 times" }[k];
  return pick([
    () => { const r = ri(1, 6); return { prompt: `The radius of a circle is made ${times} as long. How many times as big is its area?`, mode: "num", value: k * k, why: `Try it with a radius of ${r}: π × ${r}² = ${r * r === 1 ? "" : r * r}π, and π × ${k * r}² = ${k * r * k * r}π. That is ${k} × ${k} = ${k * k} times as big.` }; },
    () => { const s = ri(1, 6); return { prompt: `Each side of a square is made ${times} as long. How many times as big is its area?`, mode: "num", value: k * k, why: `Try it with sides of ${s}: ${s} × ${s} = ${s * s}, and ${k * s} × ${k * s} = ${k * s * k * s}. That is ${k} × ${k} = ${k * k} times as big.` }; },
    () => { const b = ri(4, 12), h = ri(3, 9); return { prompt: `The height of a triangle is made ${times} as long, and its base stays the same. How many times as big is its area?`, mode: "num", value: k, why: `Try it with a base of ${b} and a height of ${h}: ½ × ${b} × ${h} = ${fmt(b * h / 2)}, and ½ × ${b} × ${k * h} = ${fmt(b * k * h / 2)}. Only one length has changed, so it is ${k} times as big.` }; }
  ])();
});
add("expected", "e-units-wrong", "Units of area: which one can’t be right?", () => {
  const [thing, ok, no, size] = pick([
    ["a desk top", ["0.7 m²", "7000 cm²", "700 000 mm²"], ["70 m²", "70 cm²"], "about 1.2 m by 0.6 m"],
    ["a classroom floor", ["60 m²", "600 000 cm²", "0.006 ha"], ["60 cm²", "6 ha"], "about 10 m by 6 m"],
    ["a football field", ["7000 m²", "0.7 ha", "0.007 km²"], ["70 m²", "7 km²"], "about 100 m by 70 m"],
    ["a sheet of A4 paper", ["620 cm²", "62 000 mm²", "0.062 m²"], ["62 cm²", "6.2 m²"], "about 21 cm by 30 cm"],
    ["a door", ["1.6 m²", "16 000 cm²", "1 600 000 mm²"], ["16 m²", "160 cm²"], "about 2 m by 0.8 m"],
    ["an Olympic swimming pool", ["1250 m²", "0.125 ha", "12 500 000 cm²"], ["12.5 m²", "1250 ha"], "50 m by 25 m"],
    ["a farm that is 2 km long and 2 km wide", ["4 km²", "400 ha", "4 000 000 m²"], ["400 m²", "4 ha"], "2 km by 2 km"],
    ["a park that is 300 m long and 200 m wide", ["6 ha", "60 000 m²", "0.06 km²"], ["600 m²", "6 km²"], "300 m by 200 m"]
  ]);
  const bad = pick(no);
  return { prompt: `Three of these are about the area of <b>${thing}</b>. Which one can’t be right?`, ...mc([bad, ...ok]), why: `It is ${size}, so its area is about ${ok[0]}. ${ok[1]} and ${ok[2]} are the same size. ${bad} isn’t.` };
});

MMTQ.run({
  id: "area", title: "Area", outcome: "MA4-ARE-C-01",
  toolId: "area-quiz", tool: "area-student-quiz", mastery: "area",
  levels: {
    basic: { sub: "Rectangles, triangles and parallelograms, lengths that aren’t needed, the area of a circle in terms of π, fractions of a circle, the size of each unit." },
    expected: { sub: "Trapeziums, rhombuses and kites, circles and sectors, joined and cut-out shapes, why the formulas work, converting units, working backwards." }
  },
  related: [
    { href: "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/", label: "Area of a Triangle", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/", label: "Area of a Parallelogram & Rhombus", small: "Teaching tool" },
    { href: "/online-quizzes/stage-4/measurement-space/area-of-a-triangle.html", label: "Area of a Triangle", small: "Focused quiz" }
  ],
  types: T
});
