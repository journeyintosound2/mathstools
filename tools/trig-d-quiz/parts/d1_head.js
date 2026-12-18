/* =====================================================================
   TRIGONOMETRY D — STUDENT QUIZZES (2026-12-18)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/trig-d-quiz/parts/*.js + pics.js + two teaching tools'
   engines (tools/tool-shell/src/one-ratio-two-angles.html and
   any-triangle.html), each wrapped in a factory of its own by
   tools/trig-d-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. (Unit Circle Applications is not read: its code is left as
   it was.)

   Four pages, one engine (window.TDQ.scope): The Unit Circle and Graphs ·
   Exact Values · Trigonometric Equations · Mixed (the three in turn).
   Each runs Sweet to Spicy, ten questions, MA5-TRG-P-02 (Path).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: One Ratio, Two Angles' board for that question
   (the special triangle, the stick and its quadrant, the reflection, the
   line cutting the circle and the graph) or Any Triangle's gate for the
   ambiguous case, with Show me ▸ / ◀. Before checking it stops short of
   the answer and its answer values read "?"; after checking it unlocks,
   and a wrong first answer plays it to the end. Sweet and Mild: beside
   the question. Medium: on request (recorded). Spicy: none.

   Answers (Jeff, 18 Dec 2026): exact values are CHOSEN FROM CARDS at
   Sweet and Mild (0, ½, 1/√2, √3/2, 1, 1/√3, √3, undefined; at Mild the
   sign as well) and TYPED at Medium and Spicy (the Surds family's maths
   box with the √ key); an equation's solutions are CLICKED on the unit
   circle at Sweet and Mild (every multiple of 30° and 45° is a point) and
   TYPED as a list from Medium. Exact Values at Sweet keeps to 0°, 30°,
   45°, 60° and 90°. Also a choice, a number, an angle.
   Only the FIRST check scores; an empty or unfinished check, or a nudge
   (a decimal for an exact value, the calculator in radians, an angle
   outside 0° to 360°, not simplest form), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"trig-d-mixed-student-quiz", title:"Trigonometry D: Mixed", short:"Mixed", mastery:"trig-d-mixed", calc:true }, window.TDQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — the tool passes its values (v:…) and its step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value it would show early is masked "?" (it.maskV), and
   any step words that would say it have it replaced by "?" (it.hideNums).
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.filter(n => String(n).length > 1 && !["0°", "360°"].includes(String(n))).forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
/*@PICS@*/
const O = ENG.ort, AT = ENG.any;
const { exact, exVal, exSame, exOf, solveT, related, quadrant, isSpecial, inQuad, QUADS, QW, mod360, deg, vs, fx, calcShow, numKeys, sinD, cosD, tanD, asinD, acosD, atanD, FN, isInt, EXV, STEPS4, T4EX, CARDS } = O;
const FNS = ["sin", "cos", "tan"];
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const D = a => `${a < 0 ? MINUS + Math.abs(a) : a}°`;
/* maths as HTML: θ and x in italics, a fraction, a root (drawn: a tick and a bar) */
const IL = s => `<i class="mv">${s}</i>`;
const TH = IL("θ");
const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const RT = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const FC = { sin:"cOpp", cos:"cAdj", tan:"cTan" };
const FW = f => `<span class="${FC[f]}">${f}</span>`;
/* f θ written out: sin 150°, cos(−30°) */
const FA = (f, a) => `${FW(f)} ${a < 0 ? `(${D(a)})` : D(a)}`;
/* the quiz shows 1/√2 and 1/√3 (as the flip cards and the tool by default); √2/2 and √3/3 are accepted as the same number */
function exHQ(e){
  if(!e) return "?";
  if(e.k === "und") return `<span class="und">undefined</span>`;
  const b = { "0":"0", h:FR("1", "2"), r2:FR("1", RT("2")), r3h:FR(RT("3"), "2"), "1":"1", ir3:FR("1", RT("3")), r3:RT("3") }[e.k];
  return (e.sg < 0 ? MINUS : "") + b;
}
/* the same as plain words, for the model's step words (hideNums) and the screen reader */
const exTxt = e => !e ? "?" : e.k === "und" ? "undefined" : (e.sg < 0 ? "−" : "") + { "0":"0", h:"1/2", r2:"1/√2", r3h:"√3/2", "1":"1", ir3:"1/√3", r3:"√3" }[e.k];
const QWORD = q => ["on an axis", "the first quadrant", "the second quadrant", "the third quadrant", "the fourth quadrant"][q];
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
