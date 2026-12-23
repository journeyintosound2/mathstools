/* =====================================================================
   CHORDS AND ANGLES IN CIRCLES — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/circle-a-quiz/parts/*.js + the teaching tools' engines
   (Find the Centre: Chords of a Circle; Follow the Arc: Angles in
   Circles), each wrapped in a factory of its own by
   tools/circle-a-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. Each page loads only the engines it needs.

   Four pages, one engine (window.CAQ.scope): Chords and the Centre ·
   Angles on an Arc · Cyclic Quadrilaterals · Mixed (all three in turn).
   Each runs Sweet to Spicy, ten questions, Stage 5 Path, MA5-CIR-P-01.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, each step lights up the arc or
   the triangle to look at, but its angle reads "?" and its reason isn't
   named; after checking the whole story unlocks. The figure is always on
   the board, large. Sweet and Mild: the steps are there to press.
   Medium: on request (recorded). Spicy: only after checking.

   THE ANSWER AND THE REASON ARE MARKED SEPARATELY (Jeff, 23 Dec 2026).
   Almost every question asks for a value and the reason for it, at every
   level: two reasons to choose from at Sweet, three at Mild, four from
   Medium. The score out of ten counts the answers; the reasons have a
   score of their own, sorted by theorem, on the certificate and in the
   teacher's results. So a class that knows the angle but not the theorem
   shows up as just that.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"circles-chords-and-angles-mixed-student-quiz", title:"Chords and Angles in Circles: Mixed", short:"Mixed", mastery:"circles-chords-and-angles-mixed" }, window.CAQ || {});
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
   HIDING THE ANSWER — the tools pass every value on the board (v:key)
   through HIDE. Until the question is checked, a value the student is
   asked for reads "?" (or keeps its letter, x), whatever step the model
   is on. The step words are replaced in loadModel: a question to think
   about before checking, the tool's own words after.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(k.startsWith("v:") && it.maskV && it.maskV[k.slice(2)] != null) return it.maskV[k.slice(2)];
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

