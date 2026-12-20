/* =====================================================================
   PROPERTIES OF GEOMETRICAL FIGURES B — STUDENT QUIZZES (2026-12-20)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/geo-b-quiz/parts/*.js + pics.js + the teaching tools'
   engines (Enough to Be Sure, Same Shape, Any Size's Areas and volumes
   tab, All the Way Round), each wrapped in a factory of its own by
   tools/geo-b-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. Each page loads only the engines it needs.

   Five pages, one engine (window.GBQ.scope): Congruent Triangles ·
   Similar Triangles · Areas and Volumes of Similar Figures · Angles in
   Polygons · Mixed (all four in turn). Each runs Sweet to Spicy, ten
   questions, Stage 5 Path, MA5-GEO-P-01 (Properties of geometrical
   figures B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking it stops short of the answer;
   after checking it unlocks, and a wrong first answer plays it to the
   end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model at all.

   Answers: a choice, a number (a length, an angle, a scale factor as a
   fraction), the corners of a congruence or similarity statement in
   order (△ABC ≡ △QRP), and for a chain of reasoning one angle and one
   reason (chosen from the tool's bank of NSW reasons) for every step.
   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"geo-b-mixed-student-quiz", title:"Geometrical Figures B: Mixed", short:"Mixed", mastery:"geo-b-mixed" }, window.GBQ || {});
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
   HIDING THE ANSWER — the tools pass their values (v:…) and their step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value it would show early is masked (it.mask, it.maskV),
   and any step words that would say it have it replaced by "?"
   (it.hideNums). The steps a quiz keeps but doesn't hand to the student
   (drag the pencils round) lose those words here.
   ===================================================================== */
const TIPFIX = { arcs:s => s.replace(/\s*Drag (each|the) pencil round\./g, "") };
function hideFor(k, s){
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  if(kind === "tip" && TIPFIX[id] && typeof s === "string") s = TIPFIX[id](s);
  const it = MQ; if(!it || it.settled) return s;
  const m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "tip" && it.tipSwap && typeof s === "string") it.tipSwap.forEach(([a, b]) => { s = s.split(a).join(b); });
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout|\\bmake|\\bso)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };
