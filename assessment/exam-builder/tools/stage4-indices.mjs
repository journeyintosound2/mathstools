/* Indices (MA4-IND-C-01): the faults found on 28 December 2026, and every answer worked out again here by
   reading the words on the page. Run: node assessment/exam-builder/tools/stage4-indices.mjs */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const bank = await import(base + "question-banks/indices/index.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` (${x})` : "")); if (!ok) fail++; };
const TYPES = bank.getIndicesQuestionTypes(), by = (id, n = 4000) => bank.generateIndicesQuestions({ count: n, allowedTypes: [id] });
const all = (id, n, ok) => { const B = by(id, n).filter(q => { try { return !ok(q); } catch (e) { q.err = String(e); return true; } }); return [B.length === 0, B.length ? `${B.length} of ${n}: ${JSON.stringify([B[0].prompt, B[0].choices, B[0].answer, B[0].working, B[0].err])}` : `${n}, ${new Set(by(id, n).map(q => q.prompt)).size} different`]; };
/* a small reader of its own, with whole numbers of any size: + − × ÷, brackets, ⁵, √ and ∛ */
const S = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function ev(src) {
  const s = String(src).replace(/−/g, "-").replace(/\s/g, ""); let i = 0;
  const root = (v, k) => { let r = 0n; while ((r + 1n) ** k <= v) r++; if (r ** k !== v) throw Error("not exact " + src); return r; };
  const atom = () => { const c = s[i]; if (c === "(") { i++; const v = sum(); if (s[i++] !== ")") throw Error("bracket " + src); return v; } if (c === "√") { i++; return root(pow(), 2n); } if (c === "∛") { i++; return root(pow(), 3n); } const m = /^\d+/.exec(s.slice(i)); if (!m) throw Error("cannot read " + src); i += m[0].length; return BigInt(m[0]); };
  const pow = () => { const v = atom(); let e = ""; while (S.includes(s[i]) && s[i]) e += S.indexOf(s[i++]); return e === "" ? v : v ** BigInt(e); };
  const mul = () => { let v = pow(); while (s[i] === "×" || s[i] === "÷") { const o = s[i++], w = pow(); if (o === "÷" && v % w) throw Error("not whole " + src); v = o === "×" ? v * w : v / w; } return v; };
  const sum = () => { let v = mul(); while (s[i] === "+" || s[i] === "-") { const o = s[i++], w = mul(); v = o === "+" ? v + w : v - w; } return v; };
  const v = sum(); if (i < s.length) throw Error("left over in " + src); return v;
}
const same = (a, b) => ev(a) === ev(b), one = a => /^\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]*$/.test(a), prime = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
/* every sum in the working is true: a run such as 5 + 2 × 9 = 5 + 18 = 23 */
const SUM = /[(√∛\d][\d⁰¹²³⁴⁵⁶⁷⁸⁹()√∛ ×÷+−]*(?: = [(√∛\d][\d⁰¹²³⁴⁵⁶⁷⁸⁹()√∛ ×÷+−]*)+/g;
const trueSums = q => q.working.every(w => (w.match(SUM) || []).every(m => { const P = m.trim().split(" = ").map(x => ev(x.replace(/ [+−×÷]?\s*$/, ""))); return P.every(v => v === P[0]); }));

console.log("\nTYPES");
t("21 types, and every one makes a question", TYPES.length === 21 && TYPES.every(x => by(x.id, 6).every(q => q.type === x.id && q.prompt && q.answer)));
t("no letters: they are Stage 5", TYPES.every(x => by(x.id, 800).every(q => ![q.prompt, q.answer, ...(q.choices || []), ...q.working].some(w => /(^|[^A-Za-z])[a-z][⁰¹²³⁴⁵⁶⁷⁸⁹]|\d[a-rt-z](?![a-z])/.test(w)))));
t("nothing is “multiplied by itself 3 times”", TYPES.every(x => by(x.id, 300).every(q => !/multiplied by itself|repeated/.test(q.working.join(" ")))));
t("HCF and LCM start unticked", TYPES.filter(x => x.extension).map(x => x.id).join() === "hcf-lcm-prime-factors");
t("every sum in the working is true", TYPES.every(x => { const B = by(x.id, 1500).filter(q => { try { return !trueSums(q); } catch (e) { return !/cannot|left/.test(e); } }); if (B.length) console.log("     ", x.id, B.length, JSON.stringify([B[0].prompt, B[0].working])); return !B.length; }));

console.log("\nANSWERS");
for (const id of ["order-of-operations-indices", "zero-index", "square-roots", "cube-roots", "root-order-operations"]) t(`${id}: right`, ...all(id, 6000, q => ev(/^Evaluate (.+)\.$/.exec(q.prompt)[1]) === BigInt(q.answer)));
for (const id of ["multiply-index-laws", "divide-index-laws", "power-of-power", "mixed-index-laws"]) t(`${id}: right, and one power`, ...all(id, 6000, q => same(/^Simplify (.+)\.$/.exec(q.prompt)[1], q.answer) && one(q.answer)));
t("index-law-expansion: right, and its picture has the same numbers", ...all("index-law-expansion", 4000, q => { const e = /simplify (.+)\.$/.exec(q.prompt)[1], c = q.diagram.config; return same(e, q.answer) && e.startsWith(String(c.base)) && c.groups[0] + c.groups[1] === c.resultExp && ev(q.answer) === BigInt(c.base) ** BigInt(c.resultExp); }));
t("index-notation: right", ...all("index-notation", 6000, q => { const e = /^Write (.+) in index/.exec(q.prompt)[1]; return same(e, q.answer) && one(q.answer) && q.answer.startsWith(e.split(" ")[0]); }));
t("expanded-index-form: right", ...all("expanded-index-form", 6000, q => { const e = /^Write (\S+) in/.exec(q.prompt)[1], [x, v] = q.answer.split(" = "); return same(e, x) && ev(e) === BigInt(v) && /^\d+( × \d+)+$/.test(x); }));
t("powers-of-ten: right", ...all("powers-of-ten", 6000, q => { const m = /^(?:Evaluate|Write) (.+?)(?: as .+)?\.$/.exec(q.prompt); return same(m[1], q.answer); }));
for (const id of ["prime-factorisation", "prime-factorisation-index", "factor-trees"]) t(`${id}: the product is right, and every factor is prime`, ...all(id, 6000, q => { const n = /(?:^Write|tree for) (\d+)/.exec(q.prompt)[1], F = q.answer.split(" × ").map(f => +/^\d+/.exec(f)[0]); return same(n, q.answer) && F.every(prime) && (id === "prime-factorisation" || (new Set(F).size === F.length && /[²³⁴⁵⁶⁷⁸⁹]/.test(q.answer))); }));
t("divisibility: right", ...all("divisibility-tests", 6000, q => { const m = /^Is (\d+) divisible by (\d+)/.exec(q.prompt); return (m[1] % m[2] === 0) === (q.answer === "Yes"); }));
t("estimate-roots: right", ...all("estimate-roots", 6000, q => { const m = /([√∛])(\d+)/.exec(q.prompt), k = m[1] === "√" ? 2 : 3, a = q.answer.match(/\d+/g).map(Number); return a[0] ** k < +m[2] && +m[2] < a[1] ** k && a[1] === a[0] + 1; }));

console.log("\nREASONING");
const kinds = {};
t("spot the error: the line is always wrong, one choice is right, and no two are worth the same", ...all("error-spot-indices", 20000, q => { const m = /wrote: {2}(.+) = (\S+)\n/.exec(q.prompt); kinds[/÷/.test(m[1]) ? "÷" : /\(/.test(m[1]) ? "( )" : "×"] = 1; const v = q.choices.map(ev); return !same(m[1], m[2]) && same(m[1], q.answer) && q.choices.includes(m[2]) && q.choices.length >= 3 && new Set(v.map(String)).size === v.length && v.filter(x => x === ev(m[1])).length === 1; }));
t("spot the error: all three laws come up", Object.keys(kinds).length === 3);
let T = 0; t("true or false: right", ...all("true-false-indices", 12000, q => { const m = /false\? (.+) = (.+?) {2}\(/.exec(q.prompt), ok = same(m[1], m[2]); T += ok; return ok === (q.answer === "True"); }));
t("true or false: a fair mix", T > 3600 && T < 8400, `${T} true of 12000`);
console.log(fail ? `\n${fail} FAILED` : "\nALL PASS"); process.exit(fail ? 1 : 0);
