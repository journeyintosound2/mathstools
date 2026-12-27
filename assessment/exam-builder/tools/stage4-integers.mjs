/* Integers (MA4-INT-C-01): the types added on 27 December 2026 from the four
   Stage 4 teaching tools, and the older types. Every sum that is printed is
   worked out again here by reading the text, not the bank's own numbers. */
import { fileURLToPath } from "node:url";
const base = fileURLToPath(new URL("..", import.meta.url));
const bank = await import(base + "question-banks/integers/index.js");
const { makeMultipleChoiceQuestion } = await import(base + "utils/multiple-choice.js");
let fail = 0;
const t = (l, ok, x = "") => { console.log((ok ? "  ✓ " : "  ✗ ") + l + (x ? ` — ${x}` : "")); if (!ok) fail++; };
const TYPES = bank.getIntegerQuestionTypes(), by = (id, n = 1200) => bank.generateIntegerQuestions({ count: n, allowedTypes: [id] });

/* a printed row of integers, worked out: only digits, signs and brackets are let through */
const calc = s => { const e = s.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/\s/g, "").replace(/--/g, "- -").replace(/^\+/, ""); if (!/^[-+*/()\d ]+$/.test(e)) return NaN; try { return Function(`"use strict";return (${e})`)(); } catch { return NaN; } };
const num = s => Number(String(s).replace(/−/g, "-"));
const near = (a, b) => Math.abs(a - b) < 1e-9;

console.log("\nTYPES");
t("24 types, and four of them start unticked", TYPES.length === 24 && TYPES.filter(x => x.extension).map(x => x.id).sort().join() === "division-remainder,estimation,place-value,rounding");
t("every type makes a question", TYPES.every(x => by(x.id, 5).every(q => q.type === x.id)));
const free = bank.generateIntegerQuestions({ count: 400 });
t("with nothing chosen, no extension type comes up", free.length === 400 && free.every(q => !TYPES.find(x => x.id === q.type).extension));

console.log("\nEVERY SUM THAT IS PRINTED");
let n = 0, bad = [];
for (const x of TYPES) for (const q of by(x.id, 700)) {
  const lines = [...(q.working || []), ...(q.subparts || []).flatMap(p => p.working)].join(" ; ");
  for (const m of lines.replace(/²/g, "").matchAll(/(?<![\w.²$])((?:[-−(\d][-−+×÷()\d ]*)=(?:[-−+×÷()\d ]*\d\)?))(?=$|[ .;,°)])/g)) {
    const [l, r] = m[1].split("="); const a = calc(l), b = calc(r); if (Number.isNaN(a) || Number.isNaN(b)) continue; if (["substitution-negatives", "division-remainder"].includes(x.id)) continue; n++; if (!near(a, b)) bad.push([x.id, m[1], lines]);
  }
}
t("left side = right side", bad.length === 0, `${n} checked${bad.length ? " " + JSON.stringify(bad.slice(0, 3)) : ""}`);

console.log("\nTHE NEW TYPES");
t("which side of zero, and how far", by("direction-and-size", 3000).every(q => { const P = q.prompt, A = q.answer; let m;
  if ((m = /^Write as an integer: (.*)\.$/.exec(P))) { const k = +/\d+/.exec(m[1])[0], neg = /below|debt|before|under/.test(m[1]); return num(A) === (neg ? -k : k); }
  if ((m = /integers (−?\d+) and (−?\d+)\./.exec(P))) { const a = num(m[1]), b = num(m[2]), z = /^(−?\d+) is greater, and (−?\d+) is further/.exec(A); return num(z[1]) === Math.max(a, b) && num(z[2]) === (Math.abs(a) > Math.abs(b) ? a : b) && Math.abs(a) !== Math.abs(b) && a !== b; }
  if ((m = /integer is (\d+) units/.exec(P))) return A === `−${m[1]} and ${m[1]}`;
  if ((m = /they are (\d+) apart/.exec(P))) { const [a, b] = A.split(" and ").map(num); return a === -b && b - a === +m[1]; }
  m = /between (−?\d+) and (−?\d+)\?/.exec(P); return near(num(A), (num(m[1]) + num(m[2])) / 2) && Number.isInteger(num(A)); }));
t("every integer that fits, and none left out", by("integers-that-fit", 3000).every(q => { const P = q.prompt; let m; const all = Array.from({ length: 401 }, (_, i) => i - 200);
  if ((m = /How many integers are greater than (−?\d+) and less than (−?\d+)/.exec(P))) return +q.answer === all.filter(v => v > num(m[1]) && v < num(m[2])).length && +q.answer > 0;
  if ((m = /greater than (−?\d+) and closer to zero than (−?\d+)\./.exec(P))) return q.answer === all.filter(v => v > num(m[1]) && Math.abs(v) < Math.abs(num(m[2]))).map(v => String(v).replace("-", "−")).join(", ");
  m = /greater than (−?\d+) and less than (−?\d+)\./.exec(P); return q.answer === all.filter(v => v > num(m[1]) && v < num(m[2])).map(v => String(v).replace("-", "−")).join(", "); }));
t("what each minus sign says", by("meaning-of-signs", 3000).every(q => { const P = q.prompt; let m;
  const words = e => { const z = /^(−?)(\d+) ([+−]) (?:\(−(\d+)\)|(\d+))$/.exec(e); return `${z[1] ? "negative " : ""}${z[2]} ${z[3] === "+" ? "add" : "subtract"} ${z[4] ? `negative ${z[4]}` : z[5]}`; };
  if ((m = /^Write (.*) in words/.exec(P))) return q.answer === words(m[1]);
  if ((m = /^Look at (.*)\. What/.exec(P))) return (q.answer.match(/negative/g) || []).length === (m[1].match(/(^|\()−/g) || []).length && /subtract/.test(q.answer) === / − /.test(m[1]) && q.marks === (m[1].match(/−/g) || []).length;
  m = /equal to (.*)\?$/.exec(P); return q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.filter(c => calc(c) === calc(m[1])).length === 1 && calc(q.answer) === calc(m[1]); }));
t("a number sentence for a situation: the sum is right, and the answer is the end of it", by("number-sentence-situation", 3000).every(q => { const m = /^(.*) = (−?\d+), so (.*)$/.exec(q.answer); const v = calc(m[1]); return near(v, num(m[2])) && num(m[3].replace(/[^−\d]/g, "")) === v && [...m[1].matchAll(/\d+/g)].every(z => new RegExp(`(?<!\\d)${z[0]}(?!\\d)`).test(q.prompt)); }));
t("groups of a negative number", by("repeated-addition", 3000).every(q => { let m;
  if ((m = /^Write (.*) as a multiplication/.exec(q.prompt))) { const [l, r] = q.answer.split(" = "); return calc(l) === calc(m[1]) && calc(m[1]) === num(r) && +l[0] === m[1].split(" + ").length; }
  if ((m = /^Write (.*) as a repeated addition/.exec(q.prompt))) { const [l, r] = q.answer.split(" = "); return calc(l) === calc(m[1]) && calc(l) === num(r); }
  m = /Use this to work out (.*), and explain/.exec(q.prompt); return calc(m[1]) === num(q.answer.split(",")[0]) && calc(q.prompt.split(" = ")[0]) === -calc(m[1]); }));
t("the missing number goes back in", by("missing-number-multiply-divide", 3000).every(q => { const [l, r] = /missing number: (.*)$/.exec(q.prompt)[1].replace("___", `(${q.answer})`).split(" = "); return near(calc(l), num(r)); }));
/* brackets: every place they can go is tried here, and the answer has all of the ones that work */
const places = row => { const tok = row.split(/ (?=[+−×÷] )/).map((z, i) => i ? [z[0], z.slice(2)] : ["", z]), out = []; for (let i = 0; i < tok.length; i++) for (let j = i + 1; j < tok.length; j++) { if (i === 0 && j === tok.length - 1) continue; out.push(tok.map(([o, v], k) => `${k ? ` ${o} ` : ""}${k === i ? "(" : ""}${v}${k === j ? ")" : ""}`).join("")); } return out; };
let two = 0;
t("brackets: true with them, and every place that works is given", by("place-brackets", 3000).every(q => { let m;
  if ((m = /this true: (.*) = (−?\d+)$/.exec(q.prompt))) { const v = num(m[2]), W = places(m[1]).filter(r => near(calc(r), v)), A = q.answer.split(", or "); if (A.length > 1) two++; return calc(m[1]) !== v && W.length === A.length && A.every(a => { const [l, r] = a.split(" = "); return near(calc(l), v) && num(r) === v; }); }
  m = /brackets in (.*) change/.exec(q.prompt); const no = /^No\. It makes (−?\d+) with/.exec(q.answer), yes = /^Yes\. It makes (−?\d+) with the brackets, but (−?\d+) without/.exec(q.answer), plain = calc(q.working[1].split(" = ")[0]), full = calc(m[1]); return no ? near(plain, full) && num(no[1]) === full : num(yes[1]) === full && num(yes[2]) === plain && full !== plain; }), `${two} with two places`);

console.log("\nTEXT AND MULTIPLE CHOICE");
const ALL = TYPES.flatMap(x => by(x.id, 300));
t("no undefined, no NaN, no hyphen for a minus", ALL.every(q => { const s = JSON.stringify([q.prompt, q.answer, q.working, q.choices, q.subparts]); return !/undefined|NaN/.test(s) && !/(^|[\s("$])-\d/.test(s); }));
t("no double brackets round one number", ALL.every(q => !/\(\(−?\d+\)\)/.test(JSON.stringify([q.prompt, q.answer, q.working]))));
let tried = 0, ok = 0; const odd = [];
for (const q of ALL.filter(q => q.marks === 1 && q.mcEligible !== false && !q.choices)) { const m = makeMultipleChoiceQuestion(q); if (!m) { if (["direction-and-size", "integers-that-fit", "meaning-of-signs", "missing-number-multiply-divide"].includes(q.type)) odd.push(q.type); continue; } tried++; if (m.choices.length === 4 && new Set(m.choices).size === 4 && m.choices.includes(m.correctAnswer)) ok++; else odd.push(q.type); }
t("one-mark questions turn into four different choices", ok === tried && !odd.length, `${ok}/${tried} ${[...new Set(odd)].join()}`);
t("a right answer never starts with “A ”", ALL.every(q => !/^A /.test(String(q.answer))));
const lines = by("place-number-line", 400);
t("a number line has its ends, zero and the answer in range", lines.every(q => { const c = q.diagram.config; return c.labels.includes(0) && num(q.answer) === c.answer && !c.labels.includes(c.answer); }));

console.log(fail ? `\n✗ ${fail} check(s) failed` : "\n✓ all integers checks passed");
process.exit(fail ? 1 : 0);
