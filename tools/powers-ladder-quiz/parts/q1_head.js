/* =====================================================================
   THE POWERS LADDER — STUDENT QUIZZES (2026-12-13)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/powers-ladder-quiz/parts/*.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/powers-ladder.html), joined by
   tools/powers-ladder-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Three pages, one engine (window.PLQ.scope): Index form (the ground rung,
   negative indices with numbers, a number as a power, many bases, changing
   the base, which is bigger: Core, MA5-IND-C-01) · Fractional indices
   (between the rungs: roots, m over n, below the ground, surd form and
   index form: Path, MA5-IND-P-02) · Mixed (5 + 5). Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own ladder for that question, with
   Show me ▸ / ◀. Before checking it stops short of the answer (and on
   the many-ladders board the labels that would give it away are hidden),
   so the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: whole numbers, a value as a fraction (or a decimal) in two
   boxes, an index in a box up in the power (a whole number, or a small
   fraction of two boxes), a root drawn with a box for its index and one
   under it, and at Medium and Spicy a power typed in a maths box (^ goes
   up into the index, → comes back down). Marking is EXACT: values as
   fractions, powers and roots compared by the primes they are made of.
   Only the FIRST check scores; Check again lets them fix it; an empty or
   unreadable check, or a nudge (equal but not simplified, a fraction for
   a decimal, a different base from the one asked for) is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"powers-ladder-mixed-student-quiz", title:"Powers Ladder: Mixed", short:"Mixed", mastery:"powers-ladder-mixed" }, window.PLQ || {});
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
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, w) => n === 1 ? `one ${w}` : `${word(n)} ${w}s`;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const escH = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S4 = false;
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0, tv:0, ex:{},
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", bases:"std", deep:4, vals:"auto", letters:"mix", pos:true, miscon:false, law:false }
};
const genSet = () => ({ s4:false, bases:"std", deep:4, letters:"mix" });
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE.
   The model stops before any step that shows the answer; a mask is only
   needed where a step's words before the stop would say it.
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/
