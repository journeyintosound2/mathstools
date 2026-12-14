/**
 * THE QUOTIENT TEMPLE (2026-12-13) — the DIVISION-FACT fluency engine. PURE:
 * no React, no stores — the headless checks (dev/quotientChecks.js) drive
 * every rule here.
 *
 * Jeff's brief: "a similar sequence of challenges [to the Timestable Temple]
 * but with a focus on building fluency with division facts up to 12 times
 * tables … the absolute best pedagogical and differentiation strategies".
 * The plan (project doc claude/quotient-temple-division-plan.md) rests on:
 *
 *   • INVERSE FIRST. Students mostly solve division facts by recasting them as
 *     multiplication (Robinson et al. 2006: 48.8% → 71.0% from grade 5 to 7;
 *     direct retrieval stayed ~16%), so "think multiplication" is the strategy
 *     taught everywhere, and every slip shows the FACT FAMILY.
 *   • DIVISION NEEDS ITS OWN PRACTICE. Multiplication practice gave no speed-up
 *     on division with the same numbers (Rickard & Bourne 1996), and 63 ÷ 7
 *     only partly trains 63 ÷ 9 (Campbell 1999) — so all 144 division facts
 *     have their own records (the Quotient Square doesn't fold to 78).
 *   • USE THE DATA STUDENTS BRING. Their times-table records (the Timestable
 *     Temple's `mma-tables-facts`) decide the quick way shown on a slip, where
 *     a practice fact starts on the scaffold ladder, and which facts the decks
 *     lean on (an INVERSE GAP = the × fact is fluent, the ÷ fact isn't).
 *   • THE INSTRUCTIONAL HIERARCHY (Haring et al. 1978): acquisition (the Seal
 *     lesson, Scrolls, the practice ladder, focus sets) → fluency (the timed
 *     stations, the warm-up) → generalisation (the mixes) → adaptation (the
 *     Sanctum trials).
 *
 * Fifteen stations in the Timestable Temple's family order (÷10, ÷5, ÷11, Anchor
 * Mix · ÷2, ÷4, ÷8, Halving Mix · ÷3, ÷6, ÷9, ÷12, Threes Mix · ÷7 · the Grand
 * Mix), then four optional Sanctum trials (Missing Pieces, Remainder Run, Big
 * Facts, Fact Family Finale).
 */
import { MEDALS } from "../farm/farmRecords.js";
import {
  factKey as mulKey, recordAnswer, isFluent, factState, dayNumber, dueFacts as mulDueFacts, weakness as mulWeakness,
  readFactStats as readMulStats, seeded, strategyFor as mulStrategyFor, THINK_S, TYPE_S_PER_DIGIT, MIX_EXTRA_S,
  MEDAL_COINS, FAST_MS, FAST_MS_PER_DIGIT, REVIEW_DAYS,
} from "../temple/templeTables.js";

export { seeded, dayNumber, isFluent, factState, REVIEW_DAYS, readMulStats };

// ---------------------------------------------------------------------------
// Tuning — every number a teacher might want to change, in one place.
// ---------------------------------------------------------------------------
export const ROUND_SECONDS = 90;
export const WARMUP_SECONDS = 60;
/**
 * Division is answered more slowly than the matching multiplication fact, so
 * each division question gets this much extra thinking time on top of the
 * Timestable Temple's (gold 1.2 s · silver 2.2 s · bronze 3.5 s). An ESTIMATE
 * to calibrate from real play — it gives 20 / 30 / 45 on a table station,
 * the same feel as the Timestable Temple's 7s (21 / 30 / 45).
 */
export const DIV_EXTRA_S = 0.3;
/** The Sanctum trials ask more per question (two-part answers, bigger numbers, switching). */
export const TRIAL_EXTRA_S = { tmissing: 0.5, tremainder: 1.2, tbig: 0.6, tfinale: 0.5 };
/** Practice: a missed fact comes back at +2 and +7, its PARTNER (56 ÷ 8 after 56 ÷ 7) at +4. */
export const PRACTICE_GAPS = [2, 4, 7];
/** Timed: a missed fact comes back 3 questions later. */
export const TIMED_GAPS = [3];
/** In the mixes: how often a fact's partner is scheduled a few questions later. */
export const PARTNER_CHANCE = 0.35;
/** Results advice: below this accuracy, practise first (accuracy before speed). */
export const ACCURACY_FIRST = 0.9;
/** Timed attempts at one station without a bronze before the focus set is offered. */
export const STALL_ATTEMPTS = 3;
/** Focus sets: new facts at a time (Burns et al. 2016 found ~4 the average acquisition rate). */
export const FOCUS_NEW = 4;
/** The practice scaffold ladder: right answers in a row to climb a step. */
export const LADDER_UP = 2;
/** Coins the first time the Seal lesson / a Scroll is finished. */
export const SEAL_COINS = 20;
export const SCROLL_COINS = 5;
/** After a "1" (which could be 1, 10, 11 or 12) the answer waits this long for a second digit. */
export const ONE_WAIT_MS = 450;

export const TABLE_ORDER = [10, 5, 11, 2, 4, 8, 3, 6, 9, 12, 7];

// ---------------------------------------------------------------------------
// The families, their hosts (the staff glbs) + the stations.
// ---------------------------------------------------------------------------
export const FAMILIES = [
  {
    id: "anchors", name: "The Anchors", icon: "⚓", color: "#2f9c8f", where: "the Great Hall", tables: [10, 5, 11],
    host: { name: "Ms. Ewings", characterId: "ewings", color: "#b0473a" },
    blurb: "Divide by 10, 5 and 11 — the patterns everything else leans on.",
    tip: "÷10 moves the digits one place. For ÷5, double it, then ÷10.",
  },
  {
    id: "halving", name: "The Halving Family", icon: "🌓", color: "#3f7fc4", where: "the Hall of Heads", tables: [2, 4, 8],
    host: { name: "Mr. Heywood", characterId: "heywood", color: "#22324a" },
    blurb: "Halve it. Halve it again. And again.",
    tip: "÷2 is half. ÷4 is half of half. ÷8 is halve three times.",
  },
  {
    id: "threes", name: "The Threes Family", icon: "🔺", color: "#c4553c", where: "the Sunken Pit", tables: [3, 6, 9, 12],
    host: { name: "Mr. Dawson", characterId: "dawson", color: "#1c4fa3" },
    blurb: "Think 3s — then ÷6, ÷9 and ÷12 follow.",
    tip: "For ÷6 halve, then ÷3. For ÷12 halve, then ÷6. For ÷9 think 9s.",
  },
  {
    id: "sevens", name: "The 7s", icon: "🐍", color: "#d68a00", where: "the Cobra Throne", tables: [7],
    host: { name: "Mr. Pearce", characterId: "pearce", color: "#1d3d7a" },
    blurb: "The last table — and you've already met most of these facts.",
    tip: "Think 7s: 7 × what makes it? You know these from the other tables.",
  },
  {
    id: "summit", name: "The Grand Mix", icon: "✨", color: "#c99a1a", where: "the Guardians' Court", tables: TABLE_ORDER,
    host: { name: "Ms. Bacon", characterId: "bacon", color: "#9a3b2c" },
    blurb: "Every division fact, all at once.",
    tip: "Ask yourself: which times-table fact is hiding in this one?",
  },
  {
    id: "sanctum", name: "The Sanctum Trials", icon: "➗", color: "#7b2d8e", where: "the Sealed Sanctum", tables: TABLE_ORDER,
    host: { name: "Robot", characterId: "robot", color: "#1b6fb5" },
    blurb: "Use your facts in new ways: missing numbers, remainders, big numbers.",
    tip: "Every trial is a fact family in disguise.",
  },
];
export const FAMILY = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));
/** Families with more than one table (they get a mix + the fast track). */
export const FAST_TRACK_FAMILIES = ["anchors", "halving", "threes"];

const table = (t, family) => ({ key: `d${t}`, kind: "table", table: t, family, name: `Divide by ${t}`, short: `÷${t}`, icon: `÷${t}` });
export const STATIONS = [
  table(10, "anchors"), table(5, "anchors"), table(11, "anchors"),
  { key: "dmix1", kind: "mix", family: "anchors", name: "Anchor Mix", short: "Mix", icon: "⚓", newTables: [10, 5, 11], reviewTables: [], rules: true },
  table(2, "halving"), table(4, "halving"), table(8, "halving"),
  { key: "dmix2", kind: "mix", family: "halving", name: "Halving Mix", short: "Mix", icon: "🌓", newTables: [2, 4, 8], reviewTables: [10, 5, 11] },
  table(3, "threes"), table(6, "threes"), table(9, "threes"), table(12, "threes"),
  { key: "dmix3", kind: "mix", family: "threes", name: "Threes Mix", short: "Mix", icon: "🔺", newTables: [3, 6, 9, 12], reviewTables: [10, 5, 11, 2, 4, 8] },
  table(7, "sevens"),
  { key: "dgrand", kind: "grand", family: "summit", name: "The Grand Mix", short: "Grand", icon: "✨", newTables: TABLE_ORDER, reviewTables: [] },
];
/** The four Sanctum trials (optional extension — nothing depends on them). */
export const TRIALS = [
  { key: "tmissing", kind: "trial", family: "sanctum", name: "Missing Pieces", short: "Missing", icon: "▢",
    host: { name: "Robot", characterId: "robot", color: "#1b6fb5" },
    blurb: "Find the missing number: ▢ × 6 = 54 · 56 ÷ ▢ = 7 · ▢ ÷ 8 = 9.",
    tip: "Find the fact family first, then the missing number is easy." },
  { key: "tremainder", kind: "trial", family: "sanctum", name: "Remainder Run", short: "Remainder", icon: "r",
    host: { name: "Mr. Ferguson", characterId: "ferguson", color: "#2b5d3a" },
    blurb: "59 ÷ 7 = 8 r 3 — find the nearest fact below, then what's left over.",
    tip: "Find the biggest fact that fits, then count what's left over." },
  { key: "tbig", kind: "trial", family: "sanctum", name: "Big Facts", short: "Big", icon: "÷0",
    host: { name: "Miss Orton", characterId: "orton", color: "#1d3d7a" },
    blurb: "420 ÷ 6 · 4200 ÷ 60 — a fact you know, scaled by place value.",
    tip: "Find the small fact (42 ÷ 6 = 7), then fix the place value." },
  { key: "tfinale", kind: "trial", family: "sanctum", name: "Fact Family Finale", short: "Finale", icon: "△",
    host: { name: "Mr. Morgan", characterId: "morgan", color: "#1f4e5f" },
    blurb: "× and ÷ mixed — even division written as a fraction (56/7).",
    tip: "Read the sign first. A fraction bar means divide." },
];
export const ALL_STATIONS = [...STATIONS, ...TRIALS];
export const STATION_KEYS = STATIONS.map((s) => s.key);
export const TRIAL_KEYS = TRIALS.map((s) => s.key);
export const ALL_KEYS = ALL_STATIONS.map((s) => s.key);
export function stationOf(key) {
  return ALL_STATIONS.find((s) => s.key === key) || null;
}
export function stationIndex(key) {
  return STATIONS.findIndex((s) => s.key === key);
}
/** The host who stands by a station (its family's, or the trial's own). */
export function hostOf(st) {
  const s = typeof st === "string" ? stationOf(st) : st;
  if (!s) return FAMILY.anchors.host;
  return s.host || FAMILY[s.family].host;
}
export function tipOf(st) {
  const s = typeof st === "string" ? stationOf(st) : st;
  return s ? s.tip || FAMILY[s.family].tip : "";
}

// ---------------------------------------------------------------------------
// Teacher settings (set behind the admin lock, travel with the student).
// ---------------------------------------------------------------------------
export const SETTINGS_KEY = "mma-quotient-settings";
export const DEFAULT_SETTINGS = { range: 12, timeScale: 1, openFamilies: [], at: 0 };
export const TIME_SCALES = [1, 1.5, 2];
export function cleanSettings(s) {
  const v = s && typeof s === "object" ? s : {};
  return {
    range: Number(v.range) === 10 ? 10 : 12,
    timeScale: TIME_SCALES.includes(Number(v.timeScale)) ? Number(v.timeScale) : 1,
    openFamilies: Array.isArray(v.openFamilies) ? v.openFamilies.filter((f) => FAST_TRACK_FAMILIES.includes(f) || f === "sevens" || f === "summit") : [],
    at: Number.isFinite(Number(v.at)) ? Number(v.at) : 0,
  };
}
export function readSettings() {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
export function writeSettings(s, now = Date.now()) {
  const v = cleanSettings({ ...s, at: now });
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(v));
  } catch {
    /* a nicety only */
  }
  return v;
}
/** The stations a student plays: "to 10 × 10" leaves out ÷11 and ÷12. */
export function activeStations(settings = readSettings()) {
  return STATIONS.filter((s) => !(settings.range === 10 && s.kind === "table" && s.table > 10));
}
export function isActiveStation(key, settings = readSettings()) {
  const st = stationOf(key);
  if (!st) return false;
  if (st.kind === "trial") return true;
  return activeStations(settings).some((s) => s.key === key);
}
export function roundSeconds(settings = readSettings()) {
  return ROUND_SECONDS * settings.timeScale;
}

// ---------------------------------------------------------------------------
// Facts — 144 division facts (dividend ÷ divisor = quotient, both 1…12).
// ---------------------------------------------------------------------------
export const digitsOf = (n) => String(n).length;
/** "56/7" — one key per division fact (56 ÷ 7 and 56 ÷ 8 are DIFFERENT facts). */
export function divKey(dividend, divisor) {
  return `${dividend}/${divisor}`;
}
export function divFact(divisor, quotient) {
  const dividend = divisor * quotient;
  return { dividend, divisor, ans: quotient, key: divKey(dividend, divisor), mul: mulKey(divisor, quotient), digits: digitsOf(quotient) };
}
export const ALL_DIV_FACTS = (() => {
  const out = [];
  for (let d = 1; d <= 12; d++) for (let q = 1; q <= 12; q++) out.push(divFact(d, q));
  return out;
})();
const DIV_BY_KEY = new Map(ALL_DIV_FACTS.map((f) => [f.key, f]));
export function divFactOf(key) {
  return DIV_BY_KEY.get(key) || null;
}
/** The facts in range ("to 12 × 12" = 144, "to 10 × 10" = 100). */
export function factsInRange(settings = readSettings()) {
  const cap = settings.range;
  return ALL_DIV_FACTS.filter((f) => f.divisor <= cap && f.ans <= cap);
}
/** A table's facts: 7 ÷ 7 … 84 ÷ 7 (quotients 1 … cap). */
export function divisionFacts(t, cap = 12) {
  return Array.from({ length: cap }, (_, i) => divFact(t, i + 1));
}
/** The partner in its fact family: 56 ÷ 7 = 8 ↔ 56 ÷ 8 = 7 (a square is its own partner). */
export function partnerOf(f) {
  const fact = typeof f === "string" ? divFactOf(f) : f;
  if (!fact) return null;
  return divFact(fact.ans, fact.divisor);
}
const RULE_FACTS = (cap) => Array.from({ length: cap }, (_, i) => divFact(1, i + 1)); // n ÷ 1

// ---------------------------------------------------------------------------
// Fact records (per device, cloud-synced) — the same rules as the times tables.
// ---------------------------------------------------------------------------
export const QFACTS_KEY = "mma-quotient-facts";
export function readDivStats() {
  try {
    const raw = localStorage.getItem(QFACTS_KEY);
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}
export function writeDivStats(stats) {
  try {
    localStorage.setItem(QFACTS_KEY, JSON.stringify(stats));
  } catch {
    /* a nicety only */
  }
}
export { recordAnswer };
export function fastLimitMs(digits) {
  return FAST_MS + FAST_MS_PER_DIGIT * digits;
}
/** Division facts due for review today (seen before), most overdue first. */
export function dueDivFacts(stats, today = dayNumber(), settings = null) {
  const inRange = settings ? new Set(factsInRange(settings).map((f) => f.key)) : null;
  return Object.keys(stats || {})
    .filter((k) => divFactOf(k) && (!inRange || inRange.has(k)) && stats[k] && stats[k].n > 0 && (stats[k].due ?? today) <= today)
    .sort((p, q) => (stats[p].due - stats[q].due) || ((stats[p].box || 0) - (stats[q].box || 0)));
}

/**
 * The GAP behind a division fact, from both records:
 *   "fluent"         the ÷ fact is fluent
 *   "inverse"        the × fact is fluent but the ÷ fact isn't (teach: think ×)
 *   "multiplication" the × fact isn't fluent either (refresh the × fact)
 *   "new"            neither has been seen
 */
export function gapOf(fact, divStats = {}, mulStats = {}) {
  const f = typeof fact === "string" ? divFactOf(fact) : fact;
  if (!f) return "new";
  const ds = divStats[f.key];
  const ms = mulStats[f.mul];
  if (isFluent(ds)) return "fluent";
  if (isFluent(ms)) return "inverse";
  if ((ds && ds.n) || (ms && ms.n)) return "multiplication";
  return "new";
}
/** 1 (fluent) … 3.5 (missed with an inverse gap) — how much a deck leans on a fact. */
export function divWeakness(fact, divStats = {}, mulStats = {}, today = 0) {
  const f = typeof fact === "string" ? divFactOf(fact) : fact;
  const base = mulWeakness(divStats[f.key], today);
  const g = gapOf(f, divStats, mulStats);
  return base + (g === "inverse" ? 0.5 : 0);
}

/** A square cell's state, the same four as the times-table square. */
export function divFactState(s, today = dayNumber()) {
  return factState(s, today);
}
export function squareSummaryQ(stats, today = dayNumber(), settings = readSettings()) {
  let fluent = 0, learning = 0, missed = 0, seen = 0, inverse = 0;
  const mul = readMulStats();
  const facts = factsInRange(settings);
  for (const f of facts) {
    const st = factState(stats[f.key], today).state;
    if (st !== "unseen") seen++;
    if (st === "fluent") fluent++;
    else if (st === "learning") learning++;
    else if (st === "missed") missed++;
    if (st !== "unseen" && gapOf(f, stats, mul) === "inverse") inverse++;
  }
  return { fluent, learning, missed, seen, inverse, total: facts.length, due: dueDivFacts(stats, today, settings).length };
}

// ---------------------------------------------------------------------------
// Pools + targets
// ---------------------------------------------------------------------------
/** The facts a station draws from (unique by key) + each one's weight. */
export function stationPool(station, { divStats = null, mulStats = null, today = 0, settings = readSettings() } = {}) {
  const st = typeof station === "string" ? stationOf(station) : station;
  if (!st || st.kind === "trial") return [];
  const cap = settings.range;
  const inTables = (tables) => tables.filter((t) => t <= cap);
  if (st.kind === "table") return divisionFacts(st.table, cap).map((f) => ({ ...f, w: 1 }));
  const seen = new Set();
  const take = (facts) => facts.filter((f) => (seen.has(f.key) ? false : (seen.add(f.key), true)));
  let pool;
  if (st.kind === "grand") {
    pool = factsInRange(settings).map((f) => ({ ...f, w: 1 }));
  } else {
    const fresh = take(inTables(st.newTables).flatMap((t) => divisionFacts(t, cap)));
    const rules = st.rules ? take(RULE_FACTS(cap)) : [];
    const review = take(inTables(st.reviewTables).flatMap((t) => divisionFacts(t, cap)));
    const wFresh = review.length ? 0.6 : rules.length ? 0.85 : 1;
    const wRules = rules.length ? 0.15 : 0;
    const wReview = review.length ? 0.4 : 0;
    pool = [
      ...fresh.map((f) => ({ ...f, w: wFresh / fresh.length })),
      ...rules.map((f) => ({ ...f, w: wRules / rules.length })),
      ...review.map((f) => ({ ...f, w: wReview / review.length })),
    ];
  }
  // Lean on the student's weak + inverse-gap facts (gently in the mixes, more in the Grand Mix).
  if (divStats) {
    const k = st.kind === "grand" ? 1 : 0.5;
    pool = pool.map((f) => ({ ...f, w: f.w * (1 + k * (divWeakness(f, divStats, mulStats || {}, today) - 1)) }));
  }
  return pool;
}

/** Mean digits of the answers a station asks (trials: from a fixed sample of their questions). */
export function avgDigits(station, settings = readSettings()) {
  const st = typeof station === "string" ? stationOf(station) : station;
  if (!st) return 1;
  if (st.kind === "trial") {
    const rand = seeded(7);
    let sum = 0;
    const N = 600;
    for (let i = 0; i < N; i++) {
      const q = trialQuestion(st.key, rand, settings);
      sum += q.digits + (q.kind === "rem" ? digitsOf(q.ans2) : 0);
    }
    return sum / N;
  }
  const pool = stationPool(st, { settings });
  return pool.reduce((a, f) => a + f.digits, 0) / Math.max(1, pool.length);
}
const r2 = (v) => Math.round(v * 100) / 100;
/** { bronze, silver, gold } — answers right in 90 seconds (a time adjustment lengthens the round, not the targets). */
export function targetsFor(station, settings = readSettings()) {
  const st = typeof station === "string" ? stationOf(station) : station;
  if (!st) return { bronze: 0, silver: 0, gold: 0 };
  const extra = DIV_EXTRA_S + (st.kind === "mix" || st.kind === "grand" ? MIX_EXTRA_S : 0) + (st.kind === "trial" ? TRIAL_EXTRA_S[st.key] || 0.5 : 0);
  const type = TYPE_S_PER_DIGIT * avgDigits(st, settings);
  // Rounded before dividing: 2.2 + 0.3 + 0.5 must be exactly 3.0, never 3.0000000000000004.
  const n = (think) => Math.floor(ROUND_SECONDS / r2(think + extra + type));
  return { bronze: n(THINK_S.bronze), silver: n(THINK_S.silver), gold: n(THINK_S.gold) };
}
export function medalFor(station, score, settings = readSettings()) {
  const t = targetsFor(station, settings);
  const id = score >= t.gold ? "gold" : score >= t.silver ? "silver" : score >= t.bronze ? "bronze" : null;
  return id ? MEDALS.find((m) => m.id === id) : null;
}
const RANK = { bronze: 1, silver: 2, gold: 3 };
export function medalRank(m) {
  return m ? RANK[m.id || m] || 0 : 0;
}
export function nextMedalGap(station, score, settings = readSettings()) {
  const t = targetsFor(station, settings);
  for (const id of ["bronze", "silver", "gold"]) if (score < t[id]) return { id, need: t[id] - score, target: t[id] };
  return null;
}

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/**
 * A question. kinds:
 *   div  56 ÷ 7 = ?          mf   7 × ▢ = 56   (the fact family way in)
 *   md   56 ÷ ▢ = 7          mdd  ▢ ÷ 7 = 8     mf1  ▢ × 7 = 56
 *   rem  59 ÷ 7 = ? r ?      big  4200 ÷ 60 = ?
 *   mul  7 × 8 = ?           frac 56/7 = ?
 * `small` = the answer is a quotient 1…12 (the "1 waits for a second digit" rule).
 */
export function divQuestion(f, kind = "div") {
  return { kind, dividend: f.dividend, divisor: f.divisor, ans: f.ans, key: f.key, mul: f.mul, digits: digitsOf(f.ans), small: f.ans <= 12 };
}
/** The text of a question for the cards ("▢" marks the missing number). */
export function questionText(q) {
  switch (q.kind) {
    case "mf": return `${q.divisor} × ▢ = ${q.dividend}`;
    case "mf1": return `▢ × ${q.divisor} = ${q.dividend}`;
    case "md": return `${q.dividend} ÷ ▢ = ${q.quotient}`;
    case "mdd": return `▢ ÷ ${q.divisor} = ${q.quotient}`;
    case "rem": return `${q.dividend} ÷ ${q.divisor} =`;
    case "big": return `${q.dividend} ÷ ${q.divisor} =`;
    case "mul": return `${q.a} × ${q.b} =`;
    case "frac": return `${q.dividend}/${q.divisor} =`;
    default: return `${q.dividend} ÷ ${q.divisor} =`;
  }
}
/** The whole sentence with its answer, for slip cards + results ("56 ÷ 7 = 8"). */
export function answerText(q) {
  switch (q.kind) {
    case "mf": return `${q.divisor} × ${q.ans} = ${q.dividend}`;
    case "mf1": return `${q.ans} × ${q.divisor} = ${q.dividend}`;
    case "md": return `${q.dividend} ÷ ${q.ans} = ${q.quotient}`;
    case "mdd": return `${q.ans} ÷ ${q.divisor} = ${q.quotient}`;
    case "rem": return `${q.dividend} ÷ ${q.divisor} = ${q.ans} r ${q.ans2}`;
    case "mul": return `${q.a} × ${q.b} = ${q.ans}`;
    case "frac": return `${q.dividend}/${q.divisor} = ${q.ans}`;
    default: return `${q.dividend} ÷ ${q.divisor} = ${q.ans}`;
  }
}

/** True if three answers in a row climb or fall by one (counting up the table instead of recalling). */
function countsUp(list) {
  return list.some((f, i) => i >= 2 && Math.abs(f.ans - list[i - 1].ans) === 1 && f.ans - list[i - 1].ans === list[i - 1].ans - list[i - 2].ans);
}
/**
 * A deck of `n` questions for a station.
 *   table       its facts reshuffled again and again — never three in a row
 *               counting up or down, never the same fact twice across a join
 *   mix / grand weighted draws (new family 60 %, earlier 40 %, weak + inverse-
 *               gap facts more often), never a fact in the last few — and
 *               a fact's PARTNER now and then a few questions later
 */
export function makeDeck(station, { n = 140, rand = Math.random, divStats = null, mulStats = null, today = 0, settings = readSettings() } = {}) {
  const st = typeof station === "string" ? stationOf(station) : station;
  if (!st) return [];
  if (st.kind === "trial") return Array.from({ length: n }, () => trialQuestion(st.key, rand, settings));
  const out = [];
  if (st.kind === "table") {
    const facts = divisionFacts(st.table, settings.range);
    while (out.length < n) {
      const tail = out.slice(-2);
      let cyc = shuffle(facts, rand);
      for (let tries = 0; tries < 60; tries++) {
        const joined = [...tail, ...cyc];
        if (!(tail.length && cyc[0].key === tail[tail.length - 1].key) && !countsUp(joined)) break;
        cyc = shuffle(facts, rand);
      }
      for (const f of cyc) out.push(divQuestion(f));
    }
    return out.slice(0, n);
  }
  const pool = stationPool(st, { divStats, mulStats, today, settings });
  return weightedDeck(pool, n, rand, { partners: true });
}
export function weightedDeck(pool, n, rand = Math.random, { partners = false } = {}) {
  const out = [];
  if (!pool.length) return out;
  const byKey = new Map(pool.map((f) => [f.key, f]));
  const gap = Math.min(8, Math.floor(pool.length / 2));
  const recent = [];
  const pending = []; // [{ at, fact }] partners scheduled a few questions on
  while (out.length < n) {
    let pick = null;
    const due = pending.findIndex((p) => p.at <= out.length && !recent.slice(-2).includes(p.fact.key));
    if (due >= 0) {
      pick = pending[due].fact;
      pending.splice(due, 1);
    } else {
      const ok = pool.filter((f) => !recent.includes(f.key));
      const list = ok.length ? ok : pool;
      const total = list.reduce((a, f) => a + f.w, 0);
      let r = rand() * total;
      pick = list[list.length - 1];
      for (const f of list) {
        r -= f.w;
        if (r <= 0) { pick = f; break; }
      }
      if (partners && pick.kind !== "mul") {
        const p = partnerOf(pick);
        if (p && p.key !== pick.key && byKey.has(p.key) && rand() < PARTNER_CHANCE && !pending.some((x) => x.fact.key === p.key)) {
          pending.push({ at: out.length + 3 + Math.floor(rand() * 3), fact: byKey.get(p.key) });
        }
      }
    }
    out.push(pick.kind === "mul" ? { ...pick } : divQuestion(pick));
    recent.push(pick.key);
    if (recent.length > gap) recent.shift();
  }
  return out;
}

/**
 * The QUOTIENT WARM-UP (60 s): the division facts due for review (most overdue
 * first), then the weakest seen — with about a FIFTH multiplication facts due
 * in the Timestable Temple, so one daily routine keeps both alive. Empty if no
 * division fact has been seen yet.
 */
export const WARMUP_MUL_SHARE = 0.2;
export function warmupDeck(divStats, mulStats, today, { n = 100, rand = Math.random, settings = readSettings() } = {}) {
  const inRange = new Set(factsInRange(settings).map((f) => f.key));
  const due = dueDivFacts(divStats, today, settings);
  const seen = Object.keys(divStats || {}).filter((k) => inRange.has(k) && divStats[k] && divStats[k].n > 0);
  if (!seen.length) return [];
  const weak = seen
    .filter((k) => !due.includes(k))
    .sort((p, q) => divWeakness(q, divStats, mulStats, today) - divWeakness(p, divStats, mulStats, today) || (divStats[p].box || 0) - (divStats[q].box || 0));
  const order = [...due, ...weak].slice(0, 30);
  const divPool = order.map((k, i) => ({ ...divFactOf(k), w: i < due.length ? 3 : 1 }));
  const mulDue = mulDueFacts(mulStats || {}, today).filter((k) => {
    const [a, b] = k.split("x").map(Number);
    return a <= settings.range && b <= settings.range;
  }).slice(0, 12);
  const divW = divPool.reduce((a, f) => a + f.w, 0);
  const mulPool = mulDue.map((k) => {
    const [a, b] = k.split("x").map(Number);
    return { kind: "mul", a, b, ans: a * b, key: k, mul: k, digits: digitsOf(a * b), small: false, w: (divW * WARMUP_MUL_SHARE) / (1 - WARMUP_MUL_SHARE) / mulDue.length };
  });
  return weightedDeck([...divPool, ...mulPool], n, rand, { partners: false }).map((q) => (q.kind === "mul" && rand() < 0.5 ? { ...q, a: q.b, b: q.a } : q));
}

/**
 * A FOCUS SET (incremental rehearsal, for a student who has stalled): about
 * four not-yet-known facts, each brought back among known ones at growing
 * gaps — u K1 u K1 K2 u K1 K2 K3 — and once a fact is through, it becomes a
 * known fact for the next. Known = fluent (or right + fast last time); with
 * too few, the easiest facts (÷1, ÷10, n ÷ n) stand in.
 */
export function focusPlan(station, divStats = {}, mulStats = {}, today = 0, settings = readSettings(), rand = Math.random) {
  const st = typeof station === "string" ? stationOf(station) : station;
  const pool = st && st.kind !== "trial" ? stationPool(st, { settings }) : factsInRange(settings);
  const isKnown = (f) => isFluent(divStats[f.key]) || Boolean(divStats[f.key] && !divStats[f.key].lastWrong && divStats[f.key].ms && divStats[f.key].ms <= fastLimitMs(f.digits));
  // Not-yet-known facts, the weakest first; then the slowest; then the bigger
  // facts (they're harder). n ÷ n and n ÷ 1 only if actually missed.
  const slow = (f) => (divStats[f.key] && divStats[f.key].ms) || 0;
  const unknown = pool
    .filter((f) => !isFluent(divStats[f.key]) && ((f.ans !== 1 && f.divisor !== 1) || (divStats[f.key] && divStats[f.key].lastWrong)))
    .sort((p, q) => divWeakness(q, divStats, mulStats, today) - divWeakness(p, divStats, mulStats, today) || slow(q) - slow(p) || q.ans * q.divisor - p.ans * p.divisor)
    .slice(0, FOCUS_NEW);
  let known = shuffle(pool.filter((f) => isKnown(f) && !unknown.some((u) => u.key === f.key)), rand);
  if (known.length < 3) {
    const easy = factsInRange(settings).filter((f) => (f.divisor === 1 || f.divisor === 10 || f.ans === 1 || f.divisor === 2) && !unknown.some((u) => u.key === f.key) && !known.some((k) => k.key === f.key));
    known = [...known, ...shuffle(easy, rand).slice(0, 3 - known.length)];
  }
  const seq = [];
  for (const u of unknown) {
    const K = known.slice(0, 3);
    seq.push(u, K[0], u, K[0], K[1], u, K[0], K[1], K[2]);
    known = [u, ...known];
  }
  return { unknown: unknown.map((f) => f.key), rounds: seq.filter(Boolean).map((f) => divQuestion(f)) };
}

/** Put a missed question back into the deck (a copy): practice also brings its PARTNER back. */
export function reinsert(rounds, from, q, gaps = TIMED_GAPS, { partner = false } = {}) {
  const out = [...rounds];
  let shift = 0;
  gaps.forEach((g, i) => {
    let item = q;
    if (partner && i === 1 && (q.kind === "div" || q.kind === "mf")) {
      const p = partnerOf(q.key);
      if (p && p.key !== q.key) item = divQuestion(p, q.kind);
    }
    const at = Math.min(out.length, from + g + shift);
    out.splice(at, 0, { ...item, back: true });
    shift++;
  });
  return out;
}

// ---------------------------------------------------------------------------
// The practice SCAFFOLD LADDER: 1 fact family (7 × ▢ = 56, triangle showing)
// → 2 division with a hint button → 3 plain division. Starts where the
// student's records say: ÷ fluent → 3; × fluent → 2; otherwise 1.
// ---------------------------------------------------------------------------
export function ladderStart(f, divStats = {}, mulStats = {}) {
  const fact = typeof f === "string" ? divFactOf(f) : f;
  if (!fact) return 1;
  if (isFluent(divStats[fact.key])) return 3;
  if (isFluent(mulStats[fact.mul]) && !(divStats[fact.key] && divStats[fact.key].lastWrong)) return 2;
  return 1;
}
export function ladderKind(step) {
  return step <= 1 ? "mf" : "div";
}
/** After an answer: { step, run } (two right in a row climbs; a slip drops a step). */
export function ladderAfter(cur = { step: 1, run: 0 }, right) {
  if (!right) return { step: Math.max(1, cur.step - 1), run: 0 };
  const run = cur.run + 1;
  if (cur.step < 3 && run >= LADDER_UP) return { step: cur.step + 1, run: 0 };
  return { step: cur.step, run };
}

// ---------------------------------------------------------------------------
// The quick way — shown on a slip. ONE line, chosen from the student's own
// records: the × fact is fluent → "You know 7 × 8 = 56, so 56 ÷ 7 = 8";
// otherwise the family's strategy (and the × fact goes into review).
// ---------------------------------------------------------------------------
export function strategyLine(divisor, dividend, quotient) {
  const d = divisor, p = dividend, q = quotient;
  if (d === 1) return `Anything ÷ 1 stays the same: ${p} ÷ 1 = ${p}`;
  if (q === 1) return `Any number ÷ itself = 1: ${p} ÷ ${d} = 1`;
  switch (d) {
    case 10: return `÷ 10 moves the digits one place: ${p} → ${q}`;
    case 5: return `Double it, then ÷ 10: ${p} → ${p * 2} → ${q}`;
    case 11: return q <= 9 ? `${p} is the same digit twice — ${p} ÷ 11 = ${q}` : `11 × ${q} = ${p}, so ${p} ÷ 11 = ${q}`;
    case 2: return `Halve it: half of ${p} is ${q}`;
    case 4: return `Halve, then halve again: ${p} → ${p / 2} → ${q}`;
    case 8: return `Halve three times: ${p} → ${p / 2} → ${p / 4} → ${q}`;
    case 3: return `Think 3s: 3 × ▢ = ${p}. 3 × ${q} = ${p}, so ${q}`;
    case 6: return `Halve, then ÷ 3: ${p} → ${p / 2} → ${q}`;
    case 9: return q <= 10 ? `Think 9s: 9 × ${q} = ${p} (the tens digit + 1 → ${q})` : `Think 9s: 9 × ${q} = ${p}, so ${q}`;
    case 12: return `Halve, then ÷ 6: ${p} → ${p / 2} → ${q}`;
    case 7: return `Think 7s: 7 × ▢ = ${p}. 7 × ${q} = ${p}, so ${q}`;
    default: return `${d} × ${q} = ${p}, so ${p} ÷ ${d} = ${q}`;
  }
}
/**
 * { kind: "inverse" | "strategy" | "mul" | "trial", line, triangle? } for a question.
 * triangle = the fact family { top: product, a, b } drawn on the slip card.
 */
export function quickWay(q, mulStats = {}) {
  if (!q) return { kind: "strategy", line: "" };
  if (q.kind === "mul") return { kind: "mul", line: mulStrategyFor(q.a, q.b), triangle: { top: q.ans, a: q.a, b: q.b } };
  if (q.kind === "rem") {
    const below = q.divisor * q.ans;
    return { kind: "trial", line: q.ans2 ? `${q.divisor} × ${q.ans} = ${below} is the biggest fact that fits. ${q.dividend} − ${below} = ${q.ans2} left over.` : `${q.divisor} × ${q.ans} = ${q.dividend} exactly — nothing left over (r 0).`, triangle: { top: below, a: q.divisor, b: q.ans } };
  }
  if (q.kind === "big") {
    return { kind: "trial", line: `Start with the small fact: ${q.base.dividend} ÷ ${q.base.divisor} = ${q.base.ans}. ${q.why}`, triangle: { top: q.base.dividend, a: q.base.divisor, b: q.base.ans } };
  }
  if (q.kind === "md") return { kind: "trial", line: `${q.dividend} ÷ ▢ = ${q.quotient}: which × fact has ${q.quotient} and makes ${q.dividend}? ${q.ans} × ${q.quotient} = ${q.dividend}`, triangle: { top: q.dividend, a: q.ans, b: q.quotient } };
  if (q.kind === "mdd") return { kind: "trial", line: `▢ ÷ ${q.divisor} = ${q.quotient}: the missing number is ${q.divisor} × ${q.quotient} = ${q.ans}`, triangle: { top: q.ans, a: q.divisor, b: q.quotient } };
  if (q.kind === "mf1") return { kind: "trial", line: `▢ × ${q.divisor} = ${q.dividend} is ${q.dividend} ÷ ${q.divisor} = ${q.ans}`, triangle: { top: q.dividend, a: q.divisor, b: q.ans } };
  const tri = { top: q.dividend, a: q.divisor, b: q.ans };
  const mk = q.mul || mulKey(q.divisor, q.ans);
  if (isFluent(mulStats[mk]) && q.divisor !== 1 && q.ans !== 1) {
    return { kind: "inverse", line: `You know ${q.divisor} × ${q.ans} = ${q.dividend}, so ${q.dividend} ÷ ${q.divisor} = ${q.ans}`, triangle: tri };
  }
  const pre = q.kind === "frac" ? `${q.dividend}/${q.divisor} means ${q.dividend} ÷ ${q.divisor}. ` : "";
  return { kind: "strategy", line: pre + strategyLine(q.divisor, q.dividend, q.ans), triangle: tri };
}

/**
 * What kind of slip was it? (logged for the teacher; the cards word their
 * feedback to match): "neighbour" (one lot out), "divisor" (gave the number
 * divided by), "product" (multiplied instead), "dividend", "other".
 */
export function classifyError(q, typed) {
  const v = Number(typed);
  if (!q || !Number.isFinite(v)) return "other";
  if (q.kind === "mul" || q.kind === "rem" || q.kind === "big") return Math.abs(v - q.ans) === (q.kind === "mul" ? Math.min(q.a, q.b) : 1) ? "neighbour" : "other";
  if (q.dividend !== undefined && q.divisor !== undefined) {
    if (q.kind === "div" || q.kind === "mf" || q.kind === "frac") {
      if (Math.abs(v - q.ans) === 1) return "neighbour";
      if (v === q.dividend * q.divisor) return "product";
      if (v === q.divisor && v !== q.ans) return "divisor";
      if (v === q.dividend) return "dividend";
    }
  }
  return "other";
}
/** The extra line a slip card shows for an error type (or null). */
export function errorLine(q, typed, kind = classifyError(q, typed)) {
  const v = Number(typed);
  if (kind === "neighbour" && q.divisor && (q.kind === "div" || q.kind === "mf" || q.kind === "frac")) {
    return `So close! ${q.divisor} × ${v} = ${q.divisor * v} — that's one ${q.divisor} ${v > q.ans ? "too many" : "short"}.`;
  }
  if (kind === "divisor") return `That's the number you're dividing by. How many ${q.divisor}s make ${q.dividend}?`;
  if (kind === "product") return `That's ${q.dividend} × ${q.divisor}. Check the sign — ÷ means "how many groups".`;
  return null;
}

// ---------------------------------------------------------------------------
// The Sanctum trials' questions.
// ---------------------------------------------------------------------------
const pickInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
export function trialQuestion(key, rand = Math.random, settings = readSettings()) {
  const cap = settings.range;
  const a = () => pickInt(rand, 2, cap);
  switch (key) {
    case "tmissing": {
      const d = a(), q = a(), p = d * q, r = rand();
      if (r < 0.3) return { kind: "mf1", dividend: p, divisor: d, ans: q, key: `mf1:${p}/${d}`, digits: digitsOf(q), small: true };
      if (r < 0.5) return { kind: "mf", dividend: p, divisor: d, ans: q, key: `mf:${p}/${d}`, digits: digitsOf(q), small: true };
      if (r < 0.8) return { kind: "md", dividend: p, divisor: d, quotient: q, ans: d, key: `md:${p}/${q}`, digits: digitsOf(d), small: true };
      return { kind: "mdd", dividend: p, divisor: d, quotient: q, ans: p, key: `mdd:${d}x${q}`, digits: digitsOf(p), small: false };
    }
    case "tremainder": {
      const d = a(), q = pickInt(rand, 1, cap);
      const r = rand() < 0.15 ? 0 : pickInt(rand, 1, d - 1);
      return { kind: "rem", dividend: d * q + r, divisor: d, ans: q, ans2: r, key: `rem:${d * q + r}/${d}`, digits: digitsOf(q), small: false };
    }
    case "tbig": {
      const type = rand();
      const big = type < 0.5;
      const d = big ? pickInt(rand, 2, 9) : a();
      const q = big ? pickInt(rand, 2, 9) : a();
      const base = divFact(d, q);
      let dividend, divisor, ans, why;
      if (type < 0.25) { dividend = d * q * 100; divisor = d; ans = q * 100; why = `${dividend} is 100 times bigger, so the answer is 100 times bigger: ${ans}.`; }
      else if (type < 0.5) { dividend = d * q * 100; divisor = d * 10; ans = q * 10; why = `${dividend} ÷ ${divisor}: 100 times bigger ÷ 10 times bigger → 10 times bigger: ${ans}.`; }
      else if (type < 0.8) { dividend = d * q * 10; divisor = d; ans = q * 10; why = `${dividend} is 10 times bigger, so the answer is 10 times bigger: ${ans}.`; }
      else { dividend = d * q * 10; divisor = d * 10; ans = q; why = `Both are 10 times bigger, so the answer stays the same: ${ans}.`; }
      return { kind: "big", dividend, divisor, ans, base, why, key: `big:${dividend}/${divisor}`, digits: digitsOf(ans), small: false };
    }
    case "tfinale":
    default: {
      const d = a(), q = a(), p = d * q, r = rand();
      if (r < 0.25) return { kind: "mul", a: d, b: q, ans: p, key: mulKey(d, q), mul: mulKey(d, q), digits: digitsOf(p), small: false };
      if (r < 0.5) return { ...divQuestion(divFact(d, q), "div") };
      if (r < 0.75) return { ...divQuestion(divFact(d, q), "frac") };
      if (r < 0.88) return { kind: "mf", dividend: p, divisor: d, ans: q, key: `mf:${p}/${d}`, digits: digitsOf(q), small: true };
      return { kind: "md", dividend: p, divisor: d, quotient: q, ans: d, key: `md:${p}/${q}`, digits: digitsOf(d), small: true };
    }
  }
}

// ---------------------------------------------------------------------------
// Bests, the Seal, unlocks (bests + "done" flags sync to the cloud).
// ---------------------------------------------------------------------------
export const QBEST_KEYS = Object.fromEntries(ALL_KEYS.map((k) => [k, `mma-quotient-${k}-best`]));
export const DONE_PREFIX = "mma-quotient-done:";
export const SEAL_FLAG = `${DONE_PREFIX}seal`;
export const scrollFlag = (id) => `${DONE_PREFIX}scroll-${id}`;
export function readBest(key) {
  try {
    const v = Number(localStorage.getItem(QBEST_KEYS[key]));
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}
export function writeBest(key, score) {
  try {
    if (score > readBest(key)) localStorage.setItem(QBEST_KEYS[key], String(score));
  } catch {
    /* a nicety only */
  }
}
export function allBestsQ() {
  return Object.fromEntries(ALL_KEYS.map((k) => [k, readBest(k)]));
}
export function readFlag(k) {
  try {
    return localStorage.getItem(k) === "1";
  } catch {
    return false;
  }
}
export function writeFlag(k) {
  try {
    localStorage.setItem(k, "1");
  } catch {
    /* a nicety only */
  }
}
export function sealDone() {
  return readFlag(SEAL_FLAG);
}

/**
 * Is a station open? The Seal lesson opens station 1; then a 🥉 on the one
 * before (in the student's range) opens the next. A 🥈 on a family's MIX
 * opens every station in that family (the fast track), and a teacher can open
 * a family. The Sanctum trials open with the Sanctum.
 */
export function stationOpenQ(key, { bests = allBestsQ(), admin = false, settings = readSettings(), seal = sealDone() } = {}) {
  const st = stationOf(key);
  if (!st) return false;
  if (admin) return true;
  if (st.kind === "trial") return sanctumOpenQ({ bests, settings });
  const list = activeStations(settings);
  const i = list.findIndex((s) => s.key === key);
  if (i < 0) return false;
  if (!seal) return false;
  const memo = new Map();
  const open = (j) => {
    if (memo.has(j)) return memo.get(j);
    const s = list[j];
    let v = j === 0;
    if (!v && settings.openFamilies.includes(s.family)) v = true;
    if (!v && familySilver(s.family, bests, settings)) v = true;
    if (!v && open(j - 1) && medalRank(medalFor(list[j - 1], bests[list[j - 1].key] || 0, settings)) >= 1) v = true;
    memo.set(j, v);
    return v;
  };
  return open(i);
}
export function familyMix(family) {
  return STATIONS.find((s) => s.family === family && s.kind === "mix") || null;
}
function familySilver(family, bests, settings) {
  if (!FAST_TRACK_FAMILIES.includes(family)) return false;
  const mix = familyMix(family);
  return Boolean(mix && medalRank(medalFor(mix, bests[mix.key] || 0, settings)) >= 2);
}
/** A family's MIX can be tried early (the fast track) once its first station is open. */
export function fastTrackOpen(key, opts = {}) {
  const st = stationOf(key);
  if (!st || st.kind !== "mix" || !FAST_TRACK_FAMILIES.includes(st.family)) return false;
  if (stationOpenQ(key, opts)) return false;
  const first = activeStations(opts.settings || readSettings()).find((s) => s.family === st.family);
  return Boolean(first && stationOpenQ(first.key, opts));
}
/** Playable now: open, or a mix on the fast track. */
export function stationPlayable(key, opts = {}) {
  return stationOpenQ(key, opts) || fastTrackOpen(key, opts);
}
/** The Sanctum opens with at least a 🥉 on every station in the student's range. */
export function sanctumProgress({ bests = allBestsQ(), settings = readSettings() } = {}) {
  const list = activeStations(settings);
  const have = list.filter((s) => medalFor(s, bests[s.key] || 0, settings)).length;
  return { have, need: list.length };
}
export function sanctumOpenQ({ bests = allBestsQ(), settings = readSettings(), admin = false } = {}) {
  if (admin) return true;
  const p = sanctumProgress({ bests, settings });
  return p.have >= p.need;
}
/** Where to go next: the first open station without a 🥉, then without 🥇, then the trials. */
export function nextStationQ(opts = {}) {
  const settings = opts.settings || readSettings();
  const bests = opts.bests || allBestsQ();
  const o = { ...opts, settings, bests };
  const list = activeStations(settings);
  return list.find((s) => stationOpenQ(s.key, o) && !medalFor(s, bests[s.key] || 0, settings))
    || (sanctumOpenQ(o) ? TRIALS.find((t) => !medalFor(t, bests[t.key] || 0, settings)) : null)
    || list.find((s) => stationOpenQ(s.key, o) && medalRank(medalFor(s, bests[s.key] || 0, settings)) < 3)
    || (sanctumOpenQ(o) ? TRIALS.find((t) => medalRank(medalFor(t, bests[t.key] || 0, settings)) < 3) : null)
    || null;
}
/** One row per station (+ trials) for the hub, the map and the checks. */
export function quotientRows(opts = {}) {
  const settings = opts.settings || readSettings();
  const bests = opts.bests || allBestsQ();
  return ALL_STATIONS.filter((s) => s.kind === "trial" || isActiveStation(s.key, settings)).map((s) => {
    const best = bests[s.key] || 0;
    const t = targetsFor(s, settings);
    const medal = medalFor(s, best, settings);
    return {
      key: s.key, icon: s.icon, name: s.name, best, targets: t, medal, kind: s.kind,
      pct: Math.max(0, Math.min(100, Math.round((best / Math.max(1, t.gold)) * 100))),
      open: stationOpenQ(s.key, { ...opts, settings, bests }),
    };
  });
}

/** Coins for a finished timed round: 1 per 5 right + any new medal's bonus. */
export function roundCoins(station, score, bestBefore, settings = readSettings()) {
  const before = medalRank(medalFor(station, bestBefore, settings));
  const after = medalRank(medalFor(station, score, settings));
  let bonus = 0;
  for (const id of ["bronze", "silver", "gold"]) if (RANK[id] > before && RANK[id] <= after) bonus += MEDAL_COINS[id];
  return Math.floor(score / 5) + bonus;
}

// ---------------------------------------------------------------------------
// Attempts (for the "stalled → focus set" offer) — per device, not synced.
// ---------------------------------------------------------------------------
export const ATTEMPTS_PREFIX = "mma-quotient-attempts:";
export function readAttempts(key) {
  try {
    return Math.max(0, Number(localStorage.getItem(ATTEMPTS_PREFIX + key)) || 0);
  } catch {
    return 0;
  }
}
export function noteAttempt(key, medalled) {
  try {
    if (medalled) localStorage.removeItem(ATTEMPTS_PREFIX + key);
    else localStorage.setItem(ATTEMPTS_PREFIX + key, String(readAttempts(key) + 1));
  } catch {
    /* a nicety only */
  }
}
export function stalled(key) {
  return readAttempts(key) >= STALL_ATTEMPTS && !medalFor(key, readBest(key));
}

/**
 * The results card's advice (the instructional hierarchy):
 *   "practise"  accuracy under 90 % → accuracy first
 *   "focus"     stalled (three tries, no bronze) → a focus set
 *   "speed"     accurate but under half fast → go again
 *   "mix"       silver or better on a family table → try the family mix (fast track)
 *   "next"      a new station opened → go there
 *   "again"     otherwise
 */
export function adviceFor({ station, score, wrongs, fastShare, opened = null, settings = readSettings(), stalledNow = false }) {
  const st = typeof station === "string" ? stationOf(station) : station;
  const total = score + wrongs;
  const acc = total ? score / total : 1;
  if (stalledNow) return { id: "focus", acc };
  if (total >= 5 && acc < ACCURACY_FIRST) return { id: "practise", acc };
  if (opened) return { id: "next", acc };
  const m = st ? medalFor(st, score, settings) : null;
  if (st && st.kind === "table" && FAST_TRACK_FAMILIES.includes(st.family) && medalRank(m) >= 2) {
    const mix = familyMix(st.family);
    if (mix && !medalFor(mix, readBest(mix.key), settings)) return { id: "mix", acc, mix: mix.key };
  }
  if (fastShare < 0.5) return { id: "speed", acc };
  return { id: "again", acc };
}
