/* Stage 4 "Probability" (MA4-PRO-C-01). Recounts every spinner, bag, card
   set and table, and recomputes each probability as an exact fraction,
   independently of the bank. Plain node, no dependencies. */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const bank = await import(base + "question-banks/probability/index.js");
const { makeMultipleChoiceQuestion } = await import(base + "utils/multiple-choice.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` — ${x}` : "")); if (!ok) fail++; };
const TYPES = bank.getProbabilityQuestionTypes();
const ALL = [];
for (const ty of TYPES) ALL.push(...bank.generateProbabilityQuestions({ count: 400, allowedTypes: [ty.id] }));
const by = id => ALL.filter(q => q.type === id);
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
/* Parse an answer as a number: [[frac:n:d]], 0.25, 25%, or an integer. */
function val(s) {
  const f = /\[\[frac:(\d+):(\d+)\]\]/.exec(s); if (f) return Number(f[1]) / Number(f[2]);
  const p = /^([\d.]+)%$/.exec(s); if (p) return Number(p[1]) / 100;
  return Number(String(s).replace(/ /g, ""));
}
const simplified = s => { const f = /\[\[frac:(\d+):(\d+)\]\]/.exec(s); return !f || g(Number(f[1]), Number(f[2])) === 1; };
const eq = (a, b) => Math.abs(a - b) < 1e-9;

console.log("\nCOVERAGE");
t("22 question types, all generate", TYPES.length === 22 && TYPES.every(ty => by(ty.id).length === 400));

console.log("\nPROBABILITIES RECOUNTED FROM THE DIAGRAM");
let bad = 0;
for (const q of by("spinner-probability")) {
  const L = q.diagram.config.labels; const T = /lands on (?:a colour that is not )?(\w+)\?/.exec(q.prompt)[1];
  const n = L.filter(x => x === T).length; const p = /not/.test(q.prompt) ? (L.length - n) / L.length : n / L.length;
  if (!eq(val(q.answer), p) || !simplified(q.answer) || !q.prompt.includes(`${L.length} equal sectors`)) bad++;
}
t("spinners: sectors counted, fraction simplified", bad === 0);
bad = 0;
for (const q of by("bag-probability")) {
  let counts = q.diagram?.config?.counts;
  if (!counts) { counts = {}; for (const m of q.prompt.matchAll(/(\d+) (red|blue|green|yellow)/g)) counts[m[2]] = Number(m[1]); }
  const tot = Object.values(counts).reduce((s, v) => s + v, 0); const c = /that it is (\w+)/.exec(q.prompt)[1];
  if (!eq(val(q.answer), counts[c] / tot) || !simplified(q.answer)) bad++;
}
t("bags: counters counted from the drawing (or prompt)", bad === 0);
bad = 0;
for (const q of by("cards-letters")) {
  if (/letters of the word (\w+)/.test(q.prompt)) {
    const w = /word (\w+)/.exec(q.prompt)[1].split(""); const V = "AEIOU";
    const n = /a vowel/.test(q.prompt) ? w.filter(l => V.includes(l)).length : /a consonant/.test(q.prompt) ? w.filter(l => !V.includes(l)).length : w.filter(l => l === /letter (\w)\?/.exec(q.prompt)[1]).length;
    if (!eq(val(q.answer), n / w.length) || q.diagram.config.items.join("") !== w.join("")) bad++;
  } else {
    const N = Number(/1 to (\d+)/.exec(q.prompt)[1]); const e = /shows (.+)\?/.exec(q.prompt)[1];
    const F = { "an even number": v => v % 2 === 0, "a multiple of 3": v => v % 3 === 0, "a prime number": v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return v > 1; }, "a number greater than 7": v => v > 7, "a square number": v => Number.isInteger(Math.sqrt(v)), "a number with two digits": v => v >= 10, "a factor of 12": v => 12 % v === 0 }[e];
    const n = Array.from({ length: N }, (_, i) => i + 1).filter(F).length;
    if (!eq(val(q.answer), n / N)) bad++;
  }
}
t("cards and letter tiles: favourable outcomes recounted (primes by trial division)", bad === 0);
bad = 0;
for (const q of by("die-probability")) {
  const e = /rolling (.+)\?/.exec(q.prompt)[1];
  const isP = v => [2, 3, 5].includes(v);
  const F = { "a 4": v => v === 4, "an even number": v => v % 2 === 0, "an odd number": v => v % 2, "a number greater than 4": v => v > 4, "a number less than 3": v => v < 3, "a prime number": isP, "a factor of 6": v => 6 % v === 0, "a multiple of 3": v => v % 3 === 0, "a number that is at least 2": v => v >= 2, "a square number": v => v === 1 || v === 4 }[e];
  if (!eq(val(q.answer), [1, 2, 3, 4, 5, 6].filter(F).length / 6)) bad++;
}
t("die events recounted", bad === 0);
bad = 0;
for (const q of by("not-equally-likely").filter(q => q.diagram)) {
  const c = q.diagram.config; const tot = c.weights.reduce((s, v) => s + v, 0);
  const L = /landing on (\w)\?/.exec(q.prompt)[1]; const w = c.weights[c.labels.indexOf(L)];
  const ang = Number(/angle of (\d+)°/.exec(q.prompt)[1]);
  if (!eq(val(q.answer), w / tot) || ang !== w / tot * 360 || c.weights.every(x => x === c.weights[0])) bad++;
}
t("unequal spinners: drawn sector sizes match the stated angle and the answer", bad === 0);
bad = 0;
for (const q of by("probability-scale")) {
  const m = q.diagram.config.markers.find(x => x.label === q.answer);
  const P = { "rolling a number less than 7 on a die": 1, "rolling a 9 on a die": 0, "a coin landing tails": 0.5, "rolling a 1 or a 2 on a die": 1 / 3, "rolling a number greater than 1 on a die": 5 / 6, "choosing a blue counter from a bag of 3 blue and 1 red": 0.75, "choosing a red counter from a bag of 3 blue and 1 red": 0.25 }[/chance of (.+)\?/.exec(q.prompt)[1]];
  const nearest = q.diagram.config.markers.reduce((b, x) => (Math.abs(x.value - P) < Math.abs(b.value - P) ? x : b));
  if (!m || nearest.label !== q.answer) bad++;
}
t("probability scale: the answer letter is the marker nearest the true probability", bad === 0);

console.log("\nTABLES, COMPLEMENTS, EXPERIMENTS");
bad = 0;
for (const q of by("sum-to-one")) {
  const vals = q.table.rows.slice(1).map(r => r[1]);
  const known = vals.filter(v => v !== "?").map(val).reduce((s, v) => s + v, 0);
  if (!eq(val(q.answer) + known, 1) || !(val(q.answer) > 0)) bad++;
}
t("missing probability makes the table sum to exactly 1", bad === 0);
bad = 0;
for (const q of by("complement-calculate")) {
  const m = /is (\[\[frac:\d+:\d+\]\]|[\d.]+%?)\./.exec(q.prompt)[1];
  if (!eq(val(m) + val(q.answer), 1)) bad++;
}
t("P(A) + P(not A) = 1", bad === 0);
bad = 0;
for (const q of by("relative-frequency")) {
  const out = q.table.rows[0].slice(1); const f = q.table.rows[1].slice(1).map(Number);
  const trials = Number(/ (\d+) (?:times|cars)/.exec(q.prompt)[1]); const o = /of "(.+)"/.exec(q.prompt)[1];
  if (f.reduce((s, v) => s + v, 0) !== trials || !eq(val(q.answer), f[out.indexOf(o)] / trials)) bad++;
}
t("relative frequency: table totals the number of trials; answer = f ÷ trials", bad === 0);
bad = 0;
for (const q of by("expected-frequency")) {
  const a = val(q.answer);
  if (!Number.isInteger(a) || a < 0) bad++;
  if (q.diagram) { const L = q.diagram.config.labels; const n = Number(/spun (\d+) times/.exec(q.prompt)[1]); if (a !== L.filter(x => x === "Win").length / L.length * n) bad++; }
}
t("expected frequencies are whole numbers (spinner ones recounted)", bad === 0);
t("multi-part: P(yellow) = 0 is impossible, and (a),(b) simplified", by("multi-part-probability").every(q => q.subparts[2].answer === "0" && simplified(q.subparts[0].answer) && simplified(q.subparts[1].answer)));

console.log("\nADDED TYPES, WORKED OUT AGAIN");
bad = 0;
for (const q of by("fair-or-biased")) {
  const f = q.table.rows[1].slice(1).map(Number); const n = Number(/rolled (\d+) times/.exec(q.prompt)[1]); const hi = Math.max(...f);
  const say = n < 30 ? "We can’t tell yet" : hi >= 2.3 * n / 6 ? "It looks biased" : "It looks fair";
  if (f.reduce((s, v) => s + v, 0) !== n || !q.answer.startsWith(`${n / 6} of each. ${say}`) || (say === "It looks biased" && !q.answer.includes(`${f.indexOf(hi) + 1} came up ${hi} times`))) bad++;
}
t("fair or biased: the rolls total, the expected number and the verdict agree", bad === 0);
bad = 0;
for (const q of by("combine-results")) {
  const k = q.table.rows[1].slice(1).map(Number); const N = q.table.rows[2].slice(1).map(Number); const sum = L => L.reduce((s, v) => s + v, 0);
  if (!eq(val(q.answer), sum(k) / sum(N)) || k.some((v, i) => v < 1 || v >= N[i]) || Math.abs(k.reduce((s, v, i) => s + v / N[i], 0) / k.length - val(q.answer)) < 0.01) bad++;
}
t("combined results: every drop counted once, and the average of the shares is a wrong answer", bad === 0);
bad = 0;
for (const q of by("random-numbers")) {
  let m;
  if ((m = /#\(0, (\d+)\)/.exec(q.prompt))) { if (val(q.answer) !== Number(m[1]) + 1) bad++; continue; }
  const hi = Number(/#\(1, (\d+)\)/.exec(q.prompt)[1]);
  if ((m = /win to be ([\d.]+%?), so/.exec(q.prompt))) { if (!eq(val(m[1]) * hi, Number(q.answer))) bad++; } else if (!eq(val(q.answer), Number(/numbers 1 to (\d+)/.exec(q.prompt)[1]) / hi) || !simplified(q.answer)) bad++;
}
t("random numbers: the wins and the sample space recounted", bad === 0);
bad = 0;
for (const q of by("complement-forms")) {
  const x = /is (\[\[frac:\d+:\d+\]\]|[\d.]+%?)\. Write/.exec(q.prompt)[1]; const form = /as a (\w+)\.$/.exec(q.prompt)[1];
  if (!eq(val(x) + val(q.answer), 1) || !simplified(q.answer) || (form === "fraction") !== q.answer.includes("[[") || (form === "percentage") !== q.answer.endsWith("%")) bad++;
}
t("complements in another form: the two make 1, in the form that was asked for", bad === 0);
bad = 0;
const evt = s => { let m; if ((m = /^more than (\d+)/.exec(s))) return v => v > +m[1]; if ((m = /^less than (\d+)/.exec(s))) return v => v < +m[1]; if ((m = /^at least (\d+)/.exec(s))) return v => v >= +m[1]; if ((m = /^at most (\d+)/.exec(s))) return v => v <= +m[1]; if ((m = /^(\d+) or less/.exec(s))) return v => v <= +m[1]; if ((m = /^a multiple of (\d+)/.exec(s))) return v => v % m[1] === 0; return { odd: v => v % 2 === 1, even: v => v % 2 === 0, prime: v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return v > 1; } }[s]; };
for (const q of by("complementary-or-not")) {
  const [a, b] = [...q.prompt.matchAll(/“(.+?)”/g)].map(m => evt(m[1])); const N20 = Array.from({ length: 20 }, (_, i) => i + 1);
  if (N20.every(v => !!a(v) !== !!b(v)) !== q.answer.startsWith("Yes")) bad++;
  const both = /(\d+) is in both/.exec(q.answer); const nei = /(\d+) is in neither/.exec(q.answer);
  if (both && !(a(+both[1]) && b(+both[1])) || nei && (a(+nei[1]) || b(+nei[1]))) bad++;
}
t("complementary or not: every number from 1 to 20 checked, and the reasons are true", bad === 0);
bad = 0;
for (const q of by("table-could-be-right")) {
  const v = q.table.rows[1].slice(1).map(val); const s = v.reduce((x, y) => x + y, 0);
  if ((eq(s, 1) && v.every(x => x >= 0 && x <= 1)) !== q.answer.startsWith("Yes")) bad++;
}
t("tables that could or couldn’t be right: added again", bad === 0);

console.log("\nFORM AND LAYOUT");
t("every probability answer lies in [0, 1]", ALL.filter(q => /probability of|probability that|Find P|relative frequency/.test(q.prompt) && !q.subparts && /^(\[\[frac|0\.|1$|0$|\d+%$)/.test(q.answer)).every(q => val(q.answer) >= 0 && val(q.answer) <= 1));
let ok = 0, tried = 0;
for (const q of ALL.filter(q => q.marks === 1 && q.mcEligible !== false)) { tried++; const m = makeMultipleChoiceQuestion(q); if (m && m.choices.length === 4 && m.choices.includes(m.correctAnswer)) ok++; }
t("one-mark questions convert to 4-option multiple choice", ok === tried, `${ok}/${tried}`);
t("no two-step (compound) experiments — Stage 5 content", ALL.every(q => !/two dice|both|twice|and then|tossed twice/.test(q.prompt) || /replaced/.test(q.prompt)));
t("no NaN / undefined", ALL.every(q => !/NaN|undefined|Infinity/.test(JSON.stringify([q.prompt, q.answer, q.working, q.subparts, q.table]))));
console.log(fail ? `\n✗ ${fail} check(s) failed` : "\n✓ all probability checks passed");
process.exit(fail ? 1 : 0);
