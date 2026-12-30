/* The Stage 4 area bank (MA4-ARE-C-01). Every answer is worked out again here from what is printed on the
   question and on its picture, never from the bank's own numbers; every size in "Which one can't be right?"
   is turned into square metres; and no line of working says that two different numbers are equal.
   (30 December 2026: courtyard questions printed "35 ÷ 4 = 9 tiles", and a desk in m² was marked wrong.) */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const b = await import(base + "question-banks/area/index.js");
const { makeMultipleChoiceQuestion } = await import(base + "utils/multiple-choice.js");
const N = Number(process.argv[2]) || 400;
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? `: ${x}` : "")); if (!ok) fail++; };
const num = s => Number(String(s).replace(/(\d) (?=\d{3})/g, "$1").replace(/[^\d.]/g, ""));
const near = (a, c) => Math.abs(a - c) < 1e-6 * Math.max(1, Math.abs(c));
const IN_M2 = { "mm²": 1e-6, "cm²": 1e-4, "m²": 1, "ha": 1e4, "km²": 1e6 };
const m2 = s => { const m = /^([\d. ]+) (mm²|cm²|m²|ha|km²)$/.exec(s); return m ? num(m[1]) * IN_M2[m[2]] : NaN; };
/* the value of an answer: "49π cm²", "120 − 9π m²", "84 cm²", "$56.00" */
function value(a) {
  const s = String(a).replace(/ (mm|cm|m)²$/, "").replace(/^\((.*)\)$/, "$1").replace(/^\$/, "").trim();
  const p = x => x === "π" ? Math.PI : /π$/.test(x) ? num(x) * Math.PI : num(x);
  const m = /^(.+?) ([+−]) (.+)$/.exec(s);
  return m ? (m[2] === "+" ? p(m[1]) + p(m[3]) : p(m[1]) - p(m[3])) : p(s);
}
const D = q => q.diagram.config, L = (q, k) => num(D(q)[k]);
const shoelace = p => Math.abs(p.reduce((s, c, i) => { const d = p[(i + 1) % p.length]; return s + c[0] * d[1] - d[0] * c[1]; }, 0)) / 2;
const edge = (q, i) => num(D(q).edgeLabels[i].text), arrow = (q, i) => num(D(q).dimensionArrows[i].text), pt = (q, i) => num(D(q).pointLabels[i].text);
/* composite figures with their own points: the scale is read from one labelled side, and the area from the corners */
function fromCorners(q) {
  const c = D(q), P = c.points.map(p => [p.x, p.y]), poly = c.bowtie ? [P.slice(0, 3), P.slice(3)] : [P];
  const holes = (c.holes || []).map(h => h.map(p => [p.x, p.y]));
  return { px: poly.reduce((s, z) => s + shoelace(z), 0) - holes.reduce((s, z) => s + shoelace(z), 0), P };
}
const bad = {}, say = (k, x) => (bad[k] = bad[k] || []).push(x);
let made = 0;
const kinds = {};
for (const { id } of b.getAreaQuestionTypes()) for (const q of b.generateAreaQuestions({ count: N, allowedTypes: [id] })) {
  made++;
  const a = q.answer, u = /([a-zµ]+)²$/.exec(a), c = q.diagram ? D(q) : {}, T = c.diagramType, S = c.shape;
  let want = null;
  if (id === "choose-area-units") {
    const v = q.choices.map(m2), right = v.filter((x, i) => q.choices[i] !== a);
    if (v.some(Number.isNaN) || q.choices.length !== 4 || new Set(q.choices).size !== 4 || !q.choices.includes(a)) say("units: the choices", q.choices.join(" | "));
    if (!right.every(x => near(x, right[0])) || near(m2(a), right[0]) || !(m2(a) / right[0] >= 9 || right[0] / m2(a) >= 9)) say("units: only one can’t be right", q.choices.join(" | ") + " → " + a);
    continue;
  }
  if (id === "convert-area-units") { const m = /^Convert ([\d. ]+ \S+) to (\S+)\.$/.exec(q.prompt); if (!near(m2(m[1]), m2(a)) || !a.endsWith(" " + m[2])) say("converting", q.prompt + " → " + a); continue; }
  if (id === "true-false-area") { if (!/^(True|False)$/.test(a) || !q.working[0]) say("true or false", q.prompt); (kinds[id] = kinds[id] || new Set()).add(q.prompt); continue; }
  if (id === "error-spot-area") {
    const n = (/^A student wrote: {2}(.*) = [\d.]+ cm²/.exec(q.prompt)[1].match(/[\d.]+/g) || []).map(Number), w = num(/= ([\d.]+) cm²/.exec(q.prompt)[1]), p = q.prompt;
    want = /triangle/.test(p) ? n[0] * n[1] / 2 : /square with/.test(p) ? n[0] ** 2 : /two rectangles/.test(p) ? n[0] * n[1] + n[2] * n[3] : /cm rectangle/.test(p) ? n[0] * n[1] : /parallelogram/.test(p) ? n[0] * n[2] : /kite/.test(p) ? n[0] * n[1] / 2 : (n[0] + n[1]) / 2 * n[2];
    if (near(w, want)) say("spot the error: it wasn’t an error", p);
    if (q.choices.length !== 4 || new Set(q.choices).size !== 4 || !q.choices.includes(a) || q.choices.some(z => !(num(z) > 0))) say("spot the error: the choices", q.choices.join(" | "));
  }
  if (q.subparts) {
    const n = (q.prompt.match(/[\d.]+(?= m )/g) || []).map(Number), [x, y, z] = q.subparts, area = num(n[0] * n[1] + "");
    if (!near(num(x.answer), n[0] * n[1])) say("part (a)", q.prompt + x.answer);
    if (id === "area-coverage") { const k = num(/covers ([\d.]+) m²/.exec(y.prompt)[1]), l = Math.ceil(n[0] * n[1] / k - 1e-9); if (num(y.answer) !== l || num(z.answer) !== l * num(/\$(\d+)/.exec(z.prompt)[1])) say("paint", q.prompt + y.prompt + y.answer); }
    else { const s = num(/are ([\d.]+) m/.exec(y.prompt)[1]), k = Math.round(n[0] / s) * Math.round(n[1] / s); if (Math.abs(n[0] / s - Math.round(n[0] / s)) > 1e-9 || Math.abs(n[1] / s - Math.round(n[1] / s)) > 1e-9 || num(y.answer) !== k || num(z.answer) !== k * num(/\$(\d+)/.exec(z.prompt)[1])) say("pavers", q.prompt + y.prompt + y.answer); }
  }
  else if (id === "area-worded-problems") {
    const p = q.prompt, n = (p.match(/\d+(\.\d+)?/g) || []).map(Number);
    want = /perimeter of a square/.test(p) ? (n[0] / 4) ** 2 : /around the garden/.test(p) ? (n[0] + 2 * n[2]) * (n[1] + 2 * n[2]) - n[0] * n[1] : /doorway/.test(p) ? n[0] * n[1] - n[2] * n[3] : n[0] * n[1] * n[2];
    if (/long and/.test(p) && n[0] < n[1]) say("longer than it is long", p);
  }
  else if (id === "area-find-dimension") {
    const n = (q.prompt.match(/[\d.]+(?= (cm|m))/g) || []).map(Number); want = null;
    if (!near(num(a), (/triangle/.test(q.prompt) ? 2 : 1) * n[0] / n[1])) say("missing length", q.prompt + a);
  }
  else if (T === "rectangle") want = S === "square" ? L(q, "lengthLabel") ** 2 : L(q, "lengthLabel") * L(q, "widthLabel");
  else if (T === "triangle") want = L(q, "baseLabel") * L(q, "heightLabel") / 2;
  else if (T === "parallelogram") want = L(q, "baseLabel") * L(q, "heightLabel");
  else if (T === "trapezium") want = (L(q, "topLabel") + L(q, "bottomLabel")) / 2 * L(q, "heightLabel");
  else if (T === "rhombus" || T === "kite") want = L(q, "diagonalXLabel") * L(q, "diagonalYLabel") / 2;
  else if (T === "grid-count") want = S ? shoelace(S) : c.cols * c.rows;
  else if (T === "circle") want = Math.PI * (c.radius || c.diameter / 2) ** 2;
  else if (T === "sector") want = c.angle / 360 * Math.PI * c.radius ** 2;
  else if (T === "partial-circle") want = (S === "quadrant" ? 0.25 : 0.5) * Math.PI * c.radius ** 2;
  else if (T === "advanced-composite") want = (L(q, "trapeziumTopLabel") + L(q, "trapeziumBottomLabel")) / 2 * L(q, "trapeziumHeightLabel") + L(q, "trapeziumTopLabel") * L(q, "triangleHeightLabel") / 2;
  else if (T === "curved-composite") want = {
    "annulus": () => Math.PI * (L(q, "outerLabel") ** 2 - L(q, "innerLabel") ** 2), "square-minus-quadrant": () => L(q, "sideLabel") ** 2 * (1 - Math.PI / 4),
    "semicircle": () => Math.PI * (L(q, "diameterLabel") / 2) ** 2 / 2, "stadium": () => L(q, "lengthLabel") * L(q, "diameterLabel") + Math.PI * (L(q, "diameterLabel") / 2) ** 2,
    "rectangle-semicircle-cutout": () => L(q, "widthLabel") * L(q, "heightLabel") - Math.PI * (L(q, "notchLabel") / 2) ** 2, "rectangle-semicircle": () => L(q, "widthLabel") * L(q, "heightLabel") + Math.PI * (L(q, "heightLabel") / 2) ** 2 / 2 }[S]();
  else if (T === "composite-straight") {
    if (S === "l-shape") want = L(q, "bottomLabel") * L(q, "leftHeightLabel") + L(q, "notchWidthLabel") * L(q, "rightHeightLabel");
    else if (S === "rectangle-triangle") want = L(q, "baseLabel") * (L(q, "heightLabel") + L(q, "triangleHeightLabel") / 2);
    else {
      /* from the corners: how many units across and up the picture is, by what is printed */
      const { P } = fromCorners(q), n = P.length, E = c.edgeLabels || [], A = c.dimensionArrows || [], H = c.holes || [];
      const v = i => num(E[i].text), w = i => num(A[i].text), k = c.bowtie ? "bowtie" : H.length ? (H[0][0].x === H[0][3].x ? "frame" : "kite hole") : n === 4 ? "strip" : n === 7 ? "wide arrow" : n === 8 ? (E[2].edge[0] === 4 && E[2].edge[1] === 5 && P[4][1] === P[5][1] && P[3][1] === P[2][1] && P[2][1] > P[4][1] ? "U" : "T") : n === 6 ? "parallelogram" : A.some(z => z.vertical) ? "notch" : A.length && A[0].from.x === P[0][0] ? "rectangle and triangle" : "arrow";
      kinds[id] = kinds[id] || new Set(); kinds[id].add(k);
      want = { "bowtie": () => (w(0) + w(1)) * v(0) / 2, "frame": () => v(0) * v(1) - pt(q, 0) * pt(q, 1), "kite hole": () => v(0) * v(1) - pt(q, 0) * pt(q, 1) / 2, "strip": () => v(0) * (v(1) + v(2)) / 2, "wide arrow": () => v(0) * v(1) + w(0) * v(2) / 2,
        "U": () => v(0) * v(1) - v(2) * v(3), "T": () => v(0) * v(1) + v(2) * v(3), "parallelogram": () => v(0) * (w(0) + w(1)), "notch": () => v(0) * v(1) - v(0) * (Math.abs(A[0].to.y - Math.max(...P.map(z => z[1]))) < 1 ? w(0) : v(1) - w(0)) / 2, "rectangle and triangle": () => v(0) * v(1) + (w(0) - v(0)) * v(1) / 2, "arrow": () => v(0) * v(1) + w(0) * v(1) / 2 }[k]();
    }
  }
  if (want != null) {
    const about = /1 decimal place/.test(q.prompt);
    if (about ? num(a) !== Math.round(want * 10 + 1e-7) / 10 : Math.abs(value(a) - want) > 1e-6 * want) say("the answer", `${id} ${T || ""} ${S || ""}: ${a}, not ${want} | ${q.prompt.slice(0, 160)}`);
  }
  /* every "=" in the working: both sides worth the same */
  for (const line of [...q.working, ...(q.subparts || []).flatMap(s => s.working)]) {
    if (/[a-zA-Zθ²]\s*=|=\s*[½¼]?\s*[a-zA-Zθπ]|\d (mm|cm|m|ha|km)²? = /.test(line.replace(/^[A-Z][a-z -]* = /, "").replace(/^[AV] = /, ""))) continue;
    const parts = line.replace(/^[A-Z][A-Za-z -]*? = |^[Aa-z] = /, "").replace(/[.](?=\s|$).*/, "").replace(/, so .*/, "").replace(/ (mm|cm|m)²?( |$)/g, "$2").replace(/ (tiles|pavers|litres|columns|rows)/g, "").split(" = ");
    if (parts.length < 2) continue;
    const ev = s => { const z = s.replace(/\$/g, "").replace(/(\d) (?=\d{3})/g, "$1").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/½/g, "(1/2)").replace(/¼/g, "(1/4)").replace(/(\d)π/g, "$1*Math.PI").replace(/π/g, "Math.PI").replace(/(\d+(?:\.\d+)?)²/g, "($1**2)"); return /^[-\d.+*/() ]+$/.test(z.replace(/Math\.PI/g, "3")) ? Function("return " + z)() : null; };
    const v = parts.map(ev); if (v.some(x => x == null)) continue;
    if (v.some(x => Math.abs(x - v[0]) > 1e-6 * Math.max(1, Math.abs(v[0])))) say("an = between different numbers", `${id}: ${line}`);
  }
  for (const s of [q.prompt, String(a), ...q.working]) if (/undefined|NaN|\d\.\d{5}|  +(?!\S*Area)/.test(s.replace("wrote:  ", "")) ) say("a word or a number", `${id}: ${s}`);
  const r = q.mcEligible === false ? null : makeMultipleChoiceQuestion(q);
  if (r && (new Set(r.choices.map(String)).size !== 4 || !r.choices.includes(r.correctAnswer))) say("multiple choice", `${id}: ${JSON.stringify(r.choices)}`);
}
t(`${b.getAreaQuestionTypes().length} types, ${made} questions`, made === N * b.getAreaQuestionTypes().length);
t("every answer, worked out again from the print and the picture", !Object.keys(bad).length, Object.entries(bad).map(([k, v]) => `\n      ${k} (${v.length}): ${v[0]}`).join(""));
t("all 11 composite pictures with their own corners turn up", kinds["composite-rectangles-triangles"].size === 11, [...kinds["composite-rectangles-triangles"]].join(", "));
t("19 different true or false statements", kinds["true-false-area"].size === 19, String(kinds["true-false-area"].size));
process.exit(fail ? 1 : 0);
