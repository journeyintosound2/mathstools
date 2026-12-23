/* =====================================================================
   ANGLE CHASE — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/angle-chase-quiz/parts/*.js + the engine of the teaching
   tool Angle Chase: Points, Parallel Lines and Reasons, wrapped in a
   factory (ENG.ach) by tools/angle-chase-quiz/build.py. Fix the engine
   in the tool, then re-run build.py.

   Four pages, one engine (window.ACQ.scope): Naming and Angles at a
   Point (na) · Parallel Lines (pl) · Reason It Out (rs) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions, Stage 4, MA4-ANG-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. The figure is always on the board, large. Before checking, each
   step shows where to look (the half turn, the slide, the two angles a
   fact connects), but the angle reads "?" and the reason isn't named;
   after checking the whole story unlocks. Sweet and Mild: the steps are
   there to press. Medium: on request (recorded). Spicy: only after
   checking.

   A REASON FOR EVERY STEP, AT EVERY LEVEL (Jeff, 24 Dec 2026), marked
   separately from the angle, as in the circle quizzes: two reasons to
   choose from at Sweet, three at Mild, four from Medium. The score out of
   ten counts the answers; the reasons have a score of their own, sorted
   by reason, on the certificate and in the teacher's results. A reason
   that would also be right is never offered as a wrong one.

   CAN IT BE FOUND? From Mild on, a question on parallel lines has a
   second way to answer: "x can't be found". Sometimes nothing on the
   figure says that the lines are parallel, so students have to look for
   the arrowheads every time.

   EQUATIONS (Jeff, 24 Dec 2026): only at Spicy, only in Reason It Out
   (and Mixed): the equation and its reason first, then x, then the angle.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"angle-chase-mixed-student-quiz", title:"Angles: Mixed", short:"Mixed", mastery:"angle-chase-mixed" }, window.ACQ || {});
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
   HIDING THE ANSWER — the tool passes every value it works out (v:key)
   through HIDE. Until the question is checked a value the student is
   asked for reads "?" (or keeps its letter, x), whatever step the model
   is on. The step words are replaced in loadModel: a question to think
   about before checking, the tool's own words after.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(k.startsWith("v:") && it.maskV && it.maskV[k.slice(2)] != null) return it.maskV[k.slice(2)];
  return s;
}
/* how a question changes the tool's picture while it is open (it.scn): skip: sprites left off, by the start of their keys;
   say: a label's words changed; col: a sprite's look changed. it.scn2: the same, once the question is checked */
function sceneFor(sp){
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  /* plain: sizes alone, without the order they were found in or their letter (a worksheet's key) */
  if(o.plain) out = out.map(s => s.t === "tx" && typeof s.h === "string" && /°$/.test(s.h) ? Object.assign({}, s, { h:s.h.replace(/^\[p\].\[\/\]\u2009/, "").replace(/^[a-z] = /, "") }) : s);
  if(o.col) out.forEach(s => { if(o.col[s.k]) Object.assign(s, o.col[s.k]); });
  return out;
}
/* is the question still open? (the numbers on the angles to choose from stay until it is checked) */
const openQ = () => !!(MQ && !MQ.settled);
const HOOK = { $:id => document.getElementById(id), hide:hideFor, scene:sceneFor, open:openQ, redraw:() => { if(typeof paintModel === "function") paintModel(); } };


