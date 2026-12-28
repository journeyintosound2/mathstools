/* Equations (MA4-EQU-C-01): the faults found on 28 December 2026, and every answer
   worked out again here by reading the words on the page. */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const bank = await import(base + "question-banks/equations/index.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` (${x})` : "")); if (!ok) fail++; };
const TYPES = bank.getEquationQuestionTypes(), by = (id, n = 4000) => bank.generateEquationQuestions({ count: n, allowedTypes: [id] });
const all = (id, n, ok) => { const B = by(id, n).filter(q => { try { return !ok(q); } catch (e) { q.err = String(e); return true; } }); return [B.length === 0, B.length ? `${B.length} of ${n}: ${JSON.stringify([B[0].prompt, B[0].answer, B[0].choices || B[0].mcDistractors, B[0].err])}` : `${n} checked`]; };
const near = (a, b) => Math.abs(a - b) < 1e-9, M = s => String(s).replace(/−/g, "-"), N = s => (M(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

/* a small reader of its own: numbers, one letter, + − × ÷, brackets, [[algfrac:top:bottom]] and ½ */
function ev(src, env) {
  const s = M(src).replace(/\[\[algfrac:([^:\]]+):([^:\]]+)\]\]/g, "(($1)/($2))").replace(/½/g, "(1/2)").replace(/×/g, "*").replace(/÷/g, "/").replace(/\s/g, ""); let i = 0;
  const atom = () => { const c = s[i]; if (c === "(") { i++; const v = sum(); if (s[i++] !== ")") throw Error("bracket " + src); return v; } if (c === "-") { i++; return -atom(); } const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0]; } if (/[a-zA-Z]/.test(c)) { i++; if (!(c in env)) throw Error("letter " + c); return env[c]; } throw Error(`${c} in ${src}`); };
  const imp = () => { let v = atom(); while (i < s.length && /[a-zA-Z(]/.test(s[i])) v *= atom(); return v; };
  const mul = () => { let v = imp(); while (s[i] === "*" || s[i] === "/") { const o = s[i++], w = imp(); v = o === "*" ? v * w : v / w; } return v; };
  const sum = () => { let v = mul(); while (s[i] === "+" || s[i] === "-") { const o = s[i++], w = mul(); v = o === "+" ? v + w : v - w; } return v; };
  const v = sum(); if (i < s.length) throw Error("left over in " + src); return v;
}
const holds = (e, v, x) => { const [l, r] = e.split("="); return near(ev(l, { [v]: x }), ev(r, { [v]: x })); };
const lin = (e, v) => { const b = ev(e, { [v]: 0 }); return [ev(e, { [v]: 1 }) - b, b]; };
const eqOf = q => q.prompt.replace(/^Solve: /, ""), sol = q => { const m = /^([a-z]) = (.+)$/.exec(M(q.answer)); return [m[1], +m[2]]; };
const steps = e => { const v = /[a-z]/.exec(e.replace(/algfrac/g, ""))[0], [l, r] = e.split("=").map(z => lin(z, v)); const a = l[0] - r[0], both = l[0] !== 0 && r[0] !== 0; return (both ? 1 : 0) + ((both ? l[1] !== 0 && r[1] !== 0 : l[1] !== 0 || r[1] !== 0 && l[0] === 0) ? 1 : 0) + (Math.abs(a) !== 1 ? 1 : 0); };

console.log("\nTYPES");
t("23 types, and every one makes a question", TYPES.length === 23 && TYPES.every(x => by(x.id, 6).every(q => q.type === x.id && q.prompt && (q.answer || q.subparts))));
t("no inequalities: they are Stage 5", !TYPES.some(x => /inequal/i.test(x.id + x.label)) && TYPES.every(x => by(x.id, 40).every(q => !/[<>≤≥]/.test(q.prompt))));
t("nothing says + −", TYPES.every(x => by(x.id, 600).every(q => !/\+ [−-]|− [−-]\d|\b1[a-z]\b/.test(JSON.stringify([q.prompt, q.choices, q.working, q.answer])))));

console.log("\nSOLVE");
for (const id of ["one-step-add-subtract", "one-step-multiply-divide", "two-standard", "two-frac-all", "two-frac-var", "two-brackets", "both-sides", "collect-like"]) t(`${id}: the answer makes it true`, ...all(id, 3000, q => holds(eqOf(q), ...sol(q))));
t("both sides: two steps, never three", ...all("both-sides", 9000, q => steps(eqOf(q)) === 2));
const BS = by("both-sides", 6000).map(eqOf); t("both sides: the letter can end up on either side, and be taken away", BS.some(e => / − \d*[a-z]/.test(e)) && BS.some(e => /^\d*[a-z] = /.test(e)) && BS.some(e => /= \d*[a-z]$/.test(e)));
t("is it a solution? True and False are right, and the working says what each side is", ...all("verify", 9000, q => { const m = /^Is ([a-z]) = (\S+) a solution to (.+)\?$/.exec(q.prompt), x = +M(m[2]), [l, r] = m[3].split(" = ").map(e => ev(e, { [m[1]]: x })), w = N(q.working[1]); return (q.answer === "True") === near(l, r) && Math.abs(w[0] - l) < .001 && Math.abs(w[1] - r) < .001; }));

console.log("\nx² = c AND ax² = c");
const kinds = {}; for (const id of ["quad-x2", "quad-x2-root", "quad-ax2", "quad-ax2-root"]) t(`${id}: right`, ...all(id, 9000, q => {
  const m = /^Solve: (\d*)x² = (\d+)(?:\. (.+))?$/.exec(q.prompt), c = m[2] / (m[1] || 1), k = !m[3] ? "whole" : /exact/.test(m[3]) ? "exact" : "decimal"; (kinds[id] = kinds[id] || {})[k] = ((kinds[id] || {})[k] || 0) + 1;
  const r = Math.sqrt(c); if (k === "whole") return !/root/.test(id) && q.answer === `x = ±${r}` && Number.isInteger(r); if (!/root/.test(id) || Number.isInteger(r) || !Number.isInteger(c)) return false; if (k === "exact") return q.answer === `x = ±√${c}`; const dp = +/to (\d)/.exec(m[3])[1]; return q.answer === `x ≈ ±${r.toFixed(dp)}`; }));
t("exact and decimal answers both come up", ["quad-x2-root", "quad-ax2-root"].every(k => kinds[k].exact > 3500 && kinds[k].decimal > 3500), JSON.stringify(kinds));
const val = w => { const m = /(±?)(√?)([\d.]+)$/.exec(w); return m[1] + (m[2] ? Math.sqrt(+m[3]) : +m[3]).toFixed(3); };
for (const id of ["quad-x2", "quad-x2-root", "quad-ax2", "quad-ax2-root"]) t(`${id}: three wrong choices, all worth something different`, ...all(id, 6000, q => q.mcDistractors.length === 3 && new Set([q.answer, ...q.mcDistractors].map(val)).size === 4));

console.log("\nWORDS");
const D = new Set(); t("match the words: only the right equation has the right number", ...all("represent", 9000, q => { const w = q.prompt.replace(/^.*description\? /, ""), n = N(w); D.add(w.replace(/[−-]?\d+/g, "#")); let x, m;
  if (/^Twice the sum/.test(w)) x = n[1] / 2 - n[0]; else if (/less than/.test(w)) x = n[1] + n[0]; else if (/more than/.test(w)) x = (n[2] - n[0]) / n[1]; else if (/multiplied/.test(w)) x = (n[2] + n[1]) / n[0]; else if (/^\d+ is added/.test(w)) x = n[2] * n[1] - n[0]; else x = (n[2] - n[1]) * n[0];
  const v = /[a-z]/.exec(q.answer.replace(/algfrac/g, ""))[0]; return q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.every(e => holds(e, v, x) === (e === q.answer)); }));
t("six ways of saying it", D.size === 6);
const st = new Set(); t("word problems: right, and the working’s equation fits the answer", ...all("word-problems", 9000, q => { const P = q.prompt, n = N(P), A = N(q.answer)[0]; st.add(/hires|packs|saves|voucher|grapes|thinks/.exec(P)[0]); const eq = q.working[1]; if (!holds(eq, "x", A)) return false;
  if (/thinks/.test(P)) return n[0] * A + n[1] === n[2]; if (/hires/.test(P)) return n[0] + n[1] * A === n[2]; if (/packs/.test(P)) return n[0] * A + n[1] === n[2]; if (/saves/.test(P)) return n[0] + n[1] * A === n[2]; if (/voucher/.test(P)) return n[0] * A - n[1] === n[2]; return A / n[0] + n[1] === n[2]; }));
t("six stories", st.size === 6, [...st].join(" · "));
const ms = new Set(); t("multi-step word problems: every one needs an equation, and the answer fits", ...all("multi-step-word", 9000, q => { const P = q.prompt, n = N(P), A = N(q.answer)[0]; ms.add(/adult|perimeter|T-shirts|pool/.exec(P)[0]); const e = q.working.find(l => /=/.test(l) && /x/.test(l)); if (!/Write an equation/.test(P) || !holds(e, "x", A)) return false;
  if (/adult/.test(P)) return n[0] * n[3] + n[1] * A === n[2]; if (/perimeter/.test(P)) return 2 * (A + n[1]) === n[0]; if (/shirts/.test(P)) return n[0] * A + n[1] === n[2]; return n[0] * A === n[1] * A + n[2]; }));
t("four stories", ms.size === 4);

console.log("\nPICTURES, FORMULAS AND REASONING");
const pan = c => [c.leftX, c.leftConst, c.rightX || 0, c.rightConst]; const bm = by("balance-model", 9000);
t("scales: level, they fit on the pans, and the working matches", ...all("balance-model", 9000, q => { const [a, b, c, d] = pan(q.diagram.config), x = N(q.answer)[0]; return a * x + b === c * x + d && a !== c && a + b <= 16 && c + d <= 16 && q.working.slice(0, -1).every(l => !/=/.test(l) || holds(l, "x", x)) && steps(q.working[0]) <= 2 && lin(q.working[0].split("=")[0], "x").join() === [a, b].join(); }));
t("scales: many different ones, some with boxes on both pans", new Set(bm.map(q => pan(q.diagram.config).join())).size > 100 && bm.filter(q => pan(q.diagram.config)[0] && pan(q.diagram.config)[2]).length > 2500);
t("bar model: adds up, and is drawn to scale", ...all("bar-model-equation", 4000, q => { const P = q.diagram.config.parts, x = N(q.answer)[0], k = +P[P.length - 1].label; return (P.length - 1) * x + k === q.diagram.config.total && (near(P[P.length - 1].weight, k / x) || k / x < .4); }));
let left = 0; const F = new Set(); t("formulas: the answer makes the formula true", ...all("formulas", 12000, q => { const m = /^Use the formula (.+?) to find (\w) when (.+)\.$/.exec(q.prompt), env = {}; m[3].split(/, | and /).forEach(z => { const [k, v] = z.split(" = "); env[k] = +v; }); const [k, v] = q.answer.split(" = "); env[k] = +v; F.add(m[1].replace(/\d+n \+ \d+/, "an + b")); const [L, R] = m[1].split(" = "); if (k !== L) left++; return k === m[2] && near(ev(L, env), ev(R, env)); }));
t("seven formulas, and most of them leave an equation to solve", F.size === 7 && left > 7800, `${[...F].join(" · ")}; ${left} of 12000`);
t("by inspection: the table holds the answer, and not always in the middle", ...all("inspection", 3000, q => { const [, a, b, c] = /^Solve (\d+)x \+ (\d+) = (\d+)/.exec(q.prompt).map(Number), x = N(q.answer)[0], g = q.table.rows[0].slice(1).map(Number); return a * x + b === c && g.includes(x) && g.length === 4; }));
t("which step, or which equation: only one choice is right", ...all("equivalent-equations", 9000, q => { if (q.choices.length !== 4 || new Set(q.choices).size !== 4 || !q.choices.includes(q.answer)) return false; const m = /same solution as (.+)\?/.exec(q.prompt);
  if (m) { const [a, b, c] = N(m[1]), x = (c - b) / a; return q.choices.every(e => holds(e, "x", x) === (e === q.answer)); }
  const e = /solves (.+)\?/.exec(q.prompt)[1], n = N(q.answer)[0], w = q.answer.split(" ")[0]; const [l] = e.split(" = "); return /\+/.test(l) ? w === "Subtract" && n === N(l)[0] : /algfrac/.test(l) ? w === "Multiply" && n === N(l)[0] : w === "Divide" && n === N(l)[0]; }));
const E = new Set(); t("spot the error: there is one, and the correct lines are right", ...all("error-spot-equation", 9000, q => { const m = /starts with (.+)\. Their next line is (.+)\. What/.exec(q.prompt), v = /[a-z]/.exec(m[1].replace(/algfrac/g, ""))[0], x = +M(q.working[q.working.length - 1].split(" = ")[1]); E.add(q.answer.replace(/\d+/g, "#")); return holds(m[1], v, x) && !holds(m[2], v, x) && q.choices.length === 4 && new Set(q.choices).size === 4 && q.working.slice(1).every(l => holds(l, v, x)); }));
t("four different slips", E.size === 4);
t("multi-part: form, solve, check", ...all("multi-part-equation", 4000, q => { const [a, b, c] = q.subparts, x = N(b.answer)[0]; return holds(a.answer, "x", x) && (/perimeter/.test(q.prompt) ? N(c.answer)[0] === x + N(q.prompt)[1] : true); }));

console.log(fail ? `\n${fail} FAILED` : "\nALL PASS"); process.exit(fail ? 1 : 0);
