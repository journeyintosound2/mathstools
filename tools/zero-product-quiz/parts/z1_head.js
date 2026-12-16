/* =====================================================================
   ZERO PRODUCT: QUADRATIC EQUATIONS — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/zero-product-quiz/parts/*.js + the teaching tool's maths, steps,
   plane, area model and working (tools/tool-shell/src/zero-product.html), joined
   by tools/zero-product-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.ZPQ.scope): Zero Product and Monic (MA5-EQU-P-01)
   · Non-monic · Choose a Method (MA5-EQU-P-02) · Mixed (4 + 3 + 3). Each runs
   Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the right is
   THE MODEL: the tool's own board for that question, with three views — The area
   model, The graph and The working — and Show me ▸ / ◀. Before checking it stops
   short of the answer (the graph, which would show where it meets the x-axis, is
   locked); after checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded). Spicy: none.

   Answers: every answer of an equation in one box ("−5 or 2", "3/2 or −4", "±3",
   "(−3 ± √17)/4", "No answer"), one number, two numbers (any order), a factorised
   expression typed ("(x + 2)(x − 5)"), an equation with given answers, a choice,
   yes/no. Only the FIRST check scores; an empty or unreadable check, or a nudge (the
   wrong form: a decimal where exact was asked, equal but not factorised), is free;
   Next on an unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"zero-product-mixed-student-quiz", title:"Zero Product: Mixed", short:"Mixed", mastery:"zero-product-mixed" }, window.ZPQ || {});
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
const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* the model's state: the shape the teaching tool's board expects. "Numbers first" and "try some values" are off in the
   quiz (the model starts at the area model and its factors); the quick test b² − 4ac is on (it decides the method). */
const S = { step:1, pr:1, tw:null, q:null, test:null, speed:1, door:"best", settle:0,
  set:{ tab:1, kinds:{ 1:"mix", 2:"mix", 3:"mix", 4:"mix" }, nums:false, tryv:false, chk:true, disc:true, many:false, area:true, graph:true } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS, PLANE, AREA MODEL AND WORKING (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

