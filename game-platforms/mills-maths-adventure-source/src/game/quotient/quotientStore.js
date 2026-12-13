import { create } from "zustand";

import {
  ALL_STATIONS, stationOf, stationIndex, activeStations, makeDeck, warmupDeck, focusPlan, reinsert, recordAnswer,
  readDivStats, writeDivStats, readMulStats, dayNumber, fastLimitMs, readBest, writeBest, medalFor, medalRank, roundCoins,
  nextStationQ, allBestsQ, stationOpenQ, stationPlayable, fastTrackOpen, stationPool, readSettings, roundSeconds,
  WARMUP_SECONDS, seeded, divFactOf, ladderStart, ladderKind, ladderAfter, classifyError, isFluent, gapOf, sanctumOpenQ,
  noteAttempt, stalled, adviceFor, PRACTICE_GAPS, TIMED_GAPS, ONE_WAIT_MS, partnerOf, familyMix, FAMILY,
  SEAL_FLAG, scrollFlag, readFlag, writeFlag, SEAL_COINS, SCROLL_COINS,
} from "../../data/quotient/quotientTables.js";
import { SEAL_LESSON, SCROLL } from "../../data/quotient/quotientLessons.js";
import { recordAnswer as recordMul, writeFactStats as writeMulStats } from "../../data/temple/templeTables.js";
import { isDemoActive } from "../demo/demoStore.js";
import { useProgress } from "../../progress/store.js";
import { useUI } from "../../ui/effects/uiStore.js";
import { isAdminMode } from "../../data/adminMode.js";
import { onProgressApplied } from "../../cloud/progressSync.js";

/**
 * THE QUOTIENT TEMPLE — the one challenge store for all fifteen stations, the
 * four Sanctum trials, the Quotient Warm-up and the focus sets (2026-12-13).
 * Each QUESTION is a "round" (so the shared demo runner, the round-outcome XP
 * rule and the DM checks work unchanged):
 *
 *   idle · menu (a station's card) · countdown · play · celebrate · fix · results
 *   mode  "timed" (90 s × the teacher's time setting, medals) · "practice"
 *         (no clock, the scaffold ladder) · "warmup" (60 s: due ÷ facts + a
 *         fifth due × facts) · "focus" (a focus set: incremental rehearsal)
 *
 * The answer goes in by itself (Jeff wanted typing time considered): a
 * quotient (1…12) goes in at once for 2–9 and two digits, and after a "1" it
 * waits a beat for a second digit (1, 10, 11 and 12 all start with 1 — so no
 * one is marked right for 12 when they meant 12 ÷ 12 = 1 the wrong way round).
 * Other answers go in at their own length, as in the Timestable Temple.
 * A slip costs time, never points: the right answer shows with the fact
 * family and ONE quick way chosen from the student's own records; they type
 * it to go on, and it comes back (practice: with its partner).
 */

const MAX_DIGITS = 4;
const now = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());

/** The temple's other cards (hub, square, scrolls, settings) + repaint signals. */
export const useQuotientUI = create((set) => ({
  open: null, // null | "hub" | "square" | "scrolls" | "settings"
  version: 0, // bumps when records / bests change (the 3D wall, stones + sockets repaint)
  sanctumSig: 0, // bumps when the Sanctum's lock may have changed (the walker's colliders)
  openHub: () => set({ open: "hub" }),
  openSquare: () => set({ open: "square" }),
  openScrolls: () => set({ open: "scrolls" }),
  openSettings: () => set({ open: "settings" }),
  close: () => set({ open: null }),
  bump: () => set((s) => ({ version: s.version + 1, sanctumSig: sanctumOpenQ({ admin: isAdminMode() }) ? 1 : 0 })),
}));
onProgressApplied(() => useQuotientUI.getState().bump());

const idle = {
  status: "idle", mode: "timed", station: null, rounds: [], roundIndex: 0, score: 0, typed: "", typed2: "", part: 1,
  shownAt: 0, typedAt: 0, timeLeft: 90000, total: 90000, count: 3, wrongs: 0, log: [], green: {}, ladder: {}, hint: false,
  streak: 0, slip: null, result: null, nudged: false, focus: null, fastTrack: false,
};

function seedFor() {
  return Math.floor(Math.random() * 1e9);
}
let pendingTimer = null;
function clearPending() {
  if (pendingTimer) clearTimeout(pendingTimer);
  pendingTimer = null;
}

/** What a practice question looks like for this student's ladder step. */
function dressForLadder(q, ladder) {
  if (!q || (q.kind !== "div" && q.kind !== "mf")) return q;
  const L = ladder[q.key];
  const step = L ? L.step : 3;
  return { ...q, kind: ladderKind(step), step };
}

export const useQuotient = create((set, get) => ({
  key: "quotient",
  ...idle,

  /** Open a station's card (any key; default = the next one). */
  start(stationKey) {
    clearPending();
    const st = stationOf(stationKey) || stationOf(get().station) || nextStationQ({ admin: isAdminMode() }) || ALL_STATIONS[0];
    set({ ...idle, status: "menu", station: st.key });
  },
  isOpen() {
    const s = get().station;
    return s ? stationOpenQ(s, { admin: isAdminMode() }) : false;
  },
  /** Open, or a family mix tried early on the fast track. */
  isPlayable() {
    const s = get().station;
    return s ? stationPlayable(s, { admin: isAdminMode() }) : false;
  },

  /** Go for gold: 3 · 2 · 1, then the clock. */
  beginTimed() {
    const { station } = get();
    if (!station || !get().isPlayable()) return;
    clearPending();
    const settings = readSettings();
    const rounds = makeDeck(station, { n: 160, divStats: readDivStats(), mulStats: readMulStats(), today: dayNumber(), rand: seeded(seedFor()), settings });
    const total = roundSeconds(settings) * 1000;
    set({ ...idle, status: "countdown", count: 3, mode: "timed", station, rounds, timeLeft: total, total, fastTrack: fastTrackOpen(station, { admin: isAdminMode() }) });
  },

  /** Practice: no clock, no medal; division facts climb the scaffold ladder. */
  beginPractice() {
    const { station } = get();
    if (!station || !get().isPlayable()) return;
    clearPending();
    const settings = readSettings();
    const divStats = readDivStats(), mulStats = readMulStats();
    const deck = makeDeck(station, { n: 160, divStats, mulStats, today: dayNumber(), rand: seeded(seedFor()), settings });
    const ladder = {};
    const st = stationOf(station);
    if (st && st.kind !== "trial") {
      for (const f of stationPool(st, { settings })) ladder[f.key] = { step: ladderStart(f, divStats, mulStats), run: 0 };
    }
    const rounds = deck.map((q) => dressForLadder(q, ladder));
    set({ ...idle, status: "play", mode: "practice", station, rounds, ladder, shownAt: now() });
  },

  /** The Quotient Warm-up (60 s). Needs some division facts seen. */
  beginWarmup() {
    const rounds = warmupDeck(readDivStats(), readMulStats(), dayNumber(), { n: 120, rand: seeded(seedFor()) });
    if (!rounds.length) return false;
    clearPending();
    useQuotientUI.getState().close();
    set({ ...idle, status: "countdown", count: 3, mode: "warmup", station: null, rounds, timeLeft: WARMUP_SECONDS * 1000, total: WARMUP_SECONDS * 1000 });
    return true;
  },

  /** A focus set (incremental rehearsal) for a station — or the weakest facts in range. */
  beginFocus(stationKey) {
    const key = stationKey || get().station;
    const plan = focusPlan(key, readDivStats(), readMulStats(), dayNumber(), readSettings(), seeded(seedFor()));
    if (!plan.rounds.length) return false;
    clearPending();
    useQuotientUI.getState().close();
    set({ ...idle, status: "play", mode: "focus", station: key || null, rounds: plan.rounds, focus: { unknown: plan.unknown }, shownAt: now() });
    return true;
  },

  countDown() {
    const { status, count } = get();
    if (status !== "countdown") return;
    if (count > 1) set({ count: count - 1 });
    else set({ status: "play", count: 0, shownAt: now() });
  },
  go() {
    if (get().status === "countdown") set({ status: "play", count: 0, shownAt: now() });
  },

  /** A demo plays these rounds (game/demo/demoRunner.js) — no clock, nothing recorded. */
  demoStart(rounds) {
    clearPending();
    const station = get().station || "d10";
    set({ ...idle, status: "play", mode: "timed", station, rounds, roundIndex: 0, score: 0, shownAt: now() });
  },

  currentRound() {
    const { rounds, roundIndex } = get();
    return rounds[roundIndex] || null;
  },

  /** A digit from the keypad / keyboard. */
  press(d) {
    if (get().status === "celebrate") get().advance();
    const s = get();
    if (s.status !== "play" && s.status !== "fix") return;
    const q = s.rounds[s.roundIndex];
    if (!q || !/^[0-9]$/.test(String(d))) return;
    clearPending();
    if (s.status === "fix") {
      // Copying the right answer (a remainder: its two parts): a wrong digit clears it.
      const want = s.part === 2 ? String(q.ans2) : String(q.ans);
      const cur = (s.part === 2 ? s.typed2 : s.typed) + d;
      if (!want.startsWith(cur)) {
        set({ typed: q.kind === "rem" && s.part === 2 ? s.typed : "", typed2: "", slip: { ...s.slip, wobble: (s.slip?.wobble || 0) + 1 } });
        return;
      }
      if (cur === want) {
        if (q.kind === "rem" && s.part === 1) { set({ typed: cur, part: 2 }); return; }
        get().advance();
        return;
      }
      set(s.part === 2 ? { typed2: cur } : { typed: cur });
      return;
    }
    // A remainder's second part.
    if (q.kind === "rem" && s.part === 2) {
      const typed2 = (s.typed2 + d).slice(0, 2);
      set({ typed2, typedAt: now() });
      if (typed2.length >= String(q.ans2).length) get().submit();
      return;
    }
    const typed = (s.typed + d).slice(0, MAX_DIGITS);
    set({ typed, typedAt: now() });
    if (q.kind === "rem") {
      // Two digits of quotient → straight on to the remainder.
      if (typed.length >= 2) set({ part: 2 });
      return;
    }
    if (q.small) {
      // A quotient 1…12: 2–9 or two digits go in at once; a lone "1" waits a beat.
      if (typed.length >= 2 || typed[0] !== "1") get().submit();
      else if (!isDemoActive()) {
        pendingTimer = setTimeout(() => {
          pendingTimer = null;
          const t = get();
          if ((t.status === "play") && t.typed === "1" && t.roundIndex === s.roundIndex) t.submit();
        }, ONE_WAIT_MS);
      }
      return;
    }
    if (typed.length >= String(q.ans).length) get().submit();
  },
  /** The "r" key (Remainder Run): on to the remainder. */
  pressR() {
    const s = get();
    const q = s.rounds[s.roundIndex];
    if (!q || q.kind !== "rem" || (s.status !== "play" && s.status !== "fix")) return;
    if (s.part === 1 && s.typed) set({ part: 2 });
  },
  back() {
    clearPending();
    const s = get();
    if (s.status !== "play" && s.status !== "fix") return;
    if (s.part === 2) {
      if (s.typed2) set({ typed2: s.typed2.slice(0, -1) });
      else if (s.status === "play") set({ part: 1 });
      return;
    }
    set({ typed: s.typed.slice(0, -1) });
  },
  clear() {
    clearPending();
    if (get().status === "play") set({ typed: "", typed2: "", part: 1 });
  },
  /** Practice step 2: show the multiplication sentence (that answer then earns no "fast"). */
  useHint() {
    if (get().status === "play" && get().mode === "practice") set({ hint: true });
  },

  /** Check what's typed (auto, or Enter / ✓). */
  submit() {
    clearPending();
    const s = get();
    if (s.status !== "play" || !s.typed) return null;
    const q = s.rounds[s.roundIndex];
    if (!q) return null;
    if (q.kind === "rem" && s.part === 1) { set({ part: 2 }); return "part"; }
    if (q.kind === "rem" && !s.typed2) return null;
    const ms = (s.typedAt || now()) - s.shownAt;
    const right = Number(s.typed) === q.ans && (q.kind !== "rem" || Number(s.typed2) === q.ans2);
    const demo = isDemoActive();
    const trial = (stationOf(s.station) || {}).kind === "trial";
    const err = right ? null : classifyError(q, s.typed);
    if (!demo && !trial) {
      const today = dayNumber();
      if (q.kind === "mul") {
        writeMulStats(recordMul(readMulStatsFresh(), q.key, { right, ms, digits: q.digits, today }));
      } else if (divFactOf(q.key)) {
        // A hint (or the copy-from-the-triangle step) never counts as fast.
        const credit = s.hint ? Math.max(ms, fastLimitMs(q.digits) + 1) : ms;
        let stats = recordAnswer(readDivStats(), q.key, { right, ms: credit, digits: q.digits, today });
        if (err && err !== "other") {
          const rec = { ...stats[q.key] };
          rec.et = { ...(rec.et || {}), [err[0]]: ((rec.et || {})[err[0]] || 0) + 1 };
          stats = { ...stats, [q.key]: rec };
        }
        writeDivStats(stats);
      }
      useQuotientUI.getState().bump();
    }
    const fast = right && ms <= fastLimitMs(q.digits + (q.kind === "rem" ? String(q.ans2).length : 0));
    const log = [...s.log, { key: q.key, kind: q.kind, q, right, ms: Math.round(ms), fast, typed: s.typed, err, hint: s.hint }];
    // The practice ladder moves (division facts only).
    let ladder = s.ladder;
    if (s.mode === "practice" && ladder[q.key]) ladder = { ...ladder, [q.key]: ladderAfter(ladder[q.key], right && !s.hint) };
    if (right) {
      const atTop = s.mode !== "practice" || !ladder[q.key] || (q.step || 3) >= 3;
      const green = (s.mode === "practice" || s.mode === "focus") && atTop && !s.hint ? { ...s.green, [q.key]: true } : s.green;
      set({ status: "celebrate", score: s.score + 1, log, green, ladder, streak: s.streak + 1 });
      return "correct";
    }
    const gaps = s.mode === "practice" || s.mode === "focus" ? PRACTICE_GAPS : TIMED_GAPS;
    set({
      status: "fix", typed: "", typed2: "", part: 1, wrongs: s.wrongs + 1, log, streak: 0, ladder,
      rounds: reinsert(s.rounds, s.roundIndex + 1, q, gaps, { partner: s.mode === "practice" }),
      slip: { typed: s.typed, typed2: s.typed2, wobble: 0, err },
    });
    return "wrong";
  },

  next() {
    if (get().status !== "celebrate") return;
    get().advance();
  },
  advance() {
    clearPending();
    const s = get();
    let rounds = s.rounds;
    // A focus set ends when its plan is through.
    if (s.mode === "focus" && s.roundIndex + 1 >= rounds.length) {
      get().finish();
      return;
    }
    if (s.roundIndex + 2 >= rounds.length) {
      const settings = readSettings();
      const more = s.mode === "warmup"
        ? warmupDeck(readDivStats(), readMulStats(), dayNumber(), { n: 60, settings })
        : makeDeck(s.station || "d10", { n: 60, divStats: readDivStats(), mulStats: readMulStats(), today: dayNumber(), settings });
      rounds = [...rounds, ...(more.length ? more : rounds.slice(0, 30))];
    }
    // Practice: the next question wears its fact's current ladder step.
    if (s.mode === "practice") {
      const i = s.roundIndex + 1;
      rounds = [...rounds];
      rounds[i] = dressForLadder(rounds[i], s.ladder);
    }
    set({ status: "play", rounds, roundIndex: s.roundIndex + 1, typed: "", typed2: "", part: 1, slip: null, hint: false, shownAt: now(), typedAt: 0 });
  },

  /** The clock (the card ticks it every frame). Frozen in practice / focus / a demo. */
  tick(dtMs) {
    const s = get();
    if (s.mode === "practice" || s.mode === "focus" || isDemoActive()) return;
    if (s.status !== "play" && s.status !== "fix" && s.status !== "celebrate") return;
    const left = s.timeLeft - dtMs;
    if (left <= 0) {
      set({ timeLeft: 0 });
      get().finish();
    } else set({ timeLeft: left });
  },

  markNudged() {
    set({ nudged: true });
  },

  /** Time's up (or "Finish"): the results card. */
  finish() {
    clearPending();
    const s = get();
    if (s.status === "idle" || s.status === "results" || s.status === "menu") return;
    const facts = summariseLog(s.log);
    const fastShare = s.score ? s.log.filter((e) => e.fast).length / s.score : 0;
    let result = { score: s.score, wrongs: s.wrongs, facts, mode: s.mode, fastShare, insights: insightsOf(s.log) };
    const settings = readSettings();
    if (s.mode === "timed" && s.station && !isDemoActive()) {
      const admin = isAdminMode();
      const bestBefore = readBest(s.station);
      const medalBefore = medalFor(s.station, bestBefore, settings);
      const sanctumBefore = sanctumOpenQ({ settings, admin: false });
      const openBefore = Object.fromEntries(activeStations(settings).map((st) => [st.key, stationOpenQ(st.key, { settings })]));
      writeBest(s.station, s.score);
      const best = Math.max(bestBefore, s.score);
      const medal = medalFor(s.station, s.score, settings);
      noteAttempt(s.station, Boolean(medalFor(s.station, best, settings)));
      // What this round opened: the next station, a whole family (fast track), the Sanctum.
      const nowOpen = activeStations(settings).filter((st) => !openBefore[st.key] && stationOpenQ(st.key, { settings }));
      const sanctumNow = sanctumOpenQ({ settings, admin: false });
      const coins = s.score > 0 ? roundCoins(s.station, s.score, bestBefore, settings) : 0;
      if (coins > 0) {
        useProgress.getState().awardRewards({ coins });
        const st = stationOf(s.station);
        useUI.getState().pushToast({ type: "reward", icon: "➗", title: st.name, message: `${s.score} right — +${s.score} XP, +${coins} coins!` });
      }
      const opened = nowOpen.length ? nowOpen[0].key : null;
      result = {
        ...result, bestBefore, best, newBest: s.score > bestBefore, medal: medal ? medal.id : null, medalBefore: medalBefore ? medalBefore.id : null,
        opened, openedAll: nowOpen.map((st) => st.key), sanctumOpened: sanctumNow && !sanctumBefore, coins, fastTrack: s.fastTrack,
        advice: adviceFor({ station: s.station, score: s.score, wrongs: s.wrongs, fastShare, opened, settings, stalledNow: stalled(s.station) }),
      };
      useQuotientUI.getState().bump();
      void admin;
    } else if (s.mode === "warmup" && !isDemoActive()) {
      let coins = 0;
      try {
        const k = "mma-quotient-warmup-day";
        const today = String(dayNumber());
        if (localStorage.getItem(k) !== today && s.score > 0) {
          coins = Math.min(15, s.score);
          localStorage.setItem(k, today);
        }
      } catch {
        coins = 0;
      }
      if (coins) {
        useProgress.getState().awardRewards({ coins });
        useUI.getState().pushToast({ type: "reward", icon: "⚡", title: "Quotient Warm-up", message: `${s.score} right — +${coins} coins for today's warm-up!` });
      }
      result = { ...result, coins };
    } else if (s.mode === "focus") {
      // Learnt = right the last two times it came up.
      const learnt = (s.focus?.unknown || []).filter((k) => {
        const tries = s.log.filter((e) => e.key === k);
        return tries.length >= 2 && tries.slice(-2).every((e) => e.right);
      });
      result = { ...result, learnt, unknown: s.focus?.unknown || [] };
    }
    set({ status: "results", result, typed: "", typed2: "", part: 1 });
  },

  /** Back to the station's card (or the hub after a warm-up / focus set). */
  toMenu() {
    clearPending();
    const { station, mode } = get();
    if (!station || mode === "warmup") {
      get().exit();
      useQuotientUI.getState().openHub();
      return;
    }
    set({ ...idle, status: "menu", station });
  },

  exit() {
    clearPending();
    set({ ...idle });
  },
}));

/** The × records, read fresh (never a stale copy). */
function readMulStatsFresh() {
  return readMulStats();
}

/** Per question for the results card: fast / slow / missed (worst first). */
export function summariseLog(log = []) {
  const by = new Map();
  for (const e of log) {
    const cur = by.get(e.key) || { key: e.key, q: e.q, missed: false, slow: false, fast: false, n: 0 };
    cur.n++;
    if (!e.right) cur.missed = true;
    else if (e.fast) cur.fast = true;
    else cur.slow = true;
    by.set(e.key, cur);
  }
  const out = [...by.values()].map((f) => ({ ...f, verdict: f.missed ? "missed" : f.slow ? "slow" : "fast" }));
  const rank = { missed: 0, slow: 1, fast: 2 };
  return out.sort((p, q) => rank[p.verdict] - rank[q.verdict] || (p.q.ans || 0) - (q.q.ans || 0));
}

/**
 * The results card's two insight lists (division questions only):
 *   inverse  slow / missed ÷ facts whose × fact IS fluent → "think multiplication"
 *   refresh  slow / missed ÷ facts whose × fact isn't fluent → the × fact needs work
 */
export function insightsOf(log = []) {
  const mul = readMulStats();
  const div = readDivStats();
  const bad = new Map();
  for (const e of log) {
    if (!divFactOf(e.key)) continue;
    if (!e.right || !e.fast) bad.set(e.key, divFactOf(e.key));
  }
  const inverse = [], refresh = [];
  for (const f of bad.values()) {
    // ÷1 and n ÷ n are rules ("same number back", "always 1"), not times-table
    // gaps — never send a student back to "10 × 1 = 10" for missing 10 ÷ 10.
    if (f.divisor === 1 || f.ans === 1) continue;
    const g = gapOf(f, div, mul);
    if (g === "inverse" || (g === "fluent" && isFluent(mul[f.mul]))) inverse.push(f);
    else if (g === "multiplication" || g === "new") refresh.push(f);
  }
  return { inverse: inverse.slice(0, 6), refresh: refresh.slice(0, 6) };
}

/** Practice: how much of the station's pool has gone green (at the top of the ladder). */
export function practiceProgress(stationKey, green = {}, settings = readSettings()) {
  const st = stationOf(stationKey);
  const pool = st && st.kind !== "trial" ? stationPool(st, { settings }) : [];
  if (!pool.length) {
    const have = Object.keys(green).length;
    return { have, total: 12, need: 12, ready: have >= 12 };
  }
  const have = pool.filter((f) => green[f.key]).length;
  const need = st.kind === "table" ? pool.length : Math.ceil(pool.length * 0.75);
  return { have, total: pool.length, need, ready: have >= need };
}

/** The partner of a practice fact (for the slip card's "and its partner"). */
export { partnerOf, familyMix, FAMILY, stationIndex };

// ---------------------------------------------------------------------------
// The lesson store: the Seal of Inverses + the Strategy Scrolls (no clock).
// ---------------------------------------------------------------------------
const lessonIdle = {
  open: null, // null | "seal" | <scroll id>
  phase: "learn", // learn (the slides) | wedo (guided) | youdo (on your own) | done
  slide: 0,
  items: [],
  i: 0,
  typed: "",
  shownAt: 0,
  feedback: null, // { right, q, typed }
  hint: false,
  right: 0,
  answered: 0,
  times: [],
  coins: 0,
  firstTime: false,
  baseline: null,
};
export const useQuotientLesson = create((set, get) => ({
  ...lessonIdle,

  /** The Seal of Inverses (before station 1; replayable). */
  beginSeal() {
    useQuotientUI.getState().close();
    useQuotient.getState().exit();
    set({ ...lessonIdle, open: "seal" });
  },
  /** A family's Strategy Scroll. */
  beginScroll(id) {
    if (!SCROLL[id]) return;
    useQuotientUI.getState().close();
    useQuotient.getState().exit();
    set({ ...lessonIdle, open: id });
  },
  lesson() {
    const o = get().open;
    return o === "seal" ? SEAL_LESSON : SCROLL[o] || null;
  },
  nextSlide() {
    const s = get();
    const L = get().lesson();
    if (!L || s.phase !== "learn") return;
    if (s.slide + 1 < L.slides.length) { set({ slide: s.slide + 1 }); return; }
    const items = s.open === "seal" ? L.guided : L.tries;
    set({ phase: "wedo", items, i: 0, typed: "", feedback: null, hint: false, shownAt: now() });
  },
  prevSlide() {
    const s = get();
    if (s.phase === "learn" && s.slide > 0) set({ slide: s.slide - 1 });
  },
  showHint() {
    set({ hint: true });
  },
  press(d) {
    const s = get();
    if ((s.phase !== "wedo" && s.phase !== "youdo") || s.feedback || !/^[0-9]$/.test(String(d))) return;
    const q = s.items[s.i];
    if (!q) return;
    const typed = (s.typed + d).slice(0, 3);
    set({ typed });
    if (typed.length >= String(q.ans).length) get().submit();
  },
  back() {
    const s = get();
    if (!s.feedback) set({ typed: s.typed.slice(0, -1) });
  },
  submit() {
    const s = get();
    if ((s.phase !== "wedo" && s.phase !== "youdo") || s.feedback || !s.typed) return;
    const q = s.items[s.i];
    const right = Number(s.typed) === q.ans;
    const ms = now() - s.shownAt;
    // "You do" answers are real division facts (7 × ▢ = 56 IS 56 ÷ 7): recorded.
    if (s.phase === "youdo" && divFactOf(q.key) && !isDemoActive()) {
      writeDivStats(recordAnswer(readDivStats(), q.key, { right, ms, digits: q.digits, today: dayNumber() }));
      useQuotientUI.getState().bump();
    }
    set({ feedback: { right, q, typed: s.typed }, right: s.right + (right ? 1 : 0), answered: s.answered + 1, times: right ? [...s.times, ms] : s.times });
  },
  /** After the feedback: the next item (a guided slip comes round again at the end). */
  nextItem() {
    const s = get();
    if (!s.feedback) return;
    let items = s.items;
    if (s.phase === "wedo" && !s.feedback.right) items = [...items, s.items[s.i]];
    if (s.i + 1 < items.length) {
      set({ items, i: s.i + 1, typed: "", feedback: null, hint: false, shownAt: now() });
      return;
    }
    if (s.phase === "wedo" && s.open === "seal") {
      set({ phase: "youdo", items: SEAL_LESSON.practice(seeded(seedFor())), i: 0, typed: "", feedback: null, hint: false, right: 0, answered: 0, times: [], shownAt: now() });
      return;
    }
    get().complete();
  },
  complete() {
    const s = get();
    const flag = s.open === "seal" ? SEAL_FLAG : scrollFlag(s.open);
    const firstTime = !readFlag(flag);
    let coins = 0;
    if (firstTime && !isDemoActive()) {
      writeFlag(flag);
      coins = s.open === "seal" ? SEAL_COINS : SCROLL_COINS;
      useProgress.getState().awardRewards({ coins });
      useUI.getState().pushToast({ type: "reward", icon: s.open === "seal" ? "➗" : "📜", title: s.open === "seal" ? "The Seal of Inverses" : (SCROLL[s.open] || {}).title || "Scroll", message: `+${coins} coins!` });
    }
    let baseline = null;
    if (s.open === "seal") {
      const sorted = [...s.times].sort((a, b) => a - b);
      baseline = { right: s.right, of: s.answered, medianMs: sorted.length ? Math.round(sorted[Math.floor(sorted.length / 2)]) : 0, day: dayNumber() };
      try { localStorage.setItem("mma-quotient-baseline", JSON.stringify(baseline)); } catch { /* a nicety */ }
    }
    useQuotientUI.getState().bump();
    set({ phase: "done", feedback: null, typed: "", coins, firstTime, baseline });
  },
  close() {
    set({ ...lessonIdle });
  },
}));

/** NON-REACTIVE: is any Quotient card up (freezes the walker)? */
export function isQuotientBusy() {
  return useQuotient.getState().status !== "idle" || useQuotientUI.getState().open !== null || useQuotientLesson.getState().open !== null;
}
