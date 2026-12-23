/* =====================================================================
   AREA OF A CIRCLE  ·  UNIT CONVERSION — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/measurement-quiz/parts/*.js + the geometry of the
   teaching tool Area of a Circle and the units and exact arithmetic of
   the teaching tool Unit Conversion, Double Number Line, cut out of them
   by tools/measurement-quiz/build.py. Fix those in the tools, then re-run
   build.py.

   Two pages, one engine (window.MSQ.scope): Area of a Circle (ca) and
   Unit Conversion (cv). Each runs Sweet to Spicy, ten questions, Stage 4.
   MA4-ARE-C-01 · MA4-LEN-C-01, MA4-RAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL for that question, with Show me ▸ / ◀. Before checking, every
   number the model works out reads "?" (so it shows how, not how much)
   and it stops before the answer; after checking it all unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model until the
   question is checked.

   Jeff (23 Dec 2026): Unit Conversion has units of area at Spicy only
   (a square metre is 100 × 100 square centimetres). Area of a Circle
   answers are decimals, with some exact answers in terms of π at Spicy
   only.

   Answers: a number, a choice, a unit for each thing, or an amount put on
   the number line by clicking a mark. The questions ask students to APPLY
   what the teaching tools show. The calculator is always there. Only the
   FIRST check scores; an empty or unreadable check, or a nudge (not
   rounded yet, 3.14 used for π), is free; Next on an unanswered question
   counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"ca", tool:"area-of-a-circle-student-quiz", title:"Area of a Circle", short:"Area of a Circle", mastery:"area-of-a-circle" }, window.MSQ || {});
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
  const it = MQ; if(!it) return s;
  /* the words of a step, and what the board asks: a question can say them in its own way, before and after it is checked */
  if(k.startsWith("tip:")){ const id = k.slice(4); const z = it.tips && it.tips[id]; return z == null ? s : typeof z === "function" ? z(!!it.settled, s) : z; }
  if(k.startsWith("ask:")){ if(it.asks && it.asks[k.slice(4)] != null) return typeof it.asks[k.slice(4)] === "function" ? it.asks[k.slice(4)]() : it.asks[k.slice(4)]; return s; }
  if(it.settled || !k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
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

const ENG = {};
/* an exact area, a + bπ, as it is written: 25π, 64 − 16π, 4.5π */
function exT(e){ const a = Math.round(e.a * 1e6) / 1e6, b = Math.round(e.b * 1e6) / 1e6, p = Math.abs(b) < 1e-9 ? "" : (Math.abs(b) === 1 ? "" : DR.vs(Math.abs(b))) + "π"; if(!p) return DR.vs(a); if(Math.abs(a) < 1e-9) return (b < 0 ? "−" : "") + p; return DR.vs(a) + (b < 0 ? " − " : " + ") + p; }
