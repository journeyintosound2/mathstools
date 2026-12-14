/* =====================================================================
   TWO LINES, ONE POINT: SIMULTANEOUS EQUATIONS — STUDENT QUIZZES (2026-12-14)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/two-lines-quiz/parts/*.js + the teaching tool's maths, two-
   letter layer, steps, plane and working (tools/tool-shell/src/two-lines-
   one-point.html), joined by tools/two-lines-quiz/build.py. Fix the engine
   in the tool, then re-run build.py so the quiz draws exactly what the class saw.

   Five pages, one engine (window.TLQ.scope): Graphically · Substitution ·
   Elimination · Word problems · Mixed (2 + 3 + 3 + 2). Stage 5 Path,
   MA5-EQU-P-02 (graphing also MA5-LIN-C-01). Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question, with two
   views — The graph (the plane, the receipts as bars) and The working
   (= under =, each move under both sides) — and Show me ▸ / ◀. Before
   checking it stops short of the answer; for an algebra question the graph
   stays shut until then, because the crossing would give the answer away.
   After checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: a pair (x = □, y = □; exact, fractions allowed), one number,
   multiple choice, yes/no, a point clicked on a small plane, an equation in
   x and y typed (marked as the same line: any equivalent form, with a nudge
   when a letter should be the subject). Only the FIRST check scores; an
   empty or unreadable check, or a nudge, is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"two-lines-mixed-student-quiz", title:"Two Lines, One Point: Mixed", short:"Mixed", mastery:"two-lines-mixed" }, window.TLQ || {});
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
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = { step:1, pr:1, tw:null, q:null, test:null, speed:1,
  set:{ tab:3, kinds:{ 1:"sum", 2:"mix", 3:"mix", 4:"rec", 5:"mix" }, ans:"pos", chk:true, graph:true, paths:false, why:true } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, TWO LETTERS, STEPS, PLANE AND WORKING (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/
