/* =====================================================================
   ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZZES
   (2026-12-08; binomial numerators 2026-12-09)     built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/algebraic-fractions-quiz/quiz-src.js + the teaching tool's
   engine (tools/tool-shell/src/algebraic-fractions.html), joined by
   tools/algebraic-fractions-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Area of a Trapezium / Earning Money pattern: the card on the left is
   ONE question and ONE answer; the panel on the right is THE MODEL — the
   teaching tool's own bars, number line and working for that question,
   every step (Show me ▸ / ◀), and bars the student can stretch (drag an
   end, or Vary). The model never shows the answer: everything that would
   (the last count, the counted and simplified lines of the working, the
   answer pill, a value on the ruler, the step text) goes through HIDE and
   reads "?" until the question is settled, and the model stops one step
   before the answer.

   Answers are typed as a real fraction: a top box over a bottom box, in
   the line of maths. The top takes 7x, −x, 3x + 2y. Equivalent but not in
   simplest form, a missing pronumeral, or the sign on the bottom is a
   free nudge; the usual mistakes are marked wrong with their own message.

   The ladder (MA5-ALG-C-01, numerical denominators):
     Sweet   same denominators, renaming into a related denominator, related
             denominators, substituting a value. No answer needs simplifying.
     Mild    different denominators, the lowest common denominator, renaming
             both, coefficients, a whole x, simplest form, a value, a worded
             question, spot the mistake.
     Medium  two pronumerals, common factors in the denominators, simplest
             form, a negative answer, a whole minus a fraction, a worded
             difference, a value that is a fraction, spot the mistake.
     Spicy   work backwards to a missing fraction and a missing denominator,
             solve for x, a bigger simplest form, two pronumerals subtracted,
             a worded two-step question, and two reasoning questions (one
             value doesn't prove an identity; cancelling one term only).

   The SECOND quiz on this engine (its page sets window.AFQ = { scope:"bin" }
   before this file): BINOMIAL NUMERATORS, Path MA5-ALG-P-02, e.g.
   (x + 1)/2 − (x − 2)/3, drawn in the teaching tool's two lanes (Path tab).
     Sweet   same and related denominators, adding: what (x + 3)/4 means,
             renaming (x + 1)/2 in quarters, a value for x.
     Mild    different denominators, the lowest common denominator, renaming
             both, negative numbers on top, taking away, spot the number
             that wasn't renamed.
     Medium  taking away a top with a negative number (the sign changes),
             coefficients, simplest form, a fraction value, a worded question,
             spot the sign slip.
     Spicy   a whole and a fraction, work backwards, solve for x, the
             cancelling trap ((2x + 6)/6 ≠ 2x + 1), harder subtractions, a
             worded question, and the flaw in a check with x = −k.
   Its tops are typed like 5x + 7; brackets left in or like terms not
   collected are a free nudge.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const BIN = !!(window.AFQ && window.AFQ.scope === "bin");
const CFG = BIN ? { tool:"algebraic-fractions-binomial-student-quiz", title:"Algebraic Fractions with Binomial Numerators", short:"Binomial Numerators", mastery:"algebraic-fractions-binomial" }
  : { tool:"algebraic-fractions-student-quiz", title:"Adding and Subtracting Algebraic Fractions", short:"Algebraic Fractions", mastery:"algebraic-fractions" };
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
const lcm = (a, b) => a / gcd(a, b) * b;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  v:{}, sh:{}, probe:{ on:false, val:{}, w:0 }, drag:null, dragged:false, noDrag:false,
  rows:[], sel:-1, note:"", lastSig:"", vary:null,
  set:{ mode:"add", kind:"mix", den:"lcm", letters:"mix", neg:false, miscon:false, tops:BIN ? "bin" : "mono", binKind:"mix" }
};
const VMIN = .3;
let qKey = 0;
let MQ = null;                       /* the question whose model is on the board */
/* what the engine calls that belongs to the tool's panel: nothing to do here */
const save = () => {}, setNote = () => {}, syncInputs = () => {}, matchRow = () => -1;

/* =====================================================================
   HIDING THE ANSWER — the engine passes every give-away through HIDE
   ===================================================================== */
const LOCK = `<span class="lock">Check your answer to see this step.</span>`;
function HIDE(k, s){
  const it = MQ; if(!it || it.settled || !it.mask) return s;
  const m = it.mask, i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  if(kind === "cnt") return m.cnt ? "?" : s;
  if(kind === "term") return m.ren ? "?" : s;
  if(kind === "ans") return m.ans ? "?" : s;
  if(kind === "val" || kind === "ruler") return m.val ? "?" : s;
  if(kind === "w") return m.lines && m.lines.includes(id) ? (id === "ren" && m.maskRen ? m.maskRen : `<span class="eq">=</span><span class="qm">?</span>`) : s;
  if(kind === "tip") return m.tips && m.tips[id] != null ? m.tips[id] : s;
  if(kind === "t") return m.titles && m.titles[id] != null ? m.titles[id] : s;
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, stretch
   ===================================================================== */
function freshLengths(L){
  if(L.length === 1) return { [L[0]]:.6 + Math.random() * .32 };
  let a, b; do { a = .5 + Math.random() * .45; b = .36 + Math.random() * .5; } while(Math.abs(a - b) < .2);
  return { [L[0]]:a, [L[1]]:b };
}
function limitStep(){
  if(!MQ) return 1;
  if(MQ.settled) return lastStep();
  /* before checking, only the first two steps (what they mean, join on the line): past that is just counting the answer */
  const OPEN = 2;
  let lim = lastStep();
  if(MQ.stop === "beforeAns") lim = Math.max(1, IDX.ans - 1);
  else if(MQ.stop && IDX[MQ.stop] != null) lim = IDX[MQ.stop];
  return Math.min(OPEN, lim);
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ && MQ !== it && !MQ.probe) MQ.v = Object.assign({}, S.v);       /* each question keeps its own lengths */
  MQ = it; S.tw = null; S.vary = null; S.drag = null;
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  const L = letters();
  if(!it.v) it.v = freshLengths(L);
  S.v = Object.assign({}, it.v); S.sh = Object.assign({}, it.v);
  S.probe.on = !!it.probe; S.probe.val = it.probe ? Object.assign({}, it.probe) : {}; S.probe.w = it.probe ? 1 : 0;
  if(it.probe) L.forEach(l => { S.v[l] = S.sh[l] = it.probe[l] / vmax(); });
  S.noDrag = !!it.noDrag;
  buildSteps(); buildWork(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
}
function renderHint(){
  fitHint();
  const k = S.step, st = ST[k], h = $("bHint");
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest of the model" : "Next step of the model";
  const L = letters();
  $("varyL").textContent = L.length > 1 ? "" : L[0];
  $("varyBtn").disabled = !!S.noDrag || k < 1;
  $("varyBtn").classList.toggle("on", !!S.vary);
  $("varyBtn").title = S.noDrag ? "This question gives the pronumeral a value" : `Watch ${L.join(" and ")} change (V)`;
}
function drawModel(){
  if(!MQ) return;
  /* before checking the working is only the question again: hide it until the answer is in */
  const hideW = !MQ.settled;
  if($("workCol").hidden !== hideW) $("workCol").hidden = hideW;
  renderBoard(); renderWork(); renderHint(); panelHead();
  MQ.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  if(S.vary){ varyTick(dt); busy = true; }
  if(S.q){
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 140), Vm = vmax();
    letters().forEach(l => {
      const t = S.probe.on && S.probe.val[l] != null ? S.probe.val[l] / Vm : S.v[l];
      if(S.drag && S.drag.l === l && !S.probe.on){ S.sh[l] = t; return; }
      if(Math.abs(S.sh[l] - t) > 1e-4){ S.sh[l] += (t - S.sh[l]) * k; busy = true; } else S.sh[l] = t;
    });
    const pt = S.probe.on ? 1 : 0;
    if(S.probe.w !== pt){ S.probe.w += (pt - S.probe.w) * k; if(Math.abs(pt - S.probe.w) < .004) S.probe.w = pt; else busy = true; }
  }
  if(S.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1600 };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !S.noDrag && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const T = (c, l, d) => ({ c, l, d });
const mkQ = (A, op, B) => ({ op, A, B, kind:"quiz" });
const LET1 = () => Math.random() < .5 ? "x" : pick(["a", "m", "n", "p", "t", "k", "w"]);
const LET2 = () => Math.random() < .5 ? ["x", "y"] : pick([["a", "b"], ["m", "n"], ["p", "q"]]);
const COPR = d => { const a = []; for(let c = 1; c < d; c++) if(gcd(c, d) === 1) a.push(c); return a; };
const small = d => Math.random() < .55 ? 1 : (pick(COPR(d).filter(c => c <= 3)) || 1);
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
const sig = q => `${q.A.c}${q.A.l}${q.A.k ? "k" + q.A.k : ""}/${q.A.d}${q.op}${q.B.c}${q.B.l}${q.B.k ? "k" + q.B.k : ""}/${q.B.d}`;
let USED = new Set();
/* the usual limits: pieces no smaller than twenty-fourths, nothing past 2 wholes */
function fits(q){
  const r = derive(q);
  if(r.D > 24 || r.N1 + r.N2 > 30 || q.A.c > 2 * q.A.d || q.B.c > 2 * q.B.d) return false;
  if(!r.two && (r.S === 0 || Math.abs(r.S) > 2 * r.D)) return false;
  return true;
}
function find(gen, ok){
  for(let i = 0; i < 600; i++){
    const q = gen(); if(!q || !(q.A.k || q.B.k ? fitsB(q) : fits(q)) || USED.has(sig(q))) continue;
    const r = derive(q); if(ok && !ok(q, r)) continue;
    /* never a question where a known wrong method lands on the right answer (3x/4 − 2x/3: 3 − 2 = 1 over 12) */
    const a = ansOf(q); if(slips(q).some(w => w.test(a.num, a.den))) continue;
    USED.add(sig(q)); return q;
  }
  throw new Error("no question found");
}
const PAIRS_REL = [[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [5, 10], [2, 10], [3, 12], [4, 12], [6, 12]];
const PAIRS_COP = [[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [2, 9], [3, 8], [5, 4]];
const PAIRS_SHARED = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [10, 4], [12, 8], [9, 6], [6, 4], [8, 6]];
const ord2 = p => Math.random() < .5 ? p : [p[1], p[0]];
/* the pickers: each makes one kind of question; find() keeps trying until it fits the level */
const gSame = op => () => { const d = pick([5, 7, 8, 9, 11, 10, 12]), l = LET1(), P = COPR(d); let a = pick(P), b = pick(P); if(op === "-" && a < b) [a, b] = [b, a]; return mkQ(T(a, l, d), op, T(b, l, d)); };
const bigC = d => { const a = COPR(d).filter(c => c > 1 && c <= 5); return a.length ? pick(a) : 1; };
/* coef: false = both tops 1; "first"/true = small tops; "one" = one top bigger than 1; "both" = both tops bigger than 1 */
const gPair = (pairs, op, coef, l0) => () => {
  const p = ord2(pick(pairs)), l = l0 || LET1();
  let c1 = 1, c2 = 1;
  if(coef === "both"){ c1 = bigC(p[0]); c2 = bigC(p[1]); }
  else if(coef === "one"){ if(Math.random() < .5) c1 = bigC(p[0]); else c2 = bigC(p[1]); }
  else if(coef){ c1 = small(p[0]); c2 = small(p[1]); }
  return mkQ(T(c1, l, p[0]), op, T(c2, l, p[1]));
};
const gWhole = (op, w) => () => { const l = LET1(), d = pick([2, 3, 4, 5, 6]), c = small(d); return mkQ(T(w || 1, l, 1), op, T(c, l, d)); };
const gTwo = (op, sameDen, coef) => () => {
  const L = LET2();
  if(sameDen){ const d = pick([3, 4, 5, 7]); return mkQ(T(coef ? pick(COPR(d)) : 1, L[0], d), op, T(coef ? pick(COPR(d)) : 1, L[1], d)); }
  const p = ord2(pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 4], [3, 6], [4, 5]]));
  return mkQ(T(coef ? pick(COPR(p[0]).slice(-2)) : 1, L[0], p[0]), op, T(coef ? pick(COPR(p[1]).slice(-2)) : 1, L[1], p[1]));
};
const pos = (q, r) => r.two || r.S > 0;
const noSim = (q, r) => !r.sim;

/* ---- the colours of the model, in the question too ---- */
function qHTML(mq){ const add = mq.op === "+"; return `${hTerm(mq.A, "cA")}<span class="op">${add ? "+" : "−"}</span>${hTerm(mq.B, add || BIN ? "cB" : "cT")}`; }
function ansOf(mq){ const r = derive(mq); if(r.bin) return { num:{ [mq.A.l]:r.rn, "":r.rk }, den:r.rd }; return r.two ? { num:{ [mq.A.l]:r.rn1, [mq.B.l]:r.rn2 }, den:r.rd } : { num:{ [mq.A.l]:r.rn }, den:r.rd }; }
function hAnsOf(mq, cls){ const r = derive(mq); if(r.bin) return hBin(r.rn, r.rk, r.rd, mq.A.l, cls); return r.two ? hTwo(r.rn1, r.rn2, r.rd, mq.A.l, mq.B.l, cls) : hLin(r.rn, r.rd, mq.A.l, cls); }
const pw = T0 => T0.d === 1 ? `a whole ${LV(T0.l)}` : `${ordPl(T0.d)} of ${LV(T0.l)}`;
/* the worked answer: the question, renamed, counted, simplified */
function solHTML(mq){
  if(derive(mq).bin) return solBin(mq);
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", cB = add ? "cB" : "cT", op = `<span class="op">${add ? "+" : "−"}</span>`;
  let h = qHTML(mq);
  if(r.ren) h += ` = ${hTerm(T(r.N1, A.l, r.D), "cA")}${op}${hTerm(T(r.N2, B.l, r.D), cB)}`;
  if(r.sim){
    h += ` = ${r.two ? hTwo(r.N1, r.sgn * r.N2, r.D, A.l, B.l, "") : hLin(r.S, r.D, A.l, "")}`;
    h += ` = ${hAnsOf(mq, "cG")}`;
  } else h += ` = ${hAnsOf(mq, "cG")}`;
  return `<span class="sol">${h}</span>`;
}
/* what the model's step text says while the answer is hidden */
function stdMask(mq){
  if(derive(mq).bin) return binMask(mq);
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", L = LV(A.l);
  const tips = { ans:LOCK };
  tips.cnt = r.two ? `Count each kind of piece: pieces of ${hf(LV(A.l), r.D)} and pieces of ${hf(LV(B.l), r.D)}. Are they the same size? Can they be counted together?`
    : `Every piece is ${hf(L, r.D)}. Count ${add ? "on" : "back"} ${r.N2} ${r.N2 === 1 ? "piece" : "pieces"} from ${r.N1}.`;
  if(r.sim) tips.sim = r.two ? `Every term on the top and the bottom shares a factor of ${r.g}. Divide them all by ${r.g}.`
    : `Group the pieces: every ${r.g} pieces of ${hf(L, r.D)} make one bigger piece. Divide the top and the bottom by ${r.g}.`;
  return { cnt:true, ans:true, lines:["cnt", "sim"], tips };
}
/* the usual mistakes, each with its own message (tested only after the right answer) */
function sameVal(t, den, num, d){
  const keys = new Set([...Object.keys(t), ...Object.keys(num)]);
  for(const k of keys){ const a = t[k] || 0, b = num[k] || 0; if(a * d !== b * den) return false; }
  return true;
}
function slips(mq){
  if(derive(mq).bin) return slipsBin(mq);
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", sg = add ? 1 : -1, out = [];
  const at = (num, d, msg) => { if(d) out.push({ test:(t, den) => sameVal(t, den, num, d), msg }); };
  if(!r.two){
    const l = A.l, whole = A.d === 1 || B.d === 1;
    if(add) at({ [l]:A.c + B.c }, A.d + B.d, A.d === B.d
      ? `The bottoms were added too. ${cap(ordPl(A.d))} of ${LV(l)} joined to ${ordPl(A.d)} of ${LV(l)} are still ${ordPl(A.d)}: add the tops only.`
      : `The bottoms were added as well as the tops. ${cap(pw(A))} and ${pw(B)} are different sizes, so rename both in ${ordPl(r.D)} first.`);
    if(whole){
      const W = A.d === 1 ? A : B, F = A.d === 1 ? B : A;
      at({ [l]:A.c + sg * B.c }, F.d, `The whole ${LV(l)} was counted as one ${ord(F.d)}. A whole ${LV(l)} is ${F.d} ${ordPl(F.d)}, so ${hTerm(W)} = ${hTerm(T(W.c * F.d, l, F.d))}.`);
    } else if(r.ren) at({ [l]:A.c + sg * B.c }, r.D, `The bottoms were changed to ${r.D} but the tops were not. Multiply the top by the same number as the bottom: ${hTerm(A)} = ${hTerm(T(r.N1, l, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, l, r.D))}.`);
    if(!add) at({ [l]:-r.rn }, r.rd, `That is the right size but the wrong sign. Which is bigger, ${hTerm(A)} or ${hTerm(B)}?`);
  } else {
    const lx = A.l, ly = B.l;
    const merged = Math.abs(r.N1 + sg * r.N2);
    out.push({ test:t => Object.keys(t).some(k => k.length > 1) || Object.keys(t).length === 0,
      msg:merged ? `${LV(lx)} and ${LV(ly)} pieces are different sizes, so they can't be joined into one term like ${cf(merged)}${LV(lx)}${LV(ly)}. The top keeps both terms.`
                 : `${LV(lx)} and ${LV(ly)} pieces are different sizes, so they don't cancel out: ${hTerm(A)} − ${hTerm(B)} isn't 0. The top keeps both terms.` });
    out.push({ test:t => Object.keys(t).length === 1 && Object.keys(t)[0].length === 1, msg:`Only one pronumeral is left on the top. A ${ord(r.D)} of ${LV(lx)} and a ${ord(r.D)} of ${LV(ly)} are different sizes, so the top keeps a term for each.` });
    if(add) at({ [lx]:A.c, [ly]:B.c }, A.d + B.d, `The bottoms were added. Rename both in ${ordPl(r.D)} first, then keep both terms on the top.`);
    if(r.ren) at({ [lx]:A.c, [ly]:sg * B.c }, r.D, `The bottoms were changed to ${r.D} but the tops were not: ${hTerm(A)} = ${hTerm(T(r.N1, lx, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, ly, r.D))}.`);
  }
  return out;
}

/* ---- one question = one item: a card, fields and the model's settings ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frac" && !f.fixDen ? 2 : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[] }, o, { steps:[s] });
}
const F = (num, den) => ({ num, den });
const fFrac = (mq, o) => Object.assign({ t:"frac", ans:ansOf(mq), wrongs:slips(mq) }, o || {});
const why = h => () => h;
const nw = h => `<span class="nw">${h}</span>`;

/* write as a single fraction */
function qSingle(mq, cat, o){
  o = o || {};
  return item({ mq, cat, mask:stdMask(mq), stop:"beforeAns",
    q:o.q || `Write as a single fraction in simplest form.`,
    lines:[ o.line || `${qHTML(mq)}<span class="eqS">=</span>@F0@${o.unit ? `<span class="unitW">${o.unit}</span>` : ""}` ],
    fields:[ fFrac(mq) ], why:why(solHTML(mq)) });
}
/* rename one (or both) into the common denominator: the box sits over the printed bottom */
function qRename(mq, both){
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", cB = add ? "cB" : "cT", op = `<span class="op">${add ? "+" : "−"}</span>`;
  const m = stdMask(mq);
  m.lines = ["ren", "cnt", "sim"]; m.ren = true;
  const box = cls => hf(`<span class="qm">?</span>`, r.D, cls);
  m.maskRen = `<span class="eq">=</span>${both || r.k1 > 1 ? box("cA") : hTerm(A, "cA")}${op}${both || r.k2 > 1 ? box(cB) : hTerm(B, cB)}`;
  const which = both ? `${hTerm(A, "cA")} and ${hTerm(B, cB)}` : hTerm(A, "cA");
  m.tips.ren = `Cut the pieces so that every piece is ${hf(LV(A.l), r.D)}. How many of those pieces make ${which}?`;
  const fA = { t:"frac", fixDen:r.D, ans:F({ [A.l]:r.N1 }, r.D), wrongs:[{ test:t => sameVal(t, r.D, { [A.l]:A.c }, r.D) && r.k1 > 1, msg:`${hf(LV(A.l), r.D)} is a smaller piece than ${hf(LV(A.l), A.d)}: you need more of them. Multiply the top by ${r.k1}, the same as the bottom.` }] };
  const fB = { t:"frac", fixDen:r.D, ans:F({ [B.l]:r.N2 }, r.D), wrongs:[{ test:t => sameVal(t, r.D, { [B.l]:B.c }, r.D) && r.k2 > 1, msg:`${hf(LV(B.l), r.D)} is a smaller piece than ${hf(LV(B.l), B.d)}: you need more of them. Multiply the top by ${r.k2}, the same as the bottom.` }] };
  const mul = (T0, k) => `${hTerm(T0)} = ${hf(`${T0.c === 1 ? "" : T0.c + " × "}${LV(T0.l)} × ${k}`, `${T0.d} × ${k}`)} = ${hTerm(T(T0.c * k, T0.l, r.D))}`;
  return item({ mq, cat:"af-rename", mask:m, stop:"ren",
    q:`To work out ${qHTML(mq)}, rename ${both ? "both fractions" : hTerm(A, "cA")} in ${ordPl(r.D)}${both ? "" : ` (${hTerm(B, cB)} is in ${ordPl(r.D)} already)`}.`,
    lines:both ? [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`, `${hTerm(B, cB)}<span class="eqS">=</span>@F1@`] : [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`],
    fields:both ? [fA, fB] : [fA],
    why:why(`Multiply the top and the bottom by the same number: <span class="sol">${mul(A, r.k1)}</span>${both ? ` and <span class="sol">${mul(B, r.k2)}</span>` : ""}.`) });
}
/* the lowest common denominator */
function qLCD(mq, cat){
  const r = derive(mq), A = mq.A, B = mq.B, big = Math.max(A.d, B.d), sm = Math.min(A.d, B.d);
  const m = stdMask(mq);
  m.lines = ["ren", "cnt", "sim"]; m.ren = true;
  m.maskRen = `<span class="eq">=</span>${hf(`<span class="qm">?</span>`, `<span class="qm">?</span>`, "cA")}<span class="op">+</span>${hf(`<span class="qm">?</span>`, `<span class="qm">?</span>`, "cB")}`;
  m.titles = { ren:"Rename in the same pieces" };
  m.tips.ren = `Cut both into pieces of the same size, as big as they can be. How many of those pieces make one whole ${LV(A.l)}?`;
  const mult = []; for(let k = 1; k * big <= r.D; k++) mult.push(k * big);
  return item({ mq, cat:cat || "af-rename", mask:m, stop:"ren",
    q:`What is the lowest common denominator of ${hTerm(A, "cA")} and ${hTerm(B, "cB")}?`,
    lines:[`<span class="whenL">Lowest common denominator</span><span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:[r.D, 1], wrongs:[{ v:A.d * B.d, msg:`${A.d * B.d} works, but it isn't the lowest: ${r.D} is a multiple of both ${sm} and ${big}.` }] }],
    why:why(`Multiples of ${big}: ${mult.join(", ")}. The first one that ${sm} also divides into is ${r.D}.`) });
}
/* a value for the pronumeral: the model draws it on a ruler, the total stays "?" */
function valOf(mq, v){ const A = mq.A, B = mq.B, t1 = rat(A.c * v + (A.k || 0), A.d), t2 = rat(B.c * v + (B.k || 0), B.d); return mq.op === "+" ? rAdd(t1, t2) : rAdd(t1, [-t2[0], t2[1]]); }
function substHTML(T0, v){ const top = (T0.c === 1 ? String(v) : `${T0.c} × ${v}`) + (T0.k ? ` ${T0.k < 0 ? "−" : "+"} ${Math.abs(T0.k)}` : ""); return T0.d === 1 ? (T0.k ? `(${top})` : top) : hf(top, T0.d); }
function qValue(mq, v){
  const A = mq.A, B = mq.B, l = A.l, val = valOf(mq, v), r = derive(mq), sg = mq.op === "+" ? "+" : "−";
  const aTop = `${r.rn === 1 ? "" : r.rn + " × "}${v}` + (r.bin ? ` ${r.rk < 0 ? "−" : "+"} ${Math.abs(r.rk)}` : "");
  const viaAns = `${hAnsOf(mq, "")} = ${r.rd === 1 ? aTop : hf(aTop, r.rd)} = ${hRat(val)}`;
  /* with a number on top: the usual slips are dividing only the letter part, and the − missing the second number */
  const wrongs = [];
  if(r.bin){
    const sgn = mq.op === "+" ? 1 : -1, T0 = A.k && A.d > 1 ? A : B, pm = T0.k < 0 ? "−" : "+";
    const lx = T1 => rat(T1.c * v + T1.k * T1.d, T1.d), onlyX = rAdd(lx(A), [sgn * lx(B)[0], lx(B)[1]]);
    if(!rEq(onlyX, val) && T0.d > 1) wrongs.push({ v:onlyX[0] / onlyX[1], msg:`The bottom shares out the WHOLE top, the number as well: ${hTerm(T0)} = (${T0.c * v} ${pm} ${Math.abs(T0.k)}) ÷ ${T0.d} when ${LV(l)} = ${v}, not ${T0.c * v} ÷ ${T0.d} ${pm} ${Math.abs(T0.k)}.` });
    if(sgn < 0 && B.k){ const s2 = rAdd(rat(A.c * v + A.k, A.d), rat(-(B.c * v) + B.k, B.d)); if(!rEq(s2, val)) wrongs.push({ v:s2[0] / s2[1], msg:`The − takes away ALL of ${hTerm(B)}, its number as well: ${hTerm(B)} = ${hRat(rat(B.c * v + B.k, B.d))} when ${LV(l)} = ${v}.` }); }
  }
  return item({ mq, cat:r.bin ? "bn-value" : "af-value", mask:{ val:true, tips:{} }, stop:null, probe:{ [l]:v }, noDrag:true,
    q:`Find the value of this expression when ${LV(l)} = ${v}.`,
    lines:[`${qHTML(mq)}<span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:val, wrongs }],
    why:why(`<span class="sol">${qHTML(mq)} = ${substHTML(A, v)} ${sg} ${substHTML(B, v)} = ${hRat(rat(A.c * v + (A.k || 0), A.d))} ${sg} ${hRat(rat(B.c * v + (B.k || 0), B.d))} = ${hRat(val)}</span>. Or use the single fraction: <span class="sol">${viaAns}</span>.`) });
}
/* solve: the single fraction equals a number */
function qSolve(mq, mult){
  const r = derive(mq), l = mq.A.l, x = r.rd * mult, tot = r.rn * mult;
  return item({ mq, cat:"af-value", mask:null, stop:null, tot,
    q:`Find the value of ${LV(l)}.`,
    given:`${qHTML(mq)}<span class="eqS">=</span>${tot}`,
    lines:[`${LV(l)}<span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:[x, 1], wrongs:[
      { v:tot * r.rd, msg:`That is ${r.rn}${LV(l)}, not ${LV(l)}: divide by ${r.rn} as well.` },
      { v:tot * r.rn / r.rd, msg:`The fraction was turned upside down: multiply by ${r.rd} and divide by ${r.rn}.` }].filter(w => Math.abs(w.v - x) > 1e-9) },
    ],
    why:why(`<span class="sol">${qHTML(mq)} = ${hAnsOf(mq, "")}</span>, so <span class="sol">${hAnsOf(mq, "")} = ${tot}</span>. Then <span class="sol">${cf(r.rn)}${LV(l)} = ${tot} × ${r.rd} = ${tot * r.rd}</span>${r.rn === 1 ? "" : `, so <span class="sol">${LV(l)} = ${tot * r.rd} ÷ ${r.rn} = ${x}</span>`}.`) });
}
/* work backwards: known + ? = total, worked as total − known */
function qMissing(den){
  const l = LET1();
  for(let i = 0; i < 400; i++){
    const dA = pick([2, 3, 4, 5, 6]), dM = pick([2, 3, 4, 5, 6, 8].filter(d => d !== dA));
    const K = den ? T(1, l, dA) : T(small(dA), l, dA), M = den ? T(1, l, dM) : T(small(dM), l, dM);
    const sum = derive(mkQ(K, "+", M));
    if(sum.two || sum.rd === 1 || sum.rd > 24 || sum.rn > 2 * sum.rd) continue;
    const Tot = T(sum.rn, l, sum.rd), mq = mkQ(Tot, "-", K);
    if(!fits(mq) || USED.has(sig(mq))) continue;
    const r = derive(mq); if(r.S <= 0) continue;
    const a0 = ansOf(mq); if(slips(mq).some(w => w.test(a0.num, a0.den))) continue;
    USED.add(sig(mq));
    const known = hTerm(K, "cT"), total = hTerm(Tot, "cA"), plus = ansOf(mkQ(Tot, "+", K));
    const note = `<b>The model</b> works it out as ${qHTML(mq)}: take the piece you know away from the total.`;
    if(den) return item({ mq, cat:"af-back", mask:stdMask(mq), stop:"beforeAns", note,
      q:`What number goes in the box?`,
      lines:[`${known}<span class="op">+</span>@F0@<span class="eqS">=</span>${total}`],
      fields:[{ t:"den", top:LV(l), ans:[dM, 1], wrongs:[{ v:Tot.d - K.d, msg:`Denominators can't be added or subtracted like that. Take ${known} away from ${total} and simplify.` }] }],
      why:why(`<span class="sol">${solHTML(mq)}</span>, so the box is ${dM}. Check: <span class="sol">${hTerm(K)} + ${hTerm(M)} = ${total}</span>.`) });
    return item({ mq, cat:"af-back", mask:stdMask(mq), stop:"beforeAns", note,
      q:`Find the missing fraction. Write it in simplest form.`,
      lines:[`${known}<span class="op">+</span>@F0@<span class="eqS">=</span>${total}`],
      fields:[{ t:"frac", ans:ansOf(mq), wrongs:[{ test:(t, dd) => sameVal(t, dd, plus.num, plus.den), msg:`That adds ${known} on. The missing piece is what is left when ${known} is taken away from ${total}.` }].concat(slips(mq)) }],
      why:why(`<span class="sol">${solHTML(mq)}</span>. Check: <span class="sol">${hTerm(K)} + ${hTerm(M)} = ${total}</span>.`) });
  }
  throw new Error("no missing question");
}

/* ---- worded questions ---- */
function qContext(kind){
  const n = who();
  if(kind === "sum"){
    const mq = find(gPair(PAIRS_COP.concat(PAIRS_REL), "+", false, "x"), noSim);
    return qSingle(mq, "af-context", { q:`A walking track is ${LV("x")} km long. ${n} walks ${hTerm(mq.A, "cA")} km of it before lunch and another ${hTerm(mq.B, "cB")} km after lunch. How far does ${n} walk altogether? Write it as a single fraction.`,
      line:`<span class="whenL">Distance</span><span class="eqS">=</span>@F0@<span class="unitW">km</span>` });
  }
  if(kind === "diff"){
    const mq = find(gPair(PAIRS_COP, "-", false, "x"), (q, r) => r.S > 0 && noSim(q, r));
    return qSingle(mq, "af-context", { q:`Two ribbons are cut from a roll that is ${LV("x")} m long. The red ribbon is ${hTerm(mq.A, "cA")} m long and the blue ribbon is ${hTerm(mq.B, "cT")} m long. How much longer is the red ribbon?`,
      line:`<span class="whenL">Difference</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>` });
  }
  const mq = find(() => { const d1 = pick([3, 4, 5, 6, 8]), d2 = pick([3, 4, 6, 8, 12].filter(d => d !== d1)); return mkQ(T(pick(COPR(d1).filter(c => c > 1)) || 2, "x", d1), "-", T(1, "x", d2)); }, (q, r) => r.S > 0 && q.A.c > 1);
  return qSingle(mq, "af-context", { q:`A rainwater tank holds ${LV("x")} litres when it is full. It has ${hTerm(mq.A, "cA")} litres of water in it. Then ${hTerm(mq.B, "cT")} litres are used on the garden. How many litres are left? Write it as a single fraction.`,
    line:`<span class="whenL">Left</span><span class="eqS">=</span>@F0@<span class="unitW">L</span>` });
}

/* ---- multiple choice ---- */
function mcItem(mq, cat, o){
  const right = o.opts[0];
  return item({ mq, cat, mask:o.mask || null, stop:o.mask ? "beforeAns" : null, q:o.q, working:o.working, ask:o.ask,
    mc:shuffle(o.opts.map((h, i) => ({ h, ok:i === 0 }))), why:why(o.why || right) });
}
function qEquiv(){
  const mq = find(gSame("+"), (q, r) => !r.sim && r.S < r.D), A = mq.A, B = mq.B, l = A.l, d = A.d, s = A.c + B.c;
  return mcItem(mq, "af-same", { mask:stdMask(mq), q:`Which single fraction is equal to ${qHTML(mq)}?`,
    opts:[ hf(cf(s) + LV(l), d), hf(cf(s) + LV(l), 2 * d), hf(cf(s) + LV(l) + "²", d), hf(cf(A.c * B.c) + LV(l) + "²", d * d) ],
    why:`The pieces are all ${ordPl(d)} of ${LV(l)}, so count them: <span class="sol">${solHTML(mq)}</span>. The bottom stays ${d}.` });
}
function qMistake(kind){
  const n = who();
  if(kind === "tops"){
    const mq = find(gPair(PAIRS_COP, "+", false)), A = mq.A, B = mq.B, l = A.l, r = derive(mq);
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hf(cf(A.c + B.c) + LV(l), A.d + B.d)}`,
      opts:[ `The bottoms were added. ${cap(pw(A))} and ${pw(B)} are different sizes: rename both in ${ordPl(r.D)} first.`,
             `The tops should have been multiplied, not added, to give ${hf(LV(l) + "²", A.d + B.d)}.`,
             `The method is right, but ${hf(cf(A.c + B.c) + LV(l), A.d + B.d)} isn't in simplest form yet.`,
             `Nothing: with the same pronumeral on top, you add the tops and add the bottoms.` ],
      why:`The bottoms can't be added: the pieces are different sizes. <span class="sol">${solHTML(mq)}</span>.` });
  }
  if(kind === "ren"){
    const mq = find(gPair(PAIRS_COP, "+", false), (q, r) => !r.sim), A = mq.A, B = mq.B, l = A.l, r = derive(mq);
    const g2 = gcd(2, r.D), last = g2 > 1 ? ` = ${hf(cf(2 / g2) + LV(l), r.D / g2)}` : "";
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hf(LV(l), r.D)} + ${hf(LV(l), r.D)} = ${hf("2" + LV(l), r.D)}${last}`,
      opts:[ `The bottoms became ${r.D} but the tops didn't change: ${hTerm(A)} = ${hTerm(T(r.N1, l, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, l, r.D))}.`,
             `${r.D} is the wrong denominator: ${ordPl(A.d)} and ${ordPl(B.d)} should be renamed in ${ordPl(A.d + B.d)}.`,
             last ? `The last line shouldn't have been simplified: ${hf("2" + LV(l), r.D)} should be left as it is.`
                  : `The method is right, but ${hf("2" + LV(l), r.D)} isn't in simplest form yet.`,
             `Nothing: once the bottoms are the same, you just add the tops together.` ],
      why:`<span class="sol">${solHTML(mq)}</span>. Multiply the top by the same number as the bottom.` });
  }
  if(kind === "unlike"){
    const mq = find(gTwo("+", false, false), (q, r) => r.ren && !r.sim), A = mq.A, B = mq.B, r = derive(mq);
    const sumC = r.N1 + r.N2;
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hTerm(T(r.N1, A.l, r.D))} + ${hTerm(T(r.N2, B.l, r.D))} = ${hf(cf(sumC) + LV(A.l) + LV(B.l), r.D)}`,
      opts:[ `${cf(r.N1)}${LV(A.l)} and ${cf(r.N2)}${LV(B.l)} aren't like terms: ${ordPl(r.D)} of ${LV(A.l)} and of ${LV(B.l)} are different sizes, so the top keeps two terms.`,
             `${r.D} is the wrong denominator: ${ordPl(A.d)} and ${ordPl(B.d)} make ${ordPl(A.d + B.d)}, so the bottom should be ${A.d + B.d}.`,
             `The answer should be ${hf(cf(sumC) + LV(A.l), r.D)}, because only the first pronumeral is kept.`,
             `Nothing: once the bottoms are the same, the tops can always be added together.` ],
      why:`<span class="sol">${solHTML(mq)}</span>. ${cf(r.N1)}${LV(A.l)} and ${cf(r.N2)}${LV(B.l)} can't be added.` });
  }
  if(kind === "identity"){
    const l = "x", p = pick([[2, 3], [2, 5], [3, 4], [3, 5]].filter(p => !USED.has(sig(mkQ(T(1, l, p[0]), "+", T(1, l, p[1]))))) || [4, 5]);
    const a = p[0], b = p[1], c = a + b, v = lcm(lcm(a, b), c);
    const mq = mkQ(T(1, l, a), "+", T(1, l, b)); USED.add(sig(mq));
    const L = v / a + v / b, Rv = 2 * v / c;
    return mcItem(mq, "af-mistake", { q:`${n} says that ${qHTML(mq)} = ${hf("2" + LV(l), c)}. To check, ${n} put in ${LV(l)} = 0, and both sides came to 0.`, ask:`What is wrong with ${n}'s check?`,
      opts:[ `Any fraction of 0 is 0, so ${LV(l)} = 0 proves nothing. With ${nw(`${LV(l)} = ${v}`)}, the left side is ${L} but the right side is ${Rv}.`,
             `Nothing: if both sides are equal for one value of ${LV(l)}, they are equal for every value of ${LV(l)}.`,
             `${nw(`${LV(l)} = 0`)} isn't allowed in a fraction. With ${nw(`${LV(l)} = 1`)} instead, both sides would match.`,
             `The check is fine: 0 is the best value to test, because it keeps the working simple.` ],
      why:`Both sides must be equal for EVERY value of ${LV(l)}, and any fraction of 0 is 0, so ${LV(l)} = 0 can't tell them apart. <span class="sol">${solHTML(mq)}</span>, not ${hf("2" + LV(l), c)}: with ${LV(l)} = ${v}, ${L} ≠ ${Rv}.` });
  }
  /* cancel: only one term divided */
  const L2 = LET2(), pr = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5]]), a = pr[0], b = pr[1];
  const mq = mkQ(T(1, L2[0], a), "+", T(1, L2[1], b)); USED.add(sig(mq));
  const D = a * b;          /* (b·x + a·y)/ab, wrongly (x + a·y)/a */
  return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
    working:`<span class="who">${n} added two algebraic fractions, then simplified:</span>${qHTML(mq)} = ${hf(`${cf(b)}${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, D)} = ${hf(`${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, a)}`,
    opts:[ `Only ${cf(b)}${LV(L2[0])} was divided by ${b}, not ${cf(a)}${LV(L2[1])}. Every term on the top must be divided, so it can't be simplified.`,
           `The ${D} should have been divided by ${D} too, to leave ${nw(`${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`)} with no fraction at all.`,
           `The ${cf(a)}${LV(L2[1])} and the ${D} should have been divided by ${a} instead, to give ${hf(`${cf(b)}${LV(L2[0])} + ${LV(L2[1])}`, b)}.`,
           `Nothing: dividing the top and the bottom by the same number never changes a fraction.` ],
    why:`To divide a fraction's top by ${b}, EVERY term on the top must be divided. ${cf(a)}${LV(L2[1])} can't be, so <span class="sol">${hf(`${cf(b)}${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, D)}</span> stays as it is.` });
}

/* =====================================================================
   THE QUESTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02)
   The second quiz on this page's engine (window.AFQ = { scope:"bin" }):
   (x + 1)/2 + (x − 2)/3 and the like, in the teaching tool's two lanes.
   ===================================================================== */
const TB = (c, l, d, k) => ({ c, l, d, k:k || 0 });
const B_SAME = [[3, 3], [4, 4], [5, 5], [6, 6], [7, 7]];
const B_REL = [[2, 4], [2, 6], [3, 6], [4, 8], [2, 8], [3, 9], [4, 12], [3, 12], [6, 12], [2, 10], [5, 10]];
const B_COP = [[2, 3], [2, 5], [3, 4]];
const B_SHARED = [[4, 6]];
/* the number on a top: "pos", "neg", "any" or 0 (none) */
const kOf = (mode, d) => { if(!mode) return 0; const k = rnd(1, Math.min(6, 2 * d)); return mode === "neg" ? -k : mode === "any" ? (Math.random() < .5 ? -k : k) : k; };
const simpTop = T => gcd(gcd(T.c, Math.abs(T.k || 0)), T.d) === 1;
/* o: { cA, cB (lists of numbers in front), kA, kB (as kOf), l } */
const gB = (pairs, op, o) => () => {
  const p = ord2(pick(pairs)), l = o.l || LET1();
  const c = (arr, d) => { const a = (arr || [1]).filter(v => v <= 2 * d); return a.length ? pick(a) : 1; };
  return mkQ(TB(c(o.cA, p[0]), l, p[0], kOf(o.kA, p[0])), op, TB(c(o.cB, p[1]), l, p[1], kOf(o.kB, p[1])));
};
/* a whole binomial and a fraction: (x + 2) − (x + 1)/3, or the fraction first */
const gWholeB = (op, fracFirst) => () => {
  const l = LET1(), d = pick([2, 3, 4, 5]), W = TB(1, l, 1, rnd(1, 4) * (Math.random() < .5 ? -1 : 1)), Fr = TB(pick([1, 1, 2]), l, d, kOf("any", d));
  return fracFirst ? mkQ(Fr, op, W) : mkQ(W, op, Fr);
};
/* the board's limits (pieces no smaller than twelfths, the number lane fits), each fraction in simplest form, a positive x part */
function fitsB(q){
  if(!q || q.A.l !== q.B.l || !(q.A.k || q.B.k)) return false;
  if(!simpTop(q.A) || !simpTop(q.B)) return false;
  if(!okBin(q, true)) return false;
  return derive(q).S > 0;
}
const topOf = T => hTop(T.c, T.l, T.k);
/* (n·l + k)/d in lowest terms */
function redBin(n, k, d, l, cls){ const g = gcd(gcd(n, k), d) || 1; let a = n / g, b = k / g, e = d / g; if(e < 0){ a = -a; b = -b; e = -e; } return hBin(a, b, e, l, cls); }

/* the worked answer: renamed, in one fraction with the brackets, expanded, collected, simplified */
function solBin(mq){
  const r = derive(mq), A = mq.A, B = mq.B, l = A.l, add = mq.op === "+", D = r.D, sgS = add ? "+" : "−";
  const op = s => `<span class="op">${s}</span>`;
  const renT = (T, k, br) => T.k ? (k === 1 ? (br ? `(${topOf(T)})` : topOf(T)) : `${k}(${topOf(T)})`) : hNum(T.c * k, l);
  const out = [qHTML(mq)];
  if(r.ren) out.push(`${hf(renT(A, r.k1), D, "cA")}${op(sgS)}${hf(renT(B, r.k2), D, "cB")}`);
  out.push(hf(`${renT(A, r.k1)}${op(sgS)}${renT(B, r.k2, !add)}`, D));
  /* the brackets expanded: taking away, the − goes to EVERY term of the second top */
  const bK = r.sgn * r.K2;
  out.push(hf(`${hTop(r.N1, l, r.K1)}${op(sgS)}${hNum(r.N2, l)}${r.K2 ? op(bK < 0 ? "−" : "+") + Math.abs(r.K2) : ""}`, D));
  out.push(hBin(r.S, r.Kt, D, l, r.sim ? "" : "cG"));
  if(r.sim) out.push(hBin(r.rn, r.rk, r.rd, l, "cG"));
  const plain = h => h.replace(/<[^>]+>|[()]/g, "").replace(/\s+/g, "");
  return `<span class="sol">${out.filter((h, i) => !i || plain(h) !== plain(out[i - 1])).join(" = ")}</span>`;
}
function binMask(mq){
  const r = derive(mq), L = LV(mq.A.l);
  return { cnt:true, ans:true, lines:["cnt1", "cnt2", "back", "sim"],
    tips:{ ans:LOCK, back:LOCK, sim:LOCK, cnt:`Count each lane: the ${L} pieces and the number pieces are all ${ordPl(r.D)}.` } };
}
/* the usual mistakes with a number on top, each with its own message */
function slipsBin(mq){
  const r = derive(mq), A = mq.A, B = mq.B, l = A.l, L = LV(l), add = mq.op === "+", sg = r.sgn, D = r.D, out = [];
  const at = (x, k, d, msg) => { if(d > 0) out.push({ test:(t, den) => sameVal(t, den, { [l]:x, "":k }, d), msg }); };
  const hA = hTerm(A), hB = hTerm(B);
  /* taking away: the − given to the x of the second top only */
  if(!add && B.k) at(r.S, r.K1 + r.K2, D, `The − takes away ALL of ${hB}, so it goes to the number too: −${r.k2 === 1 ? "" : r.k2}(${topOf(B)}) = −${hNum(r.N2, l)} ${B.k < 0 ? "+" : "−"} ${Math.abs(r.K2)}.`
    + (B.k < 0 ? ` A number that is taken away, taken away again, comes back.` : ""));
  /* the bottom renamed but not the number on top */
  const kAs = [r.K1], kBs = [r.K2];
  if(A.k && r.k1 > 1) kAs.push(A.k);
  if(B.k && r.k2 > 1) kBs.push(B.k);
  kAs.forEach((a, i) => kBs.forEach((b, j) => { if(!i && !j) return;
    const T0 = i ? A : B, k0 = i ? r.k1 : r.k2;
    at(r.S, a + sg * b, D, `The bottom of ${hTerm(T0)} was multiplied by ${k0}, so the WHOLE top must be too: ${k0}(${topOf(T0)}) = ${hTop(T0.c * k0, l, T0.k * k0)}. The number is multiplied as well as the ${L}.`);
  }));
  /* the bottoms added (or taken away) */
  const dd = A.d + sg * B.d;
  if(A.d !== 1 && B.d !== 1 && dd > 0) at(A.c + sg * B.c, A.k + sg * B.k, dd, A.d === B.d
    ? `The bottoms were ${add ? "added" : "taken away"} too. ${cap(ordPl(A.d))} ${add ? "and" : "take away"} ${ordPl(A.d)} are still ${ordPl(A.d)}: ${add ? "add" : "take away"} the tops only.`
    : `The bottoms were ${add ? "added" : "taken away"}. ${cap(ordPl(A.d))} and ${ordPl(B.d)} are different sizes: rename both in ${ordPl(D)} first.`);
  /* a whole counted as one piece */
  if(A.d === 1 || B.d === 1){
    const W = A.d === 1 ? A : B, Fr = A.d === 1 ? B : A;
    at(A.c + sg * B.c, A.k + sg * B.k, Fr.d, `The whole ${hTerm(W)} was counted as if it were ${ordPl(Fr.d)}. A whole is ${Fr.d} ${ordPl(Fr.d)}, so ${hTerm(W)} = ${hf(`${Fr.d}(${topOf(W)})`, Fr.d)}.`);
  }
  /* numbers left off the top */
  at(r.S, 0, D, `The numbers on top were left out. The WHOLE top is cut into pieces: count the number lane as well as the ${L} lane.`);
  if(r.K1 && r.K2){
    at(r.S, r.K1, D, `The number from ${hB} was left out. Every term on the top is renamed and counted.`);
    at(r.S, sg * r.K2, D, `The number from ${hA} was left out. Every term on the top is renamed and counted.`);
  }
  if(!add) at(-r.rn, -r.rk, r.rd, `That is the right size, but every sign is the wrong way round: that is ${hB} take away ${hA}.`);
  return out;
}

/* rename one (or both) in the common denominator: the WHOLE top is multiplied */
function qRenameBin(mq, both, cat){
  const r = derive(mq), A = mq.A, B = mq.B, l = A.l, L = LV(l);
  const m = stdMask(mq); m.ren = true;
  m.tips.ren = `Cut every piece, in both lanes, into ${ordPl(r.D)}. How many pieces of ${hf(L, r.D)} and of ${hf("1", r.D)} make each top?`;
  const fld = (T, k, N, K) => ({ t:"frac", fixDen:r.D, ans:F({ [l]:N, "":K }, r.D), wrongs:[
    { test:t => !!T.k && sameVal(t, r.D, { [l]:N, "":T.k }, r.D), msg:`The ${L} was multiplied by ${k} but the number wasn't. The WHOLE top is multiplied: ${k}(${topOf(T)}) = ${hTop(N, l, K)}.` },
    { test:t => sameVal(t, r.D, { [l]:T.c, "":K }, r.D), msg:`The number was multiplied by ${k} but the ${L} wasn't. The WHOLE top is multiplied: ${k}(${topOf(T)}) = ${hTop(N, l, K)}.` },
    { test:t => sameVal(t, r.D, { [l]:T.c, "":T.k }, r.D), msg:`${hf(L, r.D)} is a smaller piece than ${hf(L, T.d)}: you need ${k} times as many. Multiply the WHOLE top by ${k}, the same as the bottom.` }] });
  const mul = (T, k, N, K) => `${hTerm(T)} = ${hf(`${k}(${topOf(T)})`, `${T.d} × ${k}`)} = ${hf(hTop(N, l, K), r.D)}`;
  return item({ mq, cat:cat || "bn-rename", mask:m, stop:"ren",
    q:`To work out ${qHTML(mq)}, rename ${both ? "both fractions" : hTerm(A, "cA")} in ${ordPl(r.D)}${both ? "" : ` (${hTerm(B, "cB")} is in ${ordPl(r.D)} already)`}.`,
    lines:both ? [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`, `${hTerm(B, "cB")}<span class="eqS">=</span>@F1@`] : [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`],
    fields:both ? [fld(A, r.k1, r.N1, r.K1), fld(B, r.k2, r.N2, r.K2)] : [fld(A, r.k1, r.N1, r.K1)],
    why:why(`Multiply the WHOLE top and the bottom by the same number: <span class="sol">${mul(A, r.k1, r.N1, r.K1)}</span>${both ? ` and <span class="sol">${mul(B, r.k2, r.N2, r.K2)}</span>` : ""}.`) });
}
/* solve: the single fraction equals a whole number */
function solveOpts(mq){
  const r = derive(mq), out = [];
  if(r.rd === 1) return out;
  for(let t = 1; t <= 12; t++){ const x = (t * r.rd - r.rk) / r.rn; if(Number.isInteger(x) && x >= 1 && x <= 40) out.push([t, x]); }
  return out;
}
function qSolveBin(mq){
  const r = derive(mq), l = mq.A.l, L = LV(l), [tot, x] = pick(solveOpts(mq)), T2 = tot * r.rd;
  const wr = [
    { v:(T2 + r.rk) / r.rn, msg:`The number on top went the wrong way: ${hTop(r.rn, l, r.rk)} = ${T2}, so ${cf(r.rn)}${L} = ${T2} ${r.rk < 0 ? "+" : "−"} ${Math.abs(r.rk)}.` },
    { v:T2 / r.rn, msg:`The number on top was left out: ${hTop(r.rn, l, r.rk)} = ${T2}, so take ${minus(r.rk)} away from both sides first.` },
    { v:(tot - r.rk) * r.rd / r.rn, msg:`The ${Math.abs(r.rk)} is on the top of the fraction, so it is divided by ${r.rd} too. Multiply both sides by ${r.rd} first.` }]
    .filter((w, i, a) => Math.abs(w.v - x) > 1e-9 && a.findIndex(o => Math.abs(o.v - w.v) < 1e-9) === i);
  return item({ mq, cat:"bn-value", mask:null, stop:null, tot,
    q:`Find the value of ${L}.`,
    given:`${qHTML(mq)}<span class="eqS">=</span>${tot}`,
    lines:[`${L}<span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:[x, 1], wrongs:wr }],
    why:why(`<span class="sol">${qHTML(mq)} = ${hAnsOf(mq, "")}</span>, so <span class="sol">${hAnsOf(mq, "")} = ${tot}</span>. Multiply both sides by ${r.rd}: <span class="sol">${hTop(r.rn, l, r.rk)} = ${T2}</span>, so <span class="sol">${cf(r.rn)}${L} = ${T2 - r.rk}</span>${r.rn === 1 ? "" : ` and <span class="sol">${L} = ${T2 - r.rk} ÷ ${r.rn} = ${x}</span>`}.`) });
}
/* work backwards: known + ? = total, worked as total − known */
function qMissingBin(){
  for(let i = 0; i < 600; i++){
    const l = LET1(), p = ord2(pick(B_COP.concat(B_REL)));
    const K = TB(1, l, p[0], kOf("pos", p[0])), M = TB(1, l, p[1], kOf("any", p[1]));
    const sum = derive(mkQ(K, "+", M));
    if(sum.rd === 1 || sum.rn > 2 * sum.rd || !sum.rk) continue;
    const Tot = TB(sum.rn, l, sum.rd, sum.rk), mq = mkQ(Tot, "-", K);
    if(!fitsB(mq) || USED.has(sig(mq))) continue;
    const r = derive(mq), a0 = ansOf(mq);
    if(!sameVal(a0.num, a0.den, { [l]:M.c, "":M.k }, M.d)) continue;
    if(slips(mq).some(w => w.test(a0.num, a0.den))) continue;
    USED.add(sig(mq));
    const known = hTerm(K, "cB"), total = hTerm(Tot, "cA"), plus = ansOf(mkQ(Tot, "+", K));
    return item({ mq, cat:"bn-back", mask:stdMask(mq), stop:"beforeAns",
      note:`<b>The model</b> works it out as ${qHTML(mq)}: take the fraction you know away from the total.`,
      q:`Find the missing fraction. Write it in simplest form.`,
      lines:[`${known}<span class="op">+</span>@F0@<span class="eqS">=</span>${total}`],
      fields:[{ t:"frac", ans:a0, wrongs:[{ test:(t, dd) => sameVal(t, dd, plus.num, plus.den), msg:`That adds ${known} on. The missing fraction is what is left when ${known} is taken away from ${total}.` }].concat(slips(mq)) }],
      why:why(`${solBin(mq)} Check: <span class="sol">${hTerm(K)} + ${hTerm(M)} = ${total}</span>.`) });
  }
  throw new Error("no missing question");
}

/* ---- multiple choice ---- */
function qMeaningBin(){
  const mq = find(gB(B_SAME, "+", { kA:"pos", kB:"pos" }), (q, r) => !r.sim && q.A.k > 1 && q.A.c === 1);
  const A = mq.A, l = A.l, L = LV(l), d = A.d, k = A.k;
  const m = stdMask(mq);
  m.tips.read = `Each top is drawn in two parts: the ${L} part in the ${L} lane and the number part in the number lane. How is each part cut?`;
  return mcItem(mq, "bn-meaning", { mask:m, q:`Which of these is equal to ${hTerm(A, "cA")}?`,
    opts:[ `${hf(L, d)} + ${hf(k, d)}`, `${hf(L, d)} + ${k}`, `${L} + ${hf(k, d)}`, hf(k + L, d) ],
    why:`The bottom shares out the WHOLE top: <span class="sol">${hTerm(A)} = ${hf(L, d)} + ${hf(k, d)}</span>. On the model, the ${L} lane has ${nP(1, d)} of ${L} and the number lane has ${nP(k, d)} of 1.` });
}
function qEquivBin(){
  const mq = find(gB(B_COP, "+", { kA:"pos", kB:"any" }), (q, r) => !r.sim), A = mq.A, B = mq.B, l = A.l, r = derive(mq);
  const cand = [hAnsOf(mq, ""), redBin(A.c + B.c, A.k + B.k, A.d + B.d, l), redBin(r.S, A.k + B.k, r.D, l), redBin(r.S, r.Kt, A.d + B.d, l), redBin(r.S, 0, r.D, l), redBin(r.S, r.K1, r.D, l)];
  const opts = cand.filter((h, i) => cand.indexOf(h) === i).slice(0, 4);
  return mcItem(mq, "bn-diff", { mask:stdMask(mq), q:`Which single fraction is equal to ${qHTML(mq)}?`, opts,
    why:`Rename both in ${ordPl(r.D)}: the WHOLE top is multiplied. ${solBin(mq)}` });
}
function qMistakeBin(kind){
  const n = who(), op = s => `<span class="op">${s}</span>`;
  if(kind === "ren"){
    const mq = find(gB(B_COP, "+", { kA:"pos", kB:"pos" }), (q, r) => !r.sim && r.k1 > 1 && r.k2 > 1), A = mq.A, B = mq.B, l = A.l, L = LV(l), r = derive(mq);
    return mcItem(mq, "bn-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hf(hTop(r.N1, l, A.k), r.D)} + ${hf(hTop(r.N2, l, B.k), r.D)} = ${hf(hTop(r.S, l, A.k + B.k), r.D)}`,
      opts:[ `Only the ${L} terms were multiplied. The bottom of ${hTerm(A)} was multiplied by ${r.k1}, so the WHOLE top must be: ${r.k1}(${topOf(A)}) = ${hTop(r.N1, l, r.K1)}.`,
             `${r.D} is the wrong denominator: ${ordPl(A.d)} and ${ordPl(B.d)} should be renamed in ${ordPl(A.d + B.d)}.`,
             `The numbers on top should have been left out, because only the ${L} terms are renamed.`,
             `Nothing: the numbers on top are whole numbers already, so they stay the same.` ],
      why:`The WHOLE top is multiplied by the same number as the bottom. ${solBin(mq)}` });
  }
  if(kind === "sign"){
    const mq = find(gB(B_COP.concat(B_REL), "-", { kA:"pos", kB:"neg" }), (q, r) => !r.sim && r.k2 > 1 && gcd(gcd(r.S, r.K1 + r.K2), r.D) === 1 && r.K1 + r.K2 !== 0);
    const A = mq.A, B = mq.B, l = A.l, L = LV(l), r = derive(mq), b = Math.abs(r.K2);
    const fA = r.k1 === 1 ? topOf(A) : `${r.k1}(${topOf(A)})`;
    return mcItem(mq, "bn-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} took away an algebraic fraction:</span>${qHTML(mq)} = ${hf(`${fA}${op("−")}${r.k2}(${topOf(B)})`, r.D)} = ${hf(`${hTop(r.N1, l, r.K1)}${op("−")}${hNum(r.N2, l)}${op("−")}${b}`, r.D)} = ${hBin(r.S, r.K1 + r.K2, r.D, l)}`,
      opts:[ `The − takes away ALL of ${r.k2}(${topOf(B)}): −${r.k2}(${topOf(B)}) = −${hNum(r.N2, l)} + ${b}, not −${hNum(r.N2, l)} − ${b}.`,
             `Only the ${L} should be multiplied by ${r.k2}: ${r.k2}(${topOf(B)}) is ${hNum(r.N2, l)} − ${Math.abs(B.k)}.`,
             `The bottom should be ${A.d + B.d}: when one fraction is taken away from another, the bottoms are added.`,
             `Nothing: the − only belongs to the first term in the brackets, so the working is right.` ],
      why:`Taking away ${hTerm(B)} takes away its number too, and a number that is taken away, taken away again, comes back. ${solBin(mq)}` });
  }
  if(kind === "cancel"){
    for(let i = 0; i < 200; i++){
      const d = pick([4, 6, 8]), l = LET1(), p = rnd(1, d - 1), mq = mkQ(TB(1, l, d, p), "+", TB(1, l, d, d - p));
      if(!fitsB(mq) || USED.has(sig(mq))) continue;
      USED.add(sig(mq));
      const L = LV(l), top = `2${L} + ${d}`, h = d / 2;
      return mcItem(mq, "bn-mistake", { ask:`What went wrong?`,
        working:`<span class="who">${n} added two algebraic fractions, then simplified:</span>${qHTML(mq)} = ${hf(top, d)} = 2${L} + 1`,
        opts:[ `Only the ${d} on top was divided by ${d}, not the 2${L}. EVERY term on the top must be divided: ${hf(top, d)} = ${hf(`${L} + ${h}`, h)}.`,
               `${hf(top, d)} can't be simplified at all, because the top has an ${L} in it.`,
               `The bottoms should have been added, to give ${hf(top, 2 * d)}.`,
               `Nothing: ${d} ÷ ${d} = 1, so the answer is 2${L} + 1.` ],
        why:`To divide the top by ${d}, EVERY term on the top must be divided, and 2${L} ÷ ${d} isn't 2${L}. Divide the top and the bottom by 2: ${solBin(mq)}` });
    }
    throw new Error("no cancel question");
  }
  /* identity: a value that makes every top 0 proves nothing */
  for(let i = 0; i < 200; i++){
    const l = "x", pr = pick([[2, 3], [2, 5], [3, 4]]), a = pr[0], b = pr[1], k = pick([1, 2, 3]);
    const mq = mkQ(TB(1, l, a, k), "+", TB(1, l, b, k));
    if(!fitsB(mq) || USED.has(sig(mq))) continue;
    USED.add(sig(mq));
    const L = LV(l), v = a * b - k, Rv = rat(2 * a * b, a + b), claim = hf(hTop(2, l, 2 * k), a + b);
    return mcItem(mq, "bn-mistake", { q:`${n} says that ${qHTML(mq)} = ${claim}. To check, ${n} put in ${L} = −${k}, and both sides came to 0.`, ask:`What is wrong with ${n}'s check?`,
      opts:[ `With ${L} = −${k} every top is 0, so both sides are 0 whatever the bottoms are. That proves nothing: with ${nw(`${L} = ${v}`)}, the left side is ${a + b} but the right side is ${hRat(Rv)}.`,
             `Nothing: if both sides are equal for one value of ${L}, they are equal for every value of ${L}.`,
             `${nw(`${L} = −${k}`)} isn't allowed: a negative number can't go on the top of a fraction.`,
             `The check is fine: a negative value is the best one to try, because it tests the signs.` ],
      why:`Both sides must be equal for EVERY value of ${L}. With ${L} = −${k}, every top is 0, so any bottoms would give 0. ${solBin(mq)}, not ${claim}: with ${L} = ${v}, ${a + b} ≠ ${hRat(Rv)}.` });
  }
  throw new Error("no identity question");
}
/* ---- worded questions ---- */
function qContextBin(kind){
  const n = who();
  if(kind === "sum"){
    const mq = find(gB(B_COP.concat(B_REL), "+", { kA:"pos", kB:"any", l:"x" }), noSim);
    return qSingle(mq, "bn-context", { q:`Two pieces of pipe are joined end to end. One is ${hTerm(mq.A, "cA")} m long and the other is ${hTerm(mq.B, "cB")} m long. How long is the joined pipe? Write it as a single fraction.`,
      line:`<span class="whenL">Length</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>` });
  }
  if(kind === "diff"){
    const mq = find(gB(B_COP.concat(B_REL), "-", { kA:"pos", kB:"any", l:"x" }), (q, r) => noSim(q, r) && r.Kt > 0);
    return qSingle(mq, "bn-context", { q:`A plank is ${hTerm(mq.A, "cA")} m long. ${n} cuts a piece ${hTerm(mq.B, "cB")} m long off it. How long is the piece that is left? Write it as a single fraction.`,
      line:`<span class="whenL">Left</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>` });
  }
  const mq = find(gB(B_COP.concat(B_REL), "+", { cA:[1, 2, 3], cB:[1, 2], kA:"any", kB:"any", l:"x" }), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1) && r.Kt > 0);
  return qSingle(mq, "bn-context", { q:`${n} cycles ${hTerm(mq.A, "cA")} km in the morning and ${hTerm(mq.B, "cB")} km in the afternoon. How far does ${n} cycle altogether? Write it as a single fraction.`,
    line:`<span class="whenL">Distance</span><span class="eqS">=</span>@F0@<span class="unitW">km</span>` });
}

/* ---- the levels ---- */
const LEVELS_BN = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Same and related denominators with a number on top: what (x + 3)/4 means, renaming (x + 1)/2 in quarters, adding, and putting in a value for x." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Different denominators: the lowest common denominator, renaming both tops (the WHOLE top is multiplied), negative numbers on top, taking away, and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Taking away a top with a negative number (the sign changes), numbers in front of x, answers that simplify, a value that is a fraction, a worded question and a mistake to spot." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"A whole and a fraction, work backwards to a missing fraction, solve for x, the cancelling trap, harder subtractions, and the flaw in someone's check." }
};
function buildPaperBin(level){
  USED = new Set(); lastNames = [];
  if(level === "sweet") return [
    qSingle(find(gB(B_SAME, "+", { kA:"pos", kB:"pos" }), (q, r) => !r.sim && r.S < r.D), "bn-same"),
    qMeaningBin(),
    qRenameBin(find(gB(B_REL, "+", { kA:"pos", kB:"pos" }), (q, r) => r.k1 > 1 && r.k2 === 1), false),
    qSingle(find(gB(B_REL, "+", { kA:"pos", kB:0 }), (q, r) => !r.sim), "bn-diff"),
    qSingle(find(gB(B_SAME, "-", { cA:[2, 3], kA:"pos", kB:0 }), (q, r) => !r.sim), "bn-same"),
    valueQ(gB(B_REL, "+", { kA:"pos", kB:"pos" }), noSim, false),
    qSingle(find(gB(B_REL, "+", { kA:"pos", kB:"pos" }), (q, r) => !r.sim), "bn-diff"),
    qRenameBin(find(gB(B_REL, "+", { cA:[2, 3], kA:"pos", kB:"pos" }), (q, r) => r.k1 > 1 && r.k2 === 1 && q.A.c > 1), false),
    qSingle(find(gB(B_SAME, "+", { cA:[1, 2], cB:[1, 2], kA:"pos", kB:"pos" }), (q, r) => !r.sim && q.A.c + q.B.c >= 3), "bn-same"),
    qSingle(find(gB(B_REL, "+", { cA:[1, 2], cB:[1, 2], kA:"pos", kB:"pos" }), (q, r) => !r.sim && (q.A.c > 1 || q.B.c > 1)), "bn-diff")
  ];
  if(level === "mild") return [
    qSingle(find(gB(B_COP, "+", { kA:"pos", kB:"pos" }), noSim), "bn-diff"),
    qLCD(find(gB(B_SHARED, "+", { kA:"pos", kB:"any" })), "bn-rename"),
    qRenameBin(find(gB(B_COP, "+", { kA:"pos", kB:"neg" }), (q, r) => r.k1 > 1 && r.k2 > 1), true),
    qSingle(find(gB(B_COP, "+", { kA:"neg", kB:"pos" }), noSim), "bn-diff"),
    qSingle(find(gB(B_COP.concat(B_REL), "-", { kA:"pos", kB:"pos" }), noSim), "bn-subtract"),
    qSingle(find(gB(B_COP, "-", { cA:[2, 3], kA:"any", kB:0 }), noSim), "bn-diff"),
    valueQ(gB(B_COP, "+", { kA:"any", kB:"any" }), noSim, false),
    qMistakeBin("ren"),
    qSingle(find(gB(B_COP.concat(B_REL), "+", { kA:"neg", kB:"neg" }), noSim), "bn-diff"),
    qEquivBin()
  ];
  if(level === "medium") return [
    qSingle(find(gB(B_COP.concat(B_REL), "-", { kA:"pos", kB:"neg" }), noSim), "bn-subtract"),
    qSingle(find(gB(B_COP.concat(B_REL), "+", { cA:[1, 2, 3], cB:[1, 2, 3], kA:"any", kB:"any" }), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1)), "bn-diff"),
    qSingle(find(gB(B_REL.concat(B_SHARED), "+", { kA:"any", kB:"any" }), (q, r) => r.sim), "bn-simplify"),
    qMistakeBin("sign"),
    qSingle(find(gB(B_COP.concat(B_REL), "-", { cA:[1, 2, 3], cB:[1, 2], kA:"any", kB:"any" }), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1) && q.B.k !== 0), "bn-subtract"),
    qRenameBin(find(gB(B_COP, "-", { cA:[1, 2, 3], cB:[1, 2, 3], kA:"any", kB:"neg" }), (q, r) => r.k1 > 1 && r.k2 > 1 && (q.A.c > 1 || q.B.c > 1)), true),
    valueQ(gB(B_COP, "-", { kA:"any", kB:"any" }), noSim, true),
    qContextBin("diff"),
    qSingle(find(gB(B_REL.concat(B_COP, B_SHARED), "-", { kA:"any", kB:"neg" }), (q, r) => r.sim), "bn-simplify"),
    qSingle(find(gB(B_COP, "-", { kA:"neg", kB:"pos" }), (q, r) => noSim(q, r) && r.Kt < 0), "bn-subtract")
  ];
  return [
    qSingle(find(gWholeB("-", false), noSim), "bn-whole"),
    qMissingBin(),
    qSolveBin(find(gB(B_COP.concat(B_REL), "+", { kA:"any", kB:"any" }), (q, r) => noSim(q, r) && solveOpts(q).length > 0)),
    qMistakeBin("cancel"),
    qSingle(find(gB(B_COP.concat(B_SHARED), "-", { cA:[2, 3], cB:[1, 2, 3], kA:"any", kB:"neg" }), (q, r) => noSim(q, r) && q.A.c > 1 && q.B.c > 1), "bn-subtract"),
    qMistakeBin("identity"),
    qSingle(find(gB(B_REL.concat(B_SHARED, B_COP), "-", { cA:[1, 2, 3], cB:[1, 2, 3], kA:"any", kB:"any" }), (q, r) => r.sim && (q.A.c > 1 || q.B.c > 1)), "bn-simplify"),
    qContextBin("trip"),
    qSolveBin(find(gB(B_COP, "-", { kA:"any", kB:"any" }), (q, r) => noSim(q, r) && solveOpts(q).length > 0)),
    qSingle(find(gWholeB("+", true), noSim), "bn-whole")
  ];
}

/* ---- the levels ---- */
const LEVELS_AF = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Same denominators, renaming into a denominator that fits (halves into quarters), adding and subtracting with those, and putting in a value for the pronumeral." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Different denominators: the lowest common denominator, renaming both, a whole and a fraction, simplest form, a value, a worded question and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Two pronumerals, denominators with a common factor, simplest form, negative answers, a whole minus a fraction, worded questions and a mistake to spot." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Work backwards to a missing fraction or denominator, solve for the pronumeral, two pronumerals subtracted, and spot the flaw in someone's reasoning." }
};
const LEVELS = BIN ? LEVELS_BN : LEVELS_AF;
const ORDER = ["sweet", "mild", "medium", "spicy"];
/* values of the pronumeral that sit on the ruler (vmax() for this question) and give a whole number, or a half or quarter */
function valueOpts(mq, frac){
  const r = derive(mq), Vm = Math.max(12, 2 * r.D), opts = [];
  for(let v = 2; v <= Vm; v++){ const val = valOf(mq, v); if(frac ? (r.bin ? [2, 3, 4] : [2, 4]).includes(val[1]) : val[1] === 1) opts.push(v); }
  return opts;
}
const valueQ = (gen, ok, frac) => { const mq = find(gen, (q, r) => (!ok || ok(q, r)) && valueOpts(q, frac).length > 0); return qValue(mq, pick(valueOpts(mq, frac))); };
function buildPaper(level){
  if(BIN) return buildPaperBin(level);
  USED = new Set(); lastNames = [];
  if(level === "sweet") return [
    qSingle(find(gSame("+"), (q, r) => !r.sim && r.S < r.D), "af-same"),
    qRename(find(gPair(PAIRS_REL, "+", "first"), (q, r) => r.k1 > 1 && r.k2 === 1), false),
    qSingle(find(gPair(PAIRS_REL, "+", false), (q, r) => noSim(q, r) && r.S < r.D), "af-diff"),
    qSingle(find(gSame("-"), (q, r) => pos(q, r) && noSim(q, r)), "af-same"),
    valueQ(gPair(PAIRS_REL, "+", false), noSim, false),
    qEquiv(),
    qSingle(find(gPair(PAIRS_REL, "-", false), (q, r) => pos(q, r) && noSim(q, r)), "af-diff"),
    qRename(find(gPair(PAIRS_REL, "+", "one"), (q, r) => r.k1 > 1 && r.k2 === 1 && q.A.c > 1), false),
    qSingle(find(gPair(PAIRS_REL, "+", "one"), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1)), "af-diff"),
    qSingle(find(gSame("+"), (q, r) => !r.sim && r.S > r.D), "af-same")
  ];
  if(level === "mild") return [
    qSingle(find(gPair(PAIRS_COP, "+", false), noSim), "af-diff"),
    qLCD(find(gPair(PAIRS_SHARED, "+", false))),
    qRename(find(gPair(PAIRS_COP, "+", "one"), (q, r) => r.k1 > 1 && r.k2 > 1), true),
    qSingle(find(gPair(PAIRS_COP, "-", false), (q, r) => pos(q, r) && noSim(q, r)), "af-diff"),
    qSingle(find(gPair(PAIRS_COP, "+", "one"), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1)), "af-diff"),
    qSingle(find(gWhole("+", 1), noSim), "af-whole"),
    qSingle(find(gPair(PAIRS_REL, "+", false), (q, r) => r.sim), "af-simplify"),
    valueQ(gPair(PAIRS_COP, "+", false), noSim, false),
    qMistake("tops"),
    qContext("sum")
  ];
  if(level === "medium") return [
    qSingle(find(gPair(PAIRS_COP, "-", "both"), (q, r) => pos(q, r) && noSim(q, r) && q.A.c > 1 && q.B.c > 1), "af-diff"),
    qSingle(find(gTwo("+", false, false), (q, r) => r.ren && !r.sim), "af-two"),
    qSingle(find(gPair(PAIRS_SHARED, pick(["+", "-"]), "both"), (q, r) => pos(q, r) && noSim(q, r) && r.D < q.A.d * q.B.d), "af-diff"),
    qSingle(find(gTwo(pick(["+", "-"]), true, false)), "af-two"),
    qSingle(find(gPair(PAIRS_REL.concat(PAIRS_SHARED), pick(["+", "-"]), "one"), (q, r) => pos(q, r) && r.sim), "af-simplify"),
    qSingle(find(gPair(PAIRS_COP.concat(PAIRS_REL), "-", "one"), (q, r) => !r.two && r.S < 0), "af-negative"),
    qSingle(find(gWhole("-", pick([1, 2])), (q, r) => pos(q, r) && noSim(q, r)), "af-whole"),
    qMistake(pick(["unlike", "ren"])),
    qContext("diff"),
    valueQ(gPair(PAIRS_COP, "+", false), noSim, true)
  ];
  return [
    qSingle(find(gTwo("-", false, true), (q, r) => r.ren && !r.sim && q.A.c > 1 && q.B.c > 1), "af-two"),
    qMissing(false),
    qSolve(find(gPair(PAIRS_COP, "+", false), noSim), pick([1, 2, 3])),
    qSingle(find(gPair(PAIRS_REL.concat(PAIRS_SHARED), "+", "both"), (q, r) => r.sim && r.rn > r.rd), "af-simplify"),
    qMissing(true),
    qSingle(find(gTwo("-", false, false), (q, r) => r.ren && !r.sim && r.N2 > 1), "af-two"),
    qMistake("identity"),
    qContext("tank"),
    qMistake("cancel"),
    qSolve(find(gPair(PAIRS_COP, "-", false), (q, r) => pos(q, r) && noSim(q, r)), pick([2, 3, 4]))
  ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const dpOf = raw => { const m = String(raw).match(/\.(\d+)/); return m ? m[1].length : 0; };
/* a top like 7x, -x, 3x + 2y, (3x+2y): { terms:{ x:7 } } — letters together (5xy) make one key */
function parseLin(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/[×*·]/g, "");
  if(!s) return null;
  if(/^\(.*\)$/.test(s)) s = s.slice(1, -1);
  const terms = {}, seen = new Set(); let i = 0, any = false, dup = false;
  while(i < s.length){
    let sign = 1;
    if(s[i] === "+" || s[i] === "-"){ sign = s[i] === "-" ? -1 : 1; i++; }
    else if(any) return { bad:true };
    let num = ""; while(i < s.length && /[0-9]/.test(s[i])) num += s[i++];
    let lets = ""; while(i < s.length && /[a-z]/.test(s[i])) lets += s[i++];
    if(!num && !lets) return { bad:true };
    const key = lets.split("").sort().join("");
    if(seen.has(key)) dup = true; seen.add(key);
    terms[key] = (terms[key] || 0) + (num ? parseInt(num, 10) : 1) * sign;
    any = true;
  }
  for(const k in terms) if(terms[k] === 0) delete terms[k];
  return { terms, dup };
}
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase().replace(/[−–—]/g, "-").replace(/^[a-z]\s*=\s*/, "").replace(/,/g, "").replace(/\s+/g, " ").trim();
  if(!s) return NaN;
  let neg = false; if(s[0] === "-"){ neg = true; s = s.slice(1).trim(); }
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").trim();
  let m, v = NaN;
  if((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) v = +m[3] ? +m[1] + m[2] / m[3] : NaN;
  else if((m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/))) v = +m[2] ? m[1] / m[2] : NaN;
  else if(/^\d*\.?\d+$/.test(s)) v = parseFloat(s);
  return neg ? -v : v;
}
function simplest(t, den){ let g = Math.abs(den); for(const k in t) g = gcd(g, t[k]); return g === 1; }
function markFrac(f, vNum, vDen){
  const fixed = !!f.fixDen;
  /* the whole fraction typed in the top box (7x/12): split it */
  const sl = String(vNum == null ? "" : vNum).split("/");
  if(sl.length === 2 && !empty(sl[0]) && !empty(sl[1])){
    const d2 = sl[1].trim().replace(/[−–—]/g, "-");
    if(fixed){ if(Number(d2) !== f.fixDen) return { invalid:`The bottom is ${f.fixDen} already: type just the top.` }; vNum = sl[0]; }
    else if(empty(vDen) || String(vDen).trim() === d2){ vNum = sl[0]; vDen = d2; }
    else return { invalid:"Type the top in the top box and the bottom in the bottom box." };
  }
  if(empty(vNum) && (fixed || empty(vDen))) return { invalid:"Type your answer first." };
  if(empty(vNum)) return { invalid:"Fill in the top of the fraction too." };
  if(!fixed && empty(vDen) && f.ans.den !== 1) return { invalid:"Fill in the bottom of the fraction too." };
  if(BIN && /[()]/.test(String(vNum).trim().replace(/^\((.*)\)$/, "$1"))) return { invalid:"Expand the brackets and collect like terms first: type the top like 5x + 7." };
  const p = parseLin(vNum);
  if(!p || p.bad) return { invalid:BIN ? "Type the top like 5x + 7 or 2x − 3: whole numbers and the letter." : "Type the top like 7x, −x or 3x + 2y: whole numbers and the letters." };
  let den = fixed ? f.fixDen : empty(vDen) ? 1 : Number(String(vDen).trim().replace(/[−–—]/g, "-"));
  if(!Number.isInteger(den)) return { invalid:"Type the bottom as a whole number, like 12." };
  if(den === 0) return { invalid:"The bottom of a fraction can't be 0." };
  const t = p.terms;
  if(sameVal(t, den, f.ans.num, f.ans.den)){
    if(den < 0) return { nudge:"Right value. Now put the negative sign on the top, not the bottom." };
    if(BIN && p.dup) return { nudge:"Right value. Now collect the like terms: the top should have one term with the letter and one number." };
    if(!fixed && !simplest(t, den)) return { nudge:"That is equal to the answer, but it isn't in simplest form yet. Divide the top and the bottom by a common factor." };
    return { ok:true };
  }
  const keys = Object.keys(f.ans.num);
  if(keys.length === 1 && Object.keys(t).length === 1 && t[""] != null && sameVal({ [keys[0]]:t[""] }, den, f.ans.num, f.ans.den))
    return { nudge:`Nearly: don't forget the pronumeral. Pieces of ${LV(keys[0])} make a number of ${LV(keys[0])}s, so the top needs the ${LV(keys[0])}.` };
  const w = (f.wrongs || []).find(x => x.test(t, den));
  return { ok:false, why:w ? w.msg : null };
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:"Type a number, like 24, 7/2 or 3 1/2." };
  const a = f.ans[0] / f.ans[1];
  if(Math.abs(v - a) < 1e-9) return { ok:true };
  if(dpOf(raw) >= 1 && Math.abs(v - a) < .006) return { nudge:"Nearly: give the exact value, as a fraction or a mixed number." };
  const w = (f.wrongs || []).find(x => Math.abs(v - x.v) < 1e-9);
  return { ok:false, why:w ? w.msg : null };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "frac" ? markFrac(f, s.vals[f.base], f.fixDen ? null : s.vals[f.base + 1]) : markNum(f, s.vals[f.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean), slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(s.t === "mc") return setPrompt("", "");          /* room for the options: the model has its own buttons */
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: Show me, or stretch a bar</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "frac" && f.fixDen) return `<span class="fIn one"><input class="cell num${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="The top of the fraction"><span class="bar"></span><span class="fixd">${f.fixDen}</span></span>`;
  if(f.t === "frac") return `<span class="fIn"><input class="cell num${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="The top of the answer fraction"><span class="bar"></span><input class="cell den${m}" data-v="${f.base + 1}" inputmode="numeric" autocomplete="off" value="${val(f.base + 1)}"${ro} aria-label="The bottom of the answer fraction"></span>`;
  if(f.t === "den") return `<span class="fIn one"><span class="fixn">${f.top}</span><span class="bar"></span><input class="cell den${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="The missing denominator"></span>`;
  return `<input class="cell ans${m}" data-v="${f.base}" inputmode="decimal" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${L.replace(/@F(\d)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j))}</div>`).join("");
  if(s.fields.some(f => f.t === "frac" && !f.fixDen) && !(s.last || s.skipped)) h += BIN ? `<div class="typeHint">Top: like <kbd>5x + 7</kbd> or <kbd>2x − 3</kbd> &nbsp;·&nbsp; bottom: a number</div>`
    : `<div class="typeHint">Top: like <kbd>7x</kbd>, <kbd>−x</kbd> or <kbd>3x + 2y</kbd> &nbsp;·&nbsp; bottom: a number</div>`;
  else if(s.fields.some(f => f.fixDen) && !(s.last || s.skipped)) h += `<div class="typeHint">Type the top, like <kbd>${BIN ? "3x + 6" : "4x"}</kbd></div>`;
  return h;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${glue(it.q)}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${glue(it.ask)}</div>`;
  if(it.given) h += `<div class="eqLine given">${it.given}</div>`;
  h += answerHTML(it, s);
  if(it.note && !it.settled) h += `<div class="qNote">${it.note}</div>`;
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(!it.seen){ it.seen = true; S.step = 1; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  drawModel();
  if(fitBoard()) drawModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      /* Enter in the top box moves to the bottom box first */
      if(inp.classList.contains("num") && !inp.closest(".fIn.one")){ const d = inp.parentNode.querySelector("input.den"); if(d && empty(d.value)){ d.focus(); return; } }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok;
  if(!it.probe) it.v = Object.assign({}, S.v);
  const keep = S.step;
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page (as the Earning Money quiz): the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 220, 540));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); hintKey = ""; drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer" (as Earning Money)
   ===================================================================== */
const CALC_KEY = "mmt.algebraicFractionsQuiz.calc";
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["=", "eq", "eq full"]
  ];
  /* recursive descent: + − × ÷, brackets, Ans, implicit × (3(4)) — no eval */
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= prim(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } return prim(); }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  const show = v => { if(Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-9 && v !== 0)) return v.toPrecision(8); return String(+v.toPrecision(11)); };
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = expr || "0";
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = !(shown != null || (() => { try{ evaluate(expr); return !!expr; } catch(e){ return false; } })()) || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷]$/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
    lastInput.value = show(v); s.vals[+lastInput.dataset.v] = lastInput.value; lastInput.classList.remove("right", "wrong");
    lastInput.focus({ preventScroll:true });
    lastInput.classList.add("flash"); setTimeout(() => lastInput && lastInput.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${lab === "⌫" ? "delete" : lab}">${lab}</button>`).join("")
      + `<button type="button" class="ck put" data-k="put" title="Copy the result into the answer box">Put in answer &#8629;</button>`;
    $("calcKeys").addEventListener("mousedown", e => { if(e.target.closest(".ck")) e.preventDefault(); });
    $("calcKeys").addEventListener("click", e => { const b = e.target.closest(".ck"); if(b) press(b.dataset.k); });
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      const inCalc = open && (document.activeElement === document.body || $("calc").contains(document.activeElement));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":"." };
      if(/^[0-9]$/.test(e.key)) press(e.key);
      else if(map[e.key]) press(map[e.key]);
      else if(e.key === "Enter" || e.key === "="){ press("eq"); }
      else if(e.key === "Backspace") press("back");
      else if(e.key === "Escape") toggle(false);
      else if(e.key === "Delete") press("clear");
      else return;
      e.preventDefault();
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ place(); paint(); }
  }
  return { build, toggle, press, evaluate, value, paint, allowed, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_BN = { "bn-meaning":"What a binomial top means", "bn-same":"Same denominators", "bn-rename":"Renaming the whole top", "bn-diff":"Different denominators",
  "bn-subtract":"Taking away (the sign changes)", "bn-simplify":"Simplest form", "bn-whole":"A whole and a fraction", "bn-value":"Substituting and solving",
  "bn-context":"Worded questions", "bn-back":"Working backwards", "bn-mistake":"Spot the mistake" };
const CAT_AF = { "af-same":"Same denominators", "af-rename":"Renaming and the lowest common denominator", "af-diff":"Different denominators",
  "af-simplify":"Simplest form", "af-whole":"A whole and a fraction", "af-two":"Two pronumerals", "af-negative":"Negative answers",
  "af-value":"Substituting and solving", "af-context":"Worded questions", "af-back":"Working backwards", "af-mistake":"Spot the mistake" };
const CAT_NAMES = BIN ? CAT_BN : CAT_AF;
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
function buildLevelList(){
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${L0.d}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; Q.calcUsed = Calc.open; MQ = null;
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
$("toolsBtn").addEventListener("click", e => {
  e.stopPropagation();
  const m = $("toolsMenu"), was = m.classList.contains("open");
  m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
});
document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__AFQ__ = { BIN, CFG, S, Q, LEVELS, ORDER, buildPaper, fitsB, solBin, slipsBin, qSig:sig, solveOpts, slips, stdMask, startLevel, scores, finish, next, check, paint, markStep, markFrac, markNum, parseLin, parseNum, Calc,
  modelNext, modelBack, limitStep, HIDE, drawModel, derive, ansOf, valOf, sameVal, get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };
})();
