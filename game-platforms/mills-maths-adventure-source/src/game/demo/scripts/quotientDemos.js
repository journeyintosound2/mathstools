/**
 * THE QUOTIENT TEMPLE — the shared demo for every station + trial
 * (2026-12-13; the live-demo standing rule). Alby plays two questions from
 * the station the student opened:
 *   example 1  the keypad (the answer goes in by itself), the clock, the medal
 *              track — and the temple's big idea: "7 × what = 56?"
 *   example 2  the watcher answers in their head first; then what a slip
 *              shows (the fact family + one quick way) and where Practise is
 * A trial plays its own format (Remainder Run shows the r key). The clock is
 * frozen and nothing is recorded while it plays (quotientStore asks
 * isDemoActive()). It auto-plays the first time a PLAYABLE station opens.
 */
import { useQuotient } from "../../quotient/quotientStore.js";
import {
  stationOf, divFact, divQuestion, trialQuestion, seeded, questionText, sealDone, stationPlayable,
} from "../../../data/quotient/quotientTables.js";
import { isAdminMode } from "../../../data/adminMode.js";

const SCOPE = ".qt-panel";
const st = () => useQuotient.getState();

/** Two different questions from the open station (never an answer of 1 — it would wait for a second digit). */
export function quotientDemoRounds() {
  const station = stationOf(st().station) || stationOf("d10");
  if (station.kind === "trial") {
    const rand = seeded(11);
    const want = { tmissing: ["mf1", "md"], tremainder: ["rem", "rem"], tbig: ["big", "big"], tfinale: ["frac", "mul"] }[station.key];
    const out = [];
    for (let i = 0; i < 400 && out.length < 2; i++) {
      const q = trialQuestion(station.key, rand);
      const ok = q.kind === want[out.length] && q.ans !== 1 && String(q.ans)[0] !== "1" && (q.kind !== "rem" || (q.ans2 > 0 && q.ans >= 2)) && (!out.length || q.key !== out[0].key);
      if (ok) out.push(q);
    }
    return out;
  }
  const t1 = station.kind === "table" ? station.table : (station.newTables || [7])[0];
  const t2 = station.kind === "table" ? t1 : (station.newTables || [7, 9])[1] || t1;
  const pick = (t, qs) => divQuestion(divFact(t, qs.find((q) => t * q >= 10) || 8));
  const r1 = pick(t1, [8, 6, 7, 4]);
  let r2 = pick(t2, [7, 9, 3, 5]);
  if (r2.key === r1.key) r2 = pick(t2, [9, 3]);
  return [r1, r2];
}

async function typeIn(d, text) {
  for (const ch of String(text)) {
    const re = ch === "r" ? /^r$/ : new RegExp(`^${ch}$`);
    await d.tap(d.btn(re, SCOPE), () => (ch === "r" ? st().pressR() : st().press(ch)), { linger: 240 });
    await d.sleep(170);
  }
}
const answerKeys = (r) => (r.kind === "rem" ? `${r.ans}r${r.ans2}` : String(r.ans));
const sayAnswer = (r) => (r.kind === "rem" ? `${r.ans} r ${r.ans2}` : String(r.ans));
function familyLine(r) {
  switch (r.kind) {
    case "rem": return `${r.divisor} × ${r.ans} = ${r.divisor * r.ans}, and ${r.ans2} left over.`;
    case "big": return `It's ${r.base.dividend} ÷ ${r.base.divisor} = ${r.base.ans}, made bigger.`;
    case "mul": return `${r.a} × ${r.b} = ${r.ans}.`;
    case "md": return `Which × fact has ${r.quotient} and makes ${r.dividend}? ${r.ans} × ${r.quotient}!`;
    case "mf1": return `▢ × ${r.divisor} = ${r.dividend} is just ${r.dividend} ÷ ${r.divisor}.`;
    case "frac": return `A fraction bar means divide: ${r.dividend} ÷ ${r.divisor}. Think ${r.divisor} × what = ${r.dividend}?`;
    default: return `Think multiplication: ${r.divisor} × what = ${r.dividend}? ${r.divisor} × ${r.ans} = ${r.dividend}!`;
  }
}

export const QUOTIENT_DEMOS = [
  {
    key: "quotient",
    name: "Quotient Temple",
    icon: "➗",
    host: "Alby",
    store: useQuotient,
    maxPoints: 1,
    endsOn: "celebrate",
    rounds: quotientDemoRounds,
    ready: (s) => s.status === "play",
    // Only once a real station is open (not a locked card, not before the Seal lesson).
    autoplayWhen: (s) => s.status === "menu" && sealDone() && Boolean(s.station) && stationPlayable(s.station, { admin: isAdminMode() }),
    examples: [
      async (d, r) => {
        d.step(1, "Answer as fast as you can");
        await d.say(`Every station is a race! Here's one: **${questionText(r).replace(/ =$/, "")}**.`);
        await d.say(familyLine(r), { ms: 3200 });
        await d.point(d.sel(".tt-pad", null, SCOPE), { ms: 700 });
        await d.say(r.kind === "rem" ? `Type **${r.ans}**, tap **r**, then the remainder **${r.ans2}**.` : `Tap the numbers — or type them. **${sayAnswer(r)}**…`, { ms: 2400 });
        await typeIn(d, answerKeys(r));
        await d.say("No Enter needed — the answer goes in by itself. ✓", { ms: 2800 });
        d.step(2, "Beat the clock");
        await d.point(d.sel(".tt-clock", null, SCOPE), { ms: 600 });
        await d.say("You get **90 seconds**. The clock is stopped while I show you.");
        await d.point(d.sel(".tt-track", null, SCOPE), { ms: 600 });
        await d.say("Every right answer moves you along the track — past 🥉 bronze and 🥈 silver to 🥇 gold!");
      },
      async (d, r) => {
        d.step(3, "Your turn to think");
        await d.think(`What's **${questionText(r).replace(/ =$/, "")}**? Find the times-table fact in your head — quick!`, 2800);
        await typeIn(d, answerKeys(r));
        await d.say(`**${sayAnswer(r)}** ✓ — ${familyLine(r)}`);
        d.step(4, "Slips and practice");
        await d.say("A slip costs a little time, never points: you'll see the fact family and a quick way — type the answer, and that fact comes back soon.");
        await d.say("Not ready for the clock? Press **Practise** — no timer, and it starts with fact families like 7 × ▢ = 56. Win a 🥉 to open the next station!");
      },
    ],
  },
];
