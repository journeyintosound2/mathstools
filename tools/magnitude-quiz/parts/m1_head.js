/* =====================================================================
   NUMBERS OF ANY MAGNITUDE — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/magnitude-quiz/parts/*.js + the three teaching tools'
   engines (tools/tool-shell/src/scientific-notation.html,
   rounding-significant-figures.html, absolute-percentage-error.html),
   each wrapped in a factory of its own by tools/magnitude-quiz/build.py.
   Fix an engine in its tool, then re-run build.py.

   Four pages, one engine (window.NMQ.scope): Scientific Notation · Rounding
   and Significant Figures · Absolute and Percentage Error · Mixed (all
   three in turn). Each runs Sweet to Spicy, ten questions, MA5-MAG-C-01.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking it stops short of the answer, so
   the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: a number (exact; the written form matters when the question
   asks for decimal places or significant figures, so 10 for "9.97 to
   1 decimal place" is a free nudge to write 10.0), scientific notation
   in a maths box (× 10, then ^ goes up into the power), two numbers for
   the limits, or a choice. Only the FIRST check scores; an empty or
   unreadable check, or a nudge (equal but in the wrong form), is free;
   Next on an unanswered question counts as wrong. A calculator in the
   top bar (with × 10ⁿ). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"magnitude-mixed-student-quiz", title:"Numbers of Any Magnitude: Mixed", short:"Mixed", mastery:"magnitude-mixed" }, window.NMQ || {});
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
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — each tool passes its step words through HIDE.
   The model stops before the step that shows the answer; a mask is only
   needed where a step's words before the stop would say it.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor };

/* =====================================================================
   THE THREE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
