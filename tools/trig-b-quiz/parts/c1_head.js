/* =====================================================================
   TRIGONOMETRY B — STUDENT QUIZZES (2026-12-17)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/trig-b-quiz/parts/*.js + pics.js + two teaching tools'
   engines (tools/tool-shell/src/look-up-look-down.html and
   which-way-bearings.html), each wrapped in a factory of its own by
   tools/trig-b-quiz/build.py. Fix an engine in its tool, then re-run
   build.py.

   Three pages, one engine (window.TBQ.scope): Elevation and Depression ·
   Bearings · Mixed (the two in turn). Each runs Sweet to Spicy, ten
   questions, MA5-TRG-C-02 (Core).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: a teaching tool's own board for that question (the
   sighting and its right triangle lifted out; the compass rose, the
   north lines and the journey), with Show me ▸ / ◀. Before checking it
   stops short of the answer and its answer figures read "?"; after
   checking it unlocks, and a wrong first answer plays it to the end.
   Questions that name or convert something show the same steps for
   ANOTHER example, so the model never answers them. Sweet and Mild:
   beside the question. Medium: on request (recorded). Spicy: none.

   Answers: a choice (words or pictures), a number, an angle in degrees
   and minutes (two boxes), a true bearing (drag the pointer on a compass
   rose, or type three digits) or a compass bearing (N or S, the angle,
   E or W). Only the FIRST check scores; an empty or unfinished check, or
   a nudge (calculator in radians, rounded too early, a bearing without
   its three digits), is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"trig-b-mixed-student-quiz", title:"Trigonometry B: Mixed", short:"Mixed", mastery:"trig-b-mixed" }, window.TBQ || {});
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
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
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
