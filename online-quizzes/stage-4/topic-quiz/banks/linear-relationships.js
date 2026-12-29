/* Linear Relationships — MA4-LIN-C-01 — whole-topic quiz bank.
   Content statements: plot and identify points on the Cartesian plane ·
   plot linear relationships on the Cartesian plane · solve linear equations
   using graphical techniques.
   Graphs are MMTQ.grid (the engine's own plane), so a student can CLICK to
   plot a point and every point and line sits on the lattice.
   Words: a line has a START (y when x = 0) and a STEP (what is added each time
   x goes up by 1). The names a Stage 5 class gives them are not used here. */
const C = window.MMTQCore;
const { ri, pick, shuffle, fmt, MINUS } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const M = s => `<span class="m">${s}</span>`;
const n = v => fmt(v);
const pt = (x, y) => `(${n(x)}, ${n(y)})`;
/* y = mx + b written the way a textbook writes it */
function rule(m, b, y = "y", x = "x") {
  const mx = m === 0 ? "" : m === 1 ? x : m === -1 ? `${MINUS}${x}` : `${n(m)}${x}`;
  if (!mx) return `${y} = ${n(b)}`;
  const c = b === 0 ? "" : b > 0 ? ` + ${b}` : ` ${MINUS} ${-b}`;
  return `${y} = ${mx}${c}`;
}
const R = (m, b, y, x) => M(rule(m, b, y, x).replace(/([a-zA-Z])/g, "<i>$1</i>"));
function table(xs, ys, blank = -1, xl = "x", yl = "y") {
  return `<table class="dtab"><tr><th><i>${xl}</i></th>${xs.map(v => `<td>${n(v)}</td>`).join("")}</tr><tr><th><i>${yl}</i></th>${ys.map((v, i) => `<td${i === blank ? ' class="q"' : ""}>${i === blank ? "?" : n(v)}</td>`).join("")}</tr></table>`;
}
const G = 6;
/* "3 × (−1) + 2" — the substitution written out, negatives bracketed */
const br = v => v < 0 ? `(${n(v)})` : n(v);
const subst = (m, x, b) => `${m === 1 ? br(x) : m === -1 ? (x === 0 ? "0" : `${MINUS}${br(x)}`) : `${n(m)} × ${br(x)}`}${b === 0 ? "" : b < 0 ? ` ${MINUS} ${-b}` : ` + ${b}`}`;
const mOK = () => pick([-3, -2, -1, 1, 2, 3, 4]);
const QUAD = ["first quadrant", "second quadrant", "third quadrant", "fourth quadrant"];
const quadOf = (x, y) => x > 0 && y > 0 ? 0 : x < 0 && y > 0 ? 1 : x < 0 && y < 0 ? 2 : 3;
const nz = () => pick([-1, 1]) * ri(1, G - 1);
/* a line with two lattice points inside the grid (for drawing and reading) */
function lineOnGrid(mList = [-3, -2, -1, 1, 2, 3], bRange = [-4, 4]) {
  for (;;) {
    const m = pick(mList), b = ri(bRange[0], bRange[1]);
    const xs = []; for (let x = -G; x <= G; x++) { const y = m * x + b; if (Math.abs(y) <= G - 1) xs.push(x); }
    if (xs.length >= 3) return { m, b, xs };
  }
}

/* ================================ BASIC ================================ */
add("basic", "b-read-point", "Read the coordinates of a point", () => {
  const used = new Set(); const pts = [];
  const names = shuffle(["A", "B", "C", "D", "P", "Q"]).slice(0, 3);
  names.forEach((lab, i) => {
    let x, y; do { x = ri(-G + 1, G - 1); y = ri(-G + 1, G - 1); if (i === 0 && Math.random() < 0.2) (Math.random() < 0.5 ? x = 0 : y = 0); } while (used.has(x + "," + y) || (x === 0 && y === 0));
    used.add(x + "," + y); pts.push({ x, y, label: lab });
  });
  const t = pick(pts);
  return { prompt: `Write the coordinates of point <b>${t.label}</b>.`, diagram: { grid: { xMin: -G, xMax: G, yMin: -G, yMax: G, points: pts } }, mode: "coord", x: t.x, y: t.y, answerHTML: M(pt(t.x, t.y)), why: `Across first (${n(t.x)} on the x-axis), then up or down (${n(t.y)} on the y-axis): ${pt(t.x, t.y)}.` };
});
add("basic", "b-plot-point", "Plot a point", () => {
  let x, y; do { x = ri(-G + 1, G - 1); y = ri(-G + 1, G - 1); } while (x === 0 && y === 0 || (x === y));
  return { prompt: `Click the grid to plot the point ${M(pt(x, y))}.`, mode: "plot", grid: { xMin: -G, xMax: G, yMin: -G, yMax: G }, x, y, why: `Start at the origin. Move ${Math.abs(x)} ${x < 0 ? "left" : "right"}, then ${Math.abs(y)} ${y < 0 ? "down" : "up"}.` };
});
add("basic", "b-quadrant", "Name the quadrant", () => {
  let x, y; do { x = nz(); y = nz(); } while (false);
  return { prompt: `In which quadrant does the point ${M(pt(x, y))} lie?`, mode: "mc", options: QUAD.slice(), correct: quadOf(x, y), keepOrder: true,
    why: `x is ${x > 0 ? "positive (right)" : "negative (left)"} and y is ${y > 0 ? "positive (up)" : "negative (down)"}, so it is in the ${QUAD[quadOf(x, y)]}. The quadrants are numbered anticlockwise from the top right.` };
});
add("basic", "b-table", "Complete a table of values", () => {
  const m = pick([1, 2, 3, -1, -2]), b = ri(-3, 5), xs = [-1, 0, 1, 2, 3], ys = xs.map(x => m * x + b), i = ri(0, 4);
  return { prompt: `Complete the table of values for ${R(m, b)}.${table(xs, ys, i)}What number goes in the shaded box?`, mode: "num", value: ys[i], why: `Substitute x = ${n(xs[i])}: y = ${subst(m, xs[i], b)} = ${n(ys[i])}.` };
}, q => null);
add("basic", "b-rule-match", "Match a rule to a table", () => {
  for (;;) {
    const m = pick([1, 2, 3, 4, -1, -2]), b = ri(-3, 6);
    const xs = [0, 1, 2, 3, 4], ys = xs.map(x => m * x + b);
    const cands = [[m, b], [b, m], [m, 0], [m + 1, b - 1], [1, b], [m, b + m], [-m, b]].filter(([p, q]) => p !== 0);
    const uniq = []; cands.forEach(c => { if (!uniq.some(u => xs.every(x => u[0] * x + u[1] === c[0] * x + c[1]))) uniq.push(c); });
    if (uniq.length < 4) continue;
    const opts = [uniq[0], ...shuffle(uniq.slice(1)).slice(0, 3)];
    const sh = shuffle(opts.map((o, k) => ({ o, k })));
    return { prompt: `Which rule matches this table of values?${table(xs, ys)}`, mode: "mc", options: sh.map(s => R(s.o[0], s.o[1])), correct: sh.findIndex(s => s.k === 0), why: `When x = 0, y = ${n(b)}, and each time x goes up by 1, y ${m > 0 ? "goes up" : "goes down"} by ${Math.abs(m)}: ${rule(m, b)}.` };
  }
});
add("basic", "b-on-line", "Does a point lie on a line?", () => {
  const m = pick([1, 2, 3, -1, -2]), b = ri(-4, 6), x = ri(-3, 4);
  const onIt = Math.random() < 0.5; const y = m * x + b + (onIt ? 0 : pick([-2, -1, 1, 2]));
  return { prompt: `True or false? The point ${M(pt(x, y))} lies on the line ${R(m, b)}.`, mode: "tf", truth: onIt, why: `Substitute x = ${n(x)}: y = ${subst(m, x, b)} = ${n(m * x + b)}. ${onIt ? "That matches" : `That is not ${n(y)}`}, so it is ${onIt ? "on" : "not on"} the line.` };
});

/* a point between the grid lines: at least one of its numbers is a half */
const half = v => v + 0.5 * pick([-1, 1]);
add("basic", "b-read-between", "Read a point between the grid lines", () => {
  const L = 4; let x, y; do { x = ri(-3, 3); y = ri(-3, 3); const k = ri(0, 2); if (k !== 1) x = half(x); if (k !== 0) y = half(y); } while (Math.abs(x) === 0.5 || Math.abs(y) === 0.5 || Math.abs(x) === Math.abs(y));
  const ax = Math.abs(x), ay = Math.abs(y), say = (v, a, b) => v === 0 ? "stay on the axis" : `${fmt(Math.abs(v))} ${v < 0 ? a : b}`;
  return { prompt: `Write the coordinates of point <b>P</b>.`, diagram: { grid: { xMin: -L, xMax: L, yMin: -L, yMax: L, cell: 44, points: [{ x, y, label: "P" }] } }, mode: "coord", x, y, answerHTML: M(pt(x, y)),
    why: `Across first: ${say(x, "left", "right")}. Then ${say(y, "down", "up")}. ${Number.isInteger(ax) ? "" : `${n(x)} is halfway between ${n(Math.floor(x))} and ${n(Math.ceil(x))}. `}${Number.isInteger(ay) ? "" : `${n(y)} is halfway between ${n(Math.floor(y))} and ${n(Math.ceil(y))}. `}So P is ${pt(x, y)}.` };
}, q => q.x !== q.y && Math.abs(q.x) <= 4 && Math.abs(q.y) <= 4 && !(Number.isInteger(q.x) && Number.isInteger(q.y)) ? null : "between");
const tiles = (m, b, N = [1, 2, 3], showCounts = false) => ({ engine: "linear-engine", config: { diagramType: "tile-pattern", figures: N.map(k => ({ n: k, count: m * k + b })), showCounts }, scale: 1.25 });
add("basic", "b-figure-zero", "Go back to figure 0", () => {
  const m = ri(2, 5), b = ri(1, 5), f = m + b;
  if (Math.random() < 0.6) return { prompt: `The same number of tiles is added each time. How many tiles are in Figure 0?`, diagram: tiles(m, b, [1, 2, 3], true), mode: "num", value: b, unit: "tiles", why: `${m} tiles are added each time, so go back one step from Figure 1: ${f} ${MINUS} ${m} = ${b}. ${b === 1 ? "That 1 tile is" : `Those ${b} tiles are`} there at the start.` };
  const L = [0, 1, 2, 3].map(k => f + m * k);
  return { prompt: `The number pattern ${L.join(", ")}, … starts with Figure 1. What number goes with Figure 0?`, mode: "num", value: b, why: `The step is ${m}: ${L[1]} ${MINUS} ${L[0]} = ${m}. Go back one step from ${f}: ${f} ${MINUS} ${m} = ${b}.` };
}, q => { const A = q.diagram ? q.diagram.config.figures.map(z => z.count) : q.prompt.match(/pattern ([\d, ]+)/)[1].split(",").map(Number).filter(Boolean); return A[0] - (A[1] - A[0]) === q.value ? null : "figure 0"; });
add("basic", "b-start-step", "Find the start and the step", () => {
  const m = pick([2, 3, 4, 5, -2, -3]), b = m < 0 ? ri(12, 20) : ri(1, 9); if (m === b) return T.find(z => z.id === "b-start-step").gen();
  const xs = [0, 1, 2, 3], ys = xs.map(x => m * x + b), k = ri(0, 2), st = Math.random() < 0.5;
  const pic = [`the table${table(xs, ys)}`, `the pairs ${M(xs.map((x, i) => pt(x, ys[i])).join(", "))}`, `the rule ${R(m, b)}`][k];
  const q = st ? `What is ${M("<i>y</i>")} at the start, when ${M("<i>x</i> = 0")}?` : `How much does ${M("<i>y</i>")} change each time ${M("<i>x</i>")} goes up by 1? Use a minus sign if it goes down.`;
  return { prompt: `Look at ${pic}${k ? "." : ""} ${q}`, mode: "num", value: st ? b : m, why: k === 2 ? `When x = 0, y = ${b}: the start. Then ${Math.abs(m)} is ${m < 0 ? "taken away" : "added"} for every x: the step is ${m < 0 ? MINUS : "+"}${Math.abs(m)}.` : `When x = 0, y = ${b}: the start. From ${n(ys[0])} to ${n(ys[1])} is ${m < 0 ? MINUS : "+"}${Math.abs(m)}, and so is every other step.` };
});
const WK = ["Ana", "Ben"];
add("basic", "b-race", "A step race: when are they level?", () => {
  const d = pick([1, 1, 2]), k = ri(2, 5), m1 = ri(1, 3), m2 = m1 + d, b2 = ri(0, 3), b1 = b2 + d * k, N = Math.random() < 0.5 ? WK : [WK[1], WK[0]], t = v => `${v} tile${v === 1 ? "" : "s"}`;
  return { prompt: `${N[0]} starts on tile ${b1} and takes ${t(m1)} every clap. ${N[1]} starts on tile ${b2} and takes ${t(m2)} every clap. After how many claps are they on the same tile?`, mode: "num", value: k, unit: "claps",
    why: `They start ${b1 - b2} tiles apart. ${N[1]} gets ${d} tile${d === 1 ? "" : "s"} closer every clap, and ${b1 - b2} ÷ ${d} = ${k}. Check: ${b1} + ${m1} × ${k} = ${b1 + m1 * k}, and ${b2 ? `${b2} + ` : ""}${m2} × ${k} = ${b2 + m2 * k}.` };
}, q => { const A = q.prompt.match(/\d+/g).map(Number); return A[0] + A[1] * q.value === A[2] + A[3] * q.value ? null : "race"; });

/* =============================== EXPECTED ============================== */
/* One relationship in four ways, and one of them is lying. */
add("expected", "e-which-lies", "Which one is lying?", () => {
  for (;;) {
    const m = pick([2, 3, 4, -1, -2, -3, 5]), b = m < 0 ? ri(6, 14) : ri(1, 8), k = ri(0, 3), st = Math.random() < 0.5, d = pick([1, -1, 2]), m2 = st ? m : m + d, b2 = st ? b + d : b;
    if (m2 === 0 || b2 < 0 || m === b) continue;
    const L = i => i === k ? [m2, b2] : [m, b], y = (i, x) => L(i)[0] * x + L(i)[1], xs = [0, 1, 2, 3];
    const pat = [0, 1, 2, 3].map(x => n(y(0, x))).join(", ") + ", …", names = ["The number pattern", "The table", "The pairs", "The equation"];
    const box = (t, h) => `<span style="display:inline-block;vertical-align:top;text-align:center;border:1.5px solid #cbd5e1;border-radius:10px;padding:.3em .7em .4em;margin:.2em"><b style="display:block;font-size:.72em;color:#475569">${t}</b>${h}</span>`;
    return { prompt: `Three of these say the same thing, and one of them doesn’t.<span style="display:block;margin:.35em 0">${box("Number pattern, from Figure 0", M(pat))}${box("Pairs", M([1, 2, 4].map(x => pt(x, y(2, x))).join(", ")))}${box("Table", table(xs, xs.map(x => y(1, x))))}${box("Equation", R(...L(3)))}</span>Which one doesn’t belong?`, mode: "mc", options: names, correct: k, keepOrder: true, chk: [m, b, m2, b2, k],
      why: `Three of them start at ${b} with a step of ${m < 0 ? MINUS : "+"}${Math.abs(m)}: ${rule(m, b)}. ${names[k]} ${st ? `start${k === 2 ? "" : "s"} at ${b2}` : `ha${k === 2 ? "ve" : "s"} a step of ${m2 < 0 ? MINUS : "+"}${Math.abs(m2)}`}.` };
  }
}, q => q.options.length === 4 && (q.chk[0] !== q.chk[2]) !== (q.chk[1] !== q.chk[3]) ? null : "lies");
add("expected", "e-room-for-more", "Points between two points of a line", () => {
  const m = pick([2, 3, 4, -2, -3, 1]), b = m < 0 ? ri(8, 16) : ri(-4, 6), a = ri(0, 4), f = v => Math.round((m * v + b) * 1000) / 1000, on = `${M(pt(a, f(a)))} and ${M(pt(a + 1, f(a + 1)))} are on the line ${R(m, b)}.`;
  if (Math.random() < 0.7) { const x = a + pick([0.5, 0.5, 0.25, 0.1, 0.75]); return { prompt: `${on} What is ${M("<i>y</i>")} at the point between them with ${M(`<i>x</i> = ${n(x)}`)}?`, mode: "num", value: f(x), why: `Put x = ${n(x)} into the rule: y = ${subst(m, x, b)} = ${n(f(x))}.` }; }
  const x = a + 0.5, opts = ["None: they are next to each other", "One, halfway between them", "Nine", "As many as you like"];
  return { prompt: `${on} How many more points of the line are between them?`, mode: "mc", options: opts, correct: 3, keepOrder: true, why: `${pt(x, f(x))} is between them, and so are the points with x = ${n(a + 0.25)}, x = ${n(a + 0.1)}, x = ${n(a + 0.01)} and so on. There is always room for one more.` };
});
add("expected", "e-same-step", "Will the two lines meet?", () => {
  const m = pick([2, 3, 4, -2, -3]), b = pick([1, 2, 3, 4, 5, 6].filter(v => v !== m)), k = pick(["step", "start", "step", "both"]), m2 = k === "step" ? m : m > 0 ? m + ri(1, 2) : m - ri(1, 2), b2 = k === "start" ? b : b + pick([2, 3, 4, -7]), x = k === "both" ? (b2 - b) / (m - m2) : 0;
  const good = k === "step" ? "They never meet" : k === "start" ? `They meet at ${M(pt(0, b))}` : "They meet, but not on the y-axis";
  const opts = k === "start" ? [good, "They never meet", `They meet at ${M(pt(b, 0))}`] : k === "step" ? [good, `They meet at ${M(pt(0, b))}`, `They meet at ${M(pt(0, m))}`] : [good, "They never meet", `They meet at ${M(pt(0, b))}`];
  const o = shuffle(opts.map((h, i) => ({ h, i })));
  return { prompt: `Two lines are ${R(m, b)} and ${R(m2, b2)}. Don’t draw them. What can you say?`, mode: "mc", options: o.map(z => z.h), correct: o.findIndex(z => z.i === 0),
    why: k === "step" ? `Both have the same step, ${m < 0 ? MINUS : "+"}${Math.abs(m)}. One starts ${Math.abs(b2 - b)} ahead of the other, and that never changes. So they never meet.` : k === "start" ? `Both give y = ${b} when x = 0, so they meet at (0, ${b}). After that their steps are different.` : `Their steps are different, so the gap changes and they meet once. They don’t start at the same number, so it isn’t on the y-axis: they meet when x = ${n(Math.round(x * 100) / 100)}${Math.abs(x * 100 - Math.round(x * 100)) > 1e-9 ? " (to 2 decimal places)" : ""}.` };
});
add("expected", "e-solve-two", "Solve an equation with two graphs", () => {
  for (;;) {
    const x0 = ri(-3, 3), y0 = ri(-3, 3), m1 = pick([2, 3, 1, -1]), m2 = pick([-2, -1, 1, 0.5]); if (m1 === m2 || x0 === y0) continue;
    const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0; if (Math.abs(b1) > 5 || Math.abs(b2) > 5 || !Number.isInteger(b2)) continue;
    const S = (m, b) => rule(m, b).replace(/^y = /, "").replace(/x/g, "<i>x</i>");
    return { prompt: `The graphs of ${R(m1, b1)} and ${R(m2, b2)} are drawn. Use them to solve ${M(`${S(m1, b1)} = ${S(m2, b2)}`)}.`, diagram: { grid: { xMin: -G, xMax: G, yMin: -G, yMax: G, lines: [{ m: m1, b: b1, label: rule(m1, b1), color: "#15803d" }, { m: m2, b: b2, label: rule(m2, b2), color: "#7c3aed" }] } }, mode: "num", value: x0, placeholder: "x = ",
      why: `Both sides are the same where the lines meet, at ${pt(x0, y0)}. The solution is x there: x = ${n(x0)}. Check: ${subst(m1, x0, b1)} = ${n(y0)}, and ${subst(m2, x0, b2)} = ${n(y0)}.` };
  }
});
add("expected", "e-which-figure", "Which figure has that many?", () => {
  const m = ri(2, 6), b = ri(1, 7), F = ri(9, 40), v = m * F + b;
  return { prompt: `Tiles are added the same way each time. Which figure has exactly ${v} tiles?`, diagram: tiles(m, b, [1, 2, 3], true), mode: "num", value: F, pre: "Figure\u00a0", why: `Figure 0 has ${b}, and ${m} more come each time. Take the start off: ${v} ${MINUS} ${b} = ${v - b}. Then ${v - b} ÷ ${m} = ${F}. So it is Figure ${F}.` };
}, q => { const A = q.diagram.config.figures.map(z => z.count), m = A[1] - A[0]; return A[0] - m + m * q.value === +q.prompt.match(/exactly (\d+)/)[1] ? null : "which figure"; });
const DEAL = [
  { a: "City Gym", b: "Park Gym", s: (n1, f, r) => `${n1} costs $${f} to join and then $${r} a week.`, z: (n2, r) => `${n2} has no joining fee, and costs $${r} a week.`, q: "After how many weeks have they cost the same?", u: "weeks", f: [4, 10], r: [8, 15], k: [3, 9] },
  { a: "Harbour Bikes", b: "Bay Bikes", s: (n1, f, r) => `${n1} charges $${f} and then $${r} an hour.`, z: (n2, r) => `${n2} charges $${r} an hour and nothing else.`, q: "For how many hours do they cost the same?", u: "hours", f: [2, 5], r: [4, 8], k: [2, 6] },
  { a: "InkWorks", b: "Print Shed", s: (n1, f, r) => `${n1} charges $${f} to set up and then $${r} a shirt.`, z: (n2, r) => `${n2} charges $${r} a shirt, with nothing to set up.`, q: "For how many shirts do they cost the same?", u: "shirts", f: [2, 5], r: [5, 12], k: [6, 15] }
];
add("expected", "e-which-deal", "When do two deals cost the same?", () => {
  const D = pick(DEAL), d = ri(D.f[0], D.f[1]), k = ri(D.k[0], D.k[1]), r = ri(D.r[0], D.r[1]), f = d * k, r2 = r + d;
  if (f === r || f === r2 || k === d) return T.find(z => z.id === "e-which-deal").gen();
  if (Math.random() < 0.65) return { prompt: `${D.s(D.a, f, r)} ${D.z(D.b, r2)} ${D.q}`, mode: "num", value: k, unit: D.u, why: `At the start ${D.a} costs $${f} more, and the gap gets $${d} smaller each time: ${f} ÷ ${d} = ${k}. Check: ${f} + ${r} × ${k} = ${f + r * k}, and ${r2} × ${k} = ${r2 * k}.` };
  const v = k + pick([-1, 1]) * ri(1, 2), A = f + r * v, B = r2 * v, cheap = A < B ? 0 : 1;
  return { prompt: `${D.s(D.a, f, r)} ${D.z(D.b, r2)} Which one is cheaper for ${v} ${D.u}?`, mode: "mc", options: [D.a, D.b, "They cost the same"], correct: cheap, keepOrder: true, why: `For ${v} ${D.u}: ${D.a} is ${f} + ${r} × ${v} = $${A}, and ${D.b} is ${r2} × ${v} = $${B}.` };
});
add("expected", "e-plot-on-line", "Plot a point on a line", () => {
  const L = lineOnGrid([-3, -2, -1, 1, 2, 3], [-4, 4]);
  const x = pick(L.xs.filter(v => v !== 0) .length ? L.xs.filter(v => v !== 0) : L.xs), y = L.m * x + L.b;
  return { prompt: `Click the grid to plot the point on the line ${R(L.m, L.b)} where ${M("<i>x</i> = " + n(x))}.`, mode: "plot", grid: { xMin: -G, xMax: G, yMin: -G, yMax: G }, x, y, why: `y = ${subst(L.m, x, L.b)} = ${n(y)}, so the point is ${pt(x, y)}.` };
});
add("expected", "e-rule-from-table", "Write the rule from a table", () => {
  const m = pick([-3, -2, -1, 2, 3, 4, 5]), b = ri(-6, 8), xs = Math.random() < 0.5 ? [0, 1, 2, 3, 4] : [-2, -1, 0, 1, 2];
  return { prompt: `Write the rule linking <i>x</i> and <i>y</i> in this table.${table(xs, xs.map(x => m * x + b))}`, mode: "linear", m, b, answerHTML: R(m, b), why: `y changes by ${n(m)} each time x goes up by 1, and y = ${n(b)} when x = 0. So ${rule(m, b)}.` };
});
add("expected", "e-rule-from-graph", "Write the rule from a graph", () => {
  const L = lineOnGrid([-3, -2, -1, 1, 2, 3], [-4, 4]);
  const shown = shuffle(L.xs).slice(0, 2).map(x => ({ x, y: L.m * x + L.b }));
  return { prompt: `The line passes through the two marked points. Write its rule.`, diagram: { grid: { xMin: -G, xMax: G, yMin: -G, yMax: G, lines: [{ m: L.m, b: L.b }], points: shown } }, mode: "linear", m: L.m, b: L.b, answerHTML: R(L.m, L.b),
    why: `It crosses the y-axis at ${n(L.b)}, and y ${L.m > 0 ? "rises" : "falls"} ${Math.abs(L.m)} for every 1 across. So ${rule(L.m, L.b)}.` };
});
add("expected", "e-solve-graph", "Solve an equation using a graph", () => {
  const L = lineOnGrid([-2, -1, 1, 2, 3], [-3, 3]);
  const x = pick(L.xs.filter(v => L.m * v + L.b !== L.b) .length ? L.xs.filter(v => L.m * v + L.b !== L.b) : L.xs), c = L.m * x + L.b;
  const lhs = rule(L.m, L.b).replace(/^y = /, "");
  return { prompt: `The graph of ${R(L.m, L.b)} is drawn. Use it to solve ${M(lhs.replace(/x/g, "<i>x</i>") + " = " + n(c))}.`, diagram: { grid: { xMin: -G, xMax: G, yMin: -G, yMax: G, lines: [{ m: L.m, b: L.b, label: rule(L.m, L.b) }] } }, mode: "num", value: x, placeholder: "x = ", why: `Find ${n(c)} on the y-axis, go across to the line, then down/up to the x-axis: x = ${n(x)}.` };
});
add("expected", "e-intersect", "Point of intersection", () => {
  for (;;) {
    const x0 = ri(-3, 3), y0 = ri(-3, 3);
    const m1 = pick([1, 2, 3, -1]), m2 = pick([-1, -2, -3, 1, 2]); if (m1 === m2) continue;
    const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0; if (Math.abs(b1) > 6 || Math.abs(b2) > 6) continue;
    return { prompt: `Two lines are graphed. What is their point of intersection?`, diagram: { grid: { xMin: -G, xMax: G, yMin: -G, yMax: G, lines: [{ m: m1, b: b1, label: rule(m1, b1), color: "#be123c" }, { m: m2, b: b2, label: rule(m2, b2), color: "#1d4ed8" }] } }, mode: "coord", x: x0, y: y0, answerHTML: M(pt(x0, y0)),
      why: `The lines cross at ${pt(x0, y0)}. Check: ${subst(m1, x0, b1)} = ${n(y0)} and ${subst(m2, x0, b2)} = ${n(y0)}.` };
  }
});
const CTX = [
  { s: (f, r) => `A taxi charges a $${f} flag fall plus $${r} per kilometre.`, dep: "C", ind: "k", rule: "Write a rule for the cost, <i>C</i> dollars, of a trip of <i>k</i> kilometres.", ask: v => `How much does a ${v} km trip cost?`, pre: "$", f: [3, 6], r: [2, 3] },
  { s: (f, r) => `A plumber charges a $${f} call-out fee plus $${r} per hour.`, dep: "C", ind: "h", rule: "Write a rule for the cost, <i>C</i> dollars, of a job that takes <i>h</i> hours.", ask: v => `How much does a ${v}-hour job cost?`, pre: "$", f: [40, 90], r: [50, 80] },
  { s: (f, r) => `A candle is ${f} cm tall and burns down ${r} cm every hour.`, dep: "H", ind: "t", rule: "Write a rule for the height, <i>H</i> cm, of the candle after <i>t</i> hours.", ask: v => `How tall is the candle after ${v} hours?`, unit: "cm", f: [20, 30], r: [1, 3], neg: true },
  { s: (f, r) => `A phone plan costs $${f} per month plus $${r} for each gigabyte (GB) of data used.`, dep: "C", ind: "g", rule: "Write a rule for the monthly cost, <i>C</i> dollars, when <i>g</i> GB are used.", ask: v => `What is the cost in a month when ${v} GB are used?`, pre: "$", f: [15, 35], r: [2, 5] }
];
add("expected", "e-real-life", "Linear relationships in context", () => {
  // Keep the start value, the rate and the input different numbers, so a student can tell them apart.
  let c, f, r; do { c = pick(CTX); f = ri(c.f[0], c.f[1]); r = ri(c.r[0], c.r[1]); } while (f === r);
  const m = c.neg ? -r : r;
  if (Math.random() < 0.5) return { prompt: `${c.s(f, r)} ${c.rule}`, mode: "linear", m, b: f, dep: c.dep, ind: c.ind, keys: ["=", "+", "−", c.ind], answerHTML: R(m, f, c.dep, c.ind), why: `It starts at ${f} and changes by ${n(m)} for each one: ${rule(m, f, c.dep, c.ind)}.` };
  let v, tries = 0; do { v = c.neg ? ri(2, Math.floor((f - 1) / r)) : ri(3, 12); } while ((v === f || v === r) && ++tries < 20);
  return { prompt: `${c.s(f, r)} ${c.ask(v)}`, mode: "num", value: m * v + f, pre: c.pre || "", unit: c.unit || "", why: `${rule(m, f, c.dep, c.ind)}, so ${c.dep} = ${subst(m, v, f)} = ${n(m * v + f)}.` };
});
add("expected", "e-pattern", "Linear patterns", () => {
  const m = ri(2, 5), b = ri(0, 4);
  const figs = [1, 2, 3].map(k => ({ n: k, count: m * k + b }));
  const diagram = { engine: "linear-engine", config: { diagramType: "tile-pattern", figures: figs, showCounts: true }, scale: 1.25 };
  if (Math.random() < 0.5) { const F = ri(8, 20); return { prompt: `The tile pattern continues in the same way. How many tiles are in Figure ${F}?`, diagram, mode: "num", value: m * F + b, unit: "tiles", why: b ? `Each figure adds ${m} tiles, and Figure 0 would have ${b}. Tiles = ${m} × ${F} + ${b} = ${m * F + b}.` : `Each figure adds ${m} tiles, and Figure 0 would have none. Tiles = ${m} × ${F} = ${m * F}.` }; }
  return { prompt: `The tile pattern continues in the same way. Write a rule for the number of tiles, <i>T</i>, in Figure <i>n</i>.`, diagram, mode: "linear", m, b, dep: "T", ind: "n", keys: ["=", "+", "n"], answerHTML: R(m, b, "T", "n"), why: `${m} more tiles each time, and ${m} × 1 + ${b} = ${m + b} for Figure 1: ${rule(m, b, "T", "n")}.` };
});

MMTQ.run({
  id: "linear-relationships", title: "Linear Relationships", outcome: "MA4-LIN-C-01",
  toolId: "linear-relationships-quiz", tool: "linear-relationships-student-quiz", mastery: "linear-relationships",
  levels: {
    basic: { sub: "Read and plot points in all four quadrants and between the lines, tables of values, the start and the step, and checking a point against a rule." },
    expected: { sub: "Rules from tables, graphs and patterns, one relationship in many ways, intersections, solving equations with graphs, and choosing between two deals." }
  },
  related: [
    { href: "/interactive-tools/stage-4/algebra/what-is-figure-0/", label: "What Is Figure 0?", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/algebra/where-is-the-3/", label: "Where Is the 3?", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/algebra/whos-in-front/", label: "Who’s in Front?", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/algebra/counting-strategies-linear/", label: "Counting Strategies for Linear Relationships", small: "Teaching tool" },
    { href: "/interactive-tools/stage-4/algebra/visual-patterns/", label: "Visual Patterns", small: "Teaching tool" }
  ],
  types: T
});
