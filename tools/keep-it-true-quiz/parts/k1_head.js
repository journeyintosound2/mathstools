/* =====================================================================
   KEEP IT TRUE: SOLVING EQUATIONS — STUDENT QUIZZES (2026-12-14)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/keep-it-true-quiz/parts/*.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/keep-it-true.html), joined by
   tools/keep-it-true-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Six pages, one engine (window.KITQ.scope): Choose the move · Clear the
   fractions · Words and formulas · Inequalities · Change the subject ·
   Mixed (2 from each). Each runs Sweet to Spicy (Stage 5, MA5-EQU-C-01;
   two fractions and long working MA5-EQU-P-02; inequalities MA5-EQU-P-01;
   changing the subject MA5-EQU-P-02).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (at Sweet the
   first moves on the double number line, then the working with each move
   under both sides; the fractions ringed and the LCD; the bar model of a
   story; a formula with its values), with Show me ▸ / ◀. Before checking it
   stops short of the answer, so the student finishes the thinking; after
   checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: numbers (whole, negative or a fraction like −7/2), a move typed
   like −4 or ÷3, a line of working in boxes or typed in full, multiple
   choice, an inequality (a sign button and a number), a graph drawn on a
   number line (the circle, open or closed, and the arrow), a formula typed
   (marked by its value at several sets of numbers). Marking is EXACT (fractions, never decimals). Only the FIRST check
   scores; Check again lets them fix it; an empty or unreadable check, or a
   nudge (right but not simplest, a decimal that isn't exact, a line that is
   still true but isn't the one this move gives) is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"keep-it-true-mixed-student-quiz", title:"Keep It True: Mixed", short:"Mixed", mastery:"keep-it-true-mixed" }, window.KITQ || {});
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
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, P:null, ch:{}, speed:1,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", ans:"pos", dnl:false, chk:true, paths:false, mis:false, why:true, build:true, twin:true }
};
const genSet = o => Object.assign({ ans:"pos" }, o || {});
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;
/* the tool keeps room at the foot of its board for the move chooser; the quiz has none */
function chooserRoom(){ return 0; }
/* an inequality's truth line shows the answer, so it waits until the question is checked;
   the build's undo arrows are the answer to "what first?", so they wait too */
function truthOn(){ return !MQ || MQ.settled || !!MQ.showTruth; }
function buildUndo(){ return !MQ || MQ.settled || !MQ.hideUndo; }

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
