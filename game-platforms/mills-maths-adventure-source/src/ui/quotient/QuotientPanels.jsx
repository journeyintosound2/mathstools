import React, { useEffect, useMemo, useState } from "react";

import { useQuotient, useQuotientUI, useQuotientLesson, practiceProgress } from "../../game/quotient/quotientStore.js";
import {
  STATIONS, TRIALS, stationOf, stationIndex, FAMILY, FAMILIES, targetsFor, medalFor, nextMedalGap, readBest, allBestsQ,
  stationOpenQ, stationPlayable, fastTrackOpen, nextStationQ, readDivStats, readMulStats, factState, squareSummaryQ,
  dayNumber, divisionFacts, divKey, divFactOf, quickWay, errorLine, answerText, roundSeconds, readSettings, writeSettings,
  WARMUP_SECONDS, isFluent, gapOf, activeStations, isActiveStation, hostOf, tipOf, sanctumProgress, sanctumOpenQ,
  sealDone, familyMix, stalled, dueDivFacts, partnerOf, TIME_SCALES, FAST_TRACK_FAMILIES, readFlag, scrollFlag, SEAL_FLAG,
  TABLE_ORDER, medalRank,
} from "../../data/quotient/quotientTables.js";
import { dueFacts as mulDueFacts } from "../../data/temple/templeTables.js";
import { SCROLLS, scrollForFamily } from "../../data/quotient/quotientLessons.js";
import { stationWaypoint, Q_HOSTS } from "../../data/quotient/quotientLayout.js";
import { QT_REGION_ID } from "../../data/qtemple/qtempleWorld.js";
import { useSession } from "../../game/sessionStore.js";
import { useUI } from "../effects/uiStore.js";
import { isDemoActive, useDemo } from "../../game/demo/demoStore.js";
import { isAdminMode } from "../../data/adminMode.js";
import DemoButton, { DemoRound } from "../demo/DemoButton.jsx";
import { HostFace } from "../demo/DemoOverlay.jsx";
import { Bi } from "../../i18n/i18n.jsx";
import { FactTriangle, QuestionLine, QuotientLessonPanel } from "./QuotientTeach.jsx";

/**
 * THE QUOTIENT TEMPLE — every card (2026-12-13):
 *   the STATION card   the host's tip, targets, best, the station's facts (÷ fluency,
 *                      with a mark where the × fact needs work), Practise / Go for gold,
 *                      the family's Strategy Scroll, a focus set, the square
 *   the ROUND          3·2·1, the question (the answer box sits where the missing
 *                      number is), a big keypad, the clock (or the calm clock), the
 *                      medal track; practice shows the ladder step + a hint
 *   the SLIP           the right answer, the FACT FAMILY triangle, one quick way
 *                      chosen from the student's records, a line for the error type
 *   the RESULTS        right, the medal, what opened, ADVICE (the instructional
 *                      hierarchy), the facts, the inverse-gap insights
 *   the HUB (Alby)     next station, the warm-up, the square, scrolls, a focus set,
 *                      every station by family, the Sanctum — teacher settings (admin)
 *   the SQUARE         144 cells (divisor × quotient), × facts overlaid on request
 *   the SCROLLS        (Ms. Mahoney) the Seal lesson + the four Strategy Scrolls
 * All centred over the temple's dimmed veil (the .tt-panel styles), phones full width.
 */

const MEDAL_ICON = { bronze: "🥉", silver: "🥈", gold: "🥇" };
const HUB_HOST = "Alby";
const CALM_KEY = "mma-quotient-calm";
const readCalm = () => { try { return localStorage.getItem(CALM_KEY) === "1"; } catch { return false; } };
const writeCalm = (on) => { try { if (on) localStorage.setItem(CALM_KEY, "1"); else localStorage.removeItem(CALM_KEY); } catch { /* a nicety */ } };

function showTheWay(key) {
  const wp = stationWaypoint(key);
  if (wp) useUI.getState().setWaypoint(wp);
  useQuotient.getState().exit();
  useQuotientUI.getState().close();
}
function showHost(id) {
  const h = Q_HOSTS.find((x) => x.id === id);
  if (h) useUI.getState().setWaypoint({ regionId: QT_REGION_ID, x: h.position[0], z: h.position[1] + 1.6, label: h.name, icon: "🙋", arrive: 2.6 });
  useQuotient.getState().exit();
  useQuotientUI.getState().close();
}
const famOf = (st) => FAMILY[st.family] || FAMILY.summit;

function StationBadge({ st, medal, locked, small, fast }) {
  return (
    <span className={`tt-badge qt-badge${small ? " small" : ""}${locked ? " locked" : ""}${medal ? ` m-${medal}` : ""}`} style={{ "--fam": famOf(st).color }}>
      <span className="tt-badge-face">{st.icon}</span>
      {medal && <span className="tt-badge-medal">{MEDAL_ICON[medal]}</span>}
      {locked && !fast && <span className="tt-badge-lock">🔒</span>}
      {fast && <span className="tt-badge-lock">⚡</span>}
    </span>
  );
}

function Targets({ st, best }) {
  const settings = readSettings();
  const t = targetsFor(st, settings);
  const m = medalFor(st, best, settings);
  const secs = roundSeconds(settings);
  return (
    <div className="tt-targets">
      {["bronze", "silver", "gold"].map((id) => (
        <span key={id} className={`tt-target ${id}${m && ["bronze", "silver", "gold"].indexOf(m.id) >= ["bronze", "silver", "gold"].indexOf(id) ? " got" : ""}`}>
          <i>{MEDAL_ICON[id]}</i>
          <b>{t[id]}</b>
        </span>
      ))}
      <span className="tt-targets-note">{secs === 90 ? <Bi>right in 90 seconds</Bi> : <>{secs} <Bi>seconds</Bi></>}</span>
    </div>
  );
}

function MedalTrack({ st, score }) {
  const t = targetsFor(st, readSettings());
  const max = Math.ceil(t.gold * 1.12);
  const pct = (n) => `${Math.min(100, (n / max) * 100)}%`;
  const m = medalFor(st, score, readSettings());
  return (
    <div className="tt-track" aria-label={`${score} right`}>
      <div className="tt-track-fill" style={{ width: pct(score), background: m ? m.color : "#7fb3e6" }} />
      {["bronze", "silver", "gold"].map((id) => (
        <span key={id} className={`tt-track-mark${score >= t[id] ? " hit" : ""}`} style={{ left: pct(t[id]) }}>
          <i>{MEDAL_ICON[id]}</i>
        </span>
      ))}
    </div>
  );
}

/** A table station's facts as chips (the dividend, coloured by ÷ fluency; a dot = the × fact needs work too). */
function FactsStrip({ st, green = null, compact = false }) {
  const version = useQuotientUI((s) => s.version);
  const div = useMemo(() => readDivStats(), [version]);
  const mul = useMemo(() => readMulStats(), [version]);
  const today = dayNumber();
  const settings = readSettings();
  if (st.kind === "table") {
    return (
      <div className={`tt-strip qt-strip${compact ? " compact" : ""}`} style={{ gridTemplateColumns: `repeat(${settings.range}, minmax(0, 1fr))` }}>
        {divisionFacts(st.table, settings.range).map((f) => {
          const fs = factState(div[f.key], today);
          const g = green ? Boolean(green[f.key]) : false;
          const weakMul = !green && !isFluent(mul[f.mul]) && fs.state !== "fluent";
          return (
            <span key={f.key} className={`tt-chip s-${green ? (g ? "green" : "todo") : fs.state}${weakMul ? " qt-mulweak" : ""}`} title={`${f.dividend} ÷ ${f.divisor} = ${f.ans}`}>
              {f.dividend}
            </span>
          );
        })}
      </div>
    );
  }
  if (st.kind === "trial") return null;
  const tables = (st.kind === "grand" ? TABLE_ORDER : [...st.newTables, ...st.reviewTables]).filter((t) => t <= settings.range);
  return (
    <div className={`tt-mixbars${compact ? " compact" : ""}`}>
      {tables.map((t) => {
        const facts = divisionFacts(t, settings.range);
        const have = facts.filter((f) => (green ? green[f.key] : isFluent(div[f.key]))).length;
        return (
          <span key={t} className="tt-mixbar" title={`÷${t}: ${have} / ${facts.length}`}>
            <b>÷{t}</b>
            <i><em style={{ width: `${(have / facts.length) * 100}%` }} /></i>
          </span>
        );
      })}
    </div>
  );
}

function Close({ onClick, label = "Close" }) {
  return <button className="tt-close" aria-label={label} title={label} onClick={(e) => { e.currentTarget.blur(); onClick(); }}>✕</button>;
}

/** The host + a one-line tip, like a speech bubble. */
function HostTip({ st, text }) {
  const h = hostOf(st);
  return (
    <div className="qt-tip" style={{ "--hc": h.color }}>
      <HostFace host={h.name} size={40} />
      <span><b>{h.name}:</b> <Bi en={text}>{text}</Bi></span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The station card
// ---------------------------------------------------------------------------
function StationCard() {
  const station = useQuotient((s) => s.station);
  useQuotientUI((s) => s.version);
  const [calm, setCalm] = useState(readCalm());
  const st = stationOf(station);
  if (!st) return null;
  const settings = readSettings();
  const admin = isAdminMode();
  const fam = famOf(st);
  const trial = st.kind === "trial";
  const list = activeStations(settings);
  const i = list.findIndex((s) => s.key === st.key);
  const best = readBest(st.key);
  const medal = medalFor(st, best, settings);
  const open = stationOpenQ(st.key, { admin, settings });
  const fast = !open && fastTrackOpen(st.key, { admin, settings });
  const playable = open || fast;
  const seal = sealDone();
  const prev = i > 0 ? list[i - 1] : null;
  const scroll = scrollForFamily(st.family);
  const T = useQuotient.getState();
  const div = readDivStats(), mul = readMulStats();
  // Readiness: facts whose × fact isn't fluent yet (practice starts them as fact families).
  const pool = st.kind === "table" ? divisionFacts(st.table, settings.range) : [];
  const needMul = pool.filter((f) => !isFluent(div[f.key]) && !isFluent(mul[f.mul])).length;
  const showFocus = !trial && (stalled(st.key) || (best > 0 && !medal));
  return (
    <div className="farm-challenge-card tt-card tt-station qt-station" style={{ "--fam": fam.color }}>
      <Close onClick={() => T.exit()} />
      <div className="tt-head">
        <StationBadge st={st} medal={medal ? medal.id : null} locked={!playable} fast={fast} />
        <div className="tt-head-text">
          <span className="tt-kicker">{fam.icon} <Bi en={fam.name}>{fam.name}</Bi>{trial ? null : <> · <Bi>Station</Bi> {i + 1}/{list.length}</>}</span>
          <span className="tt-title"><Bi en={st.name}>{st.name}</Bi></span>
        </div>
        {playable && seal && <DemoButton demoKey="quotient" />}
      </div>
      {!playable ? (
        <div className="tt-locked">
          {!seal && !trial && i === 0 ? (
            <>
              <HostTip st={st} text="Before the first station, learn the secret of the Quotient Seal — it takes about three minutes." />
              <button className="primary-button qt-big-btn" autoFocus onClick={() => useQuotientLesson.getState().beginSeal()}>➗ <Bi>Learn the Seal of Inverses</Bi></button>
            </>
          ) : !seal && !trial ? (
            <>
              <p>🔒 <Bi>First learn the Seal of Inverses, then win a bronze on each station to open the next.</Bi></p>
              <button className="primary-button" onClick={() => useQuotientLesson.getState().beginSeal()}>➗ <Bi>Learn the Seal of Inverses</Bi></button>
            </>
          ) : trial ? (
            <>
              <p>🔒 <Bi>The trials open with the Sanctum: win at least a bronze on every station.</Bi> ({sanctumProgress({ settings }).have}/{sanctumProgress({ settings }).need})</p>
              <button className="primary-button" onClick={() => { const n = nextStationQ({ admin, settings }); if (n) showTheWay(n.key); }}>📍 <Bi>Show me the way</Bi></button>
            </>
          ) : (
            <>
              <p>🔒 <Bi>Win a bronze on the station before this one to open it:</Bi> <b>{prev ? prev.name : ""}</b></p>
              <button className="primary-button" onClick={() => prev && showTheWay(prev.key)}>📍 <Bi>Show me the way</Bi></button>
            </>
          )}
        </div>
      ) : (
        <>
          <HostTip st={st} text={fast ? "Fast track! Win a silver here and the whole family opens." : trial ? st.blurb : tipOf(st)} />
          <Targets st={st} best={best} />
          <div className="tt-best">
            {best > 0
              ? <><Bi>Your best</Bi>: <b>{best}</b>{medal ? <> {MEDAL_ICON[medal.id]}</> : null}{(() => { const g = nextMedalGap(st, best, settings); return g ? <span className="tt-gap"> · {g.need} <Bi>more for</Bi> {MEDAL_ICON[g.id]}</span> : <span className="tt-gap"> · <Bi>Gold — brilliant!</Bi></span>; })()}</>
              : <Bi>No score yet — practise first, or go for it!</Bi>}
          </div>
          <FactsStrip st={st} />
          {st.kind === "table" && needMul > 0 && (
            <p className="qt-ready-note">• {needMul} <Bi>of these are new as × facts too — practice starts them as fact families:</Bi> <span className="qt-nowrap" dir="ltr">{st.table} × ▢ = {st.table * 7}</span></p>
          )}
          <div className="tt-buttons">
            <button className="tt-btn tt-practise" onClick={(e) => { e.currentTarget.blur(); T.beginPractice(); }}>
              <span>🧘</span><span><Bi>Practise</Bi><small><Bi>No clock</Bi></small></span>
            </button>
            <button className="tt-btn tt-go" autoFocus onClick={(e) => { e.currentTarget.blur(); T.beginTimed(); }}>
              <span>⏱️</span><span><Bi>Go for gold</Bi><small>{roundSeconds(settings)} <Bi>seconds</Bi></small></span>
            </button>
          </div>
          <div className="qt-links">
            {scroll && <button className="tt-link" onClick={() => useQuotientLesson.getState().beginScroll(scroll.id)}>📜 <Bi>Strategy scroll</Bi>{readFlag(scrollFlag(scroll.id)) ? " ✓" : ""}</button>}
            {showFocus && <button className="tt-link" onClick={() => T.beginFocus(st.key)}>🎯 <Bi>Focus set</Bi></button>}
            <button className="tt-link" onClick={() => { T.exit(); useQuotientUI.getState().openSquare(); }}>🔢 <Bi>My quotient square</Bi></button>
            <label className="qt-calm" title="Hide the countdown while you play">
              <input type="checkbox" checked={calm} onChange={(e) => { writeCalm(e.target.checked); setCalm(e.target.checked); }} /> 🌙 <Bi>Calm clock</Bi>
            </label>
          </div>
          {showFocus && stalled(st.key) && (
            <p className="qt-ready-note">🎯 <Bi>This one's been tricky. A focus set teaches four facts properly, a few at a time — try it, then race again.</Bi></p>
          )}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3 · 2 · 1
// ---------------------------------------------------------------------------
function Countdown() {
  const count = useQuotient((s) => s.count);
  const mode = useQuotient((s) => s.mode);
  const station = useQuotient((s) => s.station);
  const st = stationOf(station);
  useEffect(() => {
    const t = setInterval(() => useQuotient.getState().countDown(), 720);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="farm-challenge-card tt-card tt-count" style={{ "--fam": st ? famOf(st).color : "#c99a1a" }}>
      <span className="tt-kicker">{mode === "warmup" ? <>⚡ <Bi>Quotient Warm-up</Bi></> : st ? st.name : ""}</span>
      <span key={count} className="tt-count-n">{count}</span>
      <span className="tt-count-tip">{st && st.key === "tremainder" ? <Bi>Type the answer, press r, then type the remainder.</Bi> : <Bi>Answers go in by themselves — no need to press Enter.</Bi>}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The round
// ---------------------------------------------------------------------------
function Keypad({ rem }) {
  const T = useQuotient.getState();
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", rem ? "r" : "✓"];
  const act = (k) => {
    if (k === "⌫") T.back();
    else if (k === "✓") T.submit();
    else if (k === "r") T.pressR();
    else T.press(k);
  };
  return (
    <div className="tt-pad" role="group" aria-label="Number keys">
      {keys.map((k) => (
        <button
          key={k}
          className={`tt-key${k === "⌫" ? " back" : k === "✓" || k === "r" ? " enter" : ""}`}
          aria-label={k === "⌫" ? "Delete" : k === "✓" ? "Enter" : k === "r" ? "Remainder" : k}
          onPointerDown={(e) => { e.preventDefault(); act(k); }}
          onClick={(e) => { if (e.detail !== 0) return; act(k); }}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

function Clock({ calm }) {
  const timeLeft = useQuotient((s) => s.timeLeft);
  const total = useQuotient((s) => s.total);
  const secs = Math.ceil(timeLeft / 1000);
  if (calm) return <div className="tt-clock qt-calm-clock"><span className="tt-clock-n">🌙</span><span className="qt-calm-note"><Bi>Calm clock — just do your best</Bi></span></div>;
  return (
    <div className={`tt-clock${secs <= 10 ? " low" : ""}`}>
      <span className="tt-clock-n">⏱ {secs}s</span>
      <i><em style={{ width: `${(timeLeft / total) * 100}%` }} /></i>
    </div>
  );
}

const STEP_LABEL = { 1: "Fact family", 2: "Divide (hint ready)", 3: "Divide" };

/** The slip: the right answer, the fact family, one quick way, a line for the error type. */
function SlipBox({ q, slip, mode }) {
  const qw = quickWay(q, readMulStats());
  const el = slip ? errorLine(q, slip.typed, slip.err) : null;
  const partner = mode === "practice" && (q.kind === "div" || q.kind === "mf") ? partnerOf(q.key) : null;
  return (
    <div className="tt-fix qt-fix">
      <div className="qt-fix-row">
        {qw.triangle && <FactTriangle {...qw.triangle} small />}
        <div className="qt-fix-text">
          <div className="tt-fix-ans qt-fix-ans">{answerText(q)}</div>
          {el && <div className="qt-fix-err">{el}</div>}
          <div className="tt-fix-how">💡 {qw.line}</div>
          {partner && partner.key !== q.key && <div className="qt-fix-partner">👯 <Bi>Its partner is coming up too:</Bi> {partner.dividend} ÷ {partner.divisor} = ?</div>}
        </div>
      </div>
      <div className="tt-fix-do"><Bi>Type the answer to keep going</Bi> →</div>
    </div>
  );
}

function Round() {
  const S = useQuotient();
  const T = useQuotient.getState();
  const st = stationOf(S.station);
  const q = S.rounds[S.roundIndex];
  const demo = useDemo((d) => d.active);
  const [readyHidden, setReadyHidden] = useState(false);
  const calm = readCalm() && S.mode === "timed" && !demo;

  useEffect(() => {
    if (S.mode === "practice" || S.mode === "focus") return undefined;
    let raf = 0;
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(250, t - last);
      last = t;
      useQuotient.getState().tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [S.mode]);

  useEffect(() => {
    if (S.status !== "celebrate") return undefined;
    const t = setTimeout(() => useQuotient.getState().next(), S.mode === "practice" || S.mode === "focus" ? 420 : 190);
    return () => clearTimeout(t);
  }, [S.status, S.roundIndex, S.mode]);

  if (!q) return null;
  const prog = S.mode === "practice" && st && st.kind !== "trial" ? practiceProgress(st.key, S.green) : null;
  const fix = S.status === "fix";
  const good = S.status === "celebrate";
  const fam = st ? famOf(st) : FAMILY.summit;
  const tag = S.mode === "practice" ? <>🧘 <Bi>Practice</Bi></> : S.mode === "warmup" ? <>⚡ <Bi>Warm-up</Bi></> : S.mode === "focus" ? <>🎯 <Bi>Focus set</Bi></> : <>{st ? st.name : ""}</>;
  return (
    <div className={`farm-challenge-card tt-card tt-round qt-round${fix ? " is-fix" : ""}`} style={{ "--fam": fam.color }}>
      <div className="tt-round-head">
        <span className="tt-round-tag"><DemoRound>{tag}</DemoRound></span>
        <span className="tt-score">✓ {S.score}</span>
        <DemoButton demoKey="quotient" />
        <Close label="Stop" onClick={() => (S.mode === "practice" || S.mode === "focus" ? T.finish() : T.toMenu())} />
      </div>
      {(S.mode === "timed" || S.mode === "warmup") && <Clock calm={calm} />}
      {S.mode === "timed" && st && <MedalTrack st={st} score={S.score} />}
      {S.mode === "practice" && q.step && !fix && (
        <div className="qt-ladder"><span className={`qt-step s${q.step}`}>{[1, 2, 3].map((n) => <i key={n} className={n <= q.step ? "on" : ""} />)}</span> <Bi en={STEP_LABEL[q.step]}>{STEP_LABEL[q.step]}</Bi></div>
      )}
      {S.mode === "focus" && S.focus && !fix && (
        <div className="qt-ladder">🎯 <Bi>Learning</Bi>: {S.focus.unknown.map((k) => { const f = divFactOf(k); return f ? `${f.dividend} ÷ ${f.divisor}` : k; }).join(" · ")}</div>
      )}
      <div className="tt-play">
        <div className="tt-q-wrap">
          <div className={`tt-q${good ? " good" : ""}${fix ? " bad" : ""}`} key={S.roundIndex}>
            <QuestionLine q={q} typed={S.typed} typed2={S.typed2} part={S.part} wobble={Boolean(S.slip && S.slip.wobble)} good={good} />
          </div>
          {S.mode === "practice" && q.step === 1 && !fix && !good && (
            <div className="qt-guide"><FactTriangle top={q.dividend} a={q.divisor} b={q.ans} ask small /><span className="qt-hint-text"><Bi>Which times-table fact is it?</Bi></span></div>
          )}
          {S.mode === "practice" && q.step === 2 && !fix && !good && (
            S.hint
              ? <div className="qt-guide"><span className="qt-hint-text">💡 {q.divisor} × ▢ = {q.dividend}</span></div>
              : <button className="tt-link qt-hint-btn" onClick={() => T.useHint()}>💡 <Bi>Hint</Bi></button>
          )}
          {fix && <SlipBox q={q} slip={S.slip} mode={S.mode} />}
          {prog && !fix && (
            <div className="tt-practice">
              <FactsStrip st={st} green={S.green} compact />
              {prog.ready && !readyHidden && !demo ? (
                <div className="tt-ready">
                  <span>🌟 <Bi>Looks like you're ready — go for gold?</Bi></span>
                  <button className="tt-btn tt-go small" onClick={(e) => { e.currentTarget.blur(); T.beginTimed(); }}>⏱️ <Bi>Go for gold</Bi></button>
                  <button className="tt-link" onClick={() => setReadyHidden(true)}><Bi>Keep practising</Bi></button>
                </div>
              ) : (
                <div className="tt-practice-row">
                  <span className="tt-practice-n">{prog.have}/{prog.total} <Bi>facts mastered</Bi></span>
                  <button className="tt-link" onClick={() => T.beginTimed()}>⏱️ <Bi>I'm ready</Bi></button>
                </div>
              )}
            </div>
          )}
        </div>
        <Keypad rem={q.kind === "rem"} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------
const ADVICE = {
  practise: (r) => `Accuracy first — ${Math.round(r.advice.acc * 100)}% right. A practice round with no clock will make your next race faster.`,
  focus: () => "That station's been tricky. Let's learn four facts properly first — a focus set takes about three minutes.",
  speed: () => "All right! Now get quicker: say the times-table fact in your head, then type.",
  mix: (r) => `Silver! You're ready to try the ${stationOf(r.advice.mix).name} early — a silver there opens the whole family.`,
  next: (r) => `You opened ${stationOf(r.opened).name}!`,
  again: () => "Go again and beat your best!",
};

function FactChips({ list, cls }) {
  return list.map((f) => <span key={f.key} className={`tt-fchip ${cls || ""}`}>{answerText(f.q)}</span>);
}

function Results() {
  const r = useQuotient((s) => s.result);
  const station = useQuotient((s) => s.station);
  const mode = useQuotient((s) => s.mode);
  const T = useQuotient.getState();
  const st = stationOf(station);
  if (!r) return null;
  const settings = readSettings();
  const missed = r.facts.filter((f) => f.verdict === "missed");
  const slow = r.facts.filter((f) => f.verdict === "slow");
  const fast = r.facts.filter((f) => f.verdict === "fast");
  const gap = st && mode === "timed" ? nextMedalGap(st, r.score, settings) : null;
  const opened = r.opened ? stationOf(r.opened) : null;
  const fam = st ? famOf(st) : FAMILY.summit;
  const host = st ? hostOf(st) : { name: HUB_HOST, color: "#8a5a2b" };
  const advice = r.advice ? ADVICE[r.advice.id](r) : null;
  const famAll = r.openedAll && r.openedAll.length > 1;
  const primary = (() => {
    if (mode !== "timed" || !r.advice) return null;
    switch (r.advice.id) {
      case "practise": return <button className="tt-btn tt-go" autoFocus onClick={() => T.beginPractice()}>🧘 <Bi>Practise first</Bi></button>;
      case "focus": return <button className="tt-btn tt-go" autoFocus onClick={() => T.beginFocus(station)}>🎯 <Bi>Start a focus set</Bi></button>;
      case "mix": return <button className="tt-btn tt-go" autoFocus onClick={() => T.start(r.advice.mix)}>⚡ <Bi>Try the mix</Bi></button>;
      case "next": return <button className="tt-btn tt-go" autoFocus onClick={() => showTheWay(r.opened)}>📍 <Bi>Show me the way</Bi></button>;
      default: return <button className="tt-btn tt-go" autoFocus onClick={() => T.beginTimed()}>⏱️ <Bi>Try again</Bi></button>;
    }
  })();
  return (
    <div className="farm-challenge-card tt-card tt-results qt-results" style={{ "--fam": fam.color }}>
      <Close onClick={() => T.exit()} />
      <div className="tt-res-top">
        {r.medal ? <span className="tt-res-medal">{MEDAL_ICON[r.medal]}</span> : <span className="tt-res-medal dim">{mode === "practice" ? "🧘" : mode === "warmup" ? "⚡" : mode === "focus" ? "🎯" : "⏱️"}</span>}
        <div>
          <span className="tt-kicker">{mode === "warmup" ? <Bi>Quotient Warm-up</Bi> : st ? st.name : ""}{mode === "practice" ? <> · <Bi>Practice</Bi></> : mode === "focus" ? <> · <Bi>Focus set</Bi></> : null}</span>
          <span className="tt-res-n"><b>{r.score}</b> <Bi>right</Bi>{r.wrongs ? <small> · {r.wrongs} {r.wrongs === 1 ? <Bi>slip</Bi> : <Bi>slips</Bi>}</small> : null}</span>
          {mode === "timed" && (
            <span className="tt-res-sub">
              {r.newBest && r.bestBefore > 0 ? <>⭐ <Bi>New best!</Bi> </> : null}
              {gap ? <>{gap.need} <Bi>more for</Bi> {MEDAL_ICON[gap.id]} ({gap.target})</> : <Bi>Gold — brilliant!</Bi>}
              {r.coins ? <> · 🪙 +{r.coins}</> : null}
            </span>
          )}
          {mode === "warmup" && r.coins ? <span className="tt-res-sub">🪙 +{r.coins}</span> : null}
          {mode === "focus" && r.unknown && <span className="tt-res-sub">{r.learnt.length}/{r.unknown.length} <Bi>new facts learnt</Bi></span>}
        </div>
      </div>
      {r.sanctumOpened && (
        <div className="tt-opened qt-sanctum-opened">🔓 <b><Bi>The Sealed Sanctum is open!</Bi></b> <Bi>Four trials wait behind the great ÷ door.</Bi>
          <button className="primary-button" onClick={() => showTheWay("tmissing")}>📍 <Bi>Show me the way</Bi></button>
        </div>
      )}
      {!r.sanctumOpened && opened && (
        <div className="tt-opened">
          🔓 {famAll ? <><b><Bi en={famOf(opened).name}>{famOf(opened).name}</Bi></b> <Bi>is all open — fast track!</Bi></> : <><b>{opened.name}</b> <Bi>is open!</Bi></>}
          <button className="primary-button" onClick={() => showTheWay(opened.key)}>📍 <Bi>Show me the way</Bi></button>
        </div>
      )}
      {advice && (
        <div className="qt-tip qt-advice" style={{ "--hc": host.color }}>
          <HostFace host={host.name} size={40} />
          <span><b>{host.name}:</b> {advice}</span>
        </div>
      )}
      {mode === "focus" && r.learnt && r.learnt.length > 0 && (
        <div className="tt-res-row fast"><span className="tt-res-lbl">🎯 <Bi>Learnt</Bi></span>{r.learnt.map((k) => { const f = divFactOf(k); return <span key={k} className="tt-fchip">{f.dividend} ÷ {f.divisor} = {f.ans}</span>; })}</div>
      )}
      <div className="tt-res-facts">
        {missed.length > 0 && <div className="tt-res-row missed"><span className="tt-res-lbl">❌ <Bi>Missed</Bi></span><FactChips list={missed} /></div>}
        {slow.length > 0 && <div className="tt-res-row slow"><span className="tt-res-lbl">🐢 <Bi>Slow</Bi></span><FactChips list={slow} /></div>}
        {fast.length > 0 && <div className="tt-res-row fast"><span className="tt-res-lbl">⚡ <Bi>Fast</Bi></span><span className="tt-fchip">{fast.length} <Bi>facts</Bi></span></div>}
      </div>
      {r.insights && (r.insights.inverse.length > 0 || r.insights.refresh.length > 0) && (
        <div className="qt-insights">
          {r.insights.inverse.length > 0 && (
            <div className="qt-insight inv">
              <b>✨ <Bi>You know these as × facts — think multiplication!</Bi></b>
              <span>{r.insights.inverse.map((f) => <span key={f.key} className="tt-fchip">{f.divisor} × {f.ans} = {f.dividend} → {f.dividend} ÷ {f.divisor} = {f.ans}</span>)}</span>
            </div>
          )}
          {r.insights.refresh.length > 0 && (
            <div className="qt-insight ref">
              <b>🔁 <Bi>These × facts need work too — practice starts them as fact families.</Bi></b>
              <span>{r.insights.refresh.map((f) => <span key={f.key} className="tt-fchip">{f.divisor} × {f.ans} = {f.dividend}</span>)}</span>
            </div>
          )}
        </div>
      )}
      <div className="tt-buttons">
        {mode === "warmup" ? (
          <button className="tt-btn tt-go" autoFocus onClick={() => { T.exit(); useQuotientUI.getState().openSquare(); }}>🔢 <Bi>My square</Bi></button>
        ) : mode === "focus" ? (
          <>
            {st && <button className="tt-btn tt-go" autoFocus onClick={() => T.start(st.key)}>⏱️ <Bi>Back to the station</Bi></button>}
            <button className="tt-btn tt-practise" onClick={() => T.beginFocus(station)}>🎯 <Bi>Another focus set</Bi></button>
          </>
        ) : (
          <>
            {primary || <button className="tt-btn tt-go" autoFocus onClick={() => T.beginTimed()}>⏱️ <Bi>{mode === "practice" ? "Go for gold" : "Try again"}</Bi></button>}
            {(!r.advice || r.advice.id !== "practise") && <button className="tt-btn tt-practise" onClick={() => T.beginPractice()}>🧘 <Bi>Practise</Bi></button>}
            {r.advice && r.advice.id !== "again" && r.advice.id !== "speed" && <button className="tt-btn tt-practise" onClick={() => T.beginTimed()}>⏱️ <Bi>Try again</Bi></button>}
          </>
        )}
        <button className="tt-btn tt-done" onClick={() => T.exit()}><Bi>Done</Bi></button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The challenge card (station → round → results), keys + leaving the world.
// ---------------------------------------------------------------------------
export function QuotientChallengePanel() {
  const status = useQuotient((s) => s.status);
  const demoOn = useDemo((d) => d.active);
  const region = useSession((s) => s.currentRegionId);

  useEffect(() => {
    if (region !== QT_REGION_ID && useQuotient.getState().status !== "idle") useQuotient.getState().exit();
  }, [region]);

  useEffect(() => {
    if (status === "idle") return undefined;
    const onKey = (e) => {
      if (isDemoActive()) return;
      const T = useQuotient.getState();
      const s = T.status;
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (s === "play" || s === "fix" || s === "celebrate") {
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); T.press(e.key); return; }
        if (e.key === "Backspace") { e.preventDefault(); T.back(); return; }
        if (e.key === "r" || e.key === "R" || e.key === " ") { e.preventDefault(); e.stopPropagation(); T.pressR(); return; }
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); T.submit(); return; }
        if (e.key === "Escape") { e.preventDefault(); if (T.mode === "practice" || T.mode === "focus") T.finish(); else T.toMenu(); }
        return;
      }
      if (s === "countdown" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); T.go(); return; }
      if (e.key === "Escape") { e.preventDefault(); T.exit(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [status]);

  if (status === "idle") return null;
  return (
    <div className={`farm-challenge-panel snow-dock tt-panel qt-panel${demoOn ? " is-demo" : ""}`}>
      {status === "menu" && <StationCard />}
      {status === "countdown" && <Countdown />}
      {(status === "play" || status === "fix" || status === "celebrate") && <Round />}
      {status === "results" && <Results />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The hub (Alby)
// ---------------------------------------------------------------------------
function Hub() {
  useQuotientUI((s) => s.version);
  const UI = useQuotientUI.getState();
  const settings = readSettings();
  const admin = isAdminMode();
  const bests = allBestsQ();
  const seal = sealDone();
  const nxt = seal ? nextStationQ({ bests, admin, settings }) : null;
  const div = readDivStats();
  const mul = readMulStats();
  const today = dayNumber();
  const sum = squareSummaryQ(div, today, settings);
  const mulDue = mulDueFacts(mul, today).length;
  const sp = sanctumProgress({ bests, settings });
  const sanctum = sanctumOpenQ({ bests, settings, admin });
  const families = ["anchors", "halving", "threes", "sevens", "summit"];
  const allGold = activeStations(settings).every((s) => medalRank(medalFor(s, bests[s.key] || 0, settings)) === 3);
  return (
    <div className="farm-challenge-card tt-card tt-hub qt-hub" style={{ "--fam": "#8a5a2b" }}>
      <Close onClick={() => UI.close()} />
      <div className="tt-head">
        <HostFace host={HUB_HOST} size={54} />
        <div className="tt-head-text">
          <span className="tt-kicker">Alby · <Bi>Quotient Temple</Bi></span>
          <span className="tt-title">{!seal ? <Bi>Welcome, explorer!</Bi> : allGold ? <Bi>Every station is gold! 🏆</Bi> : <Bi>Where to next?</Bi>}</span>
        </div>
      </div>
      {!seal ? (
        <div className="tt-hub-next qt-seal-call" style={{ "--fam": "#7b2d8e" }}>
          <span className="tt-badge"><span className="tt-badge-face">➗</span></span>
          <div>
            <b><Bi>The Seal of Inverses</Bi></b>
            <small><Bi>Every division fact hides inside a times-table fact. Learn the secret first — about three minutes.</Bi></small>
          </div>
          <button className="primary-button" autoFocus onClick={() => useQuotientLesson.getState().beginSeal()}>➗ <Bi>Start</Bi></button>
        </div>
      ) : nxt && (
        <div className="tt-hub-next" style={{ "--fam": famOf(nxt).color }}>
          <StationBadge st={nxt} medal={(medalFor(nxt, bests[nxt.key] || 0, settings) || {}).id} />
          <div>
            <b><Bi en={nxt.name}>{nxt.name}</Bi></b>
            <small><Bi en={famOf(nxt).where}>{famOf(nxt).where}</Bi></small>
          </div>
          <button className="primary-button" autoFocus onClick={() => showTheWay(nxt.key)}>📍 <Bi>Show me the way</Bi></button>
        </div>
      )}
      <div className="tt-hub-row">
        <div className="tt-hub-box">
          <b>⚡ <Bi>Quotient Warm-up</Bi></b>
          <small>{sum.seen ? <>{WARMUP_SECONDS}s · {sum.due} ÷ + {Math.min(mulDue, 12)} × <Bi>facts due today</Bi></> : <Bi>Play a station first — your warm-up builds itself from your facts.</Bi>}</small>
          <button className="tt-btn tt-go small" disabled={!sum.seen} onClick={() => useQuotient.getState().beginWarmup()}><Bi>Start</Bi></button>
        </div>
        <div className="tt-hub-box">
          <b>🔢 <Bi>My quotient square</Bi></b>
          <small>{sum.fluent} / {sum.total} <Bi>facts fluent</Bi>{sum.inverse ? <> · ✨ {sum.inverse} <Bi>to flip from ×</Bi></> : null}</small>
          <button className="tt-btn tt-practise small" onClick={() => UI.openSquare()}><Bi>Open</Bi></button>
        </div>
        <div className="tt-hub-box">
          <b>📜 <Bi>Strategy scrolls</Bi></b>
          <small><Bi>The quick ways for every family — and focus sets.</Bi></small>
          <button className="tt-btn tt-practise small" onClick={() => UI.openScrolls()}><Bi>Open</Bi></button>
        </div>
      </div>
      <div className="tt-path">
        {families.map((fid) => (
          <div key={fid} className="tt-path-fam" style={{ "--fam": FAMILY[fid].color }}>
            <span className="tt-path-name">{FAMILY[fid].icon} <Bi en={FAMILY[fid].name}>{FAMILY[fid].name}</Bi></span>
            <span className="tt-path-stones">
              {activeStations(settings).filter((s) => s.family === fid).map((s) => {
                const m = medalFor(s, bests[s.key] || 0, settings);
                const open = stationOpenQ(s.key, { bests, admin, settings });
                const fast = !open && fastTrackOpen(s.key, { bests, admin, settings });
                return (
                  <button key={s.key} className={`tt-path-btn${nxt && nxt.key === s.key ? " is-next" : ""}`} title={`${s.name}${open ? "" : fast ? " (fast track)" : " (locked)"}`} onClick={() => showTheWay(s.key)}>
                    <StationBadge st={s} medal={m ? m.id : null} locked={!open} fast={fast} small />
                  </button>
                );
              })}
            </span>
          </div>
        ))}
        <div className="tt-path-fam" style={{ "--fam": FAMILY.sanctum.color }}>
          <span className="tt-path-name">➗ <Bi>The Sanctum Trials</Bi></span>
          <span className="tt-path-stones">
            {sanctum ? TRIALS.map((s) => {
              const m = medalFor(s, bests[s.key] || 0, settings);
              return (
                <button key={s.key} className={`tt-path-btn${nxt && nxt.key === s.key ? " is-next" : ""}`} title={s.name} onClick={() => showTheWay(s.key)}>
                  <StationBadge st={s} medal={m ? m.id : null} small />
                </button>
              );
            }) : <span className="qt-sanctum-need">🔒 🥉 {sp.have}/{sp.need}</span>}
          </span>
        </div>
      </div>
      <p className="tt-hub-how"><Bi>Win a bronze on a station to open the next. A silver on a family's mix opens the whole family. Tap a stone to set a waypoint.</Bi></p>
      {admin && <button className="tt-link" onClick={() => UI.openSettings()}>🛠️ <Bi>Teacher settings</Bi></button>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The Quotient Square: rows = the divisor, columns = the quotient (144 cells).
// ---------------------------------------------------------------------------
const LEGEND = [
  ["fluent", "Fluent — fast on two different days"],
  ["learning", "Getting there"],
  ["missed", "Missed last time"],
  ["unseen", "Not tried yet"],
];
function Square() {
  useQuotientUI((s) => s.version);
  const UI = useQuotientUI.getState();
  const settings = readSettings();
  const div = readDivStats();
  const mul = readMulStats();
  const today = dayNumber();
  const sum = squareSummaryQ(div, today, settings);
  const [pick, setPick] = useState(null);
  const [showMul, setShowMul] = useState(false);
  const N = settings.range;
  const pk = pick ? divKey(pick[0] * pick[1], pick[0]) : null;
  const p = pk ? div[pk] : null;
  const pState = pk ? factState(p, today) : null;
  const pf = pk ? divFactOf(pk) : null;
  const gap = pf ? gapOf(pf, div, mul) : null;
  return (
    <div className="farm-challenge-card tt-card tt-square qt-square" style={{ "--fam": "#8a5a2b" }}>
      <Close onClick={() => UI.close()} />
      <div className="tt-head">
        <span className="tt-badge"><span className="tt-badge-face">÷</span></span>
        <div className="tt-head-text">
          <span className="tt-kicker"><Bi>Quotient Temple</Bi></span>
          <span className="tt-title"><Bi>My quotient square</Bi></span>
        </div>
        <span className="tt-sq-count"><b>{sum.fluent}</b>/{sum.total}<small><Bi>fluent</Bi></small></span>
      </div>
      <p className="qt-sq-how"><Bi>Each row is a divisor; each column is the answer. The number in a cell is what you divide.</Bi></p>
      <div className="tt-grid qt-grid" role="grid" aria-label="Quotient square" style={{ gridTemplateColumns: `repeat(${N + 1}, minmax(0, 1fr))` }}>
        <span className="tt-cell hd corner">÷</span>
        {Array.from({ length: N }, (_, i) => <span key={`h${i}`} className="tt-cell hd">{i + 1}</span>)}
        {Array.from({ length: N }, (_, r) => (
          <React.Fragment key={`r${r}`}>
            <span className="tt-cell hd">÷{r + 1}</span>
            {Array.from({ length: N }, (_, c) => {
              const d = r + 1, q = c + 1;
              const k = divKey(d * q, d);
              const fs = factState(div[k], today);
              const on = pick && pick[0] === d && pick[1] === q;
              const ms = showMul ? factState(mul[`${Math.min(d, q)}x${Math.max(d, q)}`], today).state : null;
              return (
                <button key={c} className={`tt-cell s-${fs.state}${fs.due && fs.state !== "unseen" ? " due" : ""}${on ? " on" : ""}${ms ? ` qt-m-${ms}` : ""}`} onClick={() => setPick([d, q])} aria-label={`${d * q} divided by ${d}`}>
                  {fs.state === "unseen" && !showMul ? "" : d * q}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="tt-sq-info">
        {pick ? (
          <span>
            <b>{pick[0] * pick[1]} ÷ {pick[0]} = {pick[1]}</b> ·{" "}
            {pState.state === "unseen" ? <Bi>Not tried yet</Bi> : <>{p.r}/{p.n} <Bi>right</Bi>{p.ms ? ` · ${(p.ms / 1000).toFixed(1)}s` : ""} · <Bi en={LEGEND.find((l) => l[0] === pState.state)[1]}>{LEGEND.find((l) => l[0] === pState.state)[1]}</Bi></>}
            {" · "}{pick[0]} × {pick[1]}: {isFluent(mul[pf.mul]) ? <Bi>fluent ×</Bi> : <Bi>× not fluent yet</Bi>}
            {gap === "inverse" && <> · ✨ <Bi>Flip it: you know the × fact!</Bi></>}
          </span>
        ) : (
          <span className="tt-legend">
            {LEGEND.map(([id, label]) => <span key={id}><i className={`tt-dot s-${id}`} /> <Bi en={label}>{label}</Bi></span>)}
            <span><i className="tt-dot due" /> <Bi>Due for review</Bi></span>
          </span>
        )}
      </div>
      <div className="tt-buttons">
        <button className="tt-btn tt-go" disabled={!sum.seen} onClick={() => useQuotient.getState().beginWarmup()}>⚡ <Bi>Warm-up</Bi> <small>{sum.due} <Bi>due</Bi></small></button>
        <button className={`tt-btn tt-practise${showMul ? " on" : ""}`} onClick={() => setShowMul(!showMul)}>✖️ <Bi>{showMul ? "Hide × facts" : "Show × facts"}</Bi></button>
        <button className="tt-btn tt-done" onClick={() => UI.openHub()}>🦉 <Bi>Next station</Bi></button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The Strategy Scrolls (Ms. Mahoney)
// ---------------------------------------------------------------------------
function Scrolls() {
  useQuotientUI((s) => s.version);
  const UI = useQuotientUI.getState();
  const L = useQuotientLesson.getState();
  const seal = readFlag(SEAL_FLAG);
  const div = readDivStats();
  const sum = squareSummaryQ(div, dayNumber(), readSettings());
  return (
    <div className="farm-challenge-card tt-card qt-scrolls" style={{ "--fam": "#3a2f2a" }}>
      <Close onClick={() => UI.close()} />
      <div className="tt-head">
        <HostFace host="Ms. Mahoney" size={54} />
        <div className="tt-head-text">
          <span className="tt-kicker">Ms. Mahoney · <Bi>The Scribes' Library</Bi></span>
          <span className="tt-title"><Bi>Strategy scrolls</Bi></span>
        </div>
      </div>
      <p className="qt-sq-how"><Bi>Every quick way, written down. Read a scroll, try three, then use it at the stations.</Bi></p>
      <div className="qt-scroll-list">
        <button className="qt-scroll" onClick={() => L.beginSeal()}>
          <span className="qt-scroll-icon">➗</span>
          <span><b><Bi>The Seal of Inverses</Bi></b><small><Bi>Division hides inside multiplication</Bi></small></span>
          {seal && <i>✓</i>}
        </button>
        {SCROLLS.map((s) => (
          <button key={s.id} className="qt-scroll" style={{ "--fam": FAMILY[s.family].color }} onClick={() => L.beginScroll(s.id)}>
            <span className="qt-scroll-icon">{FAMILY[s.family].icon}</span>
            <span><b><Bi en={s.title}>{s.title}</Bi></b><small><Bi en={FAMILY[s.family].tip}>{FAMILY[s.family].tip}</Bi></small></span>
            {readFlag(scrollFlag(s.id)) && <i>✓</i>}
          </button>
        ))}
      </div>
      <div className="tt-buttons">
        <button className="tt-btn tt-go" disabled={!sum.seen} onClick={() => useQuotient.getState().beginFocus(null)}>🎯 <Bi>Focus set — my trickiest facts</Bi></button>
        <button className="tt-btn tt-done" onClick={() => UI.openHub()}>🦉 <Bi>Next station</Bi></button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Teacher settings (admin mode only — they travel with the student's save)
// ---------------------------------------------------------------------------
function Settings() {
  const [s, setS] = useState(readSettings());
  const UI = useQuotientUI.getState();
  const save = (v) => {
    const next = writeSettings({ ...s, ...v });
    setS(next);
    UI.bump();
  };
  return (
    <div className="farm-challenge-card tt-card qt-settings" style={{ "--fam": "#5a2e0e" }}>
      <Close onClick={() => UI.close()} />
      <div className="tt-head">
        <span className="tt-badge"><span className="tt-badge-face">🛠️</span></span>
        <div className="tt-head-text">
          <span className="tt-kicker"><Bi>Quotient Temple</Bi></span>
          <span className="tt-title"><Bi>Teacher settings</Bi></span>
        </div>
      </div>
      <p className="qt-sq-how"><Bi>For this student. These settings travel with their save.</Bi></p>
      <div className="qt-set-row">
        <b><Bi>Facts</Bi></b>
        {[12, 10].map((r) => (
          <button key={r} className={`qt-chip${s.range === r ? " on" : ""}`} onClick={() => save({ range: r })}>{r === 12 ? <Bi>to 12 × 12</Bi> : <Bi>to 10 × 10 (Stage 2 syllabus)</Bi>}</button>
        ))}
      </div>
      <div className="qt-set-row">
        <b><Bi>Time</Bi></b>
        {TIME_SCALES.map((t) => (
          <button key={t} className={`qt-chip${s.timeScale === t ? " on" : ""}`} onClick={() => save({ timeScale: t })}>{t === 1 ? <Bi>Standard</Bi> : `${t}× (${Math.round(90 * t)}s)`}</button>
        ))}
      </div>
      <div className="qt-set-row">
        <b><Bi>Open a family</Bi></b>
        {[...FAST_TRACK_FAMILIES, "sevens", "summit"].map((f) => {
          const on = s.openFamilies.includes(f);
          return (
            <button key={f} className={`qt-chip${on ? " on" : ""}`} onClick={() => save({ openFamilies: on ? s.openFamilies.filter((x) => x !== f) : [...s.openFamilies, f] })}>{FAMILY[f].icon} <Bi en={FAMILY[f].name}>{FAMILY[f].name}</Bi></button>
          );
        })}
      </div>
      <p className="qt-ready-note"><Bi>A longer round is an adjustment: the medal targets stay the same.</Bi></p>
      <div className="tt-buttons">
        <button className="tt-btn tt-done" onClick={() => UI.openHub()}><Bi>Done</Bi></button>
      </div>
    </div>
  );
}

export function QuotientHubPanels() {
  const open = useQuotientUI((s) => s.open);
  const region = useSession((s) => s.currentRegionId);
  useEffect(() => {
    if (region !== QT_REGION_ID && useQuotientUI.getState().open) useQuotientUI.getState().close();
    if (region !== QT_REGION_ID && useQuotientLesson.getState().open) useQuotientLesson.getState().close();
  }, [region]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); useQuotientUI.getState().close(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="farm-challenge-panel snow-dock tt-panel qt-panel">
      {open === "hub" && <Hub />}
      {open === "square" && <Square />}
      {open === "scrolls" && <Scrolls />}
      {open === "settings" && <Settings />}
    </div>
  );
}

export default function QuotientPanels() {
  return (
    <>
      <QuotientChallengePanel />
      <QuotientHubPanels />
      <QuotientLessonPanel />
    </>
  );
}

export { STATIONS, stationIndex, isActiveStation, stationPlayable, dueDivFacts, familyMix, FAMILIES };
