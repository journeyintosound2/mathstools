/* =====================================================================
   TRIANGLES AND QUADRILATERALS — STUDENT QUIZZES (2026-12-27)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/figures-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines
   of the teaching tools Where Can C Go? (ENG.wc), Is a Square a
   Rectangle? (ENG.sq) and Must It Be? (ENG.mb), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then
   re-run tools/figures-quiz/build.py.

   Four pages, one engine (window.TQQ.scope): Triangles (tr) ·
   Quadrilaterals (qu) · Find It and Say Why (fd) · Mixed (mix), which is
   the whole outcome. Each runs Sweet to Spicy, ten questions. Stage 4:
   MA4-GEO-C-01.

   A SIZE AND ITS REASON ARE ONE ANSWER (Jeff, 27 Dec): the question is
   right when both are right, and each part says how it went. A reason is
   always chosen, never typed.

   Some answers are MADE: click a side or an angle, put the marks on, or
   pull a corner on a grid of dots. Any right answer is right: it is
   tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question. Before checking
   it stops short of the answer; after checking the whole story unlocks.
   Sweet and Mild: beside the question. Medium: the figure alone, and the
   steps on request (recorded). Spicy: the steps only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, clicked
   or pulled is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"triangles-and-quadrilaterals-mixed-student-quiz", title:"Triangles and Quadrilaterals: Mixed", short:"Mixed", mastery:"triangles-and-quadrilaterals-mixed" }, window.TQQ || {});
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
/* the first letter of a sentence, but never x (x = 45°) */
const upX = c => c === "x" ? c : c.toUpperCase();
/* what every teaching tool is told before one of its questions is loaded */
const SETQ = { what:false, tem:false, lev:"mix" };
