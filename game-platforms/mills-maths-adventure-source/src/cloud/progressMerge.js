/**
 * CLOUD PROGRESS — the pure half (2026-10-13). A signed-in student's whole
 * save lives in ONE Firestore document, `adventureProgress/{studentCode}`, so
 * signing in on any device picks up where they left off.
 *
 *   collectProgress(state, storage)   the payload: XP, coins, missions /
 *                                     warm-ups / keys, badges, adaptive skill
 *                                     profiles, the story + journey beats, and
 *                                     every world's local trophy bests
 *   mergeProgress(a, b)               the best of both (never loses progress):
 *                                     max for numbers + bests, union for lists,
 *                                     OR for one-way flags
 *   backfillFromAchievements(docs)    a student who played signed-in BEFORE
 *                                     this existed: rebuild what the old
 *                                     achievement records can tell us (passed
 *                                     warm-ups / keys / tasks + farm bests)
 *   syncPlan(owner, code)             whose save is on this device? merge it,
 *                                     or switch to this student's
 *
 * No Firebase, no React — the headless checks drive all of it.
 */
import { DEFAULT_JOURNEY } from "../data/journey.js";
import { FARM_BEST_KEYS, FARM_MAX_SCORES } from "../data/farm/farmRecords.js";
import { FARM_TASK_META } from "../data/farm/farmTaskObjective.js";
import { PASS_THRESHOLD } from "../missions/scoring.js";

/**
 * (2026-11-09) The EXPLORER travels too — the name + character the student
 * chose — so a shared computer never shows one student's name on another's
 * save. Stamped with `at` (when it was chosen); the newer one wins a merge.
 * And the Timestable Temple's per-fact records (the times-table square) now
 * travel with the student as well.
 */
export const TABLES_FACTS_KEY = "mma-tables-facts";
const FACT_KEY = /^([1-9]|1[0-2])x([1-9]|1[0-2])$/;
/**
 * (2026-12-13) The Quotient Temple's per-fact records (the quotient square,
 * "56/7" = 56 ÷ 7) and the teacher's settings for the student travel too.
 */
export const QUOTIENT_FACTS_KEY = "mma-quotient-facts";
export const QUOTIENT_SETTINGS_KEY = "mma-quotient-settings";
const QFACT_KEY = /^(\d{1,3})\/([1-9]|1[0-2])$/;
const isQFact = (k) => {
  const m = QFACT_KEY.exec(k);
  if (!m) return false;
  const p = Number(m[1]), d = Number(m[2]);
  return p % d === 0 && p / d >= 1 && p / d <= 12;
};
/** Division fact records: only real facts (dividend ÷ divisor, both 1…12); keeps the error counts. */
export function cleanQFacts(f) {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const out = {};
  for (const [k, v] of Object.entries(f)) {
    if (!isQFact(k) || !v || typeof v !== "object") continue;
    const base = cleanFacts({ "1x1": v })["1x1"];
    const et = v.et && typeof v.et === "object" ? Object.fromEntries(Object.entries(v.et).filter(([e]) => /^[ndpo]$/.test(e)).map(([e, n]) => [e, Math.max(0, num(n))])) : null;
    out[k] = { ...base, ...(et && Object.keys(et).length ? { et } : {}) };
  }
  return out;
}
/** The teacher's settings for the student (range, time, opened families); the newer wins. */
export function cleanQSettings(s) {
  if (!s || typeof s !== "object" || Array.isArray(s)) return null;
  const fams = ["anchors", "halving", "threes", "sevens", "summit"];
  return {
    range: num(s.range) === 10 ? 10 : 12,
    timeScale: [1, 1.5, 2].includes(num(s.timeScale)) ? num(s.timeScale) : 1,
    openFamilies: arr(s.openFamilies).filter((f) => fams.includes(f)),
    at: Math.max(0, num(s.at)),
  };
}
function newerSettings(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  return num(b.at) > num(a.at) ? b : a;
}
export const EXPLORER_NAME_MAX = 24;
/** A profile's explorer for the save (null if it was never confirmed for a student). */
export function explorerOf(profile) {
  if (!profile || !profile.explorerAt) return null;
  const name = String(profile.name || "").trim().slice(0, EXPLORER_NAME_MAX);
  if (!name) return null;
  return { name, character: String(profile.character || "explorer").slice(0, 24), at: num(profile.explorerAt) };
}
function cleanExplorer(e) {
  if (!e || typeof e !== "object") return null;
  const name = String(e.name || "").trim().slice(0, EXPLORER_NAME_MAX);
  if (!name) return null;
  return { name, character: /^[a-z0-9-]{1,24}$/.test(String(e.character || "")) ? e.character : "explorer", at: Math.max(0, num(e.at)) };
}
function newerExplorer(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  return num(b.at) > num(a.at) ? b : a;
}
/** Times-table fact records: only well-formed facts. */
export function cleanFacts(f) {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const out = {};
  for (const [k, v] of Object.entries(f)) {
    if (!FACT_KEY.test(k) || !v || typeof v !== "object") continue;
    out[k] = {
      n: Math.max(0, num(v.n)), r: Math.max(0, num(v.r)), w: Math.max(0, num(v.w)),
      fd: arr(v.fd).filter((d) => Number.isFinite(Number(d))).map(Number).slice(-4),
      box: Math.max(0, Math.min(5, num(v.box))), due: num(v.due), last: num(v.last),
      ...(v.ms !== undefined ? { ms: Math.max(0, num(v.ms)) } : {}),
      ...(v.boxDay !== undefined ? { boxDay: num(v.boxDay) } : {}),
      ...(v.lastWrong ? { lastWrong: true } : {}),
    };
  }
  return out;
}
/** Per fact: the record with more answers behind it (then the more recent). */
export function mergeFacts(a, b) {
  if (!a) return b || undefined;
  if (!b) return a;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const q = out[k];
    if (!q || num(v.n) > num(q.n) || (num(v.n) === num(q.n) && num(v.last) > num(q.last))) out[k] = v;
  }
  return out;
}

export const PROGRESS_VERSION = 1;

/**
 * The localStorage keys that travel with a student: every world's trophy
 * bests, the worlds visited, farm teacher tasks done, and the farm's "already
 * reported to the teacher" high-water marks (so a new device doesn't re-send
 * every farm best as a fresh achievement).
 */
// NOTE: Playground bests (`mma-playground-<id>-best`) are not in SYNCED_KEY
// because they store a JSON object (`{score,total,medal,when}`), not a
// number or flag. The *key earned* still syncs via `completedMissions` in
// the main progress doc, so moving devices never loses an unlocked key —
// only the medal tier is device-local. A richer JSON-aware sync is on the
// Installment-2 list (see `claude/playground-16-challenges.md`).
export const SYNCED_KEY = /^mma-(farm|snow|magma|jungle|tables|quotient)-[a-z0-9]+-best$|^mma-visited:[a-z0-9-]+$|^mma-farm-task-done:[A-Za-z0-9_-]+$|^mma-farm-synced:[a-z]+$|^mma-quotient-done:[a-z0-9-]+$/;
/** Numbers (kept as the max); the rest are one-way "1" markers. */
export const isNumericKey = (k) => /-best$|^mma-farm-synced:/.test(k);
const isBestKey = isNumericKey;

/** Fields of the progress store that travel (level is derived from xp). */
export const PROGRESS_FIELDS = [
  "xp", "coins", "completedEncounters", "completedQuests", "completedMissions", "earnedBadges",
  "skillProfiles", "onboardingSeen", "sageMet", "championClaimed", "seenUnlocks", "journey",
];

const arr = (v) => (Array.isArray(v) ? v : []);
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const union = (a, b) => [...new Set([...arr(a), ...arr(b)])];

/** Read the synced localStorage keys into { bests, flags }. `storage` = localStorage-like. */
export function readSyncedKeys(storage) {
  const bests = {};
  const flags = {};
  if (!storage) return { bests, flags };
  try {
    const n = storage.length || 0;
    for (let i = 0; i < n; i++) {
      const k = storage.key(i);
      if (!k || !SYNCED_KEY.test(k)) continue;
      const v = storage.getItem(k);
      if (isBestKey(k)) { const b = num(v); if (b > 0) bests[k] = b; }
      else if (v) flags[k] = 1;
    }
  } catch { /* storage blocked → nothing */ }
  return { bests, flags };
}

/** The payload for one student (without identity — the sync adds that). */
export function collectProgress(state = {}, storage = null) {
  const progress = {};
  for (const f of PROGRESS_FIELDS) {
    if (state[f] !== undefined) progress[f] = state[f];
  }
  // guideTo is a one-off hint for THIS device — it never travels.
  progress.journey = { ...DEFAULT_JOURNEY, ...(state.journey || {}), guideTo: null };
  const explorer = explorerOf(state.profile);
  if (explorer) progress.explorer = explorer;
  try {
    const facts = storage ? cleanFacts(JSON.parse(storage.getItem(TABLES_FACTS_KEY) || "null")) : null;
    if (facts && Object.keys(facts).length) progress.tablesFacts = facts;
  } catch { /* a nicety */ }
  try {
    const qf = storage ? cleanQFacts(JSON.parse(storage.getItem(QUOTIENT_FACTS_KEY) || "null")) : null;
    if (qf && Object.keys(qf).length) progress.quotientFacts = qf;
    const qs = storage ? cleanQSettings(JSON.parse(storage.getItem(QUOTIENT_SETTINGS_KEY) || "null")) : null;
    if (qs && qs.at) progress.quotientSettings = qs;
  } catch { /* a nicety */ }
  const { bests, flags } = readSyncedKeys(storage);
  return { v: PROGRESS_VERSION, progress, bests, flags };
}

/**
 * A payload read from the cloud, made safe to apply: only keys the game owns
 * (SYNCED_KEY), only real non-negative numbers, only known progress fields.
 */
export function cleanPayload(doc) {
  if (!doc || typeof doc !== "object") return null;
  const progress = {};
  const src = doc.progress && typeof doc.progress === "object" ? doc.progress : {};
  for (const f of PROGRESS_FIELDS) if (src[f] !== undefined && src[f] !== null) progress[f] = src[f];
  for (const f of ["completedEncounters", "completedQuests", "completedMissions", "seenUnlocks"]) {
    if (progress[f] !== undefined) progress[f] = arr(progress[f]).filter((x) => typeof x === "string");
  }
  if (progress.earnedBadges !== undefined) progress.earnedBadges = arr(progress.earnedBadges).filter((b) => b && typeof b.badgeId === "string");
  if (progress.xp !== undefined) progress.xp = Math.max(0, num(progress.xp));
  if (progress.coins !== undefined) progress.coins = Math.max(0, num(progress.coins));
  if (progress.skillProfiles !== undefined && (typeof progress.skillProfiles !== "object" || Array.isArray(progress.skillProfiles))) delete progress.skillProfiles;
  if (progress.journey !== undefined) progress.journey = { ...DEFAULT_JOURNEY, ...(typeof progress.journey === "object" ? progress.journey : {}), guideTo: null };
  const explorer = cleanExplorer(src.explorer);
  if (explorer) progress.explorer = explorer;
  const facts = cleanFacts(src.tablesFacts);
  if (facts && Object.keys(facts).length) progress.tablesFacts = facts;
  const qf = cleanQFacts(src.quotientFacts);
  if (qf && Object.keys(qf).length) progress.quotientFacts = qf;
  const qs = cleanQSettings(src.quotientSettings);
  if (qs && qs.at) progress.quotientSettings = qs;
  const bests = {};
  for (const [k, v] of Object.entries(doc.bests || {})) {
    if (SYNCED_KEY.test(k) && isNumericKey(k) && num(v) > 0) bests[k] = num(v);
  }
  const flags = {};
  for (const [k, v] of Object.entries(doc.flags || {})) {
    if (SYNCED_KEY.test(k) && !isNumericKey(k) && v) flags[k] = 1;
  }
  return { v: PROGRESS_VERSION, progress, bests, flags };
}

/** JSON with sorted keys (and sorted lists of plain values) — for comparing. */
export function stableKey(x) {
  const norm = (v) => {
    if (Array.isArray(v)) {
      const items = v.map(norm);
      return items.every((i) => typeof i !== "object" || i === null) ? [...items].sort() : items;
    }
    if (v && typeof v === "object") {
      const out = {};
      for (const k of Object.keys(v).sort()) if (v[k] !== undefined) out[k] = norm(v[k]);
      return out;
    }
    return v;
  };
  return JSON.stringify(norm(x));
}

/** Does this payload hold any real progress? */
export function hasProgress(p) {
  if (!p) return false;
  const g = p.progress || {};
  return num(g.xp) > 0 || arr(g.completedMissions).length > 0 || Object.keys(p.bests || {}).length > 0;
}

function mergeBadges(a, b) {
  const byId = new Map();
  for (const x of [...arr(a), ...arr(b)]) {
    if (!x || !x.badgeId) continue;
    const prev = byId.get(x.badgeId);
    if (!prev || num(x.earnedAt) < num(prev.earnedAt)) byId.set(x.badgeId, x);
  }
  return [...byId.values()];
}

function mergeSkills(a = {}, b = {}) {
  const out = { ...(a || {}) };
  for (const [k, p] of Object.entries(b || {})) {
    const q = out[k];
    if (!q || num(p.attempts) > num(q.attempts) || (num(p.attempts) === num(q.attempts) && num(p.lastAttempt) > num(q.lastAttempt))) out[k] = p;
  }
  return out;
}

export function mergeJourney(a = {}, b = {}) {
  const A = { ...DEFAULT_JOURNEY, ...(a || {}) };
  const B = { ...DEFAULT_JOURNEY, ...(b || {}) };
  const introStep = { ...(A.introStep || {}) };
  for (const [k, v] of Object.entries(B.introStep || {})) introStep[k] = Math.max(num(introStep[k]), num(v));
  return {
    ...B,
    ...A,
    step: Math.max(num(A.step), num(B.step)),
    trainingStarted: Boolean(A.trainingStarted || B.trainingStarted),
    trainingDone: Boolean(A.trainingDone || B.trainingDone),
    trainingSkipped: Boolean(A.trainingSkipped || B.trainingSkipped),
    offerSeen: Boolean(A.offerSeen || B.offerSeen),
    intros: union(A.intros, B.intros),
    introStep,
    celebrated: union(A.celebrated, B.celebrated),
    seeded: Boolean(A.seeded || B.seeded),
    guideTo: A.guideTo || null, // a one-off hint for THIS device
  };
}

/** The best of both payloads — progress is never lost. Either may be null. */
export function mergeProgress(a, b) {
  if (!a && !b) return null;
  if (!a) return { v: PROGRESS_VERSION, ...b, progress: { ...(b.progress || {}), journey: mergeJourney({}, (b.progress || {}).journey) } };
  if (!b) return a;
  const pa = a.progress || {};
  const pb = b.progress || {};
  const progress = {
    xp: Math.max(num(pa.xp), num(pb.xp)),
    coins: Math.max(num(pa.coins), num(pb.coins)),
    completedEncounters: union(pa.completedEncounters, pb.completedEncounters),
    completedQuests: union(pa.completedQuests, pb.completedQuests),
    completedMissions: union(pa.completedMissions, pb.completedMissions),
    earnedBadges: mergeBadges(pa.earnedBadges, pb.earnedBadges),
    skillProfiles: mergeSkills(pa.skillProfiles, pb.skillProfiles),
    onboardingSeen: Boolean(pa.onboardingSeen || pb.onboardingSeen),
    sageMet: Boolean(pa.sageMet || pb.sageMet),
    championClaimed: Boolean(pa.championClaimed || pb.championClaimed),
    seenUnlocks: union(pa.seenUnlocks, pb.seenUnlocks),
    journey: mergeJourney(pa.journey, pb.journey),
  };
  const explorer = newerExplorer(pa.explorer || null, pb.explorer || null);
  if (explorer) progress.explorer = explorer;
  const facts = mergeFacts(pa.tablesFacts, pb.tablesFacts);
  if (facts && Object.keys(facts).length) progress.tablesFacts = facts;
  const qf = mergeFacts(pa.quotientFacts, pb.quotientFacts);
  if (qf && Object.keys(qf).length) progress.quotientFacts = qf;
  const qs = newerSettings(pa.quotientSettings || null, pb.quotientSettings || null);
  if (qs) progress.quotientSettings = qs;
  const bests = { ...(a.bests || {}) };
  for (const [k, v] of Object.entries(b.bests || {})) bests[k] = Math.max(num(bests[k]), num(v));
  const flags = { ...(a.flags || {}), ...(b.flags || {}) };
  return { v: PROGRESS_VERSION, progress, bests, flags };
}

/**
 * Students who played signed-in before cloud progress existed already have
 * `achievements` records. Rebuild what they can tell us: every passed mission
 * (Pip / Fern / Alby's warm-ups, the Playground's keys, teacher tasks) and the
 * Fraction Farm bests (the only world that reported its sets).
 */
const FARM_BY_TITLE = Object.fromEntries(
  Object.entries(FARM_TASK_META).map(([id, m]) => [`Fraction Farm: ${m.name}`, id])
);

/** Which farm challenge (if any) an achievement record is about. */
export function farmChallengeOf(d = {}) {
  const m = /^farm-([a-z]+)$/.exec(String(d.levelKey || ""));
  if (m && FARM_BEST_KEYS[m[1]]) return m[1];
  return FARM_BY_TITLE[d.level] || null; // a farm TEACHER task (levelKey = the task id)
}

export function backfillFromAchievements(docs = []) {
  const completedMissions = new Set();
  const bests = {};
  const flags = {};
  const passPct = Math.round(PASS_THRESHOLD * 100);
  for (const d of arr(docs)) {
    if (!d || !d.levelKey) continue;
    const key = String(d.levelKey);
    const pct = num(d.percent);
    const farm = farmChallengeOf(d);
    if (farm) {
      const best = Math.round((pct / 100) * num(FARM_MAX_SCORES[farm]));
      const k = FARM_BEST_KEYS[farm];
      if (best > num(bests[k])) bests[k] = best;
      if (d.adventureTaskId) flags[`mma-farm-task-done:${d.adventureTaskId}`] = 1;
      continue;
    }
    if (pct >= passPct) completedMissions.add(key);
  }
  if (!completedMissions.size && !Object.keys(bests).length) return null;
  return {
    v: PROGRESS_VERSION,
    progress: { completedMissions: [...completedMissions], journey: { ...DEFAULT_JOURNEY } },
    bests,
    flags,
  };
}

/**
 * Whose save is on this device?
 *   "merge"    it's this student's (or nobody's, with progress made before
 *              signing in) — combine it with the cloud copy
 *   "replace"  it belongs to ANOTHER student (a shared iPad) — put theirs
 *              aside and load this student's
 */
export function syncPlan(localOwner, studentCode) {
  if (!localOwner) return "merge";
  if (localOwner === studentCode) return "merge";
  return "replace";
}

/**
 * The Firestore document for a student (identity + payload). JSON round-trip:
 * Firestore refuses `undefined` anywhere in a document.
 */
export function progressDoc(payload, student, now = Date.now()) {
  return JSON.parse(JSON.stringify({
    v: PROGRESS_VERSION,
    studentCode: student.studentCode,
    teacherCode: student.teacherCode || "",
    className: student.className || "",
    updatedAtClient: now,
    progress: payload.progress || {},
    bests: payload.bests || {},
    flags: payload.flags || {},
  }));
}

/** Rough size of a document in bytes (Firestore's limit is 1 MiB). */
export function docBytes(doc) {
  try { return new TextEncoder().encode(JSON.stringify(doc)).length; } catch { return JSON.stringify(doc).length; }
}

/**
 * What changed between two payloads decides HOW SOON it's saved: "major" (a
 * mission, badge, journey beat, trophy best or marker — save soon), "minor"
 * (XP, coins, adaptive skill levels — save within the slow gap) or "none".
 */
export function changeKind(prev, next) {
  if (!prev) return next ? "major" : "none";
  if (!next) return "none";
  const P = prev.progress || {};
  const N = next.progress || {};
  const pick = (g, p) => [g.completedMissions, g.completedQuests, g.completedEncounters, g.earnedBadges, g.journey, g.seenUnlocks, g.onboardingSeen, g.sageMet, g.championClaimed, g.explorer || null, g.quotientSettings || null, p.bests, p.flags];
  if (stableKey(pick(P, prev)) !== stableKey(pick(N, next))) return "major";
  return stableKey([P.xp, P.coins, P.skillProfiles, P.tablesFacts || null, P.quotientFacts || null]) === stableKey([N.xp, N.coins, N.skillProfiles, N.tablesFacts || null, N.quotientFacts || null]) ? "none" : "minor";
}
