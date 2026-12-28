/* Ratios and Rates (MA4-RAT-C-01): the faults found on 27 December 2026, and every
   answer worked out again here by reading the words on the page. */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const bank = await import(base + "question-banks/ratios-rates/index.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` (${x})` : "")); if (!ok) fail++; };
const TYPES = bank.getRatiosRatesQuestionTypes(), by = (id, n = 4000) => bank.generateRatiosRatesQuestions({ count: n, allowedTypes: [id] });
const all = (id, n, ok) => { const B = by(id, n).filter(q => { try { return !ok(q); } catch (e) { return true; } }); return [B.length === 0, B.length ? `${B.length} of ${n}: ${JSON.stringify([B[0].prompt, B[0].answer, B[0].choices])}` : `${n} checked`]; };
const gcd = (a, b) => b ? gcd(b, a % b) : a, near = (a, b) => Math.abs(a - b) < 1e-9, N = s => (String(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);
const R = s => String(s).split(":").map(Number), same = (x, y) => near(x[0] * y[1], x[1] * y[0]), fr = s => { const m = /\[\[frac:(\d+):(\d+)\]\]/.exec(s); return m ? [+m[1], +m[2]] : null; };

console.log("\nTYPES");
t("31 types, and every one makes a question", TYPES.length === 31 && TYPES.every(x => by(x.id, 6).every(q => q.type === x.id && q.prompt && (q.answer || q.subparts))));

console.log("\nRATIOS");
t("simplify: right, in simplest form, never 1:1", ...all("simplify-ratios", 6000, q => { const n = N(q.prompt), [a, b] = /minutes/.test(q.prompt) ? [n[0], n[1] * 60] : n, r = R(q.answer); return same([a, b], r) && gcd(...r) === 1 && r[0] !== r[1]; }));
t("part as a fraction of the whole: right, in simplest form, never equal parts", ...all("ratio-as-fraction", 6000, q => { const m = /of (.*) to (.*) is (\d+):(\d+)\. What fraction of the (\w+) are (.*?)\?/.exec(q.prompt), a = +m[3], b = +m[4], f = fr(q.answer), p = m[6] === m[1] ? a : m[6] === m[2] ? b : NaN; return a !== b && near(f[0] / f[1], p / (a + b)) && gcd(...f) === 1 && !!q.translations?.ar && !!q.translations?.fa; }));
t("equivalent ratios", ...all("equivalent-ratios", 3000, q => { const [l, r] = /ratio: (.*)\.$/.exec(q.prompt)[1].split(" = "), x = R(r.replace(/_+/, q.answer)); return same(R(l), x) && R(l)[0] !== R(l)[1]; }));
const stories = new Set();
t("real-life ratio problems", ...all("real-life-ratio-problems", 8000, q => { const P = q.prompt, A = N(q.answer)[0], n = N(P); let m; const s = P.split(" ").slice(0, 3).join(" "); stories.add(s);
  if (/map/.test(P)) return near(A, n[1] * n[2] / 100000);
  if (/recipe|paint is mixed/.test(P)) return gcd(n[0], n[1]) === 1 && same([n[0], n[1]], [n[2], A]);
  if (/Concrete/.test(P)) return same([n[1], n[2]], [n[3], A]);
  if (/adults/.test(P)) return same([n[0], n[1]], [A, n[2]]);
  if (/screen/.test(P)) return same([n[0], n[1]], [n[2], A]);
  if (/mower/.test(P)) return same([n[0], n[1]], [A, n[2] * 1000]) && Number.isInteger(A);
  if (/share/.test(P)) return near(A - A * n[1] / n[0], n[2]) && Number.isInteger(A); return false; }));
t("eight stories", stories.size === 8, [...stories].join(" · "));

console.log("\nADDED 28 DECEMBER 2026");
const X = n => String(n).replace(/(\d) (?=\d{3}\b)/g, "$1"), cop = v => v.reduce(gcd) === 1;
t("compare two mixes: the stronger one, never equal, both numbers different", ...all("compare-ratios", 8000, q => { const m = /to \w+ (\d+):(\d+)\. .* to \w+ (\d+):(\d+)\./.exec(q.prompt).slice(1).map(Number), [a, b, c, d] = m, [L] = N(q.working[0]), z = q.working[1].match(/\d+:\d+/g).map(R); return a / b !== c / d && a !== c && b !== d && cop([a, b]) && cop([c, d]) && /A$/.test(q.answer) === (a / b > c / d) && same(z[0], z[1]) && same(z[2], z[3]) && z[1][1] === L && z[3][1] === L; }));
t("a ratio from a fraction: put back", ...all("ratio-from-fraction", 8000, q => { const r = R(q.answer), f = fr(q.prompt), w = /there are (\d*)(?:\[|\s)/.exec(q.prompt); if (/The rest/.test(q.prompt)) return cop(r) && near(r[0] / (r[0] + r[1]), f[0] / f[1]) && r[0] !== r[1]; return cop(r) && near(r[0] / r[1], (+w[1] || 0) + (f ? f[0] / f[1] : 0)); }));
t("the difference is known: the bigger one is named, and the answer fits", ...all("ratio-difference", 8000, q => { const P = q.prompt, r = R(/\d+:\d+/.exec(P)[0]), A = N(q.answer)[0], m = /^(?:The ratio of )?(.+?) (?:and|to) (.+?) (?:share|is) /.exec(P), D = +(/(?:gets \$|There are )([\d.]+)(?= more)/.exec(P)[1]), z = D / Math.abs(r[0] - r[1]), big = /(?:\. (\w+) gets|\d more (.+?) than)/.exec(P), B = big[1] || big[2]; return cop(r) && B === (r[0] > r[1] ? m[1] : m[2]) && near(A, /altogether/.test(P) ? z * (r[0] + r[1]) : z * Math.min(...r)); }));
t("a mix in the same ratio: how much to add, and the most you can make", ...all("mix-in-ratio", 8000, q => { const n = N(q.prompt), [a, b, x, y] = n, A = N(q.answer)[0]; return cop([a, b]) && (/How many more/.test(q.prompt) ? near(A, x / a * b - y) && A > 1 : near(A, Math.min(x / a, y / b) * (a + b)) && x / a !== y / b && Number.isInteger(x / a) && Number.isInteger(y / b)); }));
t("find the scale", ...all("find-the-scale", 6000, q => { const n = N(q.prompt), u = /is [\d.]+ (k?m) long/.exec(q.prompt)[1], real = n[0] * (u === "km" ? 100000 : 100); return near(N(X(q.answer))[1], real / n[1]); }));
t("ratios to share are in simplest form, and never equal", ...all("divide-in-ratio", 6000, q => { const r = R(/\d+:\d+(?::\d+)?/.exec(q.prompt)[0]); return cop(r) && new Set(r).size > 1; }));
t("the recipe and the drink are in simplest form", [...by("multi-part-ratio", 2000), ...by("unitary-ratio-method", 2000)].every(q => cop(R(/\d+:\d+/.exec(q.prompt)[0]))));

console.log("\nRATES");
const dir = {}; t("convert rates", ...all("convert-rates", 9000, q => { const m = /^Convert (\d+) (\S+) to (\S+)\.$/.exec(q.prompt), U = { "km/h": 1000 / 3600, "m/s": 1, "m/min": 1 / 60, "L/min": 1000 / 60, "mL/s": 1 }; dir[m[2] + " to " + m[3]] = (dir[m[2] + " to " + m[3]] || 0) + 1; return q.answer.endsWith(" " + m[3]) && near(+m[1] * U[m[2]], N(q.answer)[0] * U[m[3]]) && Number.isInteger(N(q.answer)[0]); }));
t("km/h and m/s come up both ways, more than half of the time", (dir["km/h to m/s"] + dir["m/s to km/h"]) / 9000 > .5, JSON.stringify(dir));
const rs = new Set();
t("rate problems", ...all("rate-problems", 9000, q => { const P = q.prompt, n = N(P), A = N(q.answer)[0]; rs.add(P.replace(/[\d$.]+/g, "").split(" ").filter(Boolean).slice(0, 3).join(" "));
  if (/tap|worker|apples/.test(P)) { const [x, y, z] = /apples/.test(P) ? [n[1], n[0], n[2]] : n; return near(A, x / y * z); }
  if (/heartbeats/.test(P)) return near(A, n[0] * 60 / n[1]) && Number.isInteger(n[0]);
  if (/petrol/.test(P)) return near(A, n[0] * n[2] / 100); if (/Paint/.test(P)) return near(A * n[0], n[1]); if (/MB/.test(P)) return near(A, n[0] * 60 * n[1]); if (/yen/.test(P)) return near(A, n[0] * n[2]); return false; }));
t("eight stories", rs.size === 8, [...rs].join(" · "));
t("a cyclist rides at 24 km/h or less", ...all("speed-distance-time", 4000, q => !/cyclist/.test(q.prompt) || N(q.answer)[0] <= 24 && near(N(q.answer)[0], N(q.prompt)[0] / N(q.prompt)[1])));

const sr = new Set();
t("simplify a rate: five stories, both units", ...all("simplify-rates", 8000, q => { const n = N(q.prompt), A = N(q.answer)[0]; sr.add(q.answer.replace(/[\d.$]+/, ""));
  if (/kg/.test(q.prompt)) return near(A, n[1] / n[0]) && /^\$[\d.]+\/kg$/.test(q.answer); if (/paint/.test(q.prompt)) return near(A, n[1] / n[0]) && / m²\/L$/.test(q.answer); return near(A, n[0] / n[1]) && / (pages\/min|km\/h|L\/min)$/.test(q.answer); }));
t("five units", sr.size === 5, [...sr].join(" · "));
t("ratio or rate: a rate has two different units, and both kinds are there", ...all("ratio-or-rate", 8000, q => { const L = q.prompt.split("\n").slice(1).map(l => l.slice(3)), kind = l => { const m = /^(.*?) (?:to|for|in) (.*)$/.exec(l), u = x => (/^\$/.test(x) ? "$" : (/^\d+ (cups|cm|L|km|kg|hours|minutes|words)/.exec(x) || [0, "things"])[1]); return u(m[1]) === u(m[2]) ? "ratio" : "rate"; }; const K = L.map(kind);
  return L.length === 3 && q.answer === K.join(", ") && new Set(K).size === 2 && q.mcDistractors.length === 3 && !q.mcDistractors.includes(q.answer) && new Set(q.mcDistractors).size === 3; }));
t("both unit rates: each is one divided by the other, and their product is 1", ...all("both-unit-rates", 8000, q => { const n = N(q.prompt), [x, y] = q.subparts.map(p => N(p.answer)[0]), [a, b] = /tap/.test(q.prompt) ? [n[0], n[1]] : [n[1], n[0]]; return near(x, a / b) && near(y, b / a) && near(x * y, 1); }));
t("best buys two ways: what 100 costs or what $1 buys, and the pack that follows", ...all("best-buy-two-ways", 8000, q => { const m = /Pack A is (\d+) \S+ of .*? for \$([\d.]+)\. Pack B is (\d+) \S+ of .*? for \$([\d.]+)\./.exec(q.prompt).slice(1).map(Number), [a, p, b, r] = m, A = N(q.subparts[0].answer), one = /\$1 buy/.test(q.subparts[0].prompt), v = one ? [a / p, b / r] : [p / a * 100, r / b * 100];
  return A.every((x, i) => near(x, v[i])) && a !== b && p !== r && q.subparts[1].answer === (one ? v[0] > v[1] : v[0] < v[1] ? "Pack A" : "Pack B").toString().replace("true", "Pack A").replace("false", "Pack B"); }));
t("compare two rates", ...all("compare-rates", 8000, q => { const [a, t1, b, t2] = N(q.prompt), who = /^(Tap A|Printer A|\w+) .*?\. (Tap B|Printer B|\w+) /.exec(q.prompt); return a / t1 !== b / t2 && a !== b && t1 !== t2 && q.answer === who[a / t1 > b / t2 ? 1 : 2]; }));
t("a charge to start: the claim is always wrong, and the cost is right", ...all("does-the-rate-work", 8000, q => { const [s, e, n, c, m, k, c2, cl] = N(q.prompt); return c === s + e * n && c2 === c && cl === k * c && m === n * k && N(q.answer)[0] === s + e * m && s + e * m !== cl; }));
t("best buys: the two prices for the same amount never look equal", ...all("best-buy-rates", 20000, q => { const v = q.working.slice(0, 2).map(l => /= \$([\d.]+)/.exec(l)[1]); return v[0] !== v[1] && q.answer === (+v[0] < +v[1] ? "Option A" : "Option B"); }));

t("multiple choice, simplify a rate and read a graph: three different wrong answers", [...by("simplify-rates", 6000), ...by("distance-time-read", 6000)].every(q => q.mcDistractors.length === 3 && new Set([q.answer, ...q.mcDistractors]).size === 4 && !q.mcDistractors.some(x => /-|NaN|undefined/.test(x))));

console.log("\nSPOT THE ERROR");
const kinds = {};
t("what the student wrote is wrong, and one choice is right", ...all("error-spot-ratio", 20000, q => {
  const w = /wrote:  (.*)\n/.exec(q.prompt)[1], C = q.choices, A = q.answer; if (C.length !== 4 || new Set(C).size !== 4 || !C.includes(A)) return false; const one = f => C.every(c => f(c) === (c === A)); let m; const k = s => (kinds[s] = (kinds[s] || 0) + 1);
  if ((m = /^(\d+:\d+) (simplifies to|in simplest form is) (\d+:\d+)$/.exec(w))) { k(m[2]); const v = R(m[1]), z = R(m[3]), ok = c => same(R(c), v) && gcd(...R(c)) === 1; return !ok(m[3]) && one(ok) && !C.includes(m[3]) && v[0] !== v[1] && (m[2] !== "simplifies to" || !same(z, v)); }
  if ((m = /ratio (\d+):(\d+), the first quantity is (.*) of the total/.exec(w))) { k("whole"); const a = +m[1], b = +m[2], ok = c => { const f = fr(c); return near(f[0] / f[1], a / (a + b)); }; return !ok(m[3]) && one(ok); }
  if ((m = /^(\d+) cm : (\d+) m = (\d+:\d+)$/.exec(w))) { k("units"); const v = [+m[1], m[2] * 100], ok = c => same(R(c), v); return !ok(m[3]) && one(ok); }
  if ((m = /are (\d+) dogs and (\d+) cats, so the ratio of cats to dogs is (\d+:\d+)/.exec(w))) { k("order"); const v = [+m[2], +m[1]], ok = c => same(R(c), v); return !ok(m[3]) && one(ok); }
  if ((m = /^(\d+:\d+) = (\d+:\d+)$/.exec(w))) { k("adding"); const ok = c => { const [l, r] = c.split(" = ").map(R); return same(l, r); }; return !ok(w) && one(ok); }
  if ((m = /^\$(\d+) is shared in the ratio (\d+):(\d+), so one part is \$(\d+) ÷ (\d+) = \$(\d+)$/.exec(w))) { k("one part"); const v = m[1] / (+m[2] + +m[3]), ok = c => near(N(c)[0], v); return +m[4] / m[5] === +m[6] && !near(+m[6], v) && Number.isInteger(v) && one(ok); }
  if ((m = /^(\d+) km in (\d+) minutes is a speed of ([\d.]+) km\/h$/.exec(w))) { k("speed"); const v = m[1] * 60 / m[2], ok = c => near(N(c)[0], v); return !near(+m[3], v) && one(ok); }
  if ((m = /^(\d+) kg costs \$(\d+), so 1 kg costs \$([\d.]+)$/.exec(w))) { k("wrong way round"); const v = m[2] / m[1], ok = c => near(N(c)[1], v); return near(+m[3], m[1] / m[2]) && !near(+m[3], v) && one(ok); }
  if ((m = /^(\d+) km\/h is (\d+) m\/s/.exec(w))) { k("km/h to m/s"); const v = m[1] / 3.6, ok = c => near(N(c)[0], v); return !near(+m[2], v) && one(ok); }
  return false; }));
t("every kind of error comes up", Object.keys(kinds).length === 10, JSON.stringify(kinds));

console.log("\nEVERY SUM IN THE WORKING");
let n = 0; const bad = [];
for (const x of TYPES) for (const q of by(x.id, 500)) for (const l of [...(q.working || []), ...(q.subparts || []).flatMap(p => p.working || [])]) {
  if (/NaN|undefined|\[object|—/.test(l + q.prompt)) bad.push(l);
  for (const m of l.replace(/(\d) (?=\d{3}(?!\d))/g, "$1").replace(/\$/g, "").replace(/( per \w+| km\/h| cm| km| mL| L| cups| parts)(?= [=×÷+−])/g, "").matchAll(/(?<![+−×÷] )(?<![\d.])(\d+(?:\.\d+)?) ([×÷+−]) (\d+(?:\.\d+)?) = (\d+(?:\.\d+)?)/g)) { n++; const [a, o, b, c] = [+m[1], m[2], +m[3], +m[4]], v = o === "×" ? a * b : o === "÷" ? a / b : o === "+" ? a + b : a - b; if (Math.abs(v - c) > .0051) bad.push(l); }
}
t("left side = right side", bad.length === 0, `${n} checked${bad.length ? " " + JSON.stringify(bad.slice(0, 3)) : ""}`);
console.log(fail ? `\n${fail} FAILED` : "\nALL OK"); process.exit(fail ? 1 : 0);
