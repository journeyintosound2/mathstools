/* =====================================================================
   DATA ANALYSIS A — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-quiz/parts/*.js + pics.js + the three teaching tools'
   engines (tools/tool-shell/src/standard-deviation.html,
   quartiles-box-plots.html, comparing-datasets.html), each wrapped in a
   factory of its own by tools/data-quiz/build.py. Fix an engine in its
   tool, then re-run build.py.

   Four pages, one engine (window.DQA.scope): Standard Deviation ·
   Quartiles and Box Plots · Comparing Datasets · Mixed (all three in
   turn). Each runs Sweet to Spicy, ten questions, MA5-DAT-C-01.

   The card on the left is ONE question and ONE answer, with the data as
   a picture (dot plot, box plots, column graph, stem-and-leaf plot) or a
   list. The panel on the right is THE MODEL: the teaching tool's own
   board for that question, with Show me ▸ / ◀. Before checking it stops
   short of the answer (and masks the value it would show), so the
   student finishes the thinking; after checking it unlocks, and a wrong
   first answer plays it to the end. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: no model at all.

   Answers: a number (to the decimal places asked; more decimals is a free
   nudge to round), two numbers, a choice (True / False / Can't tell is a
   choice of three), or a BOX PLOT drawn by dragging five handles (min,
   Q₁, median, Q₃, max) on a scale, with the arrow keys as well. Only the
   FIRST check scores; an empty or unreadable check, or a nudge, is free;
   Next on an unanswered question counts as wrong. A calculator in the
   top bar with a Statistics mode (the data in, n, x̄, σx and sx out, as
   on a real calculator). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-a-mixed-student-quiz", title:"Data Analysis A: Mixed", short:"Mixed", mastery:"data-a-mixed" }, window.DQA || {});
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
   HIDING THE ANSWER — each tool passes its values (v:…) and its step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value the board would show early is masked "?" (it.mask),
   and any step words that would say the answer have it replaced by "?"
   (it.hideNums: the answer written as the tool writes it).
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    /* only where the words GIVE it: after =, ≈, "is", "at" (a data value elsewhere in the sentence stays) */
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.]/g, "\\.").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor };
