/*
  Stage 5 harness — every Stage 5 bank, every type.

    node tools/stage5.mjs

  1. Lint: 60 questions per type; no "undefined", "NaN", "Infinity",
     "[object" or "null" leaking into prompt, answer, working, subparts or
     distractors; no distractor equal to the answer; diagrams name an engine.
  2. Re-derivations (independent of the banks' own working):
     - Polynomials: re-divide P(x) by (x − a) and compare Q and R.
     - Polynomials / solve-cubic: substitute each stated root.
     - Polynomials, the types of 2026-12-25: every answer is worked out again from
       the words (and the graphs) of the question: checkPoly.
     - Introduction to networks: degrees, pieces, walks and their names, crossings,
       faces and Königsberg are all worked out again from the picture: checkNet.
     - Probability: every fraction answer lies in [0, 1].
     - Circle geometry: every angle answer lies strictly between 0° and 180°.
     - Surface area / volume: every numeric answer is positive.
     - Linear relationships C: the stated general-form line passes through
       both given points.
*/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "question-banks/stage-5");
const banks = fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "index.js"))).sort();

let failures = 0; let total = 0;
const fail = (bank, type, msg, q) => { failures++; if (failures <= 60) console.log(`  ✗ ${bank}/${type}: ${msg}${q ? `\n      ${String(q.prompt).slice(0, 140)} => ${String(q.answer).slice(0, 100)}` : ""}`); };
// "undefined" is a real maths word (a vertical gradient, log of a negative);
// it is only a leak when glued to other symbols, as in "x = undefined°" or "3undefined".
const BAD = /NaN|Infinity|\[object|\bnull\b|[^\s(:,]undefined|undefined[^\s.,:;)?]/;
const MINUS = "−";
const toNum = s => Number(String(s).replace(new RegExp(MINUS, "g"), "-").replace(/\s/g, ""));
const fracVal = s => { const m = String(s).match(/^(−?)\[\[frac:(\d+):(\d+)\]\]$/); if (m) return (m[1] ? -1 : 1) * m[2] / m[3]; return toNum(s); };

function texts(q) {
  const out = [q.prompt, q.answer, ...(q.working || []), ...(q.mcDistractors || [])];
  (q.subparts || []).forEach(p => out.push(p.prompt, p.answer, ...(p.working || [])));
  if (q.table) q.table.rows.flat().forEach(c => out.push(c));
  return out.filter(v => v !== undefined && v !== "");
}

/* parse "ax + by + c = 0" in the bank's output format */
function parseGeneral(s) {
  const t = s.replace(/ = 0$/, "").replace(new RegExp(MINUS, "g"), "-").replace(/\s+/g, "");
  let a = 0, b = 0, c = 0;
  (t.match(/[+-]?[^+-]+/g) || []).forEach(term => {
    if (term.endsWith("x")) a = term === "x" || term === "+x" ? 1 : term === "-x" ? -1 : Number(term.slice(0, -1));
    else if (term.endsWith("y")) b = term === "y" || term === "+y" ? 1 : term === "-y" ? -1 : Number(term.slice(0, -1));
    else c = Number(term);
  });
  return { a, b, c };
}
const parsePoly = s => {
  const t = s.replace(new RegExp(MINUS, "g"), "-").replace(/\s+/g, "").replace(/³/g, "^3").replace(/²/g, "^2");
  const coef = {};
  (t.match(/[+-]?[^+-]+/g) || []).forEach(term => {
    const m = term.match(/^([+-]?\d*)x(\^(\d))?$/);
    if (m) { const k = m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : Number(m[1]); coef[m[2] ? Number(m[3]) : 1] = k; }
    else coef[0] = Number(term);
  });
  const deg = Math.max(...Object.keys(coef).map(Number));
  return Array.from({ length: deg + 1 }, (_, i) => coef[deg - i] || 0);
};
/* y = k f(a(x − b)) + c read back from the words of the question, and the answer worked out again from it */
const half = t => (t === "½" ? 0.5 : t === "−½" ? -0.5 : toNum(t));
function readMove(t) {
  const m = t.match(/(−?\d*½?)f\((−?\d*½?)x(?: ([+−]) (\d+))?\)(?: ([+−]) (\d+))?$/); if (!m) return null;
  const one = v => (v === "" ? 1 : v === "−" ? -1 : half(v));
  return { k: one(m[1]), a: one(m[2]), h: m[3] ? (m[3] === "+" ? 1 : -1) * Number(m[4]) : 0, c: m[5] ? (m[5] === "+" ? 1 : -1) * Number(m[6]) : 0 };   // y = k f(a x + h) + c
}
function checkMove(id, q) {
  const pts = s => [...String(s).matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map(m => [toNum(m[1]), toNum(m[2])]);
  const V = readMove(String(id === "rule-from-moved-graph" ? q.answer : q.prompt).replace(/[.?]$/, "")); if (!V) return "the rule could not be read";
  const on = (P, Q) => V.a * Q[0] + V.h === P[0] && Math.abs(V.k * P[1] + V.c - Q[1]) < 1e-9;
  if (id === "move-a-point") { const P = pts(q.prompt)[0], Q = pts(q.answer)[0]; if (!on(P, Q)) return "the point is not on the new graph"; if (q.mcDistractors.length < 2 || q.mcDistractors.some(d => on(P, pts(d)[0]))) return "a distractor is right, or there are too few"; }
  if (id === "rule-from-moved-graph") { const [S, T] = q.diagram.config.polylines.map(p => p.pts); if (!S.every(P => T.some(Q => on(P, Q)))) return "the rule does not take the dashed graph to the solid one"; for (const d of q.mcDistractors) { const W = readMove(d); if (S.every(P => T.some(Q => W.a * Q[0] + W.h === P[0] && Math.abs(W.k * P[1] + W.c - Q[1]) < 1e-9))) return `the distractor ${d} fits as well`; } }
  if (id === "sketch-moved-graph") { const S = q.diagram.config.polylines[0].pts, T = pts(q.answer); if (!S.every((P, i) => on(P, T[i]))) return "a corner is in the wrong place"; }
  if (id === "domain-range-after-move") {
    const I = s => [...String(s).matchAll(/(−?[\d.½]+) ≤ [xy] ≤ (−?[\d.½]+)/g)].map(m => [half(m[1]), half(m[2])]), [D, R] = I(q.prompt), [E, F] = I(q.answer), so = (a, b) => a < b ? [a, b] : [b, a];
    const d = so((D[0] - V.h) / V.a, (D[1] - V.h) / V.a), r = so(V.k * R[0] + V.c, V.k * R[1] + V.c); if (d[0] !== E[0] || d[1] !== E[1] || r[0] !== F[0] || r[1] !== F[1]) return `expected ${d} and ${r}`;
  }
  if (id === "describe-transformation") {
    const A = String(q.answer).toLowerCase(), want = []; if (V.h && V.a === 1) want.push(`${Math.abs(V.h)} unit${Math.abs(V.h) === 1 ? "" : "s"} to the ${V.h < 0 ? "right" : "left"}`); if (V.c) want.push(`${Math.abs(V.c)} unit${Math.abs(V.c) === 1 ? "" : "s"} ${V.c > 0 ? "up" : "down"}`); if (V.k !== 1) want.push(V.k === -1 ? "x-axis" : `every y-value is multiplied by ${V.k === 0.5 ? "½" : V.k}`); if (V.a !== 1) want.push(V.a === -1 ? "y-axis" : V.a > 1 ? `every x-value is divided by ${V.a}` : `every x-value is multiplied by ${1 / V.a}`);
    if (!want.length || want.some(w => !A.includes(w))) return `expected ${want}`; if (q.mcDistractors.length < 2) return "too few distractors";
  }
  return "";
}
const evalPoly = (c, x) => c.reduce((a, k) => a * x + k, 0);
/* polynomials: any expression in x, read from its words as something that can be worked out */
const SUPS = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5 };
function exprOf(t) {
  let e = String(t).replace(/\[\[sup:([^\]]+)\]\]/g, "**($1)").replace(new RegExp(MINUS, "g"), "-").replace(/½/g, "(0.5)").replace(/[⁰¹²³⁴⁵]/g, c => `**${SUPS[c]}`).replace(/\s+/g, "").replace(/(\d|\)|x)(?=\(|x)/g, "$1*").replace(/\*\*(\d)\*?(?=[(x])/g, "**$1*");
  e = e.replace(/(^|[(+\-*/])-(?=[x(])/g, "$1(-1)*"); return x => { const v = Function("x", `return ${e}`)(x); return v; };
}
const XS = [-3.7, -2, -1.3, -0.5, 0, 0.4, 1, 1.9, 2.6, 4.1]; const sameF = (f, g) => XS.every(x => Math.abs(f(x) - g(x)) < 1e-6 * (1 + Math.abs(f(x))));
const zeroesIn = f => { const out = []; for (let k = -40; k <= 40; k++) if (Math.abs(f(k)) < 1e-9) out.push(k); return out; };
const orderAt = (f, r) => Math.round(Math.log10(Math.abs(f(r + 0.001) / f(r + 0.0001))));
const degOf = f => Math.round(Math.log10(Math.abs(f(1e6) / f(1e5)))); const listOf = s => (String(s).match(/−?\d+/g) || []).map(toNum).sort((a, b) => a - b).join();
const DO = ["", "crosses the x-axis", "touches the x-axis", "bends as it crosses"], KIND = ["", "single", "double", "triple"];
function curveF(c) { return x => (c.roots ? (c.a ?? 1) * c.roots.reduce((p, r) => p * (x - r), 1) : c.coeffs.reduce((p, k) => p * x + k, 0)); }
function changed(t, f) { const m = String(t).match(/y = (−|2|½)?P\((−)?x\)(?: ([+−]) (\d+))?[.?]$/); if (!m) return null; const k = m[1] === "−" ? -1 : m[1] === "½" ? 0.5 : Number(m[1] || 1), s = m[2] ? -1 : 1, c = m[3] ? (m[3] === "+" ? 1 : -1) * Number(m[4]) : 0; return x => k * f(s * x) + c; }
const endsOf = f => `${f(-1e4) > 0 ? "up" : "down"} on the left, ${f(1e4) > 0 ? "up" : "down"} on the right`;
function checkPoly(id, q) {
  const P = String(q.prompt), A = String(q.answer), pOf = (re = /P\(x\) = (.*?)(?:\.(?: |$)| by | fully| could)/) => exprOf(P.match(re)[1]), sub = q.subparts || [];
  if (id === "is-it-a-polynomial") { const e = P.match(/^Is (.*) a polynomial/)[1], no = /√x|\[\[sup:(x|−1|½)\]\]|\[\[algfrac:[^:]+:[^\]]*x/.test(e); if (/^No/.test(A) !== no) return "wrong verdict"; if (q.mcDistractors.length < 3) return "too few distractors"; return /\[\[frac:[^\]]*x/.test(e) ? "an algebraic fraction needs [[algfrac:…]]" : ""; }
  if (id === "parts-of-a-division") {
    if (/^Divide/.test(P)) { const [N, D] = P.match(/\d+/g).map(Number), m = A.match(/^(\d+) = (\d+) × (\d+) \+ (\d+)$/).slice(1).map(Number); return m[0] === N && m[1] === D && m[2] === Math.floor(N / D) && m[3] === N % D ? "" : "wrong division"; }
    const m = P.match(/^(.*?) = \((.*?)\)\((.*?)\)(?: ([+−]) (\d+))?\. When (.*?) is divided by (.*?),/), R = m[5] ? (m[4] === "+" ? 1 : -1) * Number(m[5]) : 0; const [N, D, Qx] = [m[1], m[2], m[3]].map(exprOf); if (m[1] !== m[6] || m[2] !== m[7]) return "two different divisions"; if (!sameF(N, x => D(x) * Qx(x) + R)) return "the line is not true"; return sub[0].answer === m[3] && toNum(sub[1].answer) === R ? "" : "wrong part";
  }
  if (id === "divide-by-ax-b") { const m = P.match(/P\(x\) = (.*?) by \((.*?)\)/), a = A.match(/^Q\(x\) = (.*?), R = (−?\d+): P\(x\) = (.*)$/), N = exprOf(m[1]), D = exprOf(m[2]), Qx = exprOf(a[1]); return sameF(N, x => D(x) * Qx(x) + toNum(a[2])) && sameF(N, exprOf(a[3])) ? "" : "P(x) ≠ D(x)Q(x) + R"; }
  if (id === "factorise-quartic") { const f = pOf(), g = A.replace("P(x) = ", ""); if (!sameF(f, exprOf(g))) return "not the same polynomial"; if (/x² − /.test(g)) return "not fully factorised"; return q.mcDistractors.some(d => sameF(f, exprOf(d.replace("P(x) = ", "")))) ? "a distractor is right" : ""; }
  if (id === "solve-quartic") { const f = exprOf(P.match(/^Solve (.*) = 0\.$/)[1]); return zeroesIn(f).join() === listOf(A) && zeroesIn(f).reduce((s, r) => s + orderAt(f, r), 0) === 4 ? "" : "wrong solutions"; }
  if (id === "number-of-zeroes") { if (/greatest/.test(P)) return degOf(pOf()) === Number(A) ? "" : "wrong degree"; const f = pOf(), m = A.match(/\d+/g).map(Number); return degOf(f) === m[0] && zeroesIn(f).length === m[1] ? "" : "wrong degree or number of zeroes"; }
  if (id === "zeroes-and-roots") { const z = listOf(P.match(/the roots (.*?)\. /)[1]), f = exprOf(sub[1].answer.replace("P(x) = ", "")); return listOf(sub[0].answer) === z && zeroesIn(f).join() === z && degOf(f) === 3 && f(1e4) > 0.9e12 && f(1e4) < 1.1e12 && listOf(sub[2].answer.replace(/, 0\)/g, ")")) === z ? "" : "zeroes, roots and factors do not match"; }
  if (id === "root-multiplicity") { const f = pOf(), Z = zeroesIn(f); return Z.length === sub.length && Z.every((r, i) => sub[i].prompt === `x = ${String(r).replace("-", MINUS)}` && sub[i].answer.includes(KIND[orderAt(f, r)]) && sub[i].answer.includes(DO[orderAt(f, r)])) ? "" : "wrong root"; }
  if (id === "end-behaviour") { const f = exprOf(P.match(/y = (.*) do\?$/)[1]); return A.toLowerCase() === endsOf(f) && q.mcDistractors.length === 3 ? "" : "wrong ends"; }
  if (id === "sketch-by-factorising") { const f = pOf(), m = A.match(/^P\(x\) = (.*?); x-intercepts ([^;(]*)(?: \((.*?)\))?; y-intercept (−?\d+); (.*)\.$/), Z = zeroesIn(f); if (!sameF(f, exprOf(m[1])) || Z.join() !== listOf(m[2]) || toNum(m[4]) !== f(0) || m[5] !== endsOf(f)) return "wrong sketch"; const sp = Z.filter(r => orderAt(f, r) > 1).map(r => `${orderAt(f, r) === 2 ? "touches" : "bends as it crosses"} at x = ${String(r).replace("-", MINUS)}`).join(", "); return (m[3] || "") === sp ? "" : "wrong at a zero"; }
  if (id === "polynomial-from-touching-graph") { const f = curveF(q.diagram.config.curves[0]), y = q.diagram.config.points[0]; if (!sameF(f, exprOf(A.replace("P(x) = ", ""))) || y.y !== f(0) || degOf(f) !== Number(P.match(/degree (\d)/)[1])) return "the equation is not the graph's"; return q.mcDistractors.length < 2 || q.mcDistractors.some(d => sameF(f, exprOf(d.replace("P(x) = ", "")))) ? "distractors" : ""; }
  if (id === "zeroes-after-change") { const z = listOf(P).split(",").map(Number); for (const s of sub.slice(0, 2)) { const want = (/\(−x\)/.test(s.prompt) ? z.map(v => -v || 0) : z).sort((a, b) => a - b).join(); if (listOf(s.answer) !== want) return `expected ${want}`; } const c = sub[2].prompt.match(/P\(x\) ([+−]) (\d+)/); return sub[2].answer.includes(`is ${c[1] === "−" ? MINUS : ""}${c[2]} at each`) ? "" : "wrong reason"; }
  if (id === "which-changed-polynomial") { const L = q.diagram.config.panels, g = changed(P, curveF(L[0].curves[0])), hit = L.filter(p => sameF(curveF(p.curves[1]), g)).map(p => p.label); return hit.join() === A ? "" : `the right graphs are ${hit}`; }
  if (id === "sketch-changed-polynomial") { const g = changed(P, curveF(q.diagram.config.curves[0])), m = A.match(/^Zeroes (.*?); y-intercept (−?\d+)\./); return zeroesIn(g).join() === listOf(m[1]) && toNum(m[2]) === (g(0) || 0) ? "" : "wrong zeroes or y-intercept"; }
  return null;
}

/* logarithms (2026-12-25): the new types, worked out again from their words */
const SUBD = { "₀": 0, "₁": 1, "₂": 2, "₃": 3, "₄": 4, "₅": 5, "₆": 6, "₇": 7, "₈": 8, "₉": 9 }, SUPD = { ...SUPS, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9, "⁻": "-" };
const frVal = t => { t = String(t).replace(/−/g, "-").replace(/(\d) (?=\d{3})/g, "$1").replace(/[()]/g, "").trim(); let m; if ((m = t.match(/^(-?)\[\[frac:(\d+):(\d+)\]\]$/))) return (m[1] ? -1 : 1) * m[2] / m[3]; if ((m = t.match(/^(\d+)\/(\d+)$/))) return m[1] / m[2]; if ((m = t.match(/^√(\d+)$/))) return Math.sqrt(m[1]); if ((m = t.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/))) return Number(m[1]) ** Number([...m[2]].map(c => SUPD[c]).join("")); return Number(t); };
function logOf(t) { const m = String(t).match(/log(?:\[\[sub:([^\]]+)\]\]|([₀-₉]+)) (.+)$/); return m ? { b: m[1] ? frVal(m[1]) : Number([...m[2]].map(c => SUBD[c]).join("")), x: m[3] } : null; }
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
function checkLog(id, q) {
  const P = String(q.prompt), A = String(q.answer), D = q.mcDistractors || [], few = n => (D.length < n ? "too few distractors" : "");
  if (id === "log-has-a-value") { const L = logOf(P.match(/(log.*?)(?: have a value| to give)/)[1]), x = frVal(L.x), v = Math.log(x) / Math.log(L.b), yes = x > 0 && L.b !== 1; if (/^Yes/.test(A) !== yes) return "wrong verdict"; if (yes && !near(v, toNum(A.match(/It is (−?\d+)/)[1]))) return "wrong value"; return few(3); }
  if (id === "log-between-integers") { const L = logOf(P.match(/that (log.*?) is between/)[1]), v = Math.log(frVal(L.x)) / Math.log(L.b), [a, b] = A.split(" and ").map(toNum); return a < v && v < b && b === a + 1 ? few(3) : `${v} is not between ${A}`; }
  if (id === "log-base-below-one") { const L = logOf(P.match(/Evaluate (.*)\.$/)[1]); return L.b < 1 && near(Math.log(frVal(L.x)) / Math.log(L.b), toNum(A)) ? few(2) : "wrong value"; }
  if (id === "log-results") { const body = P.match(/(?:Simplify|find) (.*)\.$/)[1].replace(/ₐ/g, "₇").replace(/algfrac/g, "frac").replace(/a(?!c:)/g, "7"); const u = body.match(/^(\d+)\[\[sup:(.*)\]\]$/); let v; if (u) { const L = logOf(u[2]); v = Number(u[1]) ** (Math.log(frVal(L.x)) / Math.log(L.b)); } else { const L = logOf(body); v = Math.log(frVal(L.x)) / Math.log(L.b); } return near(v, frVal(A)) ? few(2) : `expected ${v}`; }
  if (id === "log-equation-with-laws") { const x = toNum(A.match(/= (.*)$/)[1]), side = t => { let sum = 0, sg = 1; for (const k of t.split(/ (?=[+−] )/)) { let u = k; if (/^[+−] /.test(u)) { sg = u[0] === "+" ? 1 : -1; u = u.slice(2); } else sg = 1; const m = u.match(/^(\d+) ?(log.*)$/), c = m ? Number(m[1]) : 1, L = logOf(m ? m[2] : u); sum += sg * (L ? c * Math.log(L.x === "x" ? x : frVal(L.x)) / Math.log(L.b) : frVal(u)); } return sum; }; const [l, r] = P.match(/^Solve (.*)\.$/)[1].split(" = "); return near(side(l), side(r)) ? few(2) : "x does not fit"; }
  if (id === "exponential-log-points") { const [p, r] = [P, A].map(t => t.match(/\((−?[\d.]+), (−?[\d.]+)\)/).slice(1).map(toNum)); if (p[0] !== r[1] || p[1] !== r[0]) return "not the swapped point"; const m = P.match(/y = (\d+)ˣ/), pow = P.indexOf("ˣ") < P.indexOf("Which"), [e, n] = pow ? p : r; return near(Number(m[1]) ** e, n) ? few(2) : "the point is not on the graph"; }
  if (id === "log-increasing-decreasing") { const L = logOf(P.match(/y = (log.*? x)/)[1]); return /^Decreasing/.test(A) === (L.b < 1) && A.includes(L.b < 1 ? "between 0 and 1" : "more than 1") ? few(3) : "wrong way"; }
  if (id === "log-base-from-graph") { const a = Number(A.replace("a = ", "")), { curves: [c], points: [p] } = q.diagram.config; return c.base === a && near(p.x, a ** p.y) && p.x < q.diagram.config.xMax && Math.abs(p.y) < q.diagram.config.yMax ? few(2) : "wrong base"; }
  if (id === "log-scales") {
    const n = t => Number(String(t).replace(/(\d) (?=\d{3})/g, "$1")), last = P.replace(/^.*?(?:distance|intense|acidic|by 10|1 cm)\. /, ""), N = (last.match(/\d[\d ]*(?:\.\d+)?/g) || []).map(t => n(t.trim()));
    if (/magnitude \d+ as at/.test(P)) return n(A.replace(" times", "")) === 10 ** (N[0] - N[1]) ? few(2) : "wrong";
    if (/dB as a sound of/.test(P)) return n(A.replace(" times", "")) === 10 ** ((N[0] - N[1]) / 10) ? few(2) : "wrong";
    if (/pH of/.test(P)) return n(A.replace(" times", "")) === 10 ** (N[1] - N[0]) ? few(2) : "wrong";
    if (/What is its magnitude/.test(P)) return near(Number(A), N[0] + Math.log10(N[1]), 1e-6) ? few(2) : "wrong";
    if (/How many decibels/.test(P)) return parseFloat(A) === Math.round(N[0] + 10 * Math.log10(/twice/.test(P) ? 2 : N[1])) ? few(2) : "wrong";
    if (/halfway/.test(P)) return near(n(A.replace("≈ ", "")), Math.sqrt(N[0] * N[1]), 0.0500001) ? few(1) : "wrong";
    return near(parseFloat(A), Math.log10(N[0]), 0.0500001) ? few(2) : "wrong";
  }
  return "";
}

/* networks (2026-12-25): every answer worked out again from the picture or the words, with none of the bank's own code */
const netOf = d => { const g = d.config.graph || d.config; return { V: g.nodes.map(n => n.id), P: Object.fromEntries(g.nodes.map(n => [n.id, [n.x, n.y]])), E: g.edges.map(e => [e.from, e.to, e.label]) }; };
const vDeg = G => Object.fromEntries(G.V.map(v => [v, G.E.reduce((s, e) => s + (e[0] === v) + (e[1] === v), 0)]));
const pieces = G => { const r = Object.fromEntries(G.V.map(v => [v, v])), f = v => (r[v] === v ? v : f(r[v])); G.E.forEach(([a, b]) => { r[f(a)] = f(b); }); return new Set(G.V.map(f)).size; };
const same2 = (a, b) => [...a].sort().join() === [...b].sort().join(), pairs = t => [...String(t).matchAll(/\b([A-H])–([A-H])\b/g)].map(m => [m[1], m[2]].sort().join("")), eKeys = G => G.E.map(e => [e[0], e[1]].sort().join("")).sort();
const crossings = G => { let k = 0; const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); G.E.forEach((e, i) => G.E.slice(0, i).forEach(f => { if (new Set([e[0], e[1], f[0], f[1]]).size < 4) return; const [a, b, c, d] = [e[0], e[1], f[0], f[1]].map(v => G.P[v]); if (o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b)) k++; })); return k; };
/* a walk by its letters: the edges it uses, one of them each time, a double edge counted once for each copy */
function walkOf(G, W) { const left = {}, all = {}; eKeys(G).forEach(k => { all[k] = left[k] = (left[k] || 0) + 1; }); let twice = false; for (let i = 1; i < W.length; i++) { const k = [W[i - 1], W[i]].sort().join(""); if (!all[k]) return null; if (--left[k] < 0) twice = true; } const closed = W[0] === W[W.length - 1], inside = closed ? W.slice(0, -1) : W, again = new Set(inside).size < inside.length; return { closed, again, twice, every: Object.values(left).every(x => x === 0) && !twice, name: twice ? "walk" : closed ? (again ? "circuit" : "cycle") : again ? "trail" : "path" }; }
const KON = drop => { const B = [["A", "B"], ["A", "B"], ["A", "C"], ["A", "C"], ["A", "D"], ["B", "D"], ["C", "D"]]; return { V: ["A", "B", "C", "D"], E: drop ? B.filter((e, i) => i !== B.findIndex(x => x.join("") === drop)) : B }; };
const oddOf = G => { const d = vDeg(G); return G.V.filter(v => d[v] % 2); }, wordNo = { two: 2, three: 3, four: 4, five: 5, six: 6 };
/* Probability B: the answer worked out again from the words and the table */
function checkProbB(id, q) {
  const P = q.prompt, N = P.replace(/,(?=\d{3})/g, "").match(/\d+(?=%)|\b\d+\b/g)?.map(Number) || [], g = (a, b) => (b ? g(b, a % b) : a);
  const fr = (n, d) => (n === 0 ? "0" : n === d ? "1" : `[[frac:${n / g(n, d)}:${d / g(n, d)}]]`), ids = n => Array.from({ length: n }, (_, i) => i + 1);
  const rule = t => { let m; t = t.toLowerCase();
    if ((m = /multiples? of (\d+)/.exec(t))) return n => n % +m[1] === 0; if ((m = /factors? of (\d+)/.exec(t))) return n => +m[1] % n === 0;
    if (/even/.test(t)) return n => n % 2 === 0; if (/odd/.test(t)) return n => n % 2 === 1; if (/square/.test(t)) return n => [1, 4, 9, 16, 25, 36].includes(n);
    if (/prime/.test(t)) return n => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31].includes(n); throw new Error("no rule: " + t); };
  const same = (a, b, w) => (String(a) === String(b) ? "" : `${w || "answer"} ${a}, worked out again ${b}`);
  if (id === "sort-venn") { const m = /^(.+?) only: (.+?); both: (.+?); (.+?) only: (.+?); outside both circles: (.+)$/.exec(q.answer), A = rule(m[1]), B = rule(m[4]), n = +/1 to (\d+)/.exec(P)[1], L = f => ids(n).filter(f).join(", ") || "none";
    return same(m[2], L(k => A(k) && !B(k))) || same(m[3], L(k => A(k) && B(k))) || same(m[5], L(k => !A(k) && B(k))) || same(m[6], L(k => !A(k) && !B(k))) || same(q.diagram.config.sets.join(), m[1] + "," + m[4]) || same(q.answerDiagram.config.counts.AB, m[3]); }
  if (id === "list-set") { const m = /1 to (\d+)\. A is the set of (.+?), and B is the set of (.+?)\. (List the numbers|How many numbers are) in (.+?)[.?]$/.exec(P), a = rule(m[2]), b = rule(m[3]);
    const F = { "A ∩ B": k => a(k) && b(k), "A ∪ B": k => a(k) || b(k), "A ∩ B′": k => a(k) && !b(k), "A′ ∩ B": k => !a(k) && b(k), "(A ∪ B)′": k => !(a(k) || b(k)), "A′": k => !a(k), "B′": k => !b(k) }[m[5]], L = ids(+m[1]).filter(F); return same(q.answer, m[4][0] === "L" ? L.join(", ") : L.length); }
  if (id === "or-from-list") { const m = /1 to (\d+),.*number is (.+) or (.+)\.$/.exec(P), a = rule(m[2]), b = rule(m[3]); return same(q.answer, fr(ids(+m[1]).filter(k => a(k) || b(k)).length, +m[1])); }
  if (id === "or-words") { const c = q.diagram.config.counts, k = /but not both|exactly/.test(P) ? c.A + c.B : /at most/.test(P) ? c.A + c.B + c.none : /or both|at least/.test(P) ? c.A + c.B + c.AB : -1, T = c.A + c.B + c.AB + c.none; return same(q.answer, /How many/.test(P) ? k : fr(k, T)); }
  if (id === "fewest-most") { const [T, a, b] = N, ok = ids(T + 1).map(k => k - 1).filter(k => k <= a && k <= b && a + b - k <= T); return same(q.subparts[0].answer, ok[0]) || same(q.subparts[1].answer, ok[ok.length - 1]); }
  if (id === "percent-of-percent") return same(q.answer, /of all the/.test(P) ? `${N[0] * N[1] / 100}%` : `${N[1] * 100 / N[0]}%`);
  if (id === "small-share") { const p = N[1] / 100, f = N[2] / 100, h = N[3] / 100; return same(q.answer, fr(Math.round(1000 * p * f), Math.round(1000 * p * f + 1000 * (1 - p) * h))); }
  if (["show-not-valid", "knowing-changes", "conditional-table"].includes(id)) { const [, [, a, b, r1], [, c, d, r2], [, c1, c2, T]] = q.table.rows.map(r => r.map((x, i) => (i ? +x : x)));
    if (a + b !== r1 || c + d !== r2 || a + c !== c1 || b + d !== c2 || r1 + r2 !== T) return "the table doesn’t add up";
    if (id === "show-not-valid") return !(2 * a > c1 && 2 * a < r1) ? "the claim isn’t wrong" : same(q.answer.match(/\d+/g).join(), [r1, a].join());
    if (id === "knowing-changes") { const x = c1 / T, y = a / r1, w = Math.abs(x - y) < 1e-9 ? `It stays the same: ${fr(c1, T)} both times` : `It goes ${y > x ? "up" : "down"}: from ${fr(c1, T)} to ${fr(a, r1)}`; return same(q.answer, w); }
    return same(q.answer, /passed, given that they studied/.test(P) ? fr(a, r1) : /studied, given that they passed/.test(P) ? fr(a, c1) : fr(d, r2)); }
  if (id === "say-another-way") { // who counts, and who of them: the same two in the question and the answer, the other way round in the first wrong choice
    const V = [[/drums/, /chess/], [/whistle/, /juggle/], [/big wheel/, /popcorn/], [/prize/, /cap/], [/tent/, /map/]].find(v => v.every(r => r.test(P)));
    const who = t => { const i = V.map(r => t.search(r)); const first = i[0] < i[1] ? 0 : 1; return /% of the/.test(t) || /^(If|Knowing)/.test(t) ? first : 1 - first; }; // "of", "if", "knowing that" name the group first; "given that" names it second
    const no = /doesn’t|can’t|didn’t/; return who(P.split(". ")[0]) !== who(q.answer) || no.test(q.answer) ? "the answer is about a different group" : who(q.mcDistractors[0]) === who(q.answer) ? "the first wrong choice says the same thing" : ""; }
  return "";
}
function checkNet(id, q) {
  const P = String(q.prompt), A = String(q.answer), S = q.subparts || [], N = (P.match(/\d+/g) || []).map(Number), pair = q.diagram && q.diagram.config.graphs ? q.diagram.config.graphs.map(g => netOf({ config: g })) : null, G = q.diagram && !pair && q.diagram.config.diagramType !== "konigsberg" ? netOf(q.diagram) : null, d = G ? vDeg(G) : null, few = (q.mcDistractors || []).length === 1 ? "only one distractor" : "";
  if (q.choices && q.choices.filter(c => c === q.answer).length !== 1) return "the answer is not one of the choices";
  if (q.answerDiagram && G && /crossing|cross\.”|Take out/.test(P)) { const H = netOf(q.answerDiagram), out = pairs((P.match(/Take out the edge (.–.)/) || [])[1]); if (crossings(H)) return "the finished drawing still has a crossing"; if (!same2(eKeys(H), eKeys(G).filter(k => !out.includes(k)))) return "the finished drawing is another graph"; }
  if (id === "vertices-edges-degree") {
    if (/degree of vertex/.test(P)) return d[P.match(/vertex ([A-H])/)[1]] === Number(A) ? few : "wrong degree";
    if (/odd degree/.test(P)) return same2(A.match(/\b[A-H]\b/g) || [], G.V.filter(v => d[v] % 2)) ? few : "wrong odd vertices";
    if (/every vertex/.test(P)) return G.V.every(v => A.includes(`${v} ${d[v]}`)) && A.includes(`${G.E.length} edges`) ? few : "wrong degrees";
    return A === `${G.V.length} vertices and ${G.E.length} edges` ? few : "wrong count"; }
  if (id === "sum-of-degrees") { const s = N.reduce((a, b) => a + b, 0); return /Is it possible/.test(P) ? /^No/.test(A) === (s % 2 === 1) ? few : "wrong verdict" : Number(A) === s / 2 ? few : "wrong number of edges"; }
  if (id === "network-from-table") { const [h, ...r] = q.table.rows; return h.length === r.length + 1 && r.every((row, i) => row[0] === h[i + 1] && row.slice(1).every((c, j) => c === r[j][i + 1]) && A.includes(`${row[0]}: ${row.slice(1).filter(c => /\d/.test(String(c))).length}`)) ? few : "wrong degrees from the table"; }
  if (id === "same-graph-different-drawings") { const [a, b] = pair, eq = same2(eKeys(a), eKeys(b)), D = pair.map(g => Object.values(vDeg(g)).sort((x, y) => y - x).join(", "));
    if (/Use the degrees/.test(P)) return D[0] !== D[1] && A.includes(D[0]) && A.includes(D[1]) && /^No/.test(A) ? few : "the degrees don't tell them apart";
    if (/^No/.test(A)) { const [x, y] = pairs(A); return !eq && eKeys(a).includes(x) && !eKeys(b).includes(x) && eKeys(b).includes(y) && !eKeys(a).includes(y) ? few : "wrong reason"; } return eq && same2(pairs(A), eKeys(a)) ? few : "not the same graph"; }
  if (id === "planar-and-non-planar") {
    if (!G) return few; const k5 = G.V.length === 5 && G.E.length === 10, k33 = G.V.length === 6 && G.E.length === 9 && G.V.every(v => d[v] === 3) && !G.E.some(e => G.V.some(v => eKeys(G).includes([e[0], v].sort().join("")) && eKeys(G).includes([e[1], v].sort().join(""))));
    if (/^No, it is non-planar/.test(A) || /is non-planar\. Take out/.test(P)) return k5 || k33 ? few : "not one that can never be drawn"; if (!q.answerDiagram) return "says planar and doesn't show it"; const k = P.match(/has (\d+) crossing/); return !crossings(G) || (k && Number(k[1]) !== crossings(G)) ? "wrong number of crossings" : few; }
  if (id === "faces-and-euler-formula") {
    if (G) { const v = G.V.length, e = G.E.length, f = 2 - v + e; if (pieces(G) !== 1 || crossings(G)) return "not a plane drawing in one piece"; return /How many faces/.test(P) ? Number(A) === f ? few : "wrong faces" : A.startsWith(`v = ${v}, e = ${e}, f = ${f},`) ? few : "wrong v, e, f"; }
    const n = parseInt(A, 10); let v, e, f; if (/^Could/.test(P)) { [v, e, f] = N; return /^Yes/.test(A) === (v - e + f === 2) && e >= v - 1 ? few : "wrong verdict"; }
    if (/every vertex has degree/.test(P)) { v = N[0]; e = v * N[1] / 2; f = n; } else if (/number of vertices\.$/.test(P)) { [f, e] = N; v = n; } else if (/number of faces\.$/.test(P)) { [v, e] = N; f = n; } else { [v, f] = N; e = n; } return v - e + f === 2 && e >= v - 1 && e <= 3 * v - 6 ? few : "Euler's formula fails"; }
  if (id === "connected-walk-trail-path-cycle") {
    if (/Which of these graphs is connected/.test(P)) { const c = pair.map(pieces); return c[Number(A[6]) - 1] === 1 && c[Number(A.match(/Graph (\d) is in/)[1]) - 1] === 2 ? few : "wrong graph"; }
    if (/breaks it/.test(P)) { const br = G.E.filter((e, i) => pieces({ V: G.V, E: G.E.filter((x, j) => j !== i) }) > 1); return br.length === 1 && pairs(A)[0] === [br[0][0], br[0][1]].sort().join("") ? few : "wrong edge"; }
    if (/someone goes/.test(P)) { const w = walkOf(G, P.match(/goes ((?:[A-H], )+[A-H])/)[1].split(", ")); return w && A.toLowerCase().startsWith(w.name) ? few : "wrong name"; }
    if (/Give each of these walks/.test(P)) return S.every(p => { const w = walkOf(G, p.prompt.split(", ")); return w && w.name === p.answer; }) ? few : "wrong name";
    if (/Use the letters/.test(P)) return S.every(p => { const w = walkOf(G, p.answer.match(/(?:[A-H], )+[A-H]/)[0].split(", ")), ends = p.prompt.match(/from ([A-H]) to ([A-H])/), V = p.answer.match(/(?:[A-H], )+[A-H]/)[0]; return w && (ends ? w.name === "path" && V[0] === ends[1] && V[V.length - 1] === ends[2] : /cycle/.test(p.prompt) && !/not/.test(p.prompt) ? w.name === "cycle" : /trail/.test(p.prompt) ? w.name === "trail" : /circuit/.test(p.prompt) ? w.name === "circuit" : false); }) ? few : "wrong walk"; return few; }
  if (id === "eulerian-trails-circuits") {
    if (/Which one edge could you add/.test(P)) { const o = oddOf(G), all = []; if (o.length !== 4) return "not 4 odd vertices"; o.forEach((a, i) => o.slice(0, i).forEach(b => { const k = [a, b].sort().join(""); if (!eKeys(G).includes(k)) all.push(k); })); return pieces(G) === 1 && same2(pairs(A), all) ? few : "wrong edges to add"; }
    if (!S.length) return few; const o = G ? oddOf(G).length : N.filter(x => x % 2).length, one = G ? pieces(G) === 1 : N.reduce((a, b) => a + b, 0) >= 2 * N.length - 2; if (!one || (G ? 0 : N.reduce((a, b) => a + b, 0) % 2)) return "there is no such connected graph";
    if (/^Yes/.test(S[0].answer) !== o <= 2 || (o <= 2 && /^Yes/.test(S[1].answer) !== (o === 0))) return "wrong verdict"; if (S[2] && o <= 2) { const w = walkOf(G, S[2].answer.match(/(?:[A-H], )+[A-H]/)[0].split(", ")); if (!w || !w.every || w.closed !== (o === 0)) return "that way doesn't use every edge once"; } return few; }
  if (id === "konigsberg-bridges") {
    const m = P.match(/between ([A-D]) and ([A-D])/); if (m) { const k = [m[1], m[2]].sort(), H = /taken away/.test(P) ? KON(k.join("")) : { V: ["A", "B", "C", "D"], E: KON().E.concat([k]) }, o = oddOf(H); if (/taken away/.test(P) && H.E.length !== 6) return "no such bridge"; return o.length === 2 && same2((A.match(/Start at ([A-D]) or ([A-D])/) || []).slice(1), o) ? few : "wrong start"; }
    if (/degree of each/.test(P)) { const D = vDeg(KON()); return Object.keys(D).every(v => A.includes(`${v} ${D[v]}`)) ? few : "wrong degrees"; } if (/smallest number/.test(P)) { const add = [...A.matchAll(/from ([A-D]) to ([A-D])/g)].map(x => [x[1], x[2]]); return add.length === 2 && !oddOf({ V: ["A", "B", "C", "D"], E: KON().E.concat(add) }).length ? few : "wrong bridges"; } return few; }
  if (/^weighted/.test(id)) { const w = Object.fromEntries(G.E.map(e => [[e[0], e[1]].sort().join(""), Number(e[2])])), len = R => R.slice(1).reduce((s, v, i) => s + w[[R[i], v].sort().join("")], 0); if (id === "weighted-route-length") return len(P.match(/route ([A-H–]+)/)[1].split("–")) === parseInt(A, 10) ? few : "wrong length"; const [a, b] = P.match(/from ([A-H]) to ([A-H])/).slice(1), D = Object.fromEntries(G.V.map(v => [v, v === a ? 0 : Infinity])); G.V.forEach(() => G.E.forEach(e => { const z = Number(e[2]); D[e[1]] = Math.min(D[e[1]], D[e[0]] + z); D[e[0]] = Math.min(D[e[0]], D[e[1]] + z); })); const R = A.match(/^([A-H–]+)/)[1].split("–"); return len(R) === D[b] && Number(A.match(/(\d+) min/)[1]) === D[b] ? few : "not the shortest"; }
  return few;
}

for (const bank of banks) {
  const mod = await import(path.join(DIR, bank, "index.js"));
  const gen = Object.entries(mod).find(([k]) => /^generate.*Questions$/.test(k))?.[1];
  const getTypes = Object.entries(mod).find(([k]) => /^get.*QuestionTypes$/.test(k))?.[1];
  if (!gen || !getTypes) { fail(bank, "-", "missing exports"); continue; }
  const types = getTypes();
  const before = failures;
  for (const t of types) {
    for (let i = 0; i < 60; i++) {
      let q;
      try { [q] = gen({ count: 1, allowedTypes: [t.id] }); } catch (e) { fail(bank, t.id, `threw ${e.message}`); break; }
      total++;
      if (!q) { fail(bank, t.id, "no question"); break; }
      const bad = texts(q).find(v => BAD.test(String(v)));
      if (bad) { fail(bank, t.id, `leak: ${String(bad).slice(0, 80)}`, q); break; }
      if ((q.mcDistractors || []).includes(String(q.answer))) { fail(bank, t.id, "distractor equals answer", q); break; }
      if (q.diagram && !q.diagram.engine) { fail(bank, t.id, "diagram without engine", q); break; }

      // re-derivations
      if (bank === "polynomials" && t.id === "divide-polynomial") {
        const P = parsePoly(q.prompt.match(/P\(x\) = (.*?) by/)[1]);
        const a = -toNum(q.prompt.match(/by \(x ([+−]) (\d+)\)/).slice(1).join("").replace("+", "").replace(MINUS, "-")) * 1;
        const m = q.prompt.match(/by \(x ([+−]) (\d+)\)/); const root = (m[1] === "+" ? -1 : 1) * Number(m[2]);
        void a;
        const R = toNum(q.answer.match(/R = (−?\d+)/)[1]);
        if (evalPoly(P, root) !== R) { fail(bank, t.id, `remainder ${R} ≠ P(${root}) = ${evalPoly(P, root)}`, q); break; }
      }
      if (bank === "polynomials") {
        let bad; try { bad = checkPoly(t.id, q); } catch (e) { bad = `could not be checked: ${e.message}`; }
        if (!bad && texts(q).some(v => /−0(?![.\d])/.test(String(v)))) bad = "prints −0";
        if (bad) { fail(bank, t.id, bad, q); break; }
      }
      if (bank === "logarithms") {
        let bad; try { bad = checkLog(t.id, q); } catch (e) { bad = `could not be checked: ${e.message}`; }
        if (!bad && texts(q).some(v => /−0(?![.\d])/.test(String(v)))) bad = "prints −0";
        if (bad) { fail(bank, t.id, bad, q); break; }
      }
      if (bank === "introduction-to-networks") {
        let bad; try { bad = checkNet(t.id, q); } catch (e) { bad = `could not be checked: ${e.message}`; }
        if (bad) { fail(bank, t.id, bad, q); break; }
      }
      if (bank === "polynomials" && t.id === "solve-cubic" && /^Solve [^(]* = 0/.test(q.prompt)) {
        const P = parsePoly(q.prompt.replace(/^Solve /, "").replace(/ = 0\.$/, ""));
        const roots = q.answer.replace(/^x = /, "").split(", ").map(toNum);
        if (roots.some(r => evalPoly(P, r) !== 0)) { fail(bank, t.id, "stated root does not satisfy P(x) = 0", q); break; }
      }
      if (bank === "probability-b") {
        let bad; try { bad = checkProbB(t.id, q); } catch (e) { bad = `could not be checked: ${e.message}`; }
        if (bad) { fail(bank, t.id, bad, q); break; }
      }
      if (bank.startsWith("probability") && t.id !== "list-set" && /^\[\[frac|^\d$|^0$/.test(String(q.answer))) {
        const v = fracVal(q.answer); if (!(v >= 0 && v <= 1)) { fail(bank, t.id, `probability ${q.answer} outside [0, 1]`, q); break; }
      }
      if (bank === "circle-geometry" && /°$/.test(String(q.answer))) {
        const v = toNum(String(q.answer).replace(/^x = /, "").replace("°", "")); if (!(v > 0 && v < 180)) { fail(bank, t.id, `angle ${q.answer} out of range`, q); break; }
      }
      if ((bank === "area-and-surface-area-b" || bank === "volume-b") && /^[\d\s.]+ /.test(String(q.answer))) {
        if (!(toNum(String(q.answer).split(" ").filter(x => /^[\d.]+$/.test(x)).join("")) > 0)) { fail(bank, t.id, "non-positive measurement", q); break; }
      }
      if (bank === "functions-graphs" && /move|transformation/.test(t.id) && !/^which|^equation/.test(t.id)) {
        const bad = checkMove(t.id, q); if (bad) { fail(bank, t.id, bad, q); break; }
      }
      if (bank === "linear-relationships-c" && t.id === "two-points-general") {
        const pts = [...q.prompt.matchAll(/\((−?\d+), (−?\d+)\)/g)].map(m => [toNum(m[1]), toNum(m[2])]);
        const L = parseGeneral(q.answer);
        if (pts.some(([x, y]) => L.a * x + L.b * y + L.c !== 0)) { fail(bank, t.id, `line ${q.answer} misses a point`, q); break; }
      }
    }
  }
  console.log(`${failures === before ? "✓" : "✗"} ${bank} — ${types.length} types`);
}

console.log(`\n${total} questions checked across ${banks.length} banks.`);
console.log(failures ? `✗ ${failures} failure(s)` : "ALL PASSED");
process.exit(failures ? 1 : 0);
