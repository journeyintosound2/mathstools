/* =====================================================================
   VOLUME A — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/volume-a-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/volume-a-quiz/build.py:
   Layer by Layer (every page), and Unroll It and Open It Out (Mixed
   only, for its surface area questions). Fix an engine in its tool, then
   re-run build.py.

   Three pages, one engine (window.VAQ.scope): Prisms, Cylinders and
   Sectors · Composite Solids and Capacity · Mixed (both, with "cover or
   fill?" and some surface area). Each runs Sweet to Spicy, ten questions,
   Stage 5 Core, MA5-VOL-C-01 (Volume A).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   Some answers are made ON THE BOARD, at every level: click the face that
   is uniform (Check slices the solid that way, so a wrong choice shows
   itself), and cut the uniform face along the lines you choose (then
   find the volume).

   Answers: a number (whole, or to 1 or 2 decimal places, or to the
   nearest litre), an exact volume in terms of π (36π, 48 + 33π, 8π/3,
   with a π key beside the box: Medium and Spicy, mixed with decimals), a
   choice, three jobs sorted into cover and fill, or work on the board. The questions ask students to APPLY the
   formulas, and at Spicy to work backwards from a volume; the teaching
   tool shows why V = Ah works. The calculator is always there. Only the
   FIRST check scores; an empty or unreadable check, or a nudge (not
   rounded yet, a decimal where the exact answer was asked, 3.14 used for
   π), is free; Next on an unanswered question counts as wrong. Nothing
   typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"volume-a-mixed-student-quiz", title:"Volume: Mixed", short:"Mixed", mastery:"volume-a-mixed" }, window.VAQ || {});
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
  const it = MQ; if(!it || it.settled) return s;
  if(!k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && (it.eng === "uri" || it.eng === "lbl") && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): shade: the uniform face in orange, with its area if
   it is given; skip: labels left off, by the start of their keys; say: a label's words changed, like a length to find */
let SCN = null;
function sceneFor(sp, v, E0){
  const o = SCN; if(!o || !E0) return sp;
  const S = E0.S, R = S.R, G = E0.G; let out = sp;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(k => k === s.k || (k.endsWith("*") && s.k.startsWith(k.slice(0, -1))))));
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && !(MQ && MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; } });
  if(o.shade && v.st === "home" && G.HF && R.P.length === 1 && !R.P[0].f.hole){
    const b = R.P[0], p = E0.onB(b, G.HF); out.push(E0.pgS("shade", b.f.out.map(z => p(z[0], z[1], b.L)), { fill:"#fdba74", c:"#c2410c", sw:2.6, z:1 }));
    if(o.shade !== true){ const Q2 = b.f.out.map(z => p(z[0], z[1], b.L)), r = E0.roomy({}, Q2), c = r.p, w1 = E0.txW(o.shade, 1, "mt"), fs = clamp(Math.min(r.r * 1.15, r.r * 2.3 / w1), G.u * .82, G.u * 1.25); if(w1 * fs < r.r * 2.5) out.push({ t:"tx", k:"shA", x:c[0], y:c[1] + fs * .34, h:o.shade, fs, cls:"mt", c:"#9a3412", o:1, z:3, halo:true, pri:6 }); }
  }
  return out;
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor, scene:(sp, v, e) => sceneFor(sp, v, ENG[e]),
  redraw:() => { if(typeof engineRedraw === "function") engineRedraw(); },
  wake:() => { if(typeof wake === "function") wake(); },
  keys:k => { Calc.play(k); },
  /* a tool's own listeners (cut, drag, click) only hear the board while that tool is on it and its step is live */
  on:(eng, id, type, fn) => { const el = document.getElementById(id); if(el) el.addEventListener(type, e => { if(typeof boardLive === "function" && boardLive(eng, id)) fn(e); }); }
};
