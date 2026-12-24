/* =====================================================================
   DATA AND GRAPHS — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-graphs-quiz/parts/*.js + the engines of the three
   Stage 4 data tools, each wrapped in a factory by build.py: What Kind of
   Data? (ENG.kd), Build the Graph (ENG.bg), What Does the Graph Say?
   (ENG.gs). Fix an engine in its tool, then re-run build.py.

   Four pages, one engine (window.DGQ.scope): What Kind of Data? (kd) ·
   Build the Graph (bg) · What Does the Graph Say? (gs) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions, Stage 4, MA4-DAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it never shows the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: only after checking.

   DRAW ON SCREEN (Jeff, 24 Dec 2026): in Build the Graph students drag
   the columns, fill the pictogram, place the dots and points, write the
   leaves and share out a bar or a circle (parts/c5_dz.js).

   A CHOICE AND ITS REASON (Jeff, 24 Dec 2026): when a question asks for a
   choice and a reason, or for true, false or can't tell and the evidence,
   the mark needs BOTH. The reasons and evidence are also counted on their
   own, on the certificate and in the teacher's results.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   or drawn is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-graphs-mixed-student-quiz", title:"Data and Graphs: Mixed", short:"Mixed", mastery:"data-graphs-mixed" }, window.DGQ || {});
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
  const o = MQ && (MQ.m0 || MQ.m1 ? (typeof MM !== "undefined" && MM && MM.scn) || (MQ.settled ? MQ.scn2 : MQ.scn) : MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out.forEach(s => { if(o.col[s.k]) Object.assign(s, o.col[s.k]); });
  return out;
}
/* does this step of the tool need its list of data beside the graph? */
const needData = () => { const q = ENG.bg && ENG.bg.S.q; return !!q && ["dot", "stem", "cls", "each"].includes(q.kind); };
const HOOK = { $:id => document.getElementById(id), hide:hideFor, scene:sceneFor, data:needData, redraw:() => { if(typeof paintModel === "function") paintModel(); } };


