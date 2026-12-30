/* Stage 4 gap-fill types added to existing banks in 2026-09:
     FDP  — recurring decimals, quantity as a percentage, profit and loss
            (December 2026: profit on the selling price, two changes in a row, GST)
     Indices — HCF and LCM by prime factorisation
     Pythagoras — identify the hypotenuse / state the theorem
            (December 2026: areas of squares, tilted squares, squares that fit, exact lengths)
     Linear relationships — figure 0, the start and the step, step races, two deals (December 2026)
     Length — fewest sides, cuts, two methods, joined shapes, 3 and a bit, part of the way round,
            exact perimeters with a curve, further out all the way round (December 2026)
   Each answer is re-derived here with independent arithmetic. */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const fdp = await import(base + "question-banks/fdp/index.js");
const ind = await import(base + "question-banks/indices/index.js");
const pyt = await import(base + "question-banks/pythagoras/index.js");
const lin = await import(base + "question-banks/linear-relationships/index.js");
const len = await import(base + "question-banks/length/index.js");
const { makeMultipleChoiceQuestion } = await import(base + "utils/multiple-choice.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` — ${x}` : "")); if (!ok) fail++; };
const g = (a, b) => (b ? g(b, a % b) : a);
const DOT = "̇";

const rec = fdp.generateFdpQuestions({ count: 600, allowedTypes: ["recurring-decimals"] });
const pct = fdp.generateFdpQuestions({ count: 600, allowedTypes: ["quantity-as-percentage"] });
const pl = fdp.generateFdpQuestions({ count: 600, allowedTypes: ["profit-and-loss"] });
const ps = fdp.generateFdpQuestions({ count: 800, allowedTypes: ["profit-on-selling-price"] });
const sc = fdp.generateFdpQuestions({ count: 800, allowedTypes: ["successive-changes"] });
const gs = fdp.generateFdpQuestions({ count: 800, allowedTypes: ["gst-tax"] });
const hl = ind.generateIndicesQuestions({ count: 400, allowedTypes: ["hcf-lcm-prime-factors"] });
const hy = pyt.generatePythagorasQuestions({ count: 400, allowedTypes: ["identify-hypotenuse"] });

t("FDP now lists 31 types, the originals still generate", fdp.getFdpQuestionTypes().length === 31 && fdp.generateFdpQuestions({ count: 100 }).length === 100);
t("Indices lists 27, Pythagoras 17", ind.getIndicesQuestionTypes().length === 27 && pyt.getPythagorasQuestionTypes().length === 17);

/* Expand a dotted decimal back to many digits and compare with n/d computed
   by BigInt division — a different method from the bank's remainder loop. */
function expandDotted(s) {
  const [w, frac] = s.split(".");
  const chars = [...frac];
  const digits = []; const dots = [];
  chars.forEach(c => { if (c === DOT) dots.push(digits.length - 1); else digits.push(c); });
  if (!dots.length) return `${w}.${digits.join("")}`;
  const start = dots[0]; const end = dots[dots.length - 1];
  const block = digits.slice(start, end + 1).join("");
  return `${w}.${digits.slice(0, start).join("")}${block.repeat(40)}`.slice(0, 30);
}
function bigDiv(n, d) {
  const q = (BigInt(n) * 10n ** 40n) / BigInt(d);
  const s = q.toString().padStart(41, "0");
  return `${s.slice(0, -40) || "0"}.${s.slice(-40)}`.slice(0, 30);
}
let bad = 0;
for (const q of rec) {
  const m = /frac:(\d+):(\d+)/.exec(q.prompt);
  if (/as a decimal, using dot/.test(q.prompt)) { if (expandDotted(q.answer) !== bigDiv(+m[1], +m[2])) bad++; }
  else if (/terminating or a recurring/.test(q.prompt)) {
    let d = +m[2] / g(+m[1], +m[2]); while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    if (q.answer !== (d === 1 ? "Terminating" : "Recurring")) bad++;
  } else {
    const shown = /Write ([\d.]+)…/.exec(q.prompt)[1];
    if (!expandDotted(q.answer).startsWith(shown)) bad++;
    const dots = [...q.answer].filter(c => c === DOT).length; if (dots < 1 || dots > 2) bad++;
  }
}
t("recurring decimals: dotted answers expand to the true decimal (BigInt division)", bad === 0, `${rec.length} checked`);
bad = 0;
const UNIT = { minutes: 1, hour: 60, hours: 60, cm: 1, m: 100, g: 1, kg: 1000, cents: 1 };
for (const q of pct) {
  const a = Number(q.answer.replace("%", ""));
  let v;
  let m;
  if ((m = /scored (\d+) out of (\d+)/.exec(q.prompt))) v = m[1] / m[2] * 100;
  else if ((m = /has (\d+) students and (\d+) are girls/.exec(q.prompt))) v = m[2] / m[1] * 100;
  else if ((m = /What percentage of \$(\d+) is (\d+) cents/.exec(q.prompt))) v = m[2] / (m[1] * 100) * 100;
  else if ((m = /Express (.+?) as a percentage of (.+?)\.$/.exec(q.prompt))) {
    const qty = str => { const mm = /^([\d .]+?)(?: (minutes|hours?|cm|m|g|kg))?$/.exec(str.trim()); return Number(mm[1].replace(/ /g, "")) * (UNIT[mm[2]] || 1); };
    v = qty(m[1]) / qty(m[2]) * 100;
  }
  if (v === undefined || Math.abs(a - v) > (/1 decimal place/.test(q.prompt) ? 0.0501 : 1e-9)) { bad++; if (process.env.DBG) console.log('PCT', q.prompt, q.answer, v); }
}
t("one quantity as a percentage of another (units converted first)", bad === 0, `${pct.length} checked`);
bad = 0;
const money = s => Number(s.replace(/[$ ]/g, ""));
for (const q of pl) {
  const cost = money(/for (\$[\d ]+\.\d\d)/.exec(q.prompt)[1]);
  const sold = /(?:sells|sold) it for (\$[\d ]+\.\d\d)/.exec(q.prompt);
  if (sold) {
    const s = money(sold[1]);
    if (/percentage/.test(q.prompt)) { const p = Math.abs(s - cost) / cost * 100; if (Math.abs(Number(q.answer.split("%")[0]) - p) > 1e-9 || !q.answer.includes(s > cost ? "profit" : "loss")) { bad++; if (process.env.DBG) console.log('PL3', q.prompt, q.answer, p); } }
    else if (Math.abs(money(q.answer) - Math.abs(s - cost)) > 1e-9) { bad++; if (process.env.DBG) console.log('PL2', q.prompt, q.answer); }
  } else {
    const [, p, kind] = /(\d+)% (profit|loss)/.exec(q.prompt);
    if (Math.abs(money(q.answer) - cost * (1 + (kind === "profit" ? 1 : -1) * p / 100)) > 1e-9) { bad++; if (process.env.DBG) console.log('PL', q.prompt, q.answer); }
  }
}
t("profit and loss: amounts and percentages of cost price", bad === 0, `${pl.length} checked`);
bad = 0;
/* in whole cents throughout, from the words of the question only */
const cents = s => Math.round(money(s) * 100);
for (const q of ps) {
  const amounts = [...q.prompt.matchAll(/\$[\d ]+\.\d\d/g)].map(m => cents(m[0]));
  const kind = /profit/.test(q.prompt) ? 1 : -1;
  let ok;
  if (/buys/.test(q.prompt)) ok = Number(q.answer.replace("%", "")) * amounts[1] === kind * (amounts[1] - amounts[0]) * 100;
  else {
    const p = Number(/is (\d+)% of the/.exec(q.prompt)[1]);
    const c = cents(q.answer);
    ok = /of the selling price/.test(q.prompt) ? c * 100 === amounts[0] * (100 - kind * p) : c * (100 + kind * p) === amounts[0] * 100;
  }
  if (!ok) { bad++; if (process.env.DBG) console.log("PS", q.prompt, q.answer); }
  if ((q.mcDistractors || []).includes(q.answer)) bad++;
}
t("profit out of the selling price, and the cost from a selling price", bad === 0, `${ps.length} checked`);
bad = 0;
for (const q of sc) {
  const signs = [...q.prompt.matchAll(/(increased|decreased) by (\d+)%/g)].map(m => (m[1] === "increased" ? 1 : -1) * m[2]);
  const off = [...q.prompt.matchAll(/(\d+)% off/g)].map(m => -m[1]);
  const [a, b] = signs.length ? signs : off;
  const k = (100 + a) * (100 + b);                       // out of 10 000
  let ok;
  if (/final price/.test(q.prompt)) ok = cents(q.answer) * 10000 === cents(/\$[\d ]+\.\d\d/.exec(q.prompt)[0]) * k;
  else if (/discount is the same/.test(q.prompt)) ok = Number(q.answer.replace("%", "")) * 100 === 10000 - k;
  else ok = q.answer === (k === 10000 ? "No change" : `${Math.abs(k - 10000) / 100}% ${k > 10000 ? "increase" : "decrease"}`);
  if (!ok) { bad++; if (process.env.DBG) console.log("SC", q.prompt, q.answer); }
  if ((q.mcDistractors || []).includes(q.answer)) bad++;
}
t("two changes in a row: final price and the one change that does the same", bad === 0, `${sc.length} checked`);
bad = 0;
for (const q of gs) {
  const a = cents(/\$[\d ]+\.\d\d/.exec(q.prompt)[0]); const r = cents(q.answer);
  const ok = /^The GST/.test(q.prompt) ? r === a * 11 : /How much of that is GST/.test(q.prompt) ? r * 11 === a : /^The price of/.test(q.prompt) ? r * 11 === a * 10 : r * 10 === a * 11;
  if (!ok) { bad++; if (process.env.DBG) console.log("GST", q.prompt, q.answer); }
}
t("GST: added, found in the total, taken off, and the total from the GST", bad === 0, `${gs.length} checked`);
bad = 0;
for (const q of hl) {
  const [a, b] = [...q.prompt.matchAll(/\b(\d{2,3})\b/g)].map(m => Number(m[1])).slice(0, 2);
  const H = g(a, b); const L = a * b / H;
  if (/HCF\) and lowest/.test(q.prompt)) { if (!q.answer.includes(`HCF = ${H}, LCM = ${L}`)) bad++; }
  else if (/highest common factor/.test(q.prompt)) { if (Number(q.answer) !== H) bad++; }
  else if (Number(q.answer) !== L) bad++;
}
t("HCF and LCM agree with Euclid's algorithm", bad === 0, `${hl.length} checked`);
bad = 0;
for (const q of hy) {
  if (q.diagram) {
    const c = q.diagram.config; const P = c.points; const ring = c.polygons[0].pts;
    const d = (u, v) => Math.hypot(P[u][0] - P[v][0], P[u][1] - P[v][1]);
    const sides = [[ring[0], ring[1]], [ring[1], ring[2]], [ring[2], ring[0]]].map(([u, v]) => ({ u, v, L: d(u, v) }));
    const hyp = sides.reduce((x, y) => (y.L > x.L ? y : x));
    const L2 = sides.map(s => s.L ** 2).sort((x, y) => x - y);
    if (Math.abs(L2[0] + L2[1] - L2[2]) > 1e-3 * L2[2]) bad++;
    if (/Name the hypotenuse/.test(q.prompt) && ![hyp.u + hyp.v, hyp.v + hyp.u].includes(q.answer)) bad++;
    if (/theorem/.test(q.prompt)) { const lab = c.sideLabels.find(s => [s.from + s.to, s.to + s.from].includes(hyp.u + hyp.v)).text; if (!q.answer.startsWith(`${lab}² =`)) bad++; }
  } else {
    const n = [...q.prompt.matchAll(/(\d+) (?:cm|mm|m)\b/g)].map(m => Number(m[1]));
    if (Number(q.answer.split(" ")[0]) !== Math.max(...n)) bad++;
  }
}
t("hypotenuse: the drawn triangle is right-angled and the answer is its longest side", bad === 0);
/* Pythagoras as areas (December 2026): every answer worked out again, from the drawing where there is one. */
const pq = ty => pyt.generatePythagorasQuestions({ count: 1200, allowedTypes: [ty] });
const polyArea = P => Math.abs(P.reduce((s, p, i) => { const r = P[(i + 1) % P.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2;
const val = s => { const m = String(s).match(/^(√?)([\d.]+)/); return m[1] ? Math.sqrt(+m[2]) : +m[2]; };
const newOnes = [];
{ let b = 0; const L = pq("area-and-side"); newOnes.push(...L);
  for (const q of L) { const n = Number(q.prompt.match(/(\d+) (?:cm|mm|m)/)[1]), a = q.answer;
    if (/Between which/.test(q.prompt)) { const [x, y] = a.match(/\d+/g).map(Number); if (!(x * x < n && n < y * y && y === x + 1)) b++; }
    else if (/How long/.test(q.prompt)) { if (val(a) ** 2 !== n) b++; } else if (n * n !== val(a) || !a.endsWith("²")) b++; }
  t("area and side", b === 0, `${L.length} checked`); }
{ let b = 0; const L = pq("missing-square"); newOnes.push(...L);
  for (const q of L) { const c = q.diagram.config, P = c.points, ar = c.polygons.slice(0, 3).map(g2 => polyArea(g2.pts.map(k => P[k]))), lab = c.texts.map(x => x.text === "?" ? null : parseInt(x.text)), u = lab.indexOf(null);
    const known = lab.findIndex(v => v !== null), k = lab[known] / ar[known], miss = ar[u] * k, true_ = u === 2 ? lab[0] + lab[1] : lab[2] - lab[u === 0 ? 1 : 0];
    if (Math.abs(miss - true_) > Math.max(2, true_ * .06)) b++;                                   // the picture is in proportion
    if (/How long/.test(q.prompt) ? Math.abs(val(q.answer) - Math.sqrt(true_)) > .0501 : val(q.answer) !== true_) b++; }
  t("missing square: drawn in proportion, and the answer fits the two that are given", b === 0, `${L.length} checked`); }
{ let b = 0; const L = pq("tilted-square"); newOnes.push(...L);
  for (const q of L) { const V = q.diagram.config.polygons[0].pts.map(n => n.split("_").slice(1).map(Number)), A = polyArea(V), d = V.map((p, i) => { const r = V[(i + 1) % 4]; return (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2; });
    if (new Set(d).size !== 1 || d[0] !== A || (V[0][0] - V[2][0]) ** 2 + (V[0][1] - V[2][1]) ** 2 !== 2 * A) b++;
    if (/exact/.test(q.prompt) ? q.answer !== `√${A} cm` : q.answer !== `${A} cm²`) b++; }
  t("tilted square: the drawn shape is a square of that area", b === 0, `${L.length} checked`); }
{ let b = 0; const L = pq("squares-fit"); newOnes.push(...L);
  for (const q of L) { const n = q.prompt.match(/\d+(?= cm)/g).map(Number).sort((x, y) => x - y), S = /areas/.test(q.prompt) ? n : n.map(x => x * x), z = S[2] - S[0] - S[1];
    if (/areas/.test(q.prompt) ? (q.answer === "Yes") !== (z === 0) || Math.sqrt(S[0]) + Math.sqrt(S[1]) <= Math.sqrt(S[2]) : n[0] + n[1] <= n[2] || q.answer !== (z === 0 ? "Exactly 90°" : z < 0 ? "Less than 90°" : "More than 90°")) b++; }
  t("squares that fit, or don't: always a real triangle", b === 0, `${L.length} checked`); }
{ let b = 0; const L = pq("exact-length"); newOnes.push(...L);
  for (const q of L) { const [p, r] = q.prompt.match(/\d+(?= (?:cm|mm|m)\b)/g).map(Number), A = /shorter sides/.test(q.prompt) ? p * p + r * r : p * p - r * r; if (!q.answer.startsWith(`√${A} `) || Number.isInteger(Math.sqrt(A)) || A <= 0) b++; }
  t("exact lengths", b === 0, `${L.length} checked`); }
{ let b = 0; for (const q of newOnes) { const m = q.mcDistractors, a = q.answer; if (!m || !m.length) { b++; continue; } if (new Set([a, ...m]).size !== m.length + 1 || m.some(x => { const unit = s => s.replace(/^√?[\d.]+ ?/, ""); return /^[√\d]/.test(x) && unit(x) === unit(a) && Math.abs(val(x) - val(a)) < 1e-9 && !/and/.test(a); })) b++; }
  t("wrong choices are all different, and none is the answer in disguise", b === 0, `${newOnes.length} checked`); }

/* ---- linear relationships: every answer again, from the words and the tables ---- */
{
  const L = id => lin.generateLinearRelationshipsQuestions({ count: 400, allowedTypes: [id] }), N = s => (String(s).replace(/−/g, "-").match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const rule = s => { s = s.replace(/−/g, "-").replace(/\s/g, "").replace(/^[yCT]=/, ""); let k = /^(-?[\d.]*)[a-z]([+-][\d.]+)?$/.exec(s); if (k) return [k[1] === "" ? 1 : k[1] === "-" ? -1 : +k[1], +(k[2] || 0)]; k = /^([\d.]+)([+-])([\d.]*)[a-z]$/.exec(s); return k ? [(k[2] === "-" ? -1 : 1) * +(k[3] || 1), +k[1]] : null; };
  const EQ = /y = [−\d.x+ ]*[\dx]/g, near = (a, b) => Math.abs(a - b) < 1e-9, T = lin.getLinearRelationshipsQuestionTypes();
  t("Linear lists 32 types, and five of them are marked as extension", T.length === 32 && T.filter(x => x.extension).length === 5);
  t("no question outside the five uses Stage 5 words", !T.filter(x => !x.extension).some(x => lin.generateLinearRelationshipsQuestions({ count: 80, allowedTypes: [x.id] }).some(q => /gradient|intercept(?!ion)/i.test(JSON.stringify([q.prompt, q.answer, q.working, q.choices || []])))));
  const all = (name, id, f) => { let n = 0; L(id).forEach(q => { let ok = false; try { ok = f(q); } catch (e) { ok = false; } if (!ok && !n++) console.log("     ", q.prompt, "=>", q.answer); }); t(name, !n, `${n} wrong of 400`); };
  all("figure 0", "figure-zero", q => { const a = N(q.answer); if (/Figure \d+ has \d+ tiles and/.test(q.prompt)) { const [n, A, k, B] = N(q.prompt); return near(A - n * (B - A) / (k - n), a[0]); } const C = q.diagram.config.figures.map(f => f.count), m = C[1] - C[0]; return /T =/.test(q.answer) ? a[0] === C[0] - m && a[1] === m && a[2] === C[0] - m : a[0] === C[0] - m; });
  all("which figure", "which-figure", q => { const C = q.diagram.config.figures.map(f => f.count), m = C[1] - C[0], v = N(q.prompt)[0], a = N(q.answer); return C[0] + m * (a[0] - 1) + (a[1] || 0) === v && (a[1] || 0) < m; });
  all("start and step", "start-and-step", q => { if (/number pattern/.test(q.prompt)) { const v = N(q.prompt.split(",").slice(0, 4).join(",")), r = rule(q.answer); return [0, 1, 2, 3].every(x => near(r[0] * x + r[1], v[x])); } const [b, m] = N(q.answer.replace("+", "")), P = q.table ? q.table.rows[0].slice(1).map((x, i) => [N(x)[0], N(q.table.rows[1][i + 1])[0]]) : [...q.prompt.replace(/−/g, "-").matchAll(/\((-?[\d.]+), (-?[\d.]+)\)/g)].map(z => [+z[1], +z[2]]); return P.length === 4 && P.every(([x, y]) => near(m * x + b, y)); });
  all("which one doesn’t belong", "which-doesnt-belong", q => { const p = q.prompt.replace(/−/g, "-"), pat = N(/Figure 0: ([^…]*)/.exec(p)[1]), prs = [...p.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(z => [+z[1], +z[2]]), tb = q.table.rows[1].slice(1).map(v => N(v)[0]), e = rule(/Equation: (.*)/.exec(p)[1]), R = [[pat[1] - pat[0], pat[0]], [tb[1] - tb[0], tb[0]], [prs[1][1] - prs[0][1], 2 * prs[0][1] - prs[1][1]], e], K = R.map(String), odd = K.findIndex((k, i) => K.filter(z => z === k).length === 1); return new Set(K).size === 2 && prs[2][1] === R[2][0] * 4 + R[2][1] && q.answer === ["The number pattern", "The table", "The pairs", "The equation"][odd]; });
  all("points between", "points-between", q => { const p = q.prompt, [m, b] = rule(p.match(EQ)[0]), P = [...(p + " # " + q.answer).replace(/−/g, "-").matchAll(/\((-?[\d.]+), (-?[\d.]+)\)/g)].map(z => [+z[1], +z[2]]); if (!P.every(([x, y]) => Math.abs(m * x + b - y) < 1e-6)) return false; if (/two more points/.test(p)) return P.length === 4 && P.slice(2).every(z => z[0] > P[0][0] && z[0] < P[1][0]); const x = N(p.split("with x =")[1])[0]; return x > P[0][0] && x < P[1][0] && Math.abs(m * x + b - N(q.answer)[0]) < 1e-6; });
  all("step races", "step-race", q => { const [b1, m1, b2, m2] = N(q.prompt), k = N(q.answer)[0]; return b1 + m1 * k === b2 + m2 * k && k > 0 && (!q.answerTable || q.answerTable.rows[1].slice(1).every((v, x) => +v === b1 + m1 * x) && q.answerTable.rows[2].slice(1).every((v, x) => +v === b2 + m2 * x)); });
  all("lines that never meet", "same-step-lines", q => { const E = q.prompt.match(EQ).map(rule); if (/Write its equation/.test(q.prompt)) { const r = rule(q.answer); return r[0] === E[0][0] && r[1] === N(q.prompt)[1] && r[1] !== E[0][1]; } if (/Which of these/.test(q.prompt)) { const ok = q.prompt.split("\n")[1].split(/ {5}/).filter(s => { const r = rule(s); return r[0] === E[0][0] && r[1] !== E[0][1]; }); return ok.length === 1 && ok[0] === q.answer; } const [x, y] = N(q.answer); return x === 0 && E.every(r => r[1] === y) && E[0][0] !== E[1][0]; });
  all("solving with two graphs", "solve-two-graphs", q => { const G = q.diagram.config.lines, x = N(q.answer)[0], E = q.prompt.split("solve ")[1].replace(/\.$/, "").split(" = ").map(rule); return G.every((l, i) => l.m === E[i][0] && l.b === E[i][1]) && G[0].m * x + G[0].b === G[1].m * x + G[1].b && G[0].m !== G[1].m && Math.abs(G[0].m * x + G[0].b) <= 6; });
  all("two deals", "compare-deals", q => { const [f, r, r2] = N(q.prompt), k = /\(b\)/.test(q.answer) ? N(/\(b\) (.*?) {2}/.exec(q.answer)[1])[0] : N(q.answer)[0]; if (f + r * k !== r2 * k) return false; if (!/\(c\)/.test(q.answer)) return true; const n = N(/for (\d+)/.exec(q.prompt.split("(c)")[1])[1])[0], [A, B] = N(q.answer.split("(c)")[1]); return A === f + r * n && B === r2 * n && A < B; });
  all("the corrected mistakes", "error-spot-linear", q => q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.includes(q.answer) && !q.prompt.includes(`is ${q.answer}. This`));
  all("which line is steeper", "compare-linear-graphs", q => { const [a, b] = q.diagram.config.lines; return Math.abs(a.m) !== Math.abs(b.m) && q.answer === (Math.abs(a.m) > Math.abs(b.m) ? "Line A" : "Line B"); });
}
const linOnes = ["figure-zero", "which-figure", "start-and-step", "which-doesnt-belong", "points-between", "step-race", "same-step-lines", "solve-two-graphs", "compare-deals"].flatMap(id => lin.generateLinearRelationshipsQuestions({ count: 60, allowedTypes: [id] }));

/* ---- Length: what is on the edge? The drawings are measured. ---- */
const lenOnes = [];
{
  t("Length lists 30 types, and the originals still generate", len.getLengthQuestionTypes().length === 30 && len.generateLengthQuestions({ count: 90 }).length === 90);
  const num = s => [...String(s).matchAll(/\d+(?:\.\d+)?/g)].map(z => +z[0]);
  const P = (q, i = 0) => q.diagram.config.polygons[i].pts.map(k => q.diagram.config.points[k]);
  const per = L => L.reduce((s, p, i) => { const r = L[(i + 1) % L.length]; return s + Math.hypot(p[0] - r[0], p[1] - r[1]); }, 0);
  const ev = s => Function("return " + s.replace(/(\d+(?:\.\d+)?)π/g, "$1*Math.PI").replace(/×/g, "*").replace(/−/g, "-").replace(/ (cm|m)\b/g, ""))();
  for (const t2 of ["fewest-lengths", "cut-and-perimeter", "which-method", "joined-shapes-edge", "always-sometimes-length", "once-round-or-up", "part-way-round", "exact-curved-edge", "further-out"]) {
    let wrong = 0;
    const L0 = len.generateLengthQuestions({ count: 200, allowedTypes: [t2] });
    lenOnes.push(...L0);
    for (const q of L0) {
      const A = num(q.answer);
      const t = t2;
      let g = !/undefined|NaN/.test(JSON.stringify(q));
      if(t==='fewest-lengths'){const L=P(q),D=L.map((p,i)=>{const r=L[(i+1)%L.length];return Math.hypot(p[0]-r[0],p[1]-r[1])});const S=[];D.forEach(d=>{if(!S.some(x=>Math.abs(x-d)<2))S.push(d)});g=S.length===A[0]}
      if(t==='cut-and-perimeter'){const L=P(q);if(/notch/.test(q.prompt)){const W=num(q.prompt)[1],xs=L.map(p=>p[0]);g=Math.abs(per(L)*W/(Math.max(...xs)-Math.min(...xs))-A[0])<.1}else{const c=q.diagram.config,all=Object.values(c.points),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),old=2*(Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys));g=/^The same/.test(q.answer)?Math.abs(per(L)-old)<1:per(L)<old-5}}
      if(t==='which-method'){const L=P(q),got=num(q.prompt.split('gets ')[1])[0],W=num(q.diagram.config.texts[0].text)[0],xs=L.map(p=>p[0]),true_=per(L)*W/(Math.max(...xs)-Math.min(...xs));const e=/works out (2 ×.*?)\. (Is|What)/.exec(q.prompt)[1];g=Math.abs(true_-got)<.1&&(Math.abs(ev(e)-got)<.01)===/^Yes/.test(q.answer)}
      if(t==='joined-shapes-edge'){const a=P(q,0),b=P(q,1),s=num(q.prompt)[0],k=74/s;let sh=0;const E=L=>L.map((p,i)=>[p,L[(i+1)%L.length]]);const near=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1])<1;E(a).forEach(x=>E(b).forEach(y=>{if((near(x[0],y[0])&&near(x[1],y[1]))||(near(x[0],y[1])&&near(x[1],y[0])))sh++}));g=sh===1&&Math.abs((per(a)+per(b)-2*74)/k-A[0])<.2}
      if(t==='once-round-or-up'){if(/estimate/.test(q.prompt)){const d=num(q.prompt)[0],O=num(q.prompt.split(': ')[1]);const best=O.reduce((x,y)=>Math.abs(y-Math.PI*d)<Math.abs(x-Math.PI*d)?y:x);g=O.length===4&&new Set(O).size===4&&best===A[0]}else{const [d,h]=num(q.prompt);g=(Math.PI*d>h)===/^Once/.test(q.answer)&&(h<3*d||h>3.3*d)}}
      if(t==='part-way-round'){const c=q.diagram.config,O=c.points.O,a=c.points.A,b=c.points.B;let w=(Math.atan2(-(b[1]-O[1]),b[0]-O[0])-Math.atan2(-(a[1]-O[1]),a[0]-O[0]))*180/Math.PI;w=(w%360+360)%360;const v=num(q.prompt)[0];g=/^The marked/.test(q.prompt)?Math.abs(v*360/w-A[0])<A[0]*.01:Math.abs(v*w/360-A[0])<.1}
      if(t==='exact-curved-edge'){const L=P(q),T=q.diagram.config.texts.map(z=>num(z.text)[0]),e=ev(q.answer);let k;if(/track/.test(q.prompt)){const ys=L.map(p=>p[1]);k=T[0]/(Math.max(...ys)-Math.min(...ys))}else{const xs=L.map(p=>p[0]);k=T[0]/(Math.max(...xs)-Math.min(...xs))}g=/track/.test(q.prompt)?Math.abs(Math.PI*T[0]+2*T[1]-e)<1e-6:Math.abs(per(L)*k-e)<e*.006}
      if(t==='further-out'){const r=num(q.prompt)[0];g=Math.abs(2*Math.PI*r-A[0])<=.0501}
      if (q.mcDistractors && (new Set(q.mcDistractors).size < 3 || q.mcDistractors.includes(q.answer))) g = false;
      if (!g) { wrong++; if (process.env.DBG) console.log(q.prompt, q.answer); }
    }
    t(`length: ${t2}`, wrong === 0, `${L0.length} checked`);
  }
}

let ok = 0, tried = 0;
for (const q of [...rec, ...pct, ...pl, ...hl, ...hy, ...newOnes, ...linOnes, ...lenOnes].filter(q => q.marks === 1 && q.mcEligible !== false)) { tried++; const m = makeMultipleChoiceQuestion(q); if (m && m.choices.length === 4) ok++; else if (process.env.DBG) console.log(q.prompt, q.answer, q.mcDistractors); }
t("one-mark questions convert to multiple choice", ok === tried, `${ok}/${tried}`);
console.log(fail ? `\n✗ ${fail} check(s) failed` : "\n✓ all gap-fill checks passed");
process.exit(fail ? 1 : 0);
