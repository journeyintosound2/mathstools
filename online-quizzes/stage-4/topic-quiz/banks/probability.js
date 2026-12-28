/* Probability — MA4-PRO-C-01 — whole-topic quiz bank.
   Content statements: determine probabilities for chance experiments ·
   determine probabilities for complementary events.
   Single-step experiments only (two-step experiments are Stage 5). Every
   spinner, bag and card set is drawn from the counts the answer uses.
   Probabilities may be typed as a fraction, decimal or percentage unless the
   question asks for one form; fractions must be simplified. */
const C = window.MMTQCore;
const { ri, pick, shuffle, sample, gcd, fmt, frac } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const P = (config, scale = 1.0, maxH = 300) => ({ engine: "probability-engine", config, scale, maxH });
const COLOURS = ["Red", "Blue", "Green", "Yellow", "Purple", "Orange"];
const fr = (n, d) => ({ mode: "frac", n, d, answerHTML: frac(n, d) });
const isPrime = n => C.isPrime(n);
const EVENTS = [
  ["an even number", n => n % 2 === 0], ["an odd number", n => n % 2 === 1], ["a prime number", isPrime],
  ["a multiple of 3", n => n % 3 === 0], ["a number greater than K", (n, k) => n > k], ["a number less than K", (n, k) => n < k], ["a multiple of 5", n => n % 5 === 0]
];
function cardEvent(N) {
  for (;;) {
    const [w, f] = pick(EVENTS), k = ri(2, N - 2);
    const name = w.replace("K", k);
    const fav = Array.from({ length: N }, (_, i) => i + 1).filter(n => f(n, k)).length;
    if (fav > 0 && fav < N) return { name, fav, k };
  }
}

/* ================================ BASIC ================================ */
add("basic", "b-sample-space", "Sample spaces", () => {
  const k = pick(["die", "spinner", "cards", "letters"]);
  if (k === "die") return { prompt: `A fair six-sided die is rolled. How many outcomes are in the sample space?`, mode: "num", value: 6, why: `The sample space is {1, 2, 3, 4, 5, 6}: 6 outcomes.`, key: "die" };
  if (k === "spinner") { const n = ri(3, 8), labels = Array.from({ length: n }, (_, i) => String(i + 1)); return { prompt: `This spinner is spun once. How many outcomes are in the sample space?`, diagram: P({ diagramType: "spinner", labels }), mode: "num", value: n, why: `It can land on ${labels.join(", ")}: ${n} outcomes.` }; }
  if (k === "cards") { const n = ri(5, 12), items = Array.from({ length: n }, (_, i) => String(i + 1)); return { prompt: `One card is chosen at random. How many outcomes are in the sample space?`, diagram: P({ diagramType: "cards", items }), mode: "num", value: n, why: `Each card is one outcome: ${n}.` }; }
  const w = pick(["MATHS", "NUMBER", "CHANCE", "SPINNER", "DICE"]); const u = [...new Set(w.split(""))];
  return { prompt: `The letters of <b>${w}</b> are on tiles, and one tile is chosen. How many <b>different</b> letters could be chosen?`, diagram: P({ diagramType: "cards", items: w.split("") }), mode: "num", value: u.length, why: `The different letters are ${u.join(", ")}: ${u.length}.` };
});
add("basic", "b-chance-words", "Describe chance in words", () => {
  const items = [
    ["rolling a 7 on a normal six-sided die", "Impossible"], ["the sun rising in the east tomorrow", "Certain"], ["a fair coin landing on heads", "Even chance"],
    ["rolling a number less than 7 on a six-sided die", "Certain"], ["rolling a 6 on a six-sided die", "Unlikely"], ["rolling a number greater than 1 on a six-sided die", "Likely"],
    ["choosing an even number from cards numbered 1 to 10", "Even chance"], ["choosing a blue counter from a bag of 9 blue and 1 red counter", "Likely"],
    ["choosing a red counter from a bag of 9 blue and 1 red counter", "Unlikely"], ["it snowing in Sydney in January", "Unlikely"]
  ];
  const [e, a] = pick(items);
  const opts = ["Impossible", "Unlikely", "Even chance", "Likely", "Certain"];
  return { prompt: `Which word best describes the chance of ${e}?`, mode: "mc", options: opts, correct: opts.indexOf(a), keepOrder: true, why: `${a}${{ Impossible: ": it cannot happen (probability 0).", Certain: ": it must happen (probability 1).", "Even chance": ": it is as likely to happen as not (probability ½).", Unlikely: ": less than an even chance.", Likely: ": more than an even chance." }[a]}`, key: e };
});
add("basic", "b-scale", "The 0 to 1 probability scale", () => {
  const items = [["rolling a 7 on a six-sided die", 0], ["a coin landing on tails", 0.5], ["rolling a number from 1 to 6 on a six-sided die", 1], ["rolling a 1 on a six-sided die", 1 / 6], ["rolling a number greater than 1 on a six-sided die", 5 / 6]];
  const [e, p] = pick(items);
  const vals = shuffle([0, 1 / 6, 0.5, 5 / 6, 1].filter(v => v !== p)).slice(0, 3).concat(p).sort((a, b) => a - b);
  const L = ["A", "B", "C", "D"];
  return { prompt: `Which letter on the probability scale best shows the chance of ${e}?`, diagram: P({ diagramType: "scale", markers: vals.map((v, i) => ({ value: v, label: L[i] })) }, 1.0, 200), mode: "mc", options: L, correct: vals.indexOf(p), keepOrder: true, why: `The probability is ${p === 0 ? "0 (impossible)" : p === 1 ? "1 (certain)" : p === 0.5 ? "½ (even chance)" : p < 0.5 ? "1/6, close to 0" : "5/6, close to 1"}.`, key: e + vals.join() };
});
add("basic", "b-die", "Probability with a die", () => {
  const ev = pick([["a 4", n => n === 4], ["an even number", n => n % 2 === 0], ["a number greater than 4", n => n > 4], ["a number less than 3", n => n < 3], ["a prime number", isPrime], ["a 1 or a 6", n => n === 1 || n === 6], ["a multiple of 3", n => n % 3 === 0], ["a number less than 5", n => n < 5]]);
  const fav = [1, 2, 3, 4, 5, 6].filter(ev[1]);
  return { prompt: `A fair six-sided die is rolled. What is the probability of rolling ${ev[0]}?`, ...fr(fav.length, 6), why: `Favourable outcomes: ${fav.join(", ")} (${fav.length} of 6). P = ${fav.length}/6${gcd(fav.length, 6) > 1 ? ` = ${C.fracText(fav.length, 6)}` : ""}.`, key: ev[0] };
});
add("basic", "b-spinner", "Probability with a spinner", () => {
  const n = pick([4, 5, 6, 8, 10]), cols = sample(COLOURS, ri(2, 3));
  let labels; do { labels = Array.from({ length: n }, () => pick(cols)); } while (new Set(labels).size < cols.length);
  labels = shuffle(labels);
  const c = pick(cols), f = labels.filter(l => l === c).length;
  return { prompt: `The spinner has ${n} equal sectors. What is the probability that it lands on <b>${c}</b>?`, diagram: P({ diagramType: "spinner", labels }), ...fr(f, n), why: `${f} of the ${n} equal sectors ${f === 1 ? "is" : "are"} ${c}: P = ${C.fracText(f, n)}.` };
});
add("basic", "b-bag", "Probability with counters in a bag", () => {
  const cols = sample(["red", "blue", "green", "yellow"], ri(2, 3)), counts = {};
  cols.forEach(c => counts[c] = ri(1, 6));
  const tot = Object.values(counts).reduce((a, b) => a + b, 0), c = pick(cols);
  return { prompt: `A counter is taken at random from the bag. What is the probability that it is <b>${c}</b>?`, diagram: P({ diagramType: "bag", counts }), ...fr(counts[c], tot), why: `${counts[c]} of the ${tot} counters are ${c}: P = ${C.fracText(counts[c], tot)}.` };
});
add("basic", "b-cards", "Probability with numbered cards", () => {
  const N = pick([8, 10, 12, 15, 20]), e = cardEvent(N);
  return { prompt: `Cards numbered 1 to ${N} are shuffled and one is chosen. What is the probability that it shows <b>${e.name}</b>?`, ...fr(e.fav, N), why: `${e.fav} of the ${N} cards show ${e.name}: P = ${C.fracText(e.fav, N)}.` };
}, q => { const N = +q.prompt.match(/1 to (\d+)/)[1]; const e = q.prompt.match(/shows <b>(.+)<\/b>/)[1]; const k = +(e.match(/than (\d+)/) || [])[1]; const ev = EVENTS.find(([w]) => w.replace("K", k) === e); const fav = Array.from({ length: N }, (_, i) => i + 1).filter(n => ev[1](n, k)).length; return fav * q.d === q.n * N ? null : "card count"; });

add("basic", "b-count-or-try", "Count the outcomes, or try it?", () => {
  // Only equally likely outcomes can be counted. The others have to be tried.
  const COUNT = ["a fair die landing on 6", "a coin landing on heads", "a day of the week that is picked at random starting with T", "a card from 1 to 20 that is picked at random being a multiple of 5"];
  const TRY = ["a paper cup landing on its side", "a bottle cap landing top up", "a building brick landing on its side", "your next paper ball going in the bin", "a bus being late on a school day", "a seed sprouting"];
  const count = Math.random() < 0.5, a = pick(count ? COUNT : TRY), wrong = sample(count ? TRY : COUNT, 3), opts = shuffle([a, ...wrong]);
  return { prompt: count ? `Which chance can you work out by <b>counting outcomes</b>, without trying it?` : `Which chance can you only estimate by <b>trying it</b> a lot of times?`, mode: "mc", options: opts.map(o => o[0].toUpperCase() + o.slice(1)), correct: opts.indexOf(a), why: count ? `The outcomes are equally likely, so you can count the ones that fit.` : `The outcomes aren’t equally likely, so counting them doesn’t give the chance. Try it many times and see how often it happens.`, key: a };
});
add("basic", "b-complement", "The chance that it doesn’t happen", () => {
  if (Math.random() < 0.5) {
    const n = pick([5, 6, 8, 10]), cols = sample(COLOURS, 3); let labels; do { labels = Array.from({ length: n }, () => pick(cols)); } while (new Set(labels).size < 3); labels = shuffle(labels);
    const c = pick(cols), f = labels.filter(l => l === c).length;
    return { prompt: `The spinner has ${n} equal sectors. What is the probability that it does <b>not</b> land on <b>${c}</b>?`, diagram: P({ diagramType: "spinner", labels }), ...fr(n - f, n), why: `${f} of the ${n} sectors ${f === 1 ? "is" : "are"} ${c}, so ${n - f} ${n - f === 1 ? "isn’t" : "aren’t"}: P(not ${c}) = ${C.fracText(n - f, n)}. The two chances make 1.` };
  }
  const N = pick([10, 12, 20]), [name, f] = pick([["a multiple of 5", n => n % 5 === 0], ["a multiple of 3", n => n % 3 === 0], ["more than 8", n => n > 8], ["a square number", n => Number.isInteger(Math.sqrt(n))], ["a 1", n => n === 1]]);
  const k = Array.from({ length: N }, (_, i) => i + 1).filter(f).length;
  return { prompt: `One card is chosen at random from cards numbered 1 to ${N}. What is the probability that it is <b>not</b> ${name}?`, ...fr(N - k, N), why: `${k} of the ${N} cards ${k === 1 ? "fits" : "fit"} ‘${name}’, so ${N - k} ${N - k === 1 ? "doesn’t" : "don’t"}: P = ${C.fracText(N - k, N)}.` };
});

/* =============================== EXPECTED ============================== */
add("expected", "e-fdp", "Probability as a fraction, decimal and percentage", () => {
  const d = pick([4, 5, 8, 10, 20, 25]), n = ri(1, d - 1), form = pick(["decimal", "percent"]);
  const thing = pick([`A spinner has ${d} equal sectors and ${n} of them are shaded.`, `A bag holds ${d} marbles and ${n} of them are green.`]);
  return { prompt: `${thing} Write the probability of getting ${/shaded/.test(thing) ? "a shaded sector" : "a green marble"} as a <b>${form === "decimal" ? "decimal" : "percentage"}</b>.`, mode: "frac", n, d, form, answerHTML: form === "decimal" ? fmt(n / d) : fmt(n / d * 100) + "%", why: `P = ${n}/${d} = ${fmt(n / d)} = ${fmt(n / d * 100)}%.` };
});
add("expected", "e-complement", "P(not A) = 1 − P(A)", () => {
  const k = pick(["frac", "dec", "pct"]);
  if (k === "frac") { const d = pick([5, 7, 8, 9, 10, 12, 20]); let n; do { n = ri(1, d - 1); } while (gcd(n, d) > 1); const ev = pick(["Sam wins the race", "it rains tomorrow", "the bus is late", "a seed sprouts"]); return { prompt: `The probability that ${ev} is ${frac(n, d)}. What is the probability that this does <b>not</b> happen?`, ...fr(d - n, d), why: `P(not) = 1 − ${n}/${d} = ${d - n}/${d}.` }; }
  if (k === "dec") { const p = ri(5, 95) / 100; return { prompt: `The probability of an event is ${fmt(p)}. What is the probability of its complement?`, mode: "frac", n: Math.round((1 - p) * 100), d: 100, simplest: false, answerHTML: fmt(1 - p), why: `1 − ${fmt(p)} = ${fmt(1 - p)}.` }; }
  const p = ri(1, 19) * 5; return { prompt: `There is a ${p}% chance of rain tomorrow. What is the chance that it does <b>not</b> rain?`, mode: "frac", n: 100 - p, d: 100, answerHTML: `${100 - p}%`, why: `100% − ${p}% = ${100 - p}%.` };
});
add("expected", "e-complement-event", "Describe the complementary event", () => {
  const items = [
    ["rolling an even number on a die", "rolling an odd number", ["rolling a 6", "rolling a number less than 6", "rolling a 1"]],
    ["rolling a number greater than 4 on a die", "rolling a number less than or equal to 4", ["rolling a number less than 4", "rolling a 5", "rolling a number greater than 5"]],
    ["a coin landing on heads", "the coin landing on tails", ["the coin landing on heads twice", "the coin landing on its edge", "rolling a 6"]],
    ["choosing a vowel from the letters of a word", "choosing a consonant", ["choosing the letter A", "choosing a vowel", "choosing the last letter"]],
    ["the spinner landing on red", "the spinner not landing on red", ["the spinner landing on blue", "the spinner landing on red twice", "the spinner landing between colours"]],
    ["a team winning a soccer game", "the team not winning (a draw or a loss)", ["the team losing", "the team drawing", "the other team scoring"]]
  ];
  const [e, a, wrong] = pick(items);
  const opts = shuffle([a, ...wrong]);
  return { prompt: `What is the <b>complement</b> of the event "${e}"?`, mode: "mc", options: opts, correct: opts.indexOf(a), why: `The complement is everything else that can happen: "${a}". Together they cover every outcome and cannot both happen.`, key: e };
});
add("expected", "e-sum-to-one", "Probabilities add to 1", () => {
  for (;;) {
    const cols = sample(COLOURS, ri(3, 4));
    const ps = cols.map(() => ri(1, 9) * 5); const s = ps.slice(0, -1).reduce((a, b) => a + b, 0); if (s >= 95) continue;
    ps[ps.length - 1] = 100 - s; if (ps[ps.length - 1] <= 0) continue;
    const miss = ri(0, cols.length - 1);
    const tbl = `<table class="dtab"><tr><th>Colour</th>${cols.map(c => `<td>${c}</td>`).join("")}</tr><tr><th>Probability</th>${ps.map((p, i) => i === miss ? `<td class="q">?</td>` : `<td>${fmt(p / 100)}</td>`).join("")}</tr></table>`;
    return { prompt: `A spinner can land on these colours. Find the missing probability.${tbl}`, mode: "frac", n: ps[miss], d: 100, form: "decimal", answerHTML: fmt(ps[miss] / 100), why: `The probabilities add to 1: 1 − (${ps.filter((_, i) => i !== miss).map(p => fmt(p / 100)).join(" + ")}) = ${fmt(ps[miss] / 100)}.` };
  }
});
add("expected", "e-relative-frequency", "Relative frequency", () => {
  const exp = pick([["A drawing pin is dropped", ["Point up", "Point down"]], ["A coin is tossed", ["Heads", "Tails"]], ["A paper cup is thrown", ["Upright", "Upside down", "On its side"]]]);
  const N = pick([20, 25, 40, 50, 100, 200]);
  let f;
  // A coin's results should look like a coin's: within 10% of half.
  if (exp[1][0] === "Heads") { const h = Math.round(N / 2 + ri(-N / 10, N / 10)); f = [h, N - h]; } else do { const cuts = Array.from({ length: exp[1].length - 1 }, () => ri(1, N - 1)).sort((a, b) => a - b); f = cuts.map((c, i) => c - (i ? cuts[i - 1] : 0)).concat(N - cuts[cuts.length - 1]); } while (f.some(v => v < 2));
  const i = ri(0, exp[1].length - 1);
  const tbl = `<table class="dtab"><tr><th>Outcome</th>${exp[1].map(o => `<td>${o}</td>`).join("")}</tr><tr><th>Frequency</th>${f.map(v => `<td>${v}</td>`).join("")}</tr></table>`;
  return { prompt: `${exp[0]} ${N} times. The results are in the table.${tbl}What is the relative frequency of <b>${exp[1][i]}</b>, as a decimal?`, mode: "frac", n: f[i], d: N, form: "decimal", answerHTML: fmt(f[i] / N), why: `Relative frequency = ${f[i]} ÷ ${N} = ${fmt(f[i] / N)}.` };
});
add("expected", "e-expected", "Expected number of outcomes", () => {
  const k = pick([0, 1, 2]);
  if (k === 0) { const n = pick([60, 120, 300, 600]), face = ri(1, 6); return { prompt: `A fair die is rolled ${n} times. About how many times would you expect to roll a ${face}?`, mode: "num", value: n / 6, why: `P(${face}) = 1/6, and 1/6 × ${n} = ${n / 6}.` }; }
  if (k === 1) { const p = pick([2, 4, 5, 10, 20, 25]), n = pick([200, 400, 500, 1000]); return { prompt: `The probability that a light globe is faulty is ${p}%. Out of ${n} globes, how many would you expect to be faulty?`, mode: "num", value: n * p / 100, why: `${p}% of ${n} = ${fmt(n * p / 100)}.` }; }
  const d = pick([4, 5, 8, 10]), nn = ri(1, d - 1), t = d * pick([10, 20, 25, 50]);
  return { prompt: `A spinner has ${d} equal sectors and ${nn} of them are blue. It is spun ${t} times. How many times would you expect it to land on blue?`, mode: "num", value: t * nn / d, why: `P(blue) = ${nn}/${d}, and ${nn}/${d} × ${t} = ${fmt(t * nn / d)}.` };
});
add("expected", "e-not-equal", "Outcomes that are not equally likely", () => {
  for (;;) {
    const parts = pick([[2, 1, 1], [3, 1], [1, 1, 2], [3, 2, 1], [2, 2, 1, 1], [4, 1, 1, 2]]);
    const labels = sample(["A", "B", "C", "D"], parts.length);
    const tot = parts.reduce((a, b) => a + b, 0); const i = ri(0, parts.length - 1);
    if (parts.filter(p => p === parts[i]).length === parts.length) continue;
    const angles = parts.map(p => p / tot * 360);
    if (angles.some(a => !Number.isInteger(a))) continue;
    return { prompt: `A spinner has ${parts.length} sectors of angles ${angles.map((a, j) => `${labels[j]} = ${a}°`).join(", ")}. What is the probability that it lands on <b>${labels[i]}</b>?`, diagram: P({ diagramType: "spinner", labels, weights: parts }), ...fr(parts[i], tot), why: `The sectors are not equal, so use the angle: ${angles[i]}/360 = ${C.fracText(parts[i], tot)}.` };
  }
});
add("expected", "e-letters", "Probability with letters", () => {
  const w = pick(["MISSISSIPPI", "BANANA", "PROBABILITY", "STATISTICS", "MATHEMATICS", "AUSTRALIA", "PARALLEL"]);
  const V = "AEIOU", L = w.split("");
  const k = pick(["vowel", "consonant", "letter"]);
  let fav, name;
  if (k === "vowel") { fav = L.filter(l => V.includes(l)).length; name = "a vowel"; }
  else if (k === "consonant") { fav = L.filter(l => !V.includes(l)).length; name = "a consonant"; }
  else { const l = pick([...new Set(L)].filter(x => L.filter(y => y === x).length > 1)); fav = L.filter(x => x === l).length; name = `the letter ${l}`; }
  return { prompt: `The letters of <b>${w}</b> are on tiles in a bag, and one tile is chosen at random. What is the probability that it is ${name}?`, diagram: P({ diagramType: "cards", items: L }, 1.0, 200), ...fr(fav, L.length), why: `${fav} of the ${L.length} tiles: P = ${C.fracText(fav, L.length)}.` };
});

add("expected", "e-fair-or-biased", "Fair or biased?", () => {
  const ty = pick(["fair", "biased", "few"]), n = ty === "few" ? 12 : pick([60, 120]), e = n / 6; let f, t = 0;
  do { f = [0, 0, 0, 0, 0, 0]; const b = ri(0, 5); for (let i = 0; i < n; i++) f[ty === "biased" && Math.random() < 0.35 ? b : ri(0, 5)]++; t++; }
  while (t < 5000 && !(ty === "fair" ? Math.max(...f) <= e * 1.4 && Math.min(...f) >= e * 0.6 : ty === "biased" ? Math.max(...f) >= e * 2.3 && f.filter(v => v > e * 1.5).length === 1 : Math.max(...f) === 4 || Math.max(...f) === 5));
  const m = Math.max(...f), face = f.indexOf(m) + 1, opts = ["It looks fair", "It looks biased", "We can’t tell yet: roll it many more times"];
  const tbl = `<table class="dtab"><tr><th>Number</th>${f.map((_, i) => `<td>${i + 1}</td>`).join("")}</tr><tr><th>Times</th>${f.map(v => `<td>${v}</td>`).join("")}</tr></table>`;
  return { prompt: `A die is rolled ${n} times. Is it fair?${tbl}`, mode: "mc", options: opts, correct: { fair: 0, biased: 1, few: 2 }[ty], keepOrder: true, why: ty === "few" ? `We expect only 2 of each, and luck can easily give ${m}. 12 rolls are too few to decide.` : ty === "fair" ? `We expect about ${e} of each. Every number is close to that, and a fair die doesn’t give exactly ${e} each time.` : `We expect about ${e} of each. ${m} is far more than that for the number ${face}, so the die looks biased.`, key: ty + n };
});
add("expected", "e-combine", "Combine the results of several groups", () => {
  for (;;) {
    const g = ri(3, 4), N = Array.from({ length: g }, () => pick([10, 20, 40, 50])), p = ri(4, 7) / 10, k = N.map(v => Math.max(1, Math.min(v - 1, Math.round(v * p) + ri(-Math.ceil(v / 10), Math.ceil(v / 10))))), n = N.reduce((a, b) => a + b, 0), s = k.reduce((a, b) => a + b, 0);
    if (new Set(N).size < 2 || !Number.isInteger(+(s / n * 100).toFixed(6)) || Math.abs(k.reduce((a, v, i) => a + v / N[i], 0) / g - s / n) < 0.015) continue;
    const tbl = `<table class="dtab"><tr><th>Group</th>${N.map((_, i) => `<td>${i + 1}</td>`).join("")}</tr><tr><th>Landed on its side</th>${k.map(v => `<td>${v}</td>`).join("")}</tr><tr><th>Drops</th>${N.map(v => `<td>${v}</td>`).join("")}</tr></table>`;
    return { prompt: `${["", "", "", "Three", "Four"][g]} groups drop the same paper cup.${tbl}Use <b>all</b> of the drops to estimate the probability that it lands on its side, as a decimal.`, mode: "frac", n: s, d: n, form: "decimal", answerHTML: fmt(s / n), why: `${k.join(" + ")} = ${s} of ${N.join(" + ")} = ${n} drops: ${s} ÷ ${n} = ${fmt(s / n)}. The groups are different sizes, so don’t average their answers.` };
  }
});
add("expected", "e-random-numbers", "Random numbers on a calculator", () => {
  const hi = pick([10, 20, 25, 50, 100]), w = ri(2, Math.floor(hi * 0.9)), p = w / hi, ask = pick(["win", "win", "p", "zero"]);
  if (ask === "zero") { const m = pick([5, 9, 10, 12, 20]); return { prompt: `RanInt#(0, ${m}) gives a random whole number from 0 to ${m}. Every number is equally likely. How many different numbers can it give?`, mode: "num", value: m + 1, why: `1 to ${m} is ${m} numbers, and 0 is one more: ${m + 1}.` }; }
  if (ask === "p") return { prompt: `RanInt#(1, ${hi}) gives a random whole number from 1 to ${hi}. Every number is equally likely. You win with 1 to ${w}. What is the probability of a win?`, ...fr(w, hi), why: `${w} of the ${hi} numbers win: ${C.fracText(w, hi)}.` };
  return { prompt: `RanInt#(1, ${hi}) gives a random whole number from 1 to ${hi}. Every number is equally likely. You want a win to have a probability of ${pick([fmt(p), fmt(p * 100) + "%"])}, and you win with 1, 2, 3 and so on. What is the <b>last</b> number that wins?`, mode: "num", value: w, why: `${fmt(p)} of ${hi} numbers is ${w}, so win with 1 to ${w}.` };
});
add("expected", "e-complement-forms", "A complement in another form", () => {
  const d = pick([4, 5, 10, 20, 25]); let n; do n = ri(1, d - 1); while (gcd(n, d) > 1);
  const p = n / d, W = { f: frac(n, d), d: fmt(p), p: fmt(p * 100) + "%" }, from = pick(["f", "d", "p"]), to = pick(["f", "d", "p"].filter(x => x !== from));
  const [ev, no] = pick([["a train is on time", "a train isn’t on time"], ["a kick is a goal", "a kick isn’t a goal"], ["it rains tomorrow", "it doesn’t rain tomorrow"], ["a ticket wins", "a ticket doesn’t win"]]);
  const q = 1 - p, base = { prompt: `The probability that ${ev} is ${W[from]}. What is the probability that ${no}? Write it as a <b>${{ f: "fraction", d: "decimal", p: "percentage" }[to]}</b>.`, mode: "frac", n: d - n, d, form: { f: "fraction", d: "decimal", p: "percent" }[to] };
  return Object.assign(base, { answerHTML: to === "f" ? frac(d - n, d) : to === "d" ? fmt(q) : fmt(q * 100) + "%", why: `The two chances make 1. ${n}/${d} = ${fmt(p)} = ${fmt(p * 100)}%, so the other is ${C.fracText(d - n, d)} = ${fmt(q)} = ${fmt(q * 100)}%.` });
});
add("expected", "e-not-complementary", "Which events are complementary?", () => {
  // A complement takes everything that is left: nobody is left out, and nobody is in both.
  const k = ri(5, 14), YES = [[`‘more than ${k}’ and ‘${k} or less’`, ""], [`‘at least ${k}’ and ‘less than ${k}’`, ""], ["‘odd’ and ‘even’", ""], ["‘prime’ and ‘not prime’", ""], [`‘at most ${k}’ and ‘more than ${k}’`, ""]];
  const NO = [[`‘more than ${k}’ and ‘less than ${k}’`, `${k} is in neither`], [`‘at least ${k}’ and ‘at most ${k}’`, `${k} is in both`], ["‘prime’ and ‘odd’", "3 is in both, and 4 is in neither"], ["‘a multiple of 2’ and ‘a multiple of 3’", "6 is in both, and 1 is in neither"], ["‘even’ and ‘prime’", "2 is in both, and 1 is in neither"], ["‘less than 10’ and ‘more than 15’", "12 is in neither"]];
  const yes = Math.random() < 0.5, a = pick(yes ? YES : NO), W = sample(yes ? NO : YES, 3), opts = shuffle([a, ...W]), up = o => o[0];
  return { prompt: `One number is picked from 1 to 20. Which pair of events ${yes ? "<b>is</b> complementary" : "is <b>not</b> complementary"}?`, mode: "mc", options: opts.map(up), correct: opts.indexOf(a), why: yes ? `Every number from 1 to 20 is in exactly one of them. In each of the others, a number is in both or in neither: ${W.map(w => w[1]).join("; ")}.` : `${a[1][0].toUpperCase() + a[1].slice(1)}. In a complementary pair, every number is in exactly one of the two events.`, key: a[0] };
});
add("expected", "e-table-right", "Could these be the probabilities?", () => {
  const W = pick([["win", "draw", "lose"], ["early", "on time", "late"], ["red", "blue", "green"], ["sunny", "cloudy", "wet"]]), ty = pick(["ok", "over", "under", "big"]);
  for (;;) {
    let a = ri(2, 14) * 5, b = ri(1, 12) * 5, c = 100 - a - b; if (c < 5) continue; if (ty === "over") c += pick([5, 10, 15]); if (ty === "under") { c -= pick([5, 10, 15]); if (c < 5) continue; } if (ty === "big") { a = pick([110, 120, 150]); b = 15; c = 10; }
    const pct = Math.random() < 0.4, f = v => pct ? v + "%" : fmt(v / 100), L = ty === "big" ? shuffle([a, b, c]) : [a, b, c], one = pct ? "100%" : "1", opts = ["Yes, they could be right", `No, together they are more than ${one}`, `No, together they are less than ${one}`, `No, one of them is more than ${one}`];
    if (ty === "big") opts.splice(1, 1);
    const tbl = `<table class="dtab"><tr><th>Result</th>${W.map(w => `<td>${w}</td>`).join("")}</tr><tr><th>Probability</th>${L.map(v => `<td>${f(v)}</td>`).join("")}</tr></table>`, s = L.reduce((x, y) => x + y, 0);
    return { prompt: `One of these always happens, and never two at once. Could these be their probabilities?${tbl}`, mode: "mc", options: opts, correct: ty === "big" ? 2 : { ok: 0, over: 1, under: 2 }[ty], keepOrder: true, why: ty === "big" ? `${f(a)} is more than ${one}. A probability is never more than certain.` : `${L.map(f).join(" + ")} = ${f(s)}. Together they have to make exactly ${one}.`, key: ty + a + b };
  }
});

MMTQ.run({
  id: "probability", title: "Probability", outcome: "MA4-PRO-C-01",
  toolId: "probability-quiz", tool: "probability-student-quiz", mastery: "probability",
  levels: {
    basic: { sub: "Sample spaces, chance words and the 0 to 1 scale, the probability of an event with dice, spinners, bags and cards, and the probability that it doesn’t happen." },
    expected: { sub: "Fractions, decimals and percentages, complementary events, tables that could or couldn’t be right, relative frequency, fair or biased, random numbers, expected outcomes and outcomes that are not equally likely." }
  },
  related: [],
  types: T
});
