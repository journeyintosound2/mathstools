/* =====================================================================
   VARIATION AND RATES OF CHANGE B (PATH): RATES OF CHANGE — STUDENT
   QUIZZES (2026-12-26)                    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/rates-quiz/parts/*.js, the card, the marking, the form
   and the moving grid of the Direct and Inverse Variation family, and the
   engine of the teaching tool How Is It Changing? (ENG.hc), cut and
   wrapped by engines.py. Fix the engine in its tool (or in tools/relate),
   then re-run tools/rates-quiz/build.py.

   Three pages, one engine (window.ROC.scope): How Is It Changing? (hc) ·
   Draw the Change (dc) · Variation and Rates of Change: Mixed (mix). Each
   runs Sweet to Spicy, ten questions. Stage 5 (Path): MA5-RAT-P-02, and in
   Mixed MA5-RAT-P-01 too.

   Two questions make the name. Which way does it go: up or down? What do
   its steps do: get bigger, get smaller, or stay the same? "Rate" means
   the size of the step, as in NESA's "increasing at a decreasing rate".

   At Sweet and Mild the steps are drawn beside the graph. From Medium the
   graph stands alone, and the steps come on request (recorded); at Spicy
   they come only after checking (Jeff, 26 Dec 2026).

   A curve that is drawn is marked on three things only: where it starts,
   which way it goes, and where it is steepest (Jeff, 25 and 26 Dec 2026).
   When the words say where it ends (the ground, zero), that is looked at too.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"hc", tool:"rates-how-is-it-changing-student-quiz", title:"How Is It Changing?", short:"How Is It Changing?", mastery:"rates-how-is-it-changing" }, window.ROC || {});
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

/* @SHARED@ (the worksheets' banks start here) */
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — mostly the model stops before the step that gives
   the answer. Where a picture would show it anyway, the question changes
   the picture while it is open (it.scn): skip: parts left off, by the
   start of their keys; say: a label's words changed.
   ===================================================================== */
function sceneFor(sp){
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out = out.map(s => o.col[s.k] ? Object.assign({}, s, o.col[s.k]) : s);
  return out;
}
/* the tools' page has buttons, menus and boxes that aren't here: they get a stand-in that does nothing */
const STUB = (() => { const f = function(){ return P; }; const P = new Proxy(f, { get:(t, k) => k === Symbol.toPrimitive ? () => "" : k === "value" || k === "textContent" ? "" : k === "querySelectorAll" ? () => [] : P, set:() => true, apply:() => P }); return P; })();
/* what every teaching tool is told before one of its questions is loaded: no predictions (nothing on the board waits for a class), and nothing that goes further */
const SETQ = { pred:false, pre:false, real:false, what:true, tryi:false, form:"frac", lvl:"b" };
