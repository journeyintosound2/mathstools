import React, { useEffect } from "react";

import { useQuotientLesson, useQuotient, useQuotientUI } from "../../game/quotient/quotientStore.js";
import { SEAL_LESSON, SCROLL } from "../../data/quotient/quotientLessons.js";
import { quickWay, readMulStats, questionText, answerText, stationOf, FAMILY } from "../../data/quotient/quotientTables.js";
import { HostFace } from "../demo/DemoOverlay.jsx";
import { Bi } from "../../i18n/i18n.jsx";

/**
 * THE QUOTIENT TEMPLE'S TEACHING CARDS (2026-12-13): the Seal of Inverses and
 * the Strategy Scrolls — I do (slides with a picture), we do (guided items:
 * the fact family showing, a hint one tap away), you do (on your own, no
 * clock). Plus the pictures themselves (also used on slip cards).
 */

// ---------------------------------------------------------------------------
// Pictures (SVG — crisp on any screen, no downloads)
// ---------------------------------------------------------------------------
/** The fact-family triangle: the product on top, the two factors below. */
export function FactTriangle({ top, a, b, ask = false, small = false }) {
  const W = small ? 150 : 210, H = small ? 112 : 156;
  const r = small ? 19 : 26;
  const P = { t: [W / 2, r + 4], l: [r + 6, H - r - 4], rr: [W - r - 6, H - r - 4] };
  const fs = small ? 17 : 23;
  return (
    <svg className="qt-tri" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Fact family: ${top}, ${a} and ${b}`}>
      <polygon points={`${P.t.join(",")} ${P.l.join(",")} ${P.rr.join(",")}`} fill="#fff4d6" stroke="#c99a1a" strokeWidth="3" strokeLinejoin="round" />
      <text x={W / 2} y={H * 0.66} textAnchor="middle" fontSize={small ? 14 : 18} fontWeight="800" fill="#a8741a">× ÷</text>
      {[[P.t, top, "#ffd166"], [P.l, a, "#e6f2ff"], [P.rr, ask ? "?" : b, ask ? "#fde2d6" : "#e6f2ff"]].map(([p, v, c], i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r={r} fill={c} stroke="#5a2e0e" strokeWidth="2.5" />
          <text x={p[0]} y={p[1] + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight="900" fill="#2a1606">{v}</text>
        </g>
      ))}
    </svg>
  );
}

/** Dots in rows. mode: plain · rows (striped) · groups (rows ringed + counted) · share (dealt out row by row). */
function ArrayViz({ rows, cols, mode }) {
  const g = 26, pad = 30;
  const W = pad + cols * g + 12, H = 14 + rows * g + 26;
  const dots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const delay = mode === "share" ? (c * rows + r) * 45 : mode === "groups" ? r * 260 : 0;
      const fill = mode === "rows" ? (r % 2 ? "#3f7fc4" : "#e8a33a") : mode === "groups" ? "#3f7fc4" : mode === "share" ? "#2f9c8f" : "#c4553c";
      dots.push(<circle key={`${r}-${c}`} className={mode === "share" || mode === "groups" ? "qt-dot-in" : ""} style={{ animationDelay: `${delay}ms` }} cx={pad + c * g + g / 2} cy={14 + r * g + g / 2} r={g * 0.34} fill={fill} />);
    }
  }
  return (
    <svg className="qt-array" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${rows} rows of ${cols} dots`}>
      {mode === "groups" && Array.from({ length: rows }, (_, r) => (
        <g key={r} className="qt-dot-in" style={{ animationDelay: `${r * 260}ms` }}>
          <rect x={pad - 2} y={14 + r * g + 2} width={cols * g + 4} height={g - 4} rx={g / 2 - 2} fill="none" stroke="#3f7fc4" strokeWidth="2" />
          <text x={pad - 10} y={14 + r * g + g / 2 + 5} textAnchor="end" fontSize="14" fontWeight="900" fill="#17406b">{r + 1}</text>
        </g>
      ))}
      {mode === "share" && Array.from({ length: rows }, (_, r) => (
        <text key={r} x={pad - 10} y={14 + r * g + g / 2 + 5} textAnchor="end" fontSize="13" fontWeight="800" fill="#1d5f58">▶</text>
      ))}
      {dots}
      <text x={W / 2} y={H - 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#6b4a22">
        {mode === "groups" ? `${rows} groups of ${cols}` : mode === "share" ? `${rows * cols} shared into ${rows} rows → ${cols} each` : `${rows} rows of ${cols} = ${rows * cols}`}
      </text>
    </svg>
  );
}

function DigitsViz({ from, to }) {
  const cols = ["H", "T", "O"];
  const fd = String(from).padStart(3, " ").split("");
  const td = String(to).padStart(3, " ").split("");
  const row = (ds, y, cls) => ds.map((d, i) => (
    <g key={`${y}${i}`} className={cls}>
      <rect x={20 + i * 52} y={y} width={46} height={46} rx="8" fill="#fff" stroke="#e2cfa6" strokeWidth="2" />
      <text x={43 + i * 52} y={y + 32} textAnchor="middle" fontSize="26" fontWeight="900" fill="#2a1606">{d.trim()}</text>
    </g>
  ));
  return (
    <svg className="qt-digits" viewBox="0 0 230 168" role="img" aria-label={`${from} ÷ 10 = ${to}`}>
      {cols.map((c, i) => <text key={c} x={43 + i * 52} y={14} textAnchor="middle" fontSize="13" fontWeight="800" fill="#8a6a4a">{c}</text>)}
      {row(fd, 20, "")}
      <text x={190} y={92} fontSize="15" fontWeight="900" fill="#2f9c8f">÷10</text>
      <path d="M60 74 l20 18 M112 74 l20 18" stroke="#2f9c8f" strokeWidth="3" fill="none" markerEnd="" />
      {row(td, 100, "qt-dot-in")}
    </svg>
  );
}

function ChainViz({ steps, labels = [] }) {
  const n = steps.length;
  const bw = 58, gap = 44;
  const W = n * bw + (n - 1) * gap + 8;
  return (
    <svg className="qt-chain" viewBox={`0 0 ${W} 96`} role="img" aria-label={steps.join(" → ")}>
      {steps.map((v, i) => {
        const x = 4 + i * (bw + gap);
        return (
          <g key={i} className="qt-dot-in" style={{ animationDelay: `${i * 420}ms` }}>
            <rect x={x} y={30} width={bw} height={50} rx="12" fill={i === n - 1 ? "#ffd166" : "#fff"} stroke={i === n - 1 ? "#c99a1a" : "#e2cfa6"} strokeWidth="3" />
            <text x={x + bw / 2} y={64} textAnchor="middle" fontSize="24" fontWeight="900" fill="#2a1606">{v}</text>
            {i < n - 1 && (
              <>
                <path d={`M${x + bw + 4} 55 h${gap - 10}`} stroke="#3f7fc4" strokeWidth="3" />
                <path d={`M${x + bw + gap - 10} 49 l8 6 l-8 6`} stroke="#3f7fc4" strokeWidth="3" fill="none" />
                <text x={x + bw + gap / 2} y={22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#17406b">{labels[i] || ""}</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function NinesViz() {
  const rows = Array.from({ length: 10 }, (_, i) => [9 * (i + 1), i + 1]);
  return (
    <div className="qt-nines" aria-label="The 9s pattern">
      {rows.map(([p, q]) => {
        const s = String(p).padStart(2, "0");
        return (
          <span key={p} className="qt-nine">
            <b><em>{s[0]}</em>{s[1]}</b> ÷ 9 = <i>{q}</i>
          </span>
        );
      })}
    </div>
  );
}

function FlipsViz({ d }) {
  return (
    <div className="qt-flips">
      {[2, 3, 4, 5, 6].map((k) => (
        <span key={k} className="qt-flip qt-dot-in" style={{ animationDelay: `${(k - 2) * 300}ms` }}>
          {k * d} ÷ {k} = {d} <i>⇄</i> <b>{k * d} ÷ {d} = {k}</b>
        </span>
      ))}
    </div>
  );
}

function SplitViz({ p, d, a, b }) {
  return (
    <div className="qt-split">
      <span className="qt-split-top">{p}</span>
      <span className="qt-split-arms"><i>↙</i><i>↘</i></span>
      <span className="qt-split-row">
        <span className="qt-split-part qt-dot-in">{a} <small>= {a / d} × {d}</small></span>
        <span className="qt-split-part qt-dot-in" style={{ animationDelay: "400ms" }}>{b} <small>= {b / d} × {d}</small></span>
      </span>
      <span className="qt-split-sum qt-dot-in" style={{ animationDelay: "800ms" }}>{a / d} + {b / d} = <b>{p / d}</b> → {p} ÷ {d} = <b>{p / d}</b></span>
    </div>
  );
}

function WordsViz({ top, a, b }) {
  return (
    <div className="qt-words">
      <div className="qt-words-row">
        <span><b>{top}</b><small><Bi>dividend</Bi></small></span>
        <span className="op">÷</span>
        <span><b>{a}</b><small><Bi>divisor</Bi></small></span>
        <span className="op">=</span>
        <span className="q"><b>{b}</b><small><Bi>quotient</Bi></small></span>
      </div>
      <div className="qt-words-frac">
        <span className="qt-frac"><span>{top}</span><span>{a}</span></span> <span>= {top} ÷ {a} = {b}</span>
      </div>
    </div>
  );
}

function FamilyViz({ top, a, b }) {
  return (
    <div className="qt-family">
      <FactTriangle top={top} a={a} b={b} />
      <div className="qt-family-list">
        <span>{a} × {b} = {top}</span>
        <span>{b} × {a} = {top}</span>
        <span className="d">{top} ÷ {a} = {b}</span>
        <span className="d">{top} ÷ {b} = {a}</span>
      </div>
    </div>
  );
}

export function TeachVisual({ v }) {
  if (!v) return null;
  switch (v.type) {
    case "array": return <ArrayViz {...v} />;
    case "triangle": return <FactTriangle {...v} />;
    case "family": return <FamilyViz {...v} />;
    case "digits": return <DigitsViz {...v} />;
    case "chain": return <ChainViz {...v} />;
    case "nines": return <NinesViz />;
    case "flips": return <FlipsViz {...v} />;
    case "split": return <SplitViz {...v} />;
    case "words": return <WordsViz {...v} />;
    default: return null;
  }
}

// ---------------------------------------------------------------------------
// The question line — the answer box sits where the missing number is.
// ---------------------------------------------------------------------------
export function AnswerSlot({ value, active = true, wobble = false, good = false }) {
  return (
    <span className={`tt-answer qt-slot${active ? " on" : ""}${wobble ? " wobble" : ""}${good ? " good" : ""}`}>
      {value || " "}
      {active && !good && <i className="tt-caret" />}
    </span>
  );
}
export function QuestionLine({ q, typed = "", typed2 = "", part = 1, wobble = false, good = false }) {
  if (!q) return null;
  const slot = <AnswerSlot value={typed} active={part === 1} wobble={wobble} good={good} />;
  switch (q.kind) {
    case "mf": return <span className="qt-qline">{q.divisor} × {slot} = {q.dividend}</span>;
    case "mf1": return <span className="qt-qline">{slot} × {q.divisor} = {q.dividend}</span>;
    case "md": return <span className="qt-qline">{q.dividend} ÷ {slot} = {q.quotient}</span>;
    case "mdd": return <span className="qt-qline">{slot} ÷ {q.divisor} = {q.quotient}</span>;
    case "rem": return (
      <span className="qt-qline qt-rem">{q.dividend} ÷ {q.divisor} = {slot} <em className="qt-r">r</em> <AnswerSlot value={typed2} active={part === 2} good={good} /></span>
    );
    case "frac": return <span className="qt-qline"><span className="qt-frac big"><span>{q.dividend}</span><span>{q.divisor}</span></span> = {slot}</span>;
    case "mul": return <span className="qt-qline">{q.a} × {q.b} = {slot}</span>;
    default: return <span className="qt-qline">{q.dividend} ÷ {q.divisor} = {slot}</span>;
  }
}

// ---------------------------------------------------------------------------
// A small keypad (the lesson items; no clock so no hurry).
// ---------------------------------------------------------------------------
const PAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"];
export function MiniPad({ onDigit, onBack, onEnter }) {
  return (
    <div className="tt-pad qt-pad" role="group" aria-label="Number keys">
      {PAD.map((k) => (
        <button
          key={k}
          className={`tt-key${k === "⌫" ? " back" : k === "✓" ? " enter" : ""}`}
          aria-label={k === "⌫" ? "Delete" : k === "✓" ? "Enter" : k}
          onPointerDown={(e) => { e.preventDefault(); if (k === "⌫") onBack(); else if (k === "✓") onEnter(); else onDigit(k); }}
          onClick={(e) => { if (e.detail !== 0) return; if (k === "⌫") onBack(); else if (k === "✓") onEnter(); else onDigit(k); }}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The lesson card
// ---------------------------------------------------------------------------
function LessonItem() {
  const L = useQuotientLesson();
  const A = useQuotientLesson.getState();
  const q = L.items[L.i];
  const fb = L.feedback;
  // Right answers move on by themselves after a beat.
  useEffect(() => {
    if (!fb || !fb.right) return undefined;
    const t = setTimeout(() => useQuotientLesson.getState().nextItem(), 650);
    return () => clearTimeout(t);
  }, [fb]);
  if (!q) return null;
  const guided = L.phase === "wedo";
  const qw = quickWay(q, readMulStats());
  const isSeal = L.open === "seal";
  return (
    <div className="qt-lesson-item">
      <div className="qt-lesson-tag">
        {guided ? <>🤝 <Bi>Let's do it together</Bi></> : <>🙋 <Bi>Your turn — no clock</Bi></>}
        <span className="qt-lesson-n">{L.i + 1}/{L.items.length}</span>
      </div>
      <div className="tt-play">
        <div className="tt-q-wrap">
          <div className={`tt-q${fb ? (fb.right ? " good" : " bad") : ""}`} key={L.i}>
            <QuestionLine q={q} typed={fb ? fb.typed : L.typed} good={fb && fb.right} />
          </div>
          {guided && !fb && (
            <div className="qt-guide">
              <FactTriangle top={q.dividend} a={q.divisor} b={q.ans} ask small />
              {L.hint ? (
                <span className="qt-hint-text">💡 {isSeal ? sealHint(q) : qw.line}</span>
              ) : (
                <button className="tt-link" onClick={() => A.showHint()}>💡 <Bi>Show me a hint</Bi></button>
              )}
            </div>
          )}
          {fb && !fb.right && (
            <div className="tt-fix">
              <div className="tt-fix-ans">{answerText(q)}</div>
              <div className="tt-fix-how">💡 {qw.line}</div>
              <button className="tt-btn tt-go small" autoFocus onClick={() => A.nextItem()}><Bi>Next</Bi> ›</button>
            </div>
          )}
        </div>
        <MiniPad onDigit={(d) => A.press(d)} onBack={() => A.back()} onEnter={() => A.submit()} />
      </div>
    </div>
  );
}

// We-do hint for the Seal: point back to the times-table fact without giving
// the answer away — say the first two multiples and let the student finish.
function sealHint(q) {
  const d = q.divisor;
  const start = q.ans > 2 ? `${d}, ${d * 2}, …` : `${d}, …`;
  return `${d} × ? = ${q.dividend}. Say your ${d}s until you reach ${q.dividend}: ${start}`;
}

function LessonDone() {
  const L = useQuotientLesson();
  const A = useQuotientLesson.getState();
  const isSeal = L.open === "seal";
  const scroll = SCROLL[L.open];
  return (
    <div className="qt-lesson-done">
      <span className="tt-res-medal">{isSeal ? "➗" : "📜"}</span>
      <div>
        <span className="tt-res-n">{isSeal ? <Bi>The Seal is unlocked!</Bi> : <Bi>Scroll learnt!</Bi>}</span>
        {isSeal && L.baseline && <span className="tt-res-sub">{L.baseline.right}/{L.baseline.of} <Bi>right on your own</Bi></span>}
        {L.coins ? <span className="tt-res-sub">🪙 +{L.coins}</span> : null}
        {isSeal && <p className="qt-lesson-next"><Bi>Station 1 — Divide by 10 — is open. Win a bronze on each station to open the next.</Bi></p>}
      </div>
      <div className="tt-buttons">
        {isSeal ? (
          <button className="tt-btn tt-go" autoFocus onClick={() => { A.close(); useQuotient.getState().start("d10"); }}>⏱️ <Bi>Go to station 1</Bi></button>
        ) : (
          <button className="tt-btn tt-go" autoFocus onClick={() => { A.close(); useQuotientUI.getState().openScrolls(); }}>📜 <Bi>More scrolls</Bi></button>
        )}
        {scroll && <button className="tt-btn tt-practise" onClick={() => { A.close(); const st = stationOf(`d${FAMILY[scroll.family].tables[0]}`); useQuotient.getState().start(st ? st.key : undefined); }}>🏺 <Bi>To the stations</Bi></button>}
        <button className="tt-btn tt-done" onClick={() => A.close()}><Bi>Done</Bi></button>
      </div>
    </div>
  );
}

export function QuotientLessonPanel() {
  const open = useQuotientLesson((s) => s.open);
  const phase = useQuotientLesson((s) => s.phase);
  const slide = useQuotientLesson((s) => s.slide);
  const A = useQuotientLesson.getState();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      const s = useQuotientLesson.getState();
      if (e.key === "Escape") { e.preventDefault(); s.close(); return; }
      if (s.phase === "learn") {
        if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); s.nextSlide(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); s.prevSlide(); }
        return;
      }
      if (s.phase === "wedo" || s.phase === "youdo") {
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); s.press(e.key); return; }
        if (e.key === "Backspace") { e.preventDefault(); s.back(); return; }
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (s.feedback) s.nextItem(); else s.submit(); }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);
  if (!open) return null;
  const lesson = open === "seal" ? SEAL_LESSON : SCROLL[open];
  if (!lesson) return null;
  const sl = lesson.slides[slide];
  const fam = lesson.family ? FAMILY[lesson.family] : null;
  return (
    <div className="farm-challenge-panel snow-dock tt-panel qt-panel">
      <div className="farm-challenge-card tt-card qt-lesson" style={{ "--fam": fam ? fam.color : "#7b2d8e" }}>
        <button className="tt-close" aria-label="Close" title="Close" onClick={(e) => { e.currentTarget.blur(); A.close(); }}>✕</button>
        <div className="tt-head">
          <HostFace host={lesson.host} size={50} />
          <div className="tt-head-text">
            <span className="tt-kicker">{lesson.host} · <Bi en={lesson.title}>{lesson.title}</Bi>{phase === "learn" ? ` · ${slide + 1}/${lesson.slides.length}` : ""}</span>
            <span className="tt-title">{phase === "learn" ? <Bi en={sl.title}>{sl.title}</Bi> : phase === "done" ? <Bi>Well done!</Bi> : <Bi en={lesson.title}>{lesson.title}</Bi>}</span>
          </div>
        </div>
        {phase === "learn" && (
          <div className="qt-slide" key={slide}>
            <div className="qt-slide-visual"><TeachVisual v={sl.visual} /></div>
            <div className="qt-slide-text">
              {sl.lines.map((l) => <p key={l}><Bi en={l}>{l}</Bi></p>)}
            </div>
          </div>
        )}
        {phase === "learn" && (
          <div className="qt-slide-nav">
            <div className="qt-dots">{lesson.slides.map((_, i) => <i key={i} className={i === slide ? "on" : i < slide ? "done" : ""} />)}</div>
            <div className="tt-buttons">
              <button className="tt-btn tt-done" disabled={slide === 0} onClick={() => A.prevSlide()}>‹ <Bi>Back</Bi></button>
              <button className="tt-btn tt-go" autoFocus onClick={(e) => { e.currentTarget.blur(); A.nextSlide(); }}>
                {slide + 1 < lesson.slides.length ? <><Bi>Next</Bi> ›</> : <><Bi>Let's try it</Bi> ›</>}
              </button>
            </div>
          </div>
        )}
        {(phase === "wedo" || phase === "youdo") && <LessonItem />}
        {phase === "done" && <LessonDone />}
      </div>
    </div>
  );
}
