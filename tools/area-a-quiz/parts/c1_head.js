/* =====================================================================
   AREA AND SURFACE AREA A — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/area-a-quiz/parts/*.js + pics.js + the teaching tools'
   engines (Cut It Up, Open It Out, Unroll It), each wrapped in a factory
   of its own by tools/area-a-quiz/build.py. Fix an engine in its tool,
   then re-run build.py. Each page loads only the engines it needs.

   Four pages, one engine (window.AAQ.scope): Composite Areas · Nets and
   Prisms · Cylinders and Composite Solids · Mixed (all three in turn).
   Each runs Sweet to Spicy, ten questions, Stage 5 Core, MA5-ARE-C-01
   (Area and surface area A).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model.

   Some answers are made ON THE BOARD, at every level: cut a shape along
   the lines you choose (then find its area), drag a face of a diagram
   until it is a net (Check folds it up), click the faces that aren't
   needed.

   Answers: a number (whole, or to 1 or 2 decimal places), an exact area
   in terms of π (36π, 48 + 33π, with a π key beside the box: Medium and
   Spicy, mixed with decimals), a choice, or work on the board. The
   questions ask students to APPLY the formulas; the teaching tools show
   why they work (Jeff, 23 Dec 2026). The calculator is always there.
   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (not rounded yet, a decimal where the exact answer was asked, 3.14
   used for π), is free; Next on an unanswered question counts as wrong.
   Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"area-a-mixed-student-quiz", title:"Area and Surface Area: Mixed", short:"Mixed", mastery:"area-a-mixed" }, window.AAQ || {});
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
   HIDING THE ANSWER — the tools pass every value they work out (v:…)
   through HIDE. Until the question is checked a value reads "?" (the
   model shows how, with the numbers going in, and the student works them
   out), except the ones a question lets through (it.show) or changes
   (it.mask). The lengths and prices we are given never go through HIDE.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(!k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && ((it.eng === "uri" && it.mq.giv !== "d") || (it.eng === "ciu" && it.R && !it.R.M.diam))) return s;
  return "?";
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor,
  redraw:() => { if(typeof engineRedraw === "function") engineRedraw(); },
  wake:() => { if(typeof wake === "function") wake(); },
  keys:k => { Calc.play(k); },
  /* a tool's own listeners (cut, drag, click) only hear the board while that tool is on it and its step is live */
  on:(eng, id, type, fn) => { const el = document.getElementById(id); if(el) el.addEventListener(type, e => { if(typeof boardLive === "function" && boardLive(eng, id)) fn(e); }); }
};
