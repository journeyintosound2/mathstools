/* =====================================================================
   SURDS: THE SQUARE — STUDENT QUIZZES (2026-12-13)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/surds-quiz/parts/*.js + the teaching tool's maths, steps
   and board (tools/tool-shell/src/surds.html), joined by
   tools/surds-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Five pages, one engine (window.SUQ.scope): Roots and simplify · Add and
   subtract · Multiply, divide and rationalise · Expand · Mixed (2 + 2 + 3
   + 3). Each runs Sweet to Spicy (Stage 5 Path, MA5-IND-P-02).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (the square
   on the grid, the square cut into equal squares, the rods on a number
   line, the rectangle of surd lengths, the area model of the brackets),
   with Show me ▸ / ◀. Before checking it stops short of the answer, so
   the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: a maths box (√ goes under the root, → comes back out; r is a
   shortcut for √), a fraction of two boxes for rationalising, whole
   numbers, multiple choice. Marking is EXACT: every answer is read into
   a sum of k√m over a whole number and compared term by term. Only the
   FIRST check scores; Check again lets them fix it; an empty or
   unreadable check, or a nudge (equal but not simplified, like surds not
   collected, a surd left on the bottom, not one root when one root was
   asked for) is free; Next on an unanswered question counts as wrong.
   Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"surds-mixed-student-quiz", title:"Surds: Mixed", short:"Mixed", mastery:"surds-mixed" }, window.SUQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, w) => n === 1 ? `one ${w}` : `${word(n)} ${w}s`;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", rep:"dot", why:true, check:true, dec:false, mis:false }
};
const genSet = () => ({});
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE.
   The model stops before any step that shows the answer; a mask is only
   needed where a step title before the stop would say it.
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/
