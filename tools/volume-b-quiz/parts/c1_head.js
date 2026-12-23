/* =====================================================================
   VOLUME B — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/volume-b-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/volume-b-quiz/build.py:
   One Third (every page), and Slant Heights (Mixed only, for the surface
   areas of the same solids). Fix an engine in its tool, then re-run
   build.py.

   Three pages, one engine (window.VBQ.scope): Pyramids and Cones ·
   Spheres and Composite Solids · Mixed (both, with surface areas of the
   same solids, so students decide first: cover or fill?). Each runs
   Sweet to Spicy, ten questions, Stage 5 Path, MA5-VOL-P-01 (Volume B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   CHOOSE THE HEIGHT FIRST (Jeff, 23 Dec 2026): at Sweet and Mild a
   question on a pyramid or a cone with both heights marked starts on the
   board. Three lines are drawn on the solid; the student clicks the one
   the formula needs, the PERPENDICULAR height, and only then do the
   answer boxes open. (In the Area B quizzes it is the other one.) A wrong
   line is refused with its reason; after one wrong try "Show me" gives
   it. It never costs a mark, but how many were right first time is
   recorded (heights:n/m).

   The ladder: Sweet, the area of the base and the height are given; Mild,
   the area of the base first; Medium, the height from the slant height,
   spheres, answers in terms of π; Spicy, composite solids, back from a
   volume to a length, and recasting.

   Answers: a number (whole, or to 1 or 2 decimal places), an exact volume
   in terms of π (36π, 48 + 33π, 500π/3, with a π key beside the box:
   Medium and Spicy, mixed with decimals), a choice, or a card to sort
   (which formula for each piece; add or take away). The questions ask
   students to APPLY the formulas; the teaching tool shows why they work.
   The calculator is always there. Only the FIRST check scores; an empty
   or unreadable check, or a nudge (not rounded yet, a decimal where the
   exact answer was asked, 3.14 used for π), is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"volume-b-mixed-student-quiz", title:"Volume of Pyramids, Cones and Spheres: Mixed", short:"Mixed", mastery:"volume-b-mixed" }, window.VBQ || {});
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
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find. On the step where a height is chosen (plainL) the lines are all one colour;
   sceneFor puts on the lengths the question gives, in the same plain ink, so no colour gives the answer away */
let SCN = null;
function sceneFor(sp, v, E0, k){
  const o = SCN; if(!E0 || !E0.S.q) return sp;
  let out = sp;
  /* One Third labels both heights as it draws them: a slant height that the question doesn't give is left off, and so is a perpendicular height still to be found */
  if(v.plainL && E0 === ENG.ont){ const q = E0.S.q; out = out.filter(s => !(q.sl === "h" && /^Vl/.test(s.k || "")) && !(q.sl === "l" && /^Vh/.test(s.k || ""))); out.forEach(s => { if(/^V[hl]/.test(s.k || "")) s.c = E0.COL.line; }); }
  if(v.plainL && E0 === ENG.slh && E0.S.q.tab !== 1){
    const S = E0.S, q = S.q, R = S.R, G = E0.G, H = {}; (G.hit || []).forEach(h => { H[h.id] = [h.a, h.b]; });
    if(q.tab !== 5 && G.lv && G.lv.P){ E0.baseLab(out, G.lv.F, G.lv.P, v); E0.valLab(out, H, v, { F:G.lv.F, P:G.lv.P, h:H.h ? E0.wU(q.h) : null, l:H.l && q.sl === "l" ? E0.wA(R.l || R.l2) : null }); }
    if(q.sl !== "l") out = out.filter(s => !/^Vl/.test(s.k || ""));
    out.forEach(s => { if(/^V[hl]/.test(s.k || "")) s.c = E0.COL.line; });
  }
  if(!o) return out;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(z => z === s.k || (z.endsWith("*") && s.k.startsWith(z.slice(0, -1))))));
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && !(MQ && MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; } });
  if(o.pickc && k != null) out.forEach(s => { if(s.k === "pk0") s.c = o.pickc; });
  return out;
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor, scene:(sp, v, e, k) => sceneFor(sp, v, ENG[e], k),
  redraw:() => { if(typeof engineRedraw === "function") engineRedraw(); },
  wake:() => { if(typeof wake === "function") wake(); },
  keys:k => { Calc.play(k); },
  /* a tool's own listeners (cut, drag, click) only hear the board while that tool is on it and its step is live */
  on:(eng, id, type, fn) => { const el = document.getElementById(id); if(el) el.addEventListener(type, e => { if(typeof boardLive === "function" && boardLive(eng, id)) fn(e); }); }
};
