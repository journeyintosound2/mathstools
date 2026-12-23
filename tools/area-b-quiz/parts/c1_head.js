/* =====================================================================
   AREA B — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/area-b-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/area-b-quiz/build.py:
   Slant Heights (every page), and Unroll It and Open It Out (Mixed only,
   for its cylinders and prisms). Fix an engine in its tool, then re-run
   build.py.

   Four pages, one engine (window.ABQ.scope): Slant Heights · Pyramids
   and Cones · Spheres and Composite Solids · Mixed (all three, with some
   prisms and cylinders). Each runs Sweet to Spicy, ten questions, Stage 5
   Path, MA5-ARE-P-01 (Area and surface area B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   CHOOSE THE HEIGHT FIRST (Jeff, 23 Dec 2026): at Sweet and Mild a
   question that needs one of the heights starts on the board. Three lines
   are drawn on the solid; the student clicks the one the question needs,
   and only then do the answer boxes open. A wrong line is refused with
   its reason; after one wrong try "Show me" gives it. It never costs a
   mark, but how many were right first time is recorded (heights:n/m).

   Answers: a number (whole, or to 1 or 2 decimal places), an exact area
   in terms of π (36π, 48 + 33π, 8π/3, with a π key beside the box: Medium
   and Spicy, mixed with decimals), a choice, surfaces sorted into the
   ones that count and the ones that don't, or a line clicked on the
   board. The questions ask students to APPLY the formulas, and at Spicy
   to work backwards from an area; the teaching tool shows why they work.
   Rectangular pyramids (Pythagoras twice) come only at Spicy (Jeff,
   23 Dec 2026). The calculator is always there. Only the FIRST check
   scores; an empty or unreadable check, or a nudge (not rounded yet, a
   decimal where the exact answer was asked, 3.14 used for π), is free;
   Next on an unanswered question counts as wrong. Nothing typed is ever
   saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"area-b-mixed-student-quiz", title:"Pyramids, Cones and Spheres: Mixed", short:"Mixed", mastery:"area-b-mixed" }, window.ABQ || {});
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
  if(k.startsWith("tip:")){ const id = k.slice(4); return it.tips && it.tips[id] != null ? it.tips[id] : s; }
  if(k.startsWith("ask:")){ if(it.asks && it.asks[k.slice(4)] != null) return typeof it.asks[k.slice(4)] === "function" ? it.asks[k.slice(4)]() : it.asks[k.slice(4)]; return s; }
  if(it.settled || !k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && (it.eng === "uri" || it.eng === "slh") && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find. On the step where a height is chosen (plainL) the lines are all one colour;
   sceneFor puts on the lengths the question gives, in the same plain ink, so no colour gives the answer away */
let SCN = null;
function sceneFor(sp, v, E0, k){
  const o = SCN; if(!E0 || !E0.S.q) return sp;
  let out = sp;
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
