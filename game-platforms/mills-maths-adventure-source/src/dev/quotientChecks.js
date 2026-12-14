/**
 * QUOTIENT TEMPLE CHECKS (QQ1–QQ14 + QQ16, 2026-12-13) — the division-fact fluency
 * challenges: the fifteen stations + four trials, the 144 facts, the targets,
 * the decks (no counting up, partners, the mixes' weights), the round
 * (auto-submit + the "1 waits" rule, remainders, slips, partners coming back),
 * the records + the blended warm-up, the personalised quick way + the ladder +
 * focus sets, the unlocks (the Seal, fast track, teacher settings, the
 * Sanctum), the results advice, the Seal lesson + scrolls, the world (every
 * stone + host reachable, the Sanctum's lock), the cloud sync and the Farsi +
 * Arabic. The demo playing on every kind of station is QQ15 (async).
 */
import {
  STATIONS, TRIALS, ALL_STATIONS, STATION_KEYS, FAMILIES, FAMILY, ALL_DIV_FACTS, divFact, divKey, divFactOf, partnerOf,
  divisionFacts, factsInRange, stationPool, targetsFor, medalFor, makeDeck, seeded, questionText, quickWay, ladderStart,
  ladderAfter, focusPlan, gapOf, recordAnswer, isFluent, warmupDeck, stationOpenQ, fastTrackOpen, stationPlayable,
  sanctumOpenQ, sanctumProgress, activeStations, roundSeconds, adviceFor, classifyError, errorLine, trialQuestion,
  QBEST_KEYS, QFACTS_KEY, SEAL_FLAG, SETTINGS_KEY, readDivStats, writeDivStats, readSettings, writeSettings,
  DEFAULT_SETTINGS, divQuestion, hostOf, TABLE_ORDER, reinsert, PRACTICE_GAPS, ATTEMPTS_PREFIX, scrollFlag, readFlag,
} from "../data/quotient/quotientTables.js";
import { FACTS_KEY as MUL_FACTS_KEY, writeFactStats as writeMulStats } from "../data/temple/templeTables.js";
import { SEAL_LESSON, SCROLLS } from "../data/quotient/quotientLessons.js";
import { Q_STONES, Q_STONE, Q_HOSTS, Q_WALL, stoneSpot, quotientColliders, sanctumLockCollider } from "../data/quotient/quotientLayout.js";
import { useQuotient, useQuotientUI, useQuotientLesson, summariseLog, insightsOf } from "../game/quotient/quotientStore.js";
import { qtLockColliders, SANCTUM_HINT } from "../game/quotient/quotientWorld.js";
import {
  QT_REGION_ID, QT_SPAWN, QT_STEP_UP, SANCTUM, qtGroundHeight, qtHazardAt, sandAt, isCarved, ceilingAt, getQtColliders, qtCameraFit,
  setSanctumOpen, baseFloor,
} from "../data/qtemple/qtempleWorld.js";
import { resolveCircle, PLAYER_RADIUS } from "../systems/collisionEngine.js";
import { INTERACTABLES } from "../data/interactables.js";
// The characters that have their own glb (game/characters/characterModels.js uses vite-only import.meta.env).
const GLB_CHARACTERS = ["pip", "fern", "alby", "sage", "pearce", "mahoney", "ewings", "dawson", "heywood", "morgan", "bacon", "brookes", "trevor", "steve", "robot", "orton", "ferguson"];
import { speakerInfo } from "../ui/dialogue/speakers.js";
import { TRANSLATIONS } from "../i18n/translations.js";
import { useProgress } from "../progress/store.js";
import { SYNCED_KEY, cleanQFacts, cleanQSettings, mergeProgress, collectProgress, QUOTIENT_FACTS_KEY } from "../cloud/progressMerge.js";
import { QUOTIENT_DEMOS } from "../game/demo/scripts/quotientDemos.js";
import { dryRunDemo } from "../game/demo/demoRunner.js";

const KEYS = () => [
  ...Object.values(QBEST_KEYS), QFACTS_KEY, MUL_FACTS_KEY, SEAL_FLAG, SETTINGS_KEY, "mma-quotient-warmup-day", "mma-quotient-baseline",
  "mma-admin-mode", ...SCROLLS.map((s) => scrollFlag(s.id)), ...ALL_STATIONS.map((s) => ATTEMPTS_PREFIX + s.key),
];
/** Run with a clean slate (and put everything back afterwards). */
function withClean(fn) {
  const keys = KEYS();
  const keep = {};
  for (const k of keys) keep[k] = localStorage.getItem(k);
  const prog = { xp: useProgress.getState().xp, coins: useProgress.getState().coins, level: useProgress.getState().level };
  try {
    for (const k of keys) localStorage.removeItem(k);
    return fn();
  } finally {
    for (const k of keys) {
      if (keep[k] == null) localStorage.removeItem(k);
      else localStorage.setItem(k, keep[k]);
    }
    useProgress.setState(prog);
    useQuotient.getState().exit();
    useQuotientUI.getState().close();
    useQuotientLesson.getState().close();
  }
}
const setBests = (o) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(QBEST_KEYS[k], String(v)); };
const bronzeAll = (list = STATIONS, settings = DEFAULT_SETTINGS) => Object.fromEntries(list.map((s) => [s.key, targetsFor(s, settings).bronze]));
/** Answer the current question (right or with a given wrong value) through the store, like a student. */
function answer(value) {
  const S = useQuotient.getState();
  const q = S.rounds[S.roundIndex];
  if (q.kind === "rem") {
    for (const ch of String(value === undefined ? q.ans : value)) S.press(ch);
    useQuotient.getState().pressR();
    for (const ch of String(q.ans2)) useQuotient.getState().press(ch);
    return;
  }
  for (const ch of String(value === undefined ? q.ans : value)) useQuotient.getState().press(ch);
  if (useQuotient.getState().status === "play" && useQuotient.getState().typed) useQuotient.getState().submit();
}

// A 0.5 m walk of the temple from the doors (the player's step-up, headroom, no sand, colliders at height).
function walkFrom(x0, z0, cols, y0) {
  const STEP = 0.5;
  const T = 8, map = new Map();
  for (const c of cols) {
    const r = (c.radius || 1) + 1;
    for (let i = Math.floor((c.x - r) / T); i <= Math.floor((c.x + r) / T); i++) for (let j = Math.floor((c.z - r) / T); j <= Math.floor((c.z + r) / T); j++) {
      const k = `${i},${j}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(c);
    }
  }
  const near = (x, z) => map.get(`${Math.floor(x / T)},${Math.floor(z / T)}`) || [];
  const blocked = (x, z, y) => {
    const list = near(x, z).filter((c) => (c.yMin === undefined || y >= c.yMin) && (c.yMax === undefined || y <= c.yMax));
    if (!list.length) return false;
    const r = resolveCircle(x, z, list, PLAYER_RADIUS * 0.8);
    return Math.hypot(r.x - x, r.z - z) > 0.05;
  };
  const seen = new Set();
  const reached = new Map();
  const gi = (v) => Math.round(v / STEP);
  const y = y0 ?? qtGroundHeight(x0, z0, 100);
  const q = [[gi(x0), gi(z0), y]];
  seen.add(`${gi(x0)},${gi(z0)},${Math.round(y * 4)}`);
  while (q.length) {
    const [i, j, h] = q.pop();
    const ij = `${i},${j}`;
    if (!reached.has(ij)) reached.set(ij, []);
    reached.get(ij).push(h);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj, x = ni * STEP, z = nj * STEP;
      if (!isCarved(x, z)) continue;
      const ny = qtGroundHeight(x, z, h);
      if (ny - h > QT_STEP_UP + 0.01 || ceilingAt(x, z) - ny < 1.9 || qtHazardAt(x, z, ny) || blocked(x, z, ny)) continue;
      const k = `${ni},${nj},${Math.round(ny * 4)}`;
      if (seen.has(k)) continue;
      seen.add(k);
      q.push([ni, nj, ny]);
    }
  }
  return (x, z, r = 1, yy = null) => {
    for (let i = Math.floor((x - r) / STEP); i <= Math.ceil((x + r) / STEP); i++) for (let j = Math.floor((z - r) / STEP); j <= Math.ceil((z + r) / STEP); j++) {
      if (Math.hypot(i * STEP - x, j * STEP - z) > r) continue;
      const ys = reached.get(`${i},${j}`);
      if (ys && (yy === null || ys.some((v) => Math.abs(v - yy) < 0.6))) return true;
    }
    return false;
  };
}

export function runQuotientChecks() {
  const checks = [];
  const push = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail });

  // QQ1 — the stations, in the Timestable Temple's family order, each with a stone + a host who has a glb.
  {
    const order = STATION_KEYS.join(",");
    const want = "d10,d5,d11,dmix1,d2,d4,d8,dmix2,d3,d6,d9,d12,dmix3,d7,dgrand";
    const tables = STATIONS.filter((s) => s.kind === "table").map((s) => s.table).join(",");
    const fam = FAMILIES.map((f) => f.id).join(",") === "anchors,halving,threes,sevens,summit,sanctum";
    const stones = ALL_STATIONS.every((s) => Q_STONE[s.key] && INTERACTABLES.some((i) => i.id === `qt-stone-${s.key}` && i.regionId === QT_REGION_ID));
    const hosts = ALL_STATIONS.every((s) => { const h = hostOf(s); return GLB_CHARACTERS.includes(h.characterId) && speakerInfo(h.name).img; });
    const hostIx = Q_HOSTS.every((h) => INTERACTABLES.some((i) => i.id === h.id && i.model === "npc" && GLB_CHARACTERS.includes(i.characterId)));
    const synced = ALL_STATIONS.every((s) => SYNCED_KEY.test(QBEST_KEYS[s.key])) && SYNCED_KEY.test(SEAL_FLAG) && SYNCED_KEY.test(scrollFlag("anchors"));
    const ok = order === want && tables === TABLE_ORDER.join(",") && TRIALS.length === 4 && fam && stones && hosts && hostIx && synced;
    push("Quotient: fifteen stations in the Timestable Temple's order (÷10 ÷5 ÷11 · Mix · ÷2 ÷4 ÷8 · Mix · ÷3 ÷6 ÷9 ÷12 · Mix · ÷7 · Grand) + four trials — each a stone, each with a host who has a glb, bests synced", ok,
      ok ? `${STATIONS.length} stations · ${TRIALS.length} trials · ${Q_HOSTS.length} hosts` : `order ${order} fam:${fam} stones:${stones} hosts:${hosts}/${hostIx} synced:${synced}`);
  }

  // QQ2 — 144 division facts, each in exactly one table station (n ÷ 1 in the Anchor Mix); partners; "to 10 × 10".
  {
    const bad = [];
    if (ALL_DIV_FACTS.length !== 144 || new Set(ALL_DIV_FACTS.map((f) => f.key)).size !== 144) bad.push("not 144");
    if (ALL_DIV_FACTS.some((f) => f.dividend !== f.divisor * f.ans || f.ans < 1 || f.ans > 12)) bad.push("bad fact");
    const s12 = { ...DEFAULT_SETTINGS };
    const covered = new Set(STATIONS.filter((s) => s.kind === "table").flatMap((s) => stationPool(s, { settings: s12 }).map((f) => f.key)));
    stationPool("dmix1", { settings: s12 }).forEach((f) => covered.add(f.key));
    if (covered.size !== 144) bad.push(`covered ${covered.size}`);
    if (STATIONS.filter((s) => s.kind === "table").some((s) => stationPool(s, { settings: s12 }).length !== 12)) bad.push("table size");
    const p = partnerOf("56/7");
    if (!p || p.key !== "56/8" || partnerOf(p).key !== "56/7" || partnerOf("49/7").key !== "49/7") bad.push("partners");
    const s10 = { ...DEFAULT_SETTINGS, range: 10 };
    if (factsInRange(s10).length !== 100 || activeStations(s10).length !== 13 || stationPool("dgrand", { settings: s10 }).some((f) => f.ans > 10 || f.divisor > 10)) bad.push("10 × 10");
    if (stationPool("dmix3", { settings: s10 }).some((f) => f.divisor > 10)) bad.push("mix in range");
    push("Quotient: 144 division facts (56 ÷ 7 and 56 ÷ 8 are two), every one in a station; partners pair up; \"to 10 × 10\" = 100 facts on 13 stations", bad.length === 0,
      bad.length ? bad.join("; ") : `144 facts · ${covered.size} covered · 10 × 10 → 100`);
  }

  // QQ3 — targets: typing-fair, the division allowance, rounded; a time adjustment lengthens the round, not the targets.
  {
    const t = (k, s = DEFAULT_SETTINGS) => targetsFor(k, s);
    const tbl = STATIONS.filter((s) => s.kind === "table").every((s) => JSON.stringify(t(s)) === JSON.stringify({ bronze: 20, silver: 30, gold: 45 }));
    const mix = ["dmix1", "dmix2", "dmix3", "dgrand"].every((k) => JSON.stringify(t(k)) === JSON.stringify({ bronze: 20, silver: 28, gold: 40 }));
    const trials = TRIALS.every((s) => { const x = t(s); return x.bronze > 8 && x.bronze < x.silver && x.silver < x.gold; });
    const slow = { ...DEFAULT_SETTINGS, timeScale: 1.5 };
    const adj = roundSeconds(slow) === 135 && JSON.stringify(t("d7", slow)) === JSON.stringify(t("d7"));
    const medal = medalFor("d7", 30).id === "silver" && medalFor("d7", 19) === null && medalFor("d7", 45).id === "gold";
    const ok = tbl && mix && trials && adj && medal;
    push("Quotient: targets allow for typing + a little extra for division — 20/30/45 a table, 20/28/40 a mix (the Timestable 7s' feel); a 1.5× time adjustment = 135 s, same targets", ok,
      ok ? `trials ${TRIALS.map((s) => `${s.short} ${t(s).bronze}/${t(s).silver}/${t(s).gold}`).join(" · ")}` : `tbl:${tbl} mix:${mix} trials:${trials} adj:${adj} medal:${medal}`);
  }

  // QQ4 — decks: never counting up a table; mixes 60/40; partners now and then a few questions later.
  {
    const bad = [];
    for (let seed = 1; seed <= 12; seed++) {
      for (const k of ["d7", "d12", "d3"]) {
        const d = makeDeck(k, { n: 96, rand: seeded(seed) });
        for (let i = 2; i < d.length; i++) {
          const a = d[i - 2].ans, b = d[i - 1].ans, c = d[i].ans;
          if (Math.abs(b - a) === 1 && c - b === b - a) { bad.push(`${k} counts up (seed ${seed})`); break; }
        }
        if (d.some((q, i) => i && q.key === d[i - 1].key)) bad.push(`${k} repeat`);
      }
    }
    const mix = makeDeck("dmix2", { n: 2000, rand: seeded(5) });
    const fresh = mix.filter((q) => [2, 4, 8].includes(q.divisor)).length / mix.length;
    if (fresh < 0.53 || fresh > 0.67) bad.push(`mix fresh share ${fresh.toFixed(2)}`);
    let pairs = 0;
    for (let i = 0; i < mix.length; i++) {
      const p = partnerOf(mix[i].key);
      if (p.key === mix[i].key) continue;
      for (let j = i + 3; j <= i + 6 && j < mix.length; j++) if (mix[j].key === p.key) { pairs++; break; }
    }
    if (pairs < 60) bad.push(`partners ${pairs}`);
    const g = makeDeck("dgrand", { n: 400, rand: seeded(2) });
    if (g.some((q) => !divFactOf(q.key) || q.divisor < 1)) bad.push("grand");
    push("Quotient: decks never count up a table, never repeat a fact back to back; mixes are ~60 % the new family; a fact's partner turns up a few questions later now and then", bad.length === 0,
      bad.length ? bad.slice(0, 5).join("; ") : `fresh ${Math.round(fresh * 100)} % · ${pairs} partner pairs in 2000`);
  }

  // QQ5 — the round: auto-submit (a lone "1" waits), remainders, slips cost time not points, missed facts (and partners) come back.
  {
    const bad = withClean(() => {
      const out = [];
      localStorage.setItem(SEAL_FLAG, "1");
      const U = useQuotient.getState;
      U().start("d10");
      U().beginTimed();
      U().go();
      useQuotient.setState({ rounds: [divQuestion(divFact(10, 7)), divQuestion(divFact(10, 12)), divQuestion(divFact(10, 1)), divQuestion(divFact(10, 5)), divQuestion(divFact(10, 6)), divQuestion(divFact(10, 8)), divQuestion(divFact(10, 9)), divQuestion(divFact(10, 3))], roundIndex: 0 });
      U().press("7");
      if (U().status !== "celebrate" || U().score !== 1) out.push("7 didn't go in");
      U().next();
      U().press("1");
      if (U().status !== "play" || U().typed !== "1") out.push("1 went in early");
      U().press("2");
      if (U().status !== "celebrate" || U().score !== 2) out.push("12");
      U().next();
      U().press("1");
      if (U().status !== "play") out.push("a lone 1 for 10 ÷ 10 went in at once");
      U().submit();
      if (U().status !== "celebrate" || U().score !== 3) out.push("Enter on 1");
      U().next();
      U().press("4");
      if (U().status !== "fix" || U().score !== 3 || U().wrongs !== 1) out.push("slip");
      const back = U().rounds.slice(U().roundIndex + 1, U().roundIndex + 5).findIndex((q) => q.key === "50/10" && q.back);
      // As in the Timestable Temple: three other questions, then the missed fact again.
      if (back !== 3) out.push(`missed fact back at +${back + 1}`);
      U().press("5");
      if (U().status !== "play" || U().roundIndex !== 4) out.push("typing the answer moves on");
      // Remainder Run (admin opens the trials).
      localStorage.setItem("mma-admin-mode", "1");
      U().start("tremainder");
      U().beginTimed();
      U().go();
      useQuotient.setState({ rounds: [trialQuestion("tremainder", seeded(3))], roundIndex: 0 });
      const q = U().rounds[0];
      for (const ch of String(q.ans)) U().press(ch);
      U().pressR();
      for (const ch of String(q.ans2)) U().press(ch);
      if (U().status !== "celebrate") out.push(`remainder ${q.dividend} ÷ ${q.divisor}`);
      // Practice: same fact at +2 and +7, its partner at +4.
      const r = reinsert(Array.from({ length: 10 }, (_, i) => divQuestion(divFact(3, (i % 12) + 1))), 1, divQuestion(divFact(7, 8)), PRACTICE_GAPS, { partner: true });
      const at = (k) => r.map((x, i) => (x.key === k && x.back ? i : -1)).filter((i) => i >= 0);
      if (at("56/7").join() !== "3,10" || at("56/8").join() !== "6") out.push(`practice returns ${at("56/7")} / ${at("56/8")}`);
      return out;
    });
    push("Quotient: answers go in by themselves — a lone 1 waits (1, 10, 11, 12), remainders take two parts, a slip costs time not points and the fact comes back (practice: with its partner)", bad.length === 0,
      bad.length ? bad.join("; ") : "7 · 12 · 1 + Enter · slip → back after 3 others · remainder · practice: the fact twice + its partner between");
  }

  // QQ6 — records: their own ÷ records (never the × ones), fluent on two days, error types; the blended warm-up.
  {
    const bad = withClean(() => {
      const out = [];
      let s = recordAnswer({}, "56/7", { right: true, ms: 1500, digits: 1, today: 100 });
      s = recordAnswer(s, "56/7", { right: true, ms: 1500, digits: 1, today: 100 });
      if (isFluent(s["56/7"])) out.push("fluent in one day");
      s = recordAnswer(s, "56/7", { right: true, ms: 1500, digits: 1, today: 102 });
      if (!isFluent(s["56/7"])) out.push("not fluent after two days");
      localStorage.setItem(SEAL_FLAG, "1");
      const U = useQuotient.getState;
      U().start("d10");
      U().beginTimed();
      U().go();
      useQuotient.setState({ rounds: [divQuestion(divFact(10, 7)), divQuestion(divFact(10, 7))], roundIndex: 0 });
      U().press("6");
      U().submit();
      const rec = readDivStats()["70/10"];
      if (!rec || rec.w !== 1 || !rec.et || rec.et.n !== 1) out.push("÷ record / error type");
      if (localStorage.getItem(MUL_FACTS_KEY)) out.push("÷ wrote × records");
      U().exit();
      // Warm-up: nothing seen → none; ÷ due + × due → about a fifth ×.
      localStorage.removeItem(QFACTS_KEY);
      if (warmupDeck({}, {}, 200).length) out.push("warm-up with nothing seen");
      const div = {}, mul = {};
      for (const f of divisionFacts(7)) div[f.key] = { n: 2, r: 2, w: 0, fd: [], box: 1, due: 190 };
      for (const k of ["3x8", "4x9", "6x7", "8x8", "7x9", "6x12"]) mul[k] = { n: 2, r: 1, w: 1, fd: [], box: 0, due: 190 };
      const w = warmupDeck(div, mul, 200, { n: 500, rand: seeded(4) });
      const share = w.filter((q) => q.kind === "mul").length / w.length;
      if (share < 0.12 || share > 0.3) out.push(`× share ${share.toFixed(2)}`);
      return out;
    });
    push("Quotient: ÷ facts keep their own records (fluent = fast on two days; error types counted); the warm-up is due ÷ facts with about a fifth due × facts", bad.length === 0,
      bad.length ? bad.join("; ") : "records + error types · warm-up blends ~20 % ×");
  }

  // QQ7 — personalised: the quick way from the student's own × record; the ladder; focus sets; gaps.
  {
    const bad = [];
    const q = divQuestion(divFact(7, 8));
    const fluentMul = { "7x8": { n: 4, r: 4, w: 0, fd: [1, 3], box: 2, due: 9 } };
    const inv = quickWay(q, fluentMul), str = quickWay(q, {});
    if (inv.kind !== "inverse" || !/You know 7 × 8 = 56/.test(inv.line) || str.kind !== "strategy" || !/Think 7s/.test(str.line)) bad.push("quick way");
    if (!/Halve three times: 72 → 36 → 18 → 9/.test(quickWay(divQuestion(divFact(8, 9)), {}).line)) bad.push("÷8");
    if (!/Double it, then ÷ 10: 35 → 70 → 7/.test(quickWay(divQuestion(divFact(5, 7)), {}).line)) bad.push("÷5");
    if (!/tens digit \+ 1 → 7/.test(quickWay(divQuestion(divFact(9, 7)), {}).line)) bad.push("÷9");
    if (ladderStart("56/7", { "56/7": { n: 3, r: 3, w: 0, fd: [1, 2] } }, {}) !== 3 || ladderStart("56/7", {}, fluentMul) !== 2 || ladderStart("56/7", {}, {}) !== 1) bad.push("ladder start");
    let L = { step: 1, run: 0 };
    L = ladderAfter(L, true); L = ladderAfter(L, true);
    if (L.step !== 2) bad.push("climb");
    L = ladderAfter(L, false);
    if (L.step !== 1) bad.push("drop");
    const fp = focusPlan("d7", {}, {}, 0, DEFAULT_SETTINGS, seeded(1));
    const u0 = fp.unknown[0];
    const seq = fp.rounds.slice(0, 9).map((r) => r.key);
    if (fp.unknown.length !== 4 || fp.rounds.length !== 36 || seq[0] !== u0 || seq[2] !== u0 || seq[5] !== u0 || seq.slice(1).filter((k) => k === u0).length !== 2 || fp.unknown.some((k) => divFactOf(k).ans === 1)) bad.push("focus set shape");
    const g = (div, mul) => gapOf("56/7", div, mul);
    if (g({}, fluentMul) !== "inverse" || g({ "56/7": { n: 1, lastWrong: true } }, {}) !== "multiplication" || g({}, {}) !== "new") bad.push("gaps");
    if (classifyError(q, 7) !== "neighbour" || classifyError(q, 392) !== "product" || classifyError(divQuestion(divFact(7, 9)), 7) !== "divisor" || !/one 7 too many/.test(errorLine(divQuestion(divFact(7, 6)), 7))) bad.push("error types");
    push("Quotient: the slip's quick way comes from the student's own × record (\"You know 7 × 8 = 56…\" or the family strategy); the ladder starts where their records say; focus sets are incremental rehearsal (u K1 u K1 K2 u …)", bad.length === 0,
      bad.length ? bad.join("; ") : `focus: ${fp.unknown.join(" ")} · ${fp.rounds.length} items`);
  }

  // QQ8 — unlocks: the Seal opens station 1; bronze opens the next; the fast track; teacher settings; the Sanctum.
  {
    const bad = withClean(() => {
      const out = [];
      const S = DEFAULT_SETTINGS;
      const o = (k, bests = {}, settings = S) => stationOpenQ(k, { bests, settings, seal: true, admin: false });
      if (stationOpenQ("d10", { bests: {}, settings: S, seal: false })) out.push("d10 without the Seal");
      if (!o("d10") || o("d5")) out.push("d10 / d5");
      if (!o("d5", { d10: 20 }) || o("d11", { d10: 20 })) out.push("bronze opens the next");
      if (!fastTrackOpen("dmix1", { bests: {}, settings: S, seal: true }) || fastTrackOpen("dmix2", { bests: {}, settings: S, seal: true })) out.push("fast track");
      const famSilver = { dmix1: 28 };
      if (!o("d11", famSilver) || !o("d5", famSilver) || !o("d2", famSilver)) out.push("silver on the mix opens the family (+ next)");
      if (o("d2", { dmix1: 20 })) out.push("a fast-tracked bronze opened the next family");
      if (!o("d3", {}, { ...S, openFamilies: ["threes"] })) out.push("teacher opens a family");
      if (sanctumOpenQ({ bests: {}, settings: S }) || !sanctumOpenQ({ bests: bronzeAll(), settings: S })) out.push("sanctum");
      const s10 = { ...S, range: 10 };
      const b10 = bronzeAll(activeStations(s10), s10);
      if (!sanctumOpenQ({ bests: b10, settings: s10 }) || sanctumProgress({ bests: b10, settings: s10 }).need !== 13) out.push("sanctum at 10 × 10");
      if (!stationOpenQ("tmissing", { bests: bronzeAll(), settings: S }) || stationOpenQ("tmissing", { bests: {}, settings: S })) out.push("trials");
      if (!stationPlayable("d9", { admin: true })) out.push("admin");
      // A real timed round opening the next station + coins.
      localStorage.setItem(SEAL_FLAG, "1");
      const U = useQuotient.getState;
      const coins0 = useProgress.getState().coins;
      U().start("d10");
      U().beginTimed();
      U().go();
      for (let i = 0; i < 21; i++) { if (U().status === "celebrate") U().next(); answer(); }
      U().tick(999999);
      const r = U().result;
      if (!r || r.medal !== "bronze" || r.opened !== "d5" || useProgress.getState().coins <= coins0) out.push(`timed round: ${r && r.medal}/${r && r.opened}`);
      return out;
    });
    push("Quotient: the Seal lesson opens station 1, a bronze opens the next; a family's mix can be tried early and a silver there opens the family; teachers can open a family; the Sanctum needs a bronze on every station in range", bad.length === 0,
      bad.length ? bad.join("; ") : "Seal → ÷10 → bronze → ÷5 · fast track · teacher · Sanctum 15 (13 at 10 × 10)");
  }

  // QQ9 — the results advice follows the instructional hierarchy.
  {
    const S = DEFAULT_SETTINGS;
    const a = (o) => adviceFor({ settings: S, fastShare: 0.8, opened: null, ...o }).id;
    const bad = [];
    if (a({ station: "d7", score: 12, wrongs: 4 }) !== "practise") bad.push("accuracy first");
    if (a({ station: "d7", score: 12, wrongs: 0, stalledNow: true }) !== "focus") bad.push("stalled");
    if (a({ station: "d7", score: 22, wrongs: 1, opened: "dgrand" }) !== "next") bad.push("next");
    if (a({ station: "d2", score: 31, wrongs: 1 }) !== "mix") bad.push("mix");
    if (a({ station: "d7", score: 22, wrongs: 1, fastShare: 0.3 }) !== "speed") bad.push("speed");
    push("Quotient: results advice — under 90 % right: practise first; stuck after three tries: a focus set; a silver on a family table: try the mix; slow but right: go again for speed", bad.length === 0, bad.length ? bad.join("; ") : "practise · focus · next · mix · speed");
  }

  // QQ10 — the Seal lesson + the scrolls (I do · we do · you do), flags + coins once, the baseline.
  {
    const bad = withClean(() => {
      const out = [];
      const L = useQuotientLesson.getState;
      const c0 = useProgress.getState().coins;
      L().beginSeal();
      if (SEAL_LESSON.slides.length !== 7 || SEAL_LESSON.guided.length !== 3) out.push("seal shape");
      for (let i = 0; i < SEAL_LESSON.slides.length; i++) L().nextSlide();
      if (L().phase !== "wedo") out.push("to we-do");
      // One guided slip comes round again.
      const first = L().items[0];
      L().press(String((first.ans % 9) + 1 === first.ans ? first.ans + 1 : (first.ans % 9) + 1));
      if (L().feedback && !L().feedback.right) L().nextItem();
      let n = 0;
      while (L().phase !== "done" && n++ < 60) {
        const s = L();
        if (s.feedback) { s.nextItem(); continue; }
        const q = s.items[s.i];
        for (const ch of String(q.ans)) L().press(ch);
        L().nextItem();
      }
      if (L().phase !== "done" || !readFlag(SEAL_FLAG) || useProgress.getState().coins !== c0 + 20 || !L().baseline || L().baseline.of !== 12) out.push(`seal done ${L().phase} ${L().baseline && L().baseline.of}`);
      if (Object.keys(readDivStats()).length < 4) out.push("you-do not recorded");
      L().close();
      L().beginSeal();
      for (let i = 0; i < 7; i++) L().nextSlide();
      while (L().phase !== "done" && n++ < 200) { const s = L(); if (s.feedback) { s.nextItem(); continue; } for (const ch of String(s.items[s.i].ans)) L().press(ch); L().nextItem(); }
      if (useProgress.getState().coins !== c0 + 20) out.push("coins twice");
      L().close();
      for (const sc of SCROLLS) {
        L().beginScroll(sc.id);
        for (let i = 0; i < sc.slides.length; i++) L().nextSlide();
        while (L().phase !== "done" && n++ < 400) { const s = L(); if (s.feedback) { s.nextItem(); continue; } for (const ch of String(s.items[s.i].ans)) L().press(ch); L().nextItem(); }
        if (!readFlag(scrollFlag(sc.id))) out.push(`scroll ${sc.id}`);
        L().close();
      }
      return out;
    });
    push("Quotient: the Seal of Inverses (7 slides · 3 guided · 12 on your own) and four Strategy Scrolls — a guided slip comes round again, flags + coins once, a baseline saved", bad.length === 0,
      bad.length ? bad.join("; ") : `Seal + ${SCROLLS.length} scrolls`);
  }

  // QQ11 — in the world: every stone + host reachable on foot from the doors, on flat stone, clear of sand; the Sanctum's lock.
  {
    const bad = [];
    const cols = [...getQtColliders(), ...quotientColliders()];
    const reaches = walkFrom(QT_SPAWN.x, QT_SPAWN.z, cols);
    for (const s of Q_STONES) {
      const [x, z] = stoneSpot(s.key);
      if (!reaches(x, z, 1.0, s.y)) bad.push(`${s.key} unreachable`);
      if (sandAt(x, z) && sandAt(x, z).sdf < 2) bad.push(`${s.key} by sand`);
      const ys = [[0.9, 0], [-0.9, 0], [0, 0.4], [0, -0.4]].map(([a, b]) => qtGroundHeight(s.position[0] + a, s.position[1] + b, s.y + 0.3));
      if (Math.max(...ys) - Math.min(...ys) > 0.05) bad.push(`${s.key} on a step`);
    }
    for (const h of Q_HOSTS) if (!reaches(h.position[0], h.position[1], 3.0, h.y)) bad.push(`${h.id} unreachable`);
    if (!reaches(Q_WALL.position[0], Q_WALL.position[1] + 2, 1.2)) bad.push("wall");
    // The lock: a gate across the door while sealed, gone once open; the camera stays out of the sealed passage.
    withClean(() => {
      const locked = qtLockColliders(QT_REGION_ID);
      if (locked.length !== 1 || locked[0].kind !== "gate" || locked[0].hint !== SANCTUM_HINT) bad.push("lock while sealed");
      const cam = { x: 0, y: -14, z: -36 };
      qtCameraFit(0, -16.8, -29, cam);
      if (cam.z < SANCTUM.doorZ - 0.2) bad.push(`camera through the sealed door (${cam.z.toFixed(1)})`);
      setBests(bronzeAll());
      if (qtLockColliders(QT_REGION_ID).length !== 0) bad.push("lock once open");
      setSanctumOpen(false);
      if (qtLockColliders("island-1").length) bad.push("lock elsewhere");
    });
    // Behind the lock, the four trials are reachable once the door is open (and not before).
    const withLock = walkFrom(QT_SPAWN.x, QT_SPAWN.z, [...cols, sanctumLockCollider("x")]);
    if (withLock(...stoneSpot("tmissing"), 1.0)) bad.push("trials reachable through the sealed door");
    push("Quotient: every stone, host and the Quotient Wall reachable on foot from the doors, on flat stone and clear of sinking sand; the great ÷ door is a gate (and the camera stays out) until the Sanctum opens", bad.length === 0,
      bad.length ? bad.slice(0, 6).join("; ") : `${Q_STONES.length} stones · ${Q_HOSTS.length} hosts · the lock`);
  }

  // QQ12 — the cloud: ÷ records (real facts only) + teacher settings travel; bests + flags synced.
  {
    const bad = [];
    const f = cleanQFacts({ "56/7": { n: 3, r: 3, w: 0, fd: [1, 2], box: 2, due: 4, last: 2, et: { n: 1, x: 5 } }, "57/7": { n: 1 }, "56/0": { n: 1 }, "168/12": { n: 1 }, evil: 1 });
    if (!f || !f["56/7"] || f["57/7"] || f["56/0"] || f["168/12"] || f.evil || f["56/7"].et.x !== undefined || f["56/7"].et.n !== 1) bad.push(`clean ${JSON.stringify(f)}`);
    const sA = cleanQSettings({ range: 10, timeScale: 1.5, openFamilies: ["threes", "nope"], at: 5 });
    if (sA.range !== 10 || sA.timeScale !== 1.5 || sA.openFamilies.join() !== "threes") bad.push("settings clean");
    const m = mergeProgress({ progress: { quotientFacts: { "56/7": { n: 2, last: 1 } }, quotientSettings: { range: 12, timeScale: 1, openFamilies: [], at: 9 } }, bests: {}, flags: {} },
      { progress: { quotientFacts: { "56/7": { n: 5, last: 1 }, "21/3": { n: 1, last: 1 } }, quotientSettings: { range: 10, timeScale: 1, openFamilies: [], at: 3 } }, bests: {}, flags: {} });
    if (m.progress.quotientFacts["56/7"].n !== 5 || !m.progress.quotientFacts["21/3"] || m.progress.quotientSettings.range !== 12) bad.push("merge");
    const store = new Map([[QUOTIENT_FACTS_KEY, JSON.stringify({ "56/7": { n: 1, r: 1, w: 0, fd: [], box: 1, due: 1, last: 1 } })], [QBEST_KEYS.d7, "22"], [SEAL_FLAG, "1"]]);
    const storage = { length: store.size, key: (i) => [...store.keys()][i], getItem: (k) => store.get(k) ?? null };
    const col = collectProgress({}, storage);
    if (!col.progress.quotientFacts || !col.progress.quotientFacts["56/7"] || col.bests[QBEST_KEYS.d7] !== 22 || !col.flags[SEAL_FLAG]) bad.push("collect");
    push("Quotient: the quotient square's records (real facts only), the teacher's settings (the newer wins), every best and the Seal + scroll flags travel with the student", bad.length === 0,
      bad.length ? bad.join("; ") : "clean · merge · collect");
  }

  // QQ13 — the pieces fit: every station's demo rounds are real + different; the card text helpers; settings round-trip.
  {
    const bad = withClean(() => {
      const out = [];
      for (const s of ALL_STATIONS) {
        useQuotient.setState({ station: s.key });
        const r = QUOTIENT_DEMOS[0].rounds();
        if (r.length !== 2 || JSON.stringify(r[0]) === JSON.stringify(r[1]) || r.some((q) => q.ans === 1 || !questionText(q))) out.push(`demo rounds ${s.key}`);
      }
      writeSettings({ range: 10, timeScale: 2, openFamilies: ["halving"] }, 77);
      const st = readSettings();
      if (st.range !== 10 || st.timeScale !== 2 || st.at !== 77 || st.openFamilies[0] !== "halving") out.push("settings");
      return out;
    });
    push("Quotient: the demo has two real, different questions for every station and trial; teacher settings save and read back", bad.length === 0, bad.length ? bad.join("; ") : `${ALL_STATIONS.length} stations`);
  }

  // QQ14 — Farsi + Arabic for every fixed word on the cards, lessons, signs and dialogue.
  {
    const words = [
      ...FAMILIES.flatMap((f) => [f.name, f.where, f.blurb, f.tip]), ...ALL_STATIONS.flatMap((s) => [s.name, s.blurb, s.tip]),
      ...[SEAL_LESSON, ...SCROLLS].flatMap((l) => [l.title, ...l.slides.flatMap((s) => [s.title, ...s.lines])]),
      SANCTUM_HINT, "Quotient Warm-up", "My quotient square", "Calm clock", "Focus set", "Strategy scroll", "Strategy scrolls", "Teacher settings",
      "The Sanctum of Trials", "You know these as × facts — think multiplication!", "These × facts need work too — practice starts them as fact families.", "slip", "slips",
      "of these are new as × facts too — practice starts them as fact families:",
      "Fact family", "Divide (hint ready)", "Divide", "Let's do it together", "Your turn — no clock", "dividend", "divisor", "quotient",
    ].filter(Boolean);
    const missing = [...new Set(words)].filter((w) => !TRANSLATIONS.fa[w] || !TRANSLATIONS.ar[w]);
    const iso = TRANSLATIONS.ar["So 21 ÷ 3 = 7."] || "";
    push("Quotient: every fixed word (stations, families, hosts' tips, the Seal lesson, the scrolls, the cards) is in Farsi + Arabic — maths kept left-to-right", missing.length === 0 && iso.includes("⁦"),
      missing.length ? `untranslated: ${missing.slice(0, 4).join(" | ")}` : `${new Set(words).size} strings`);
  }
  // QQ16 — the results insights never send a student back to a "rule" fact (÷1, n ÷ n)
  // as a times-table gap, and a real slip on a times-table-backed fact is still flagged.
  {
    const saved = localStorage.getItem(MUL_FACTS_KEY);
    const savedQ = localStorage.getItem(QFACTS_KEY);
    localStorage.removeItem(MUL_FACTS_KEY);
    localStorage.removeItem(QFACTS_KEY);
    const ins = insightsOf([
      { key: divKey(10, 10), right: false, fast: false },
      { key: divKey(7, 1), right: false, fast: false },
      { key: divKey(56, 7), right: false, fast: false },
    ]);
    const all = [...ins.inverse, ...ins.refresh].map((f) => f.key);
    if (saved !== null) localStorage.setItem(MUL_FACTS_KEY, saved);
    if (savedQ !== null) localStorage.setItem(QFACTS_KEY, savedQ);
    push("Quotient: results insights skip the rule facts (÷1, n ÷ n) and still flag a real times-table gap (56 ÷ 7)",
      !all.includes(divKey(10, 10)) && !all.includes(divKey(7, 1)) && all.includes(divKey(56, 7)), all.join(", "));
  }
  void baseFloor; void summariseLog;
  return checks;
}

/** QQ15 (async): the demo plays to a right answer on every kind of station (a table, a mix, the Grand Mix, each trial). */
export async function runQuotientAsyncChecks() {
  const fails = [];
  const def = QUOTIENT_DEMOS[0];
  for (const key of ["d7", "dmix2", "dgrand", ...TRIALS.map((t) => t.key)]) {
    useQuotient.getState().exit();
    useQuotient.setState({ station: key });
    let res;
    try {
      res = await dryRunDemo(def);
    } catch (e) {
      res = { completed: false, error: e.message };
    }
    const s = useQuotient.getState();
    if (!res.completed || s.status !== "celebrate" || s.score < 2) fails.push(`${key}: ${res.error || s.status}/${s.score}`);
    useQuotient.getState().exit();
  }
  return [{ name: "QQ15 Quotient: the demo plays both examples to a right answer on a table, a mix, the Grand Mix and every trial", pass: fails.length === 0, detail: fails.length ? fails.join(" · ") : "7 station kinds" }];
}
