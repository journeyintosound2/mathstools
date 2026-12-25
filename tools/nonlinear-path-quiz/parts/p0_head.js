/* =====================================================================
   NON-LINEAR RELATIONSHIPS C (PATH) — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/nonlinear-path-quiz/parts/*.js, the card, the marking and
   the page of the linear family (tools/linear-quiz/parts), the form, the
   moving grid and the pictures on a grid of the non-linear, functions and
   Linear Path families, and the engines of the teaching tools Read It,
   Sketch It (ENG.rs) and Does It Fit? (ENG.df), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then re-run
   tools/nonlinear-path-quiz/build.py.

   Four pages, one engine (window.NLQ.scope): Sketch a Parabola (sk) ·
   Circles and Other Curves (cc) · Lines Meet Curves (mt) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions. Stage 5 (Path): MA5-NLI-P-01,
   dot points F2 to F5 and F9 to F19. (F1 and F6 to F8, graphs that move,
   are in the Moving Graphs quiz.)

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (25 Dec 2026): in a sketch, the curve goes through
   whatever points a student has placed, even wrong ones, so they can see
   the mistake for themselves. For a line and a curve, how many times they
   meet is asked and marked before any algebra, at every level. Any
   equation of the right curve is accepted, in any form.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"nonlinear-path-mixed-student-quiz", title:"Non-linear Path: Mixed", short:"Mixed", mastery:"nonlinear-path-mixed" }, window.NLQ || {});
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
const SETQ = { pred:false, what:true, tryi:false, form:"frac", lvl:"b" };
