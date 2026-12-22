/* =====================================================================
   PROPERTIES OF GEOMETRICAL FIGURES C — STUDENT QUIZZES (2026-12-21)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/geo-c-quiz/parts/*.js + the teaching tools' engines
   (Prove It; Definitions, Properties and Tests), each wrapped in a
   factory of its own by tools/geo-c-quiz/build.py. The cut takes each
   tool's proof builder with it (the bank of lines, tapping the figure,
   the checker), so a proof is written here exactly as in the tool. Fix
   an engine in its tool, then re-run build.py. Each page loads only the
   engines it needs.

   Four pages, one engine (window.GCQ.scope): Congruence and Similarity
   Proofs · Properties of Triangles and Quadrilaterals · Tests for
   Quadrilaterals · Mixed (all three in turn). Each runs Sweet to Spicy,
   ten questions, Stage 5 Path, MA5-GEO-P-02 (Properties of geometrical
   figures C).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀ and the proof as it builds. Before checking it
   stops short of the answer; after checking it unlocks, and a wrong
   first answer plays it to the end. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: no model. Where the answer IS
   the board (write the proof by tapping the figure; drag the shape to
   try to break a test) the board is there at every level, as the place
   to work, and its steps unlock only after checking.

   Answers: a choice, a statement in matching order (△ABC ≡ △[ ][ ][ ]),
   a chain of reasoning (one angle and one reason for every step), and a
   proof: the lines chosen from a bank (Sweet, Mild) or written by
   tapping the figure (Medium, Spicy), then the last line. A proof is
   read as written by the tool's own checker: any valid proof is right.
   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"geo-c-mixed-student-quiz", title:"Geometrical Figures C: Mixed", short:"Mixed", mastery:"geo-c-mixed" }, window.GCQ || {});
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

/* @STUBS@ — what the tools' side panel and page would be: plain elements nobody sees */
const STUB = {};
function stubEl(k, id){
  const key = k + ":" + id;
  if(!STUB[key]){
    const el = typeof document !== "undefined" ? (id === "board" ? document.createElementNS("http://www.w3.org/2000/svg", "svg") : document.createElement("div")) : null;
    if(el && id === "app") el.dataset.fsz = "s";
    STUB[key] = el;
  }
  return STUB[key];
}
/* @HIDE@ =================================================================
   HIDING THE ANSWER — the tools pass their step words (tip:…) and the
   live name of a dragged shape (v:stat) through HIDE. The model stops
   before the step that gives the answer; anything it would show early
   is masked (it.mask), and step words that would say it have it
   replaced (it.tipSwap).
   ===================================================================== */
function hideFor(k, s){
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  const it = MQ; if(!it) return s;
  if(it.settled) return it.always && it.always[k] != null ? it.always[k] : s;
  const m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(it.always && it.always[k] != null) return it.always[k];
  if(kind === "tip" && it.tipSwap && typeof s === "string") it.tipSwap.forEach(([a, b]) => { s = s.split(a).join(b); });
  return s;
}
/* @HOOKS@ — each engine draws on its own board and its own overlay; its side panel is a stub */
const HOOKS = {};
["prv", "dpt"].forEach(k => {
  HOOKS[k] = {
    $:id => (id === "boardWrap" ? $("boardWrap") : (id === "board" || id === "bOv" || id === "bStat" || id === "bldHost") ? $(id + "-" + k) : null) || stubEl(k, id),
    hide:hideFor,
    redraw:() => { if(typeof engineRedraw === "function") engineRedraw(k); }
  };
});

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
