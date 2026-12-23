/* =====================================================================
   STACK AND FILL — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/stack-and-fill-quiz/parts/*.js + the engine of the
   teaching tool Stack and Fill, wrapped in a factory (ENG.saf) by
   tools/stack-and-fill-quiz/build.py. Fix the engine in the tool, then
   re-run build.py.

   Four pages, one engine (window.SFQ.scope): Views and Prisms (vp) ·
   Cylinders and Capacity (cc) · Missing Lengths and Problems (mp) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions, Stage 4,
   MA4-VOL-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking, every number the model works out reads "?" (so it
   shows how, not how much) and it stops before the answer; after checking
   it all unlocks, and a wrong first answer plays it to the end. Sweet and
   Mild: beside the question. Medium: on request (recorded). Spicy: no
   model until the question is checked.

   VIEWS (Jeff, 23 Dec 2026): at Sweet and Mild students CHOOSE the view
   from pictures; from Medium they DRAW it, by clicking squares on a grid.
   A drawing is right wherever it sits on the grid. From Medium a solid is
   also BUILT on the board from its three views (any building that fits).

   THE CROSS-SECTION FIRST: at Sweet and Mild a question on a prism that
   isn't a box starts on the board. The student clicks the face that is the
   same all the way through, and only then do the answer boxes open. A
   side is refused with its reason; after one wrong try "Show me" gives it.
   It never costs a mark, but how many were right first time is recorded
   (faces:n/m).

   Answers: a number (whole, or to 1 or 2 decimal places; several boxes at
   Sweet and Mild, one for each step), a choice, a drawing, a building, or
   a unit for each thing. Spicy has some exact volumes in terms of π. The
   questions ask students to APPLY what the teaching tool shows. The
   calculator is always there. Only the FIRST check scores; an empty or
   unreadable check, or a nudge (not rounded yet, 3.14 used for π), is
   free; Next on an unanswered question counts as wrong. Nothing typed is
   ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"stack-and-fill-mixed-student-quiz", title:"Volume and Capacity: Mixed", short:"Mixed", mastery:"stack-and-fill-mixed" }, window.SFQ || {});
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
  if(id === "r" && it.mq && it.mq.giv !== "d" && it.mq.k !== "sh") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find; plain: no unit cubes drawn on the solid. On the step where a face is chosen,
   the face under the pointer and the one chosen are lit */
let SCN = null;
function sceneFor(sp, v, E0, k){
  if(!E0 || !E0.S.q) return sp;
  const o = SCN, S = E0.S, G = E0.G, open = MQ && !MQ.settled; let out = sp;
  if(k >= 0 && E0.ST[k] && E0.ST[k].id === "faceq" && typeof E0.facesNow === "function"){
    G.hit = E0.facesNow();
    [[S.hv, "rgba(219,39,119,.16)", "#db2777", "fcH"], [S.pick, S.pick === "cap" ? "rgba(21,128,61,.2)" : "rgba(220,38,38,.14)", S.pick === "cap" ? "#15803d" : "#dc2626", "fcP"]].forEach(([id, f, c, key]) => { const h = id && G.hit.find(x => x.id === id); if(h) out.push(E0.pgS(key, h.P, { fill:f, c, sw:3.6, z:2 })); });
  }
  /* building from the views: the tool says which view matches; the quiz waits for Check */
  if(open && v.edit) out.forEach(s => { if(/^t(front|right|top)$/.test(s.k || "")) s.c = E0.COL.muted; });
  if(!o) return out;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(z => z === s.k || (z.endsWith("*") && s.k.startsWith(z.slice(0, -1))))));
  if(o.plain) out.forEach(s => { if(s.t === "w" && s.gs && s.k === "so") s.go = 0; });
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && (!MQ || !MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; s.fs = G.u * 1.5; } });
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
