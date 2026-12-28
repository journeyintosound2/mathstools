/* Every one-mark question in every bank, made into multiple choice. Four different choices, one of
   them right; an amount is never less than nothing, and a wrong amount is written like the right one.
   (28 December 2026: "260 m" and "260m" were both on offer, and so was "6 g²r²o²u²p²s²".) */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), N = 60;
const { makeMultipleChoiceQuestion } = await import(ROOT + "/utils/multiple-choice.js");
const walk = d => readdirSync(d).flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : f === "index.js" ? [p] : []; });
const bad = { "two choices that are the same": [], "an amount less than nothing": [], "an amount written another way": [], "a word treated as algebra": [], "the right answer is missing": [] };
let made = 0, types = 0;
for (const file of walk(ROOT + "/question-banks")) {
  const b = await import(file), list = Object.keys(b).find(k => /^get.*Types$/.test(k)), gen = Object.keys(b).find(k => /^generate.*Questions$/.test(k));
  if (!list || !gen) continue;
  for (const t of b[list]()) {
    types++;
    for (const q of b[gen]({ count: N, allowedTypes: [t.id] })) {
      const r = makeMultipleChoiceQuestion(q);
      if (!r) continue;
      made++;
      const C = r.choices.map(String), A = String(r.correctAnswer), say = k => bad[k].push(`${path.basename(path.dirname(file))}/${t.id}: ${JSON.stringify([A, C])}`);
      if (new Set(C.map(c => c.replace(/\s+/g, ""))).size !== 4) say("two choices that are the same");
      if (!C.includes(A)) say("the right answer is missing");
      if (/^\$?\d[\d. ]*( [a-z]+)?$/i.test(A) && /[$a-z]/i.test(A) && !Array.isArray(q.mcDistractors) && C.some(c => /^\$?[-−]/.test(c))) say("an amount less than nothing");
      if (/^\d[\d.]* [a-z]+$/i.test(A) && C.some(c => /^\d[\d.]*[a-z]+$/i.test(c))) say("an amount written another way");
      if (C.some(c => /[a-z]²[a-z]²[a-z]²[a-z]²/i.test(c))) say("a word treated as algebra");
    }
  }
}
console.log(`${types} types, ${made} multiple-choice questions`);
let fail = 0;
for (const [k, v] of Object.entries(bad)) { console.log(`  ${v.length ? "✗" : "✓"} ${k}: ${v.length}${v.length ? "  " + v[0].slice(0, 200) : ""}`); fail += v.length; }
process.exit(fail ? 1 : 0);
