/* Right-Angled Triangles (Pythagoras' Theorem) — MA4-PYT-C-01 — whole-topic quiz bank.
   Content statements: identify and define Pythagoras' theorem · examine
   problems involving Pythagoras' theorem.
   Triangles are drawn by the geometry engine to the true proportions of their
   sides and turned to a random angle, so the hypotenuse is not always the
   sloping side at the top — students find it as the side opposite the right
   angle.
   The theorem is about AREAS: the first types ask about squares (area to side,
   the missing square, do they fit, a tilted square), and the lengths follow. */
const C = window.MMTQCore;
const { ri, pick, shuffle, fmt, round } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const M = s => `<span class="m">${s}</span>`;
const UNITS = ["cm", "m", "mm"];
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const triple = (maxC = 60) => { for (;;) { const [a, b, c] = pick(TRIPLES), k = ri(1, 6); if (c * k <= maxC) return shuffle([a * k, b * k]).concat(c * k); } };
const sq = v => `${fmt(v)}<sup>2</sup>`;

/* A right triangle with legs a, b drawn to scale, turned by a random angle.
   Vertex R is the right angle. labels: { a, b, c } text for leg a (R→P),
   leg b (R→Q) and the hypotenuse (P→Q); letters: vertex names. */
function rightTri(a, b, labels, { letters = null, turn = null } = {}) {
  const th = (turn == null ? pick([0, 0, 15, 90, 160, 200, 250, 290, 330]) : turn) * Math.PI / 180;
  const raw = { R: [0, 0], P: [a, 0], Q: [0, b] };
  const rot = p => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
  const r = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, rot(p)]));
  const xs = Object.values(r).map(p => p[0]), ys = Object.values(r).map(p => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min(300 / w, 210 / h);
  const pts = {};
  Object.entries(r).forEach(([n, p]) => pts[n] = [Math.round((p[0] - Math.min(...xs)) * k), Math.round((Math.max(...ys) - p[1]) * k)]);
  const name = letters ? { R: letters[0], P: letters[1], Q: letters[2] } : { R: "R", P: "P", Q: "Q" };
  const points = {}; Object.entries(pts).forEach(([n, p]) => points[name[n]] = p);
  const sl = [];
  const side = (f, t, text) => { if (text) sl.push({ from: name[f], to: name[t], text, offset: C.labelOffset(pts[f], pts[t], text) }); };
  side("R", "P", labels.a); side("R", "Q", labels.b); side("P", "Q", labels.c);
  return { engine: "geometry-engine", scale: 1.05, config: { points, polygons: [{ pts: [name.R, name.P, name.Q] }], angles: [{ at: name.R, from: name.P, to: name.Q, right: true }], sideLabels: sl, vertexLabels: !!letters } };
}

/* The squares on the sides of a right-angled triangle, in true proportion and turned.
   A = the areas on the two shorter sides; labels = the words inside the three squares
   (shorter, shorter, hypotenuse); u = which one is missing. */
const TINT = ["#dbeafe", "#ffedd5", "#ede9fe"], ASK = "#fce7f3";
function squaresOn(A, labels, u, turn) {
  const a = Math.sqrt(A[0]), b = Math.sqrt(A[1]), th = (turn == null ? pick([0, 0, 25, 90, 155, 180, 205, 270, 335]) : turn) * Math.PI / 180;
  const raw = { R: [0, 0], P: [a, 0], Q: [0, b], _1: [a, -a], _2: [0, -a], _3: [-b, b], _4: [-b, 0], _5: [a + b, a], _6: [b, a + b] };
  const rot = p => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
  const r = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, rot(p)]));
  const xs = Object.values(r).map(p => p[0]), ys = Object.values(r).map(p => p[1]), k = Math.min(330 / (Math.max(...xs) - Math.min(...xs)), 280 / (Math.max(...ys) - Math.min(...ys)));
  const points = Object.fromEntries(Object.entries(r).map(([n, p]) => [n, [Math.round((p[0] - Math.min(...xs)) * k), Math.round((Math.max(...ys) - p[1]) * k)]]));
  const SQ = [["R", "P", "_1", "_2"], ["R", "Q", "_3", "_4"], ["P", "Q", "_6", "_5"]], mid = q => [0, 1].map(i => q.reduce((t, n) => t + points[n][i], 0) / 4);
  return { engine: "geometry-engine", scale: 0.95, config: { points, vertexLabels: false, ariaLabel: "A right-angled triangle with a square on each side",
    polygons: SQ.map((pts, i) => ({ pts, fill: i === u ? ASK : TINT[i] })).concat([{ pts: ["R", "P", "Q"], fill: "#ffffff" }]),
    angles: [{ at: "R", from: "P", to: "Q", right: true }],
    texts: SQ.map((q, i) => ({ x: mid(q)[0], y: mid(q)[1], text: labels[i], size: labels[i] === "?" ? 26 : 18, weight: 700 })) } };
}
/* two areas whose sides are not too different, so that every label has room inside its square */
const twoAreas = (lo, hi) => { for (;;) { const A = ri(lo, hi), B = ri(lo, hi); if (A !== B && Math.min(A, B) / Math.max(A, B) > .34) return [A, B]; } };
/* A tilted square on dots: each side goes a across and b up. */
function dotSquare(a, b) {
  const n = a + b + 2, u = Math.min(40, 290 / n), points = {}, dots = [], at = (x, y) => [Math.round(x * u), Math.round((n - y) * u)];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { points[`_${i}_${j}`] = at(i, j); dots.push(`_${i}_${j}`); }
  const V = [[1 + b, 1], [1 + b + a, 1 + b], [1 + a, 1 + a + b], [1, 1 + a]];
  return { engine: "geometry-engine", scale: 0.95, config: { points, vertexLabels: false, dots, ariaLabel: "A tilted square on dot paper", polygons: [{ pts: V.map(p => `_${p[0]}_${p[1]}`), fill: "#ede9fe" }] } };
}
const oneSquare = text => ({ engine: "geometry-engine", scale: 1, config: { points: { _a: [0, 0], _b: [130, 0], _c: [130, 130], _d: [0, 130] }, vertexLabels: false, ariaLabel: "A square", polygons: [{ pts: ["_a", "_b", "_c", "_d"], fill: "#ede9fe" }], texts: [{ x: 65, y: 65, text, size: 20, weight: 700 }] } });
const RT = v => `<span class="m">√${fmt(v)}</span>`;

/* ================================ BASIC ================================ */
add("basic", "b-area-side", "The area of a square, and its side", () => {
  const n = ri(3, 15), u = pick(UNITS), A = n * n;
  if (Math.random() < .65) return { prompt: `This square has an area of ${A}\u00a0${u}². How long is each side?`, diagram: oneSquare(`${A}\u00a0${u}²`), mode: "num", value: n, unit: u, why: `Which number times itself makes ${A}? ${n} × ${n} = ${A}, so each side is ${n}\u00a0${u}. That is what √${A} asks.` };
  return { prompt: `Each side of a square is ${n}\u00a0${u} long. How big is the square?`, mode: "num", value: A, unit: `${u}²`, why: `${n} rows of ${n}: ${n} × ${n} = ${A}\u00a0${u}².` };
}, q => { const n = +q.prompt.match(/(\d+)\s(?:cm|m|mm)/)[1]; return (/area of/.test(q.prompt) ? q.value * q.value === n : n * n === q.value) ? null : "area-side"; });
add("basic", "b-missing-square", "The missing square on a right-angled triangle", () => {
  const [A, B] = twoAreas(6, 60), k = pick([2, 2, 2, 0, 1]), S = [A, B, A + B], u = pick(["cm", "m"]);
  const d = squaresOn([A, B], S.map((v, i) => i === k ? "?" : `${v} ${u}²`), k);
  return { prompt: `There is a square on each side of this right-angled triangle. How big is the missing square?`, diagram: d, mode: "num", value: S[k], unit: `${u}²`,
    why: k === 2 ? `The missing square is on the hypotenuse, so it is as big as the other two together: ${A} + ${B} = ${A + B}\u00a0${u}².` : `The missing square is on one of the shorter sides. It is what is left of the biggest: ${A + B} − ${S[1 - k]} = ${S[k]}\u00a0${u}².` };
}, q => { const t = q.diagram.config.texts.map(x => x.text === "?" ? null : parseInt(x.text)); return (t[2] === null ? t[0] + t[1] : t[2] - (t[0] ?? t[1])) === q.value ? null : "missing square"; });
add("basic", "b-do-they-fit", "Do the squares show a right angle?", () => {
  const [A, B] = twoAreas(6, 50), yes = Math.random() < .5, big = yes ? A + B : Math.max(Math.max(A, B) + 2, A + B + pick([-5, -4, -3, -2, 2, 3, 4, 5])), s = shuffle([A, B, big]), ok = big === A + B;
  return { prompt: `The squares on the sides of a triangle are ${s[0]}\u00a0cm², ${s[1]}\u00a0cm² and ${s[2]}\u00a0cm². True or false: the triangle has a right angle.`, mode: "tf", truth: ok,
    why: `The two smaller squares make ${A} + ${B} = ${A + B}\u00a0cm², and the biggest is ${big}\u00a0cm². ${ok ? "They match, so there is a right angle." : "They don’t match, so there is no right angle."}` };
}, q => { const n = q.prompt.match(/(\d+)\scm²/g).map(s => parseInt(s)).sort((x, y) => x - y); return (n[0] + n[1] === n[2]) === q.truth ? null : "fit wrong"; });
add("basic", "b-hypotenuse", "Identify the hypotenuse", () => {
  const L = shuffle(["A", "B", "C", "D", "E", "F", "K", "L", "M", "P", "Q", "R"]).slice(0, 3);
  const [a, b] = shuffle([ri(3, 8), ri(3, 8)]);
  const d = rightTri(a, b, {}, { letters: L });
  const sides = [L[0] + L[1], L[0] + L[2], L[1] + L[2]];
  const opts = shuffle(sides);
  return { prompt: `Which side is the <b>hypotenuse</b> of this right-angled triangle?`, diagram: d, mode: "mc", options: opts, correct: opts.indexOf(L[1] + L[2]), why: `The hypotenuse is the longest side, opposite the right angle at ${L[0]}: ${L[1] + L[2]}.` };
});
add("basic", "b-statement", "Write Pythagoras' theorem for a triangle", () => {
  const [p, q, r] = shuffle(["a", "b", "c", "p", "q", "r", "m", "n", "k"]).slice(0, 3);
  const [a, b] = [ri(3, 8), ri(3, 8)];
  const d = rightTri(a, b, { a: p, b: q, c: r });
  const opts = shuffle([
    `${r}² = ${p}² + ${q}²`, `${p}² = ${q}² + ${r}²`, `${q}² = ${p}² + ${r}²`, `${r} = ${p} + ${q}`
  ]);
  return { prompt: `Which equation is true for this right-angled triangle?`, diagram: d, mode: "mc", options: opts.map(o => M(o)), correct: opts.indexOf(`${r}² = ${p}² + ${q}²`), why: `The square on the hypotenuse (${r}, opposite the right angle) equals the sum of the squares on the other two sides.` };
});
add("basic", "b-squares", "Squares and square roots", () => {
  const k = pick([0, 1, 2]);
  const [a, b, c] = triple(30);
  if (k === 0) return { prompt: `Evaluate ${M(`${sq(a)} + ${sq(b)}`)}.`, mode: "num", value: a * a + b * b, why: `${a * a} + ${b * b} = ${a * a + b * b}` };
  if (k === 1) return { prompt: `Evaluate ${M(`${sq(c)} − ${sq(a)}`)}.`, mode: "num", value: c * c - a * a, why: `${c * c} − ${a * a} = ${c * c - a * a}` };
  return { prompt: `Evaluate ${M(`√(${sq(a)} + ${sq(b)})`)}.`, mode: "num", value: c, why: `${a * a} + ${b * b} = ${c * c}, and √${c * c} = ${c}.` };
});
add("basic", "b-hyp-whole", "Find the hypotenuse", () => {
  const [a, b, c] = triple(60), u = pick(UNITS);
  return { prompt: `Find the length of the hypotenuse, <i>h</i>.`, diagram: rightTri(a, b, { a: `${a} ${u}`, b: `${b} ${u}`, c: "h" }), mode: "num", value: c, unit: u, why: `h² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so h = √${c * c} = ${c} ${u}.` };
}, q => null);
add("basic", "b-is-right", "Is the triangle right-angled?", () => {
  const [a, b, c] = triple(50);
  const yes = Math.random() < 0.5;
  const cc = yes ? c : c + pick([-1, 1, 2]);
  const s = shuffle([a, b, cc]);
  return { prompt: `A triangle has sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm. True or false: it is a right-angled triangle.`, mode: "tf", truth: yes,
    why: `${a}² + ${b}² = ${a * a + b * b}, and ${cc}² = ${cc * cc}. ${yes ? "They are equal, so it is right-angled." : "They are not equal, so it is not right-angled."}` };
}, q => { const n = q.prompt.match(/(\d+) cm/g).map(s => parseInt(s)).sort((x, y) => x - y); return (n[0] ** 2 + n[1] ** 2 === n[2] ** 2) === q.truth ? null : "converse wrong"; });

/* =============================== EXPECTED ============================== */
add("expected", "e-tilted-square", "A tilted square on dot paper", () => {
  const [a, b] = pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [2, 2], [1, 4], [4, 1], [2, 4], [4, 2], [3, 3], [1, 5], [5, 1], [3, 4], [4, 3]]), A = a * a + b * b, whole = Number.isInteger(Math.sqrt(A));
  const T = a === b ? "" : ` by ${Math.min(a, b)}`, tri = a * b / 2, how = `The upright square round it is ${a + b} × ${a + b} = ${(a + b) ** 2} cm². Each corner is half of a ${a === b ? `${a} by ${a}` : `${Math.max(a, b)}${T}`} rectangle: ${fmt(tri)} cm². ${(a + b) ** 2} − 4 × ${fmt(tri)} = ${A} cm²`;
  if (whole || Math.random() < .55) return { prompt: `The dots are 1 cm apart. How big is the tilted square?`, diagram: dotSquare(a, b), mode: "num", value: A, unit: "cm²", why: `${how}. (Or join two squares: ${a * a} + ${b * b} = ${A}.)` };
  const good = Math.sqrt(A), bad = shuffle([[A, `${A} cm`], [a + b, `${a + b} cm`], [Math.max(a, b), `${Math.max(a, b)} cm`], [Math.sqrt(a + b), Number.isInteger(Math.sqrt(a + b)) ? `${Math.sqrt(a + b)} cm` : `${RT(a + b)} cm`], [A / 2, `${fmt(A / 2)} cm`]]).filter(([v], i, L) => Math.abs(v - good) > .01 && L.findIndex(z => Math.abs(z[0] - v) < 1e-9) === i).slice(0, 3);
  const opts = shuffle([[good, `${RT(A)} cm`], ...bad]);
  return { prompt: `The dots are 1 cm apart. How long is each side of the tilted square, exactly?`, diagram: dotSquare(a, b), mode: "mc", options: opts.map(o => o[1]), correct: opts.findIndex(o => o[0] === good), why: `${how}, so each side is √${A}\u00a0cm.` };
}, q => { const P = q.diagram.config, V = P.polygons[0].pts.map(n => n.split("_").slice(1).map(Number)), A = (V[1][0] - V[0][0]) ** 2 + (V[1][1] - V[0][1]) ** 2; return (q.mode === "num" ? q.value === A : q.options[q.correct].includes(`√${A}<`) && q.options.length === 4 && new Set(q.options).size === 4) ? null : "tilted"; });
add("expected", "e-square-side", "From the squares to a side", () => {
  const [A, B] = twoAreas(6, 80), k = pick([2, 2, 0, 1]), S = [A, B, A + B], u = pick(["cm", "m"]), v = Math.sqrt(S[k]), whole = Number.isInteger(v);
  const area = k === 2 ? `${A} + ${B} = ${A + B}` : `${A + B} − ${S[1 - k]} = ${S[k]}`;
  return { prompt: `There is a square on each side of this right-angled triangle. How long is each side of the missing square${whole ? "" : ", correct to 1 decimal place"}?`, diagram: squaresOn([A, B], S.map((x, i) => i === k ? "?" : `${x}\u00a0${u}²`), k), mode: "num", value: v, ...(whole ? {} : { dp: 1 }), unit: u,
    why: `Its area first: ${area}\u00a0${u}². So each side is √${S[k]} ${whole ? "=" : "≈"} ${whole ? v : round(v, 1).toFixed(1)}\u00a0${u}.` };
}, q => { const t = q.diagram.config.texts.map(x => x.text === "?" ? null : parseInt(x.text)); return Math.abs((t[2] === null ? t[0] + t[1] : t[2] - (t[0] ?? t[1])) - q.value ** 2) < 1e-6 ? null : "square side"; });
add("expected", "e-exact", "An exact length", () => {
  const hy = Math.random() < .55; let p, r, A; do { p = ri(2, 11); r = ri(2, 11); if (!hy && p <= r) [p, r] = [r + 1, p]; A = hy ? p * p + r * r : p * p - r * r; } while (A <= 1 || p === r || Number.isInteger(Math.sqrt(A)));
  const other = hy ? Math.abs(p * p - r * r) : p * p + r * r, easy = hy ? p + r : p - r, good = Math.sqrt(A);
  const bad = [[A, `${A} cm`], [easy, `${easy} cm`], [Math.sqrt(other), `${Number.isInteger(Math.sqrt(other)) ? Math.sqrt(other) : RT(other)} cm`], [Math.sqrt(2 * p + 2 * r), `${RT(2 * p + 2 * r)} cm`], [A / 2, `${fmt(A / 2)} cm`]].filter(([v], i, L) => v > 0 && Math.abs(v - good) > .01 && !(i === 3 && Number.isInteger(v)) && L.findIndex(z => Math.abs(z[0] - v) < 1e-9) === i).slice(0, 3);
  const opts = shuffle([[good, `${RT(A)} cm`], ...bad]);
  return { prompt: hy ? `The shorter sides of a right-angled triangle are ${p}\u00a0cm and ${r}\u00a0cm. How long is the hypotenuse, exactly?` : `The hypotenuse of a right-angled triangle is ${p}\u00a0cm, and another side is ${r}\u00a0cm. How long is the third side, exactly?`, mode: "mc", options: opts.map(o => o[1]), correct: opts.findIndex(o => o[0] === good),
    why: hy ? `The biggest square is ${p * p} + ${r * r} = ${A}\u00a0cm², so its side is √${A}\u00a0cm.` : `The missing square is ${p * p} − ${r * r} = ${A}\u00a0cm², so its side is √${A}\u00a0cm.` };
}, q => { const [p, r] = q.prompt.match(/(\d+)\scm/g).map(s => parseInt(s)), A = /shorter sides/.test(q.prompt) ? p * p + r * r : p * p - r * r; return q.options[q.correct].includes(`√${A}<`) && q.options.length === 4 && new Set(q.options).size === 4 ? null : "exact"; });
add("expected", "e-near-miss", "More or less than a right angle", () => {
  let a, b, c; const k = pick([0, 1, 2]);
  if (k === 0) [a, b, c] = triple(45).sort((x, y) => x - y);
  else do { a = ri(3, 14); b = ri(a, 16); c = k === 1 ? Math.floor(Math.hypot(a, b) - .001) : Math.ceil(Math.hypot(a, b) + .001); } while (c <= b || c >= a + b || c * c === a * a + b * b);
  const L = ["Exactly 90°", "Less than 90°", "More than 90°"], s = shuffle([a, b, c]), S = a * a + b * b;
  return { prompt: `A triangle has sides of ${s[0]}\u00a0cm, ${s[1]}\u00a0cm and ${s[2]}\u00a0cm. How big is the angle opposite the longest side?`, mode: "mc", options: L, correct: k,
    why: `The two smaller squares make ${a * a} + ${b * b} = ${S}\u00a0cm², and the biggest is ${c * c}\u00a0cm². ${k === 0 ? "They match, so it is a right angle." : k === 1 ? "The biggest is too small, so the angle is less than 90°." : "The biggest is too big, so the angle is more than 90°."}` };
}, q => { const n = q.prompt.match(/(\d+)\scm/g).map(s => parseInt(s)).sort((x, y) => x - y), d = n[2] ** 2 - n[0] ** 2 - n[1] ** 2; return n[0] + n[1] > n[2] && q.correct === (d === 0 ? 0 : d < 0 ? 1 : 2) ? null : "near miss"; });
add("expected", "e-hyp-dp", "Find the hypotenuse (1 decimal place)", () => {
  let a, b; do { a = ri(3, 20) + pick([0, 0, 0.5]); b = ri(3, 20); } while (Number.isInteger(Math.hypot(a, b)));
  const u = pick(UNITS), c = Math.hypot(a, b);
  return { prompt: `Find the value of <i>x</i>, correct to 1 decimal place.`, diagram: rightTri(a, b, { a: `${fmt(a)} ${u}`, b: `${fmt(b)} ${u}`, c: "x" }), mode: "num", value: c, dp: 1, unit: u, why: `x² = ${fmt(a)}² + ${fmt(b)}² = ${fmt(a * a)} + ${fmt(b * b)} = ${fmt(a * a + b * b)}, so x = √${fmt(a * a + b * b)} ≈ ${round(c, 1).toFixed(1)} ${u}.` };
}, q => null);
add("expected", "e-shorter", "Find a shorter side", () => {
  const u = pick(UNITS);
  if (Math.random() < 0.5) {
    const [a, b, c] = triple(60);
    return { prompt: `Find the value of <i>x</i>.`, diagram: rightTri(a, b, { a: "x", b: `${b} ${u}`, c: `${c} ${u}` }), mode: "num", value: a, unit: u, why: `x² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}, so x = ${a} ${u}.` };
  }
  let b, c; do { b = ri(4, 20); c = b + ri(2, 12); } while (Number.isInteger(Math.sqrt(c * c - b * b)));
  const a = Math.sqrt(c * c - b * b);
  return { prompt: `Find the value of <i>x</i>, correct to 1 decimal place.`, diagram: rightTri(a, b, { a: "x", b: `${b} ${u}`, c: `${c} ${u}` }), mode: "num", value: a, dp: 1, unit: u, why: `x² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${c * c - b * b}, so x = √${c * c - b * b} ≈ ${round(a, 1).toFixed(1)} ${u}.` };
});
add("expected", "e-triad", "Pythagorean triads", () => {
  const [a, b, c] = triple(45).sort((x, y) => x - y);
  const wrong = new Set();
  while (wrong.size < 3) {
    const t = triple(45).sort((x, y) => x - y);
    const i = ri(0, 2), d = pick([-1, 1, 2]);
    const w = t.slice(); w[i] += d; w.sort((x, y) => x - y);
    if (w[0] > 0 && w[0] ** 2 + w[1] ** 2 !== w[2] ** 2) wrong.add(w.join(", "));
  }
  const good = [a, b, c].join(", ");
  const opts = shuffle([good, ...[...wrong].filter(w => w !== good).slice(0, 3)]);
  return { prompt: `Which set of numbers is a <b>Pythagorean triad</b>?`, mode: "mc", options: opts.map(o => `{${o}}`), correct: opts.indexOf(good), why: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}².` };
}, q => { const nums = q.options.map(o => o.replace(/[{}]/g, "").split(", ").map(Number)); const ok = nums.map(n => n[0] ** 2 + n[1] ** 2 === n[2] ** 2); return ok.filter(Boolean).length === 1 && ok[q.correct] ? null : "triad options"; });
add("expected", "e-units", "Pythagoras with mixed units", () => {
  const [a, b, c] = triple(60);
  const cmFirst = Math.random() < 0.5;
  // one leg in cm, the other in m; answer in cm
  const A = `${a * 10} cm`, B = `${fmt(b / 10)} m`;
  return { prompt: `A right-angled triangle has shorter sides of ${A} and ${B}. Find the length of the hypotenuse in <b>${cmFirst ? "centimetres" : "metres"}</b>.`, mode: "num", value: cmFirst ? c * 10 : c / 10, unit: cmFirst ? "cm" : "m",
    why: `Use the same unit: ${B} = ${b * 10} cm. h² = ${a * 10}² + ${b * 10}² = ${(c * 10) ** 2}, so h = ${c * 10} cm${cmFirst ? "" : ` = ${fmt(c / 10)} m`}.` };
});
add("expected", "e-isosceles", "Height of an isosceles triangle", () => {
  const u = pick(UNITS);
  if (Math.random() < 0.5) {
    const [a, b, c] = triple(50);
    return { prompt: `Find the perpendicular height, <i>h</i>, of this isosceles triangle.`, diagram: { engine: "pythagoras-engine", config: { diagramType: "isosceles", baseLabel: `${2 * a} ${u}`, slantLabel: `${c} ${u}`, heightLabel: "h" }, scale: 1.6, maxH: 320 }, mode: "num", value: b, unit: u, why: `The height cuts the base in half: ${a} ${u}. h² = ${c}² − ${a}² = ${c * c - a * a}, so h = ${b} ${u}.` };
  }
  let half, s; do { half = ri(3, 12); s = half + ri(2, 10); } while (Number.isInteger(Math.sqrt(s * s - half * half)));
  const h = Math.sqrt(s * s - half * half);
  return { prompt: `Find the perpendicular height, <i>h</i>, of this isosceles triangle, correct to 1 decimal place.`, diagram: { engine: "pythagoras-engine", config: { diagramType: "isosceles", baseLabel: `${2 * half} ${u}`, slantLabel: `${s} ${u}`, heightLabel: "h" }, scale: 1.6, maxH: 320 }, mode: "num", value: h, dp: 1, unit: u, why: `Half the base is ${half} ${u}. h² = ${s}² − ${half}² = ${s * s - half * half}, so h ≈ ${round(h, 1).toFixed(1)} ${u}.` };
});
add("expected", "e-problems", "Pythagoras in context", () => {
  const k = pick([0, 1, 2, 3]);
  if (k === 0) {
    const L = ri(4, 9) + pick([0, 0.5]), foot = round(L * pick([0.25, 0.3, 0.35]), 1), h = Math.sqrt(L * L - foot * foot);
    return { prompt: `A ${fmt(L)} m ladder leans against a wall. Its foot is ${fmt(foot)} m from the wall. How high up the wall does it reach, correct to 1 decimal place?`, diagram: { engine: "pythagoras-engine", config: { diagramType: "ladder-wall", heightLabel: "h", baseLabel: `${fmt(foot)} m`, ladderLabel: `${fmt(L)} m`, footRatio: foot / h }, scale: 1.5, maxH: 320 }, mode: "num", value: h, dp: 1, unit: "m", why: `h² = ${fmt(L)}² − ${fmt(foot)}² = ${fmt(L * L - foot * foot, 3)}, so h ≈ ${round(h, 1).toFixed(1)} m.` };
  }
  if (k === 1) {
    const w = ri(3, 6), h = ri(1, w - 1), d = Math.hypot(w, h); // a real gate: a few metres wide, lower than it is wide
    return { prompt: `A rectangular gate is ${w} m wide and ${h} m high. A diagonal brace runs from one corner to the opposite corner. How long is the brace, correct to 1 decimal place?`, diagram: { engine: "pythagoras-engine", config: { diagramType: "rectangle-diagonal", widthLabel: `${w} m`, heightLabel: `${h} m`, diagonalLabel: "x" }, scale: 1.4, maxH: 320 }, mode: "num", value: d, dp: 1, unit: "m", why: `x² = ${w}² + ${h}² = ${w * w + h * h}, so x ≈ ${round(d, 1).toFixed(1)} m.` };
  }
  if (k === 2) {
    const n = ri(2, 12), e = ri(2, 12), d = Math.hypot(n, e);
    return { prompt: `Ava walks ${n} km north, then ${e} km east. How far is she from where she started, in a straight line? Give your answer to 1 decimal place.`, mode: "num", value: d, dp: 1, unit: "km", why: `North and east are at right angles: d² = ${n}² + ${e}² = ${n * n + e * e}, so d ≈ ${round(d, 1).toFixed(1)} km.` };
  }
  const s = ri(10, 60), d = Math.SQRT2 * s;
  return { prompt: `A square field has sides of ${s} m. How long is its diagonal, correct to 1 decimal place?`, mode: "num", value: d, dp: 1, unit: "m", why: `d² = ${s}² + ${s}² = ${2 * s * s}, so d ≈ ${round(d, 1).toFixed(1)} m.` };
});

MMTQ.run({
  id: "pythagoras", title: "Right-Angled Triangles (Pythagoras)", outcome: "MA4-PYT-C-01",
  toolId: "pythagoras-quiz", tool: "pythagoras-student-quiz", mastery: "pythagoras",
  levels: {
    basic: { sub: "The area of a square and its side, the missing square, the hypotenuse, writing Pythagoras' theorem, and testing for a right angle." },
    expected: { sub: "Tilted squares, from squares to sides, exact lengths, the hypotenuse and shorter sides to 1 decimal place, triads, mixed units and real-life problems." }
  },
  related: [],
  types: T
});
