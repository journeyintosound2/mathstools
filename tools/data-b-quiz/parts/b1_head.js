/* =====================================================================
   DATA ANALYSIS B — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-b-quiz/parts/*.js + pics.js + the teaching tool's
   engine (tools/tool-shell/src/two-variables.html), wrapped in a factory
   of its own by tools/data-b-quiz/build.py. Fix the engine in the tool,
   then re-run build.py.

   Four pages, one engine (window.DQB.scope): Variables and Cause ·
   Scatter Plots and Lines of Best Fit · Describe and Predict · Mixed
   (all three in turn). Each runs Sweet to Spicy, ten questions,
   MA5-DAT-C-02.

   The card on the left is ONE question and ONE answer, with the data as
   a scatter plot or a table. The panel on the right is THE MODEL: the
   teaching tool's own board for that question, with Show me ▸ / ◀.
   Before checking it stops short of the answer, so the student finishes
   the thinking; after checking it unlocks, and a wrong first answer
   plays it to the end. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: no model at all.

   Answers: a choice (sometimes of pictures), a number (a reading from a
   line is right within the grid's small step), a sentence with gaps to
   choose, PLOT the pairs (click the grid), DRAW a line of best fit (two
   handles, marked generously: balanced above and below, the right
   slope, through the middle), or PICK a point (the outlier). Only the
   FIRST check scores; an empty or unfinished check, or a nudge, is
   free; Next on an unanswered question counts as wrong. Nothing typed or
   drawn is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-b-mixed-student-quiz", title:"Data Analysis B: Mixed", short:"Mixed", mastery:"data-b-mixed" }, window.DQB || {});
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
const HOOK = { $:id => document.getElementById(id), hide:hideFor, noGrow:true, redraw:() => { if(typeof paintModel === "function") paintModel(); } };
