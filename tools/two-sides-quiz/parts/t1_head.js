/* =====================================================================
   WHERE THE TWO SIDES MEET: SOLVING EQUATIONS WITH GRAPHS — STUDENT QUIZZES (2026-12-15)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/two-sides-quiz/parts/*.js + the teaching tool's maths, sides
   as graphs, steps, plane and working (tools/tool-shell/src/where-the-two-
   sides-meet.html), joined by tools/two-sides-quiz/build.py. Fix the engine in
   the tool, then re-run build.py so the quiz draws exactly what the class saw.

   Three pages, one engine (window.TSQ.scope): Solve by Graphing · Squares and
   Cubes · Mixed (5 + 5). Stage 5 Path, MA5-EQU-P-01 (cubic, monic quadratic,
   inequalities); the lines also MA5-EQU-C-01, the parabolas MA5-EQU-P-02 and
   MA5-NLI-C-01. Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the right
   is THE MODEL: the tool's own board for that question (or, where the board
   would give the answer away, a worked example with other numbers), with two
   views — The graph and The working — and Show me ▸ / ◀. Before checking it
   stops short of the answer; after checking it unlocks, and a wrong first
   answer plays it to the end. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: no model at all.

   Answers: one number (exact, fractions allowed), every answer of an equation
   in one box ("3 or −3", "±3", "2 ± √5", "∛10", "No solution"), an inequality
   (a sign and a number), a choice (some as number lines), yes/no, a point
   clicked on the graph. Only the FIRST check scores; an empty or unreadable
   check, or a nudge (the wrong form: a decimal where exact was asked, not
   rounded to 2 places), is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"two-sides-mixed-student-quiz", title:"Where the Two Sides Meet: Mixed", short:"Mixed", mastery:"two-sides-mixed" }, window.TSQ || {});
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
  set:{ tab:1, kinds:{ 1:"mix", 2:"mix", 3:"mix", 4:"mix" }, ans:"pos", chk:true, tryv:true, moves:true, cases:true, disc:false } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, SIDES AS GRAPHS, STEPS, PLANE AND WORKING (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

