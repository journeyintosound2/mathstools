/* =====================================================================
   COMPOUND INTEREST AND DEPRECIATION — STUDENT QUIZ (2026-12-06)
                                                 built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/compound-interest-quiz/quiz-src.js + the teaching tool's
   bar engine (tools/tool-shell/src/compound-interest.html), joined by
   tools/compound-interest-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Simple Interest quiz's pattern: the card on the left is ONE question
   and ONE answer space; the panel on the right is THE MODEL — the teaching
   tool's own bars for that question (a percentage of what is there now,
   add it, the multiplier, the power), stepped with Show me ▸ / ◀. The
   model never shows the answer: wherever it would be drawn or written it
   reads "?" until the question is settled, and where the picture itself
   would give it away (the time, the principal) the story stops early and
   runs to its end only once the question is settled.

   The ladder (MA5-FIN-C-02) climbs by what is asked, not by bigger numbers:
     Sweet   one year at a time: the next year, year-by-year tables, the
             multiplier for adding a percentage, two and three years.
     Mild    the multiplier and its power: amounts and interest over several
             years, depreciation, the overall change, a mistake to spot.
     Medium  other compounding periods, depreciation with any numbers,
             compound against simple, the principal, a mistake to spot.
     Spicy   monthly compounding, the time (target, doubling, half value),
             the principal, two offers, a mistake to spot.

   The CALCULATOR is a switch in the top bar (or C), with a power key;
   "Put in answer" copies the result into the box. ?calc=0 takes it away.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge is free; Next on an
   unanswered question counts it as wrong. A wrong answer that matches a
   known slip gets its own message. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"compound-interest-student-quiz", title:"Compound Interest and Depreciation", mastery:"compound-interest" };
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
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const eqS = s => `<span class="eq">${s}</span>`;

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:1, pr:1, tw:null, q:null, probe:null, ex:{ R:10, T:5 }, exCache:null,
  set:{ pred:false, bench:true, formula:false, whatIf:false, friendly:true, kind:"mix", ask:"mix", back:"mix", mode:"grow" }
};
let MQ = null;          /* the question whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   HIDING THE ANSWER
   Every string the engine draws passes through MASK. Until the question
   is settled, the answer's tokens read "?". PH hides what the marker
   would give away.
   ===================================================================== */
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function compileTokens(it){ it.rx = (it.tokens || []).map(t => new RegExp("(^|[^0-9.,½¼¾⅓⅔])" + escRx(t) + "(?![0-9½¼¾⅓⅔]|[.,][0-9])", "g")); }
function MASK(s){
  const it = MQ; s = String(s);
  if(!it || it.settled || !it.rx) return s;
  for(const r of it.rx) s = s.replace(r, "$1?");
  return s;
}
/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step
   The teaching tool's bars for THIS question. Before the question is
   settled the story stops where the working stops (it.mEnd) and the
   answer reads "?"; once settled it runs on to it.mEndS (if any).
   ===================================================================== */
const shell = { panel:true };
function cutAt(name){
  const i = name === "A1" ? IX.A[1] : name === "A2" ? IX.A[2] : IX[name];
  if(i == null || i < 0 || i >= ST.length - 1) return;
  ST.length = i + 1;
  for(const k in IX){
    if(typeof IX[k] === "number" && IX[k] > i) IX[k] = -1;
    else if(Array.isArray(IX[k])) IX[k] = IX[k].map(v => v > i ? -1 : v);
  }
}
function buildModel(){
  const it = MQ;
  buildSteps();
  cutAt(it.settled && it.mEndS ? it.mEndS : it.mEnd);
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.probe = null; S.exCache = null;
  S.q = it.mq; buildModel();
  S.step = clamp(it.mStep || 1, 1, lastStep()); S.pr = 1;
}
function renderText(){
  const k = S.step, st = ST[k], prev = k >= 2 ? ST[k - 1] : null;
  const handing = prev && S.pr < .42, show = handing ? prev : st, n = handing ? k - 1 : k;
  const o = handing ? 1 - ease(seg(S.pr, .1, .42)) : k === 1 && !S.tw ? 1 : ease(seg(S.pr, .64, .92));
  const s = $("stmt"), si = $("stmtIn"), html = MASK(show.m || "");
  const fk = html + "@" + s.clientWidth;
  if(s.dataset.sig !== fk){
    s.dataset.sig = fk; si.innerHTML = html; si.style.fontSize = "";
    const need = si.scrollWidth, room = s.clientWidth - 8;
    if(need > room && room > 0) si.style.fontSize = Math.max(.45, room / need).toFixed(3) + "em";
  }
  s.style.opacity = o.toFixed(3);
  const hint = $("bHint"), h = `<span><b>${n}. ${MASK(show.t)}</b>${MASK(show.tip || "")}</span>`, hk = h + "@" + hint.clientWidth;
  if(hint.dataset.sig !== hk){
    hint.innerHTML = h; hint.dataset.sig = hk;
    /* the step's words keep ONE height, so the board never moves: a long tip on a narrow panel is set a little smaller */
    const sp = hint.firstChild, base = Math.round(parseFloat(getComputedStyle(hint).minHeight)) + 1; let f = 1;
    while(hint.offsetHeight > base && f > .72){ f -= .04; sp.style.fontSize = f.toFixed(2) + "em"; }
  }
  hint.style.opacity = o.toFixed(3);
}
function drawModel(){
  if(!MQ) return;
  renderText(); renderBoard(); panelHead();
  MQ.mStep = S.step;
}
const DUR = { start:1400, rate:1300, pct:1900, add:2200, pred:2200, y3:3200, mul:2600, pow:1900, int:1500, curve:2100, split:2400, zoom:3400, formula:2200,
  bmul:1800, bans:1600, pmul:1800, pans:1700 };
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
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  S.tw = { dir, dur:st.dur || DUR[st.ph] || 1500 };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= lastStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
function modelEnd(){ if(!MQ) return; S.tw = null; S.step = lastStep(); S.pr = 1; drawModel(); }
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k];
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${MASK(st.t)}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  $("mNext").disabled = k >= n && !S.tw;
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const lastNames = [];
function who(){
  let n; do { n = pick(NAMES); } while(lastNames.includes(n));
  lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6);
  return n;
}
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", extra:"", working:"", tokens:[], mEnd:"pow", mEndS:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keep = ws => ws.filter(w => w && w.on !== false && isFinite(w.v) && w.v > 0);
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, o || {});
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"%" }, o || {});
const fNum = (lab, ans, unit, o) => Object.assign({ lab, mode:"num", ans, pre:"", unit }, o || {});
const fracC = v => Math.abs(v - Math.round(v)) > 1e-4;   /* has a part of a cent */
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const halfCent = v => Math.abs(v - Math.floor(v) - .5) < .012;
const sup = k => `<sup>${k}</sup>`;
const eqv = v => fracC(v) ? "≈" : "=";

/* ---- numbers ---- */
const P_F = [1000, 2000, 4000, 5000, 8000, 10000, 20000, 2500, 3000, 6000];
const R_F = [10, 20, 5, 4, 8, 6, 25, 15];
const anyP = () => 100 * 50 * rnd(12, 480), anyR = () => rnd(6, 50) / 4;
const PER_R = { half:[10, 8, 6, 12, 5, 4, 7, 9], quarter:[8, 12, 4, 6, 10, 16, 20, 5, 7], month:[12, 6, 18, 24, 9, 3, 4.8, 7.2, 8.4, 3.6] };
const PER_T = { half:[2, 3, 4, 5], quarter:[1, 1.5, 2, 2.5, 3], month:[.5, 1, 1.5, 2, 3] };
const val = x => typeof x === "function" ? x() : Array.isArray(x) ? pick(x) : x;
const mk = o => derive(Object.assign({ mode:"grow", ctx:"inv", per:"year", find:"A" }, o));
const tidyK = (q, k) => { for(let i = 1; i <= k; i++) if(!cents(amt(q, i))) return false; return true; };
/* a question's numbers: never one this paper has used, never an answer that sits on half a cent */
function roll(make, ok){
  let q = null;
  for(let t = 0; t < 500; t++){
    q = make();
    const key = [q.mode, q.P, q.R, q.per, q.T, q.X || ""].join("|");
    if(USED.has(key) && t < 400) continue;
    if(ok && !ok(q) && t < 480) continue;
    if(halfCent(q.End) || halfCent(q.I) || halfCent(q.P)) continue;
    USED.add(key); return q;
  }
  return q;
}
const grow = o => roll(() => mk({ name:o.name || who(), ctx:o.ctx || (Math.random() < .72 ? "inv" : "loan"), P:o.P ? val(o.P) : 100 * pick(P_F), R:val(o.R || R_F), T:val(o.T), per:o.per || "year", find:o.find || "A" }),
  q => (o.tidy ? tidyK(q, o.tidy) : true) && (!o.ok || o.ok(q)));
function dep(o){
  return roll(() => { const it = pick(ITEMS);
    return mk({ mode:"dep", name:o.name || who(), ctx:it[0], P:100 * (o.any ? (it[3] / 20) * rnd(Math.ceil(it[1] * 20 / it[3]), Math.floor(it[2] * 20 / it[3])) : it[3] * rnd(Math.ceil(it[1] / it[3]), Math.floor(it[2] / it[3]))),
      R:val(o.R || [10, 20, 25, 15, 30]), T:val(o.T), find:o.find || "A" }); },
    q => (o.tidy ? tidyK(q, o.tidy) : true) && (!o.ok || o.ok(q)));
}

/* ---- words ---- */
const uW = q => UNIT[q.per];
const mP = q => `${mS(q)}${sup(q.n)}`;
const acct = q => q.ctx === "inv" ? "investment" : "loan";
const headG = (q, noT) => `${q.name} ${q.ctx === "inv" ? "invests" : "borrows"} ${qp("pay", fmt$(q.P))} at ${qp("pct", `${pcS(q.R)} p.a.`)}, ${qp("mon", `compounded ${PERW[q.per]}`)}${noT ? "" : `, for ${qp("hrs", timeWords(q))}`}.`;
const headD = q => `${q.name} buys a ${q.ctx} for ${qp("pay", fmt$(q.P))}. It loses ${qp("pct", pcS(q.R))} of its value each year.`;
const perWhy = q => q.per === "year" ? "" : `${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)} each ${uW(q)}, and ${timeWords(q)} is ${plural(q.n, uW(q))}. `;
const whyA = q => `${perWhy(q)}Each ${uW(q)} is × ${mS(q)}: ${eqS(`${fmt$(q.P)} × ${mP(q)} ${eqv(q.End)} ${fmt$(q.End)}`)}.`;
const simpleEnd = q => q.P + q.g * q.n * q.I1;
const slipSimple = q => ({ v:simpleEnd(q), on:q.n > 1, msg:q.g > 0
  ? `That adds the same ${fmt$(q.I1)} every ${uW(q)}, which is simple interest. Compound interest is ${pcS(q.r)} of the new amount each ${uW(q)}.`
  : `That takes off the same ${fmt$(q.I1)} every year. It loses ${pcS(q.r)} of what it is worth now, so the loss gets smaller.` });
const slipTimesN = q => ({ v:q.P * q.m * q.n, on:q.n > 1, msg:`That is × ${mS(q)} × ${q.n}. Multiply by ${mS(q)}, ${q.n} times: × ${mP(q)}.` });
const slipOne = q => ({ v:amt(q, 1), on:q.n > 1, msg:`That is after 1 ${uW(q)}. Keep multiplying by ${mS(q)} for all ${plural(q.n, uW(q))}.` });
function slipsPer(q){
  if(q.per === "year") return [];
  const a = q.P * Math.pow(1 + q.R / 100, q.T), b = q.P * Math.pow(q.m, q.T), c = q.P * Math.pow(1 + q.R / 100, q.n);
  return [ { v:a, msg:`That compounds once a year. Compounded ${PERW[q.per]}, the rate is ${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)} each ${uW(q)}, for ${plural(q.n, uW(q))}.` },
           { v:b, on:q.T % 1 === 0, msg:`The rate is right, but ${timeWords(q)} is ${plural(q.n, uW(q))}, so the power is ${q.n}.` },
           { v:c, on:c < q.P * 50, msg:`${pcS(q.R)} is the rate for a whole year. Each ${uW(q)} gets ${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)}.` } ];
}

/* --- one more year: a percentage of what is there NOW, then add it (or take it off) --- */
function qNext(isDep){
  const q = isDep ? dep({ T:1, R:[10, 20, 25, 15, 30, 5] })
    : roll(() => mk({ name:who(), P:100 * pick([1100, 1210, 2200, 2400, 5250, 4400, 10500, 6600, 3300, 8800, 12100, 2420, 5500]), R:pick([10, 5, 20, 4]), T:1 }), q => cents(q.End));
  return item({ mq:q, mEnd:"A1",
    q:isDep ? `A ${q.ctx} is worth ${qp("pay", fmt$(q.P))} today. It loses ${qp("pct", pcS(q.R))} of its value each year.`
      : `${q.name}'s account holds ${qp("pay", fmt$(q.P))}. It earns ${qp("pct", `${pcS(q.R)} p.a.`)} interest, ${qp("mon", "compounded yearly")}.`,
    ask:isDep ? `What is it worth ${qp("hrs", "one year from now")}?` : `How much is in the account ${qp("hrs", "one year from now")}?${toCent(q.End)}`,
    steps:[ step("num", { cat:"ci-next", fields:[ fMoney(isDep ? "Value =" : "Amount =", q.End, { wrongs:keep([
        { v:q.I1, msg:isDep ? `That is the value it loses. Take it off the ${fmt$(q.P)}.` : `That is the interest for the year. It stays in the account: add it to the ${fmt$(q.P)}.` },
        { v:q.P + q.I1, on:isDep, msg:`It loses value, so take the ${fmt$(q.I1)} off.` } ]) }) ],
      why:() => `${pcS(q.R)} of ${fmt$(q.P)} is ${fmt$(q.I1)}. ${eqS(`${fmt$(q.P)} ${isDep ? "−" : "+"} ${fmt$(q.I1)} = ${fmt$(q.End)}`)}.` }) ],
    tokens:[fmt$(q.End)] });
}
/* --- a year-by-year table with one box to fill --- */
function qTable(k, cell){
  const q = grow({ T:k, tidy:k, ctx:"inv", R:[10, 20, 5, 4, 25] }), A = i => amt(q, i), ch = A(k) - A(k - 1);
  const rows = []; for(let i = 1; i <= k; i++){
    const last = i === k;
    rows.push(`<tr><td>${i}</td><td class="cP">${fmt$(A(i - 1))}</td><td class="${last && cell === "int" ? "askCell" : "cR"}">${last ? (cell === "int" ? "?" : "") : fmt$(A(i) - A(i - 1))}</td><td class="${last && cell === "end" ? "askCell" : "cP"}">${last ? (cell === "end" ? "?" : "") : fmt$(A(i))}</td></tr>`); }
  const ans = cell === "int" ? ch : A(k);
  return item({ mq:q, mEnd:k === 2 ? "A2" : "y3",
    q:`${headG(q, true)} The table follows the investment year by year.`,
    extra:`<table class="yt"><thead><tr><th>Year</th><th>Start</th><th>Interest (${pcS(q.R)})</th><th>End</th></tr></thead><tbody>${rows.join("")}</tbody></table>`,
    ask:`What goes in the box marked ${qp("tot", "?")}`,
    steps:[ step("num", { cat:"ci-table", fields:[ fMoney(cell === "int" ? `Year ${k} interest =` : `End of year ${k} =`, ans, { wrongs:keep(cell === "int" ? [
        { v:q.I1, msg:`That is year 1's interest. In year ${k} the interest is ${pcS(q.R)} of ${fmt$(A(k - 1))}, the amount at the start of that year.` },
        { v:A(k), msg:`That is the amount at the end of the year. The box is the interest: ${pcS(q.R)} of ${fmt$(A(k - 1))}.` } ] : [
        { v:A(k - 1) + q.I1, msg:`That adds year 1's interest again. Year ${k}'s interest is ${pcS(q.R)} of ${fmt$(A(k - 1))}.` },
        { v:ch, msg:`That is year ${k}'s interest. Add it to the ${fmt$(A(k - 1))} the year started with.` } ]) }) ],
      why:() => `Year ${k} starts with ${fmt$(A(k - 1))}. ${pcS(q.R)} of ${fmt$(A(k - 1))} is ${fmt$(ch)}${cell === "end" ? `, and ${eqS(`${fmt$(A(k - 1))} + ${fmt$(ch)} = ${fmt$(A(k))}`)}` : ""}.` }) ],
    tokens:cell === "int" ? [fmt$(ch), fmt$(A(k))] : [fmt$(A(k))] });
}
/* --- the multiplier: add 6% is x 1.06, lose 15% is x 0.85, and back again --- */
function qMult(kind, rates){
  let r, m, key; do { r = pick(rates); key = "m" + kind + r; } while(USED.has(key) && USED.size < 200); USED.add(key);
  const down = kind === "dec" || kind === "rateDec"; m = +(1 + (down ? -1 : 1) * r / 100).toFixed(6);
  const q = mk({ mode:down ? "dep" : "grow", name:who(), ctx:down ? "car" : "inv", P:100000, R:r, T:3 });
  const A = i => amt(q, i), hide = [1, 2, 3].flatMap(i => [fmt$(A(i)), fmt$(Math.abs(A(i) - A(i - 1)))]);
  if(kind === "inc" || kind === "dec") return item({ mq:q, mEnd:"mul",
    q:down ? `A car loses ${qp("pct", pcS(r))} of its value every year.` : `An amount grows by ${qp("pct", pcS(r))} every year.`,
    ask:`What single number do you ${qp("tot", "multiply by")} to get from one year to the next?`,
    steps:[ step("num", { cat:"ci-mult", fields:[ fNum("Multiply by", m, "", { pre:"×", inv:"Type the multiplier as a decimal, like 1.06.",
        nudges:[{ v:100 + (down ? -r : r), msg:`That is the percentage. Write it as a decimal: divide by 100.` }], wrongs:keep([
        { v:r / 100, msg:down ? `× ${dec(r / 100)} finds the ${pcS(r)} that is lost. What is left is 100% − ${pcS(r)}.` : `× ${dec(r / 100)} finds the interest on its own. The new amount keeps the 100% as well: 100% + ${pcS(r)}.` },
        { v:1 + r / 100, on:down, msg:`× ${dec(1 + r / 100)} makes it bigger. It loses value: 100% − ${pcS(r)}.` },
        { v:1 + r / 10, on:!down && r < 10, msg:`${pcS(r)} is ${dec(r / 100)}, not ${dec(r / 10)}.` },
        { v:r, msg:`Multiplying by ${dec(r)} makes it ${dec(r)} times as big. ${pcS(r)} as a decimal is ${dec(r / 100)}.` } ]) }) ],
      why:() => `${eqS(`100% ${down ? "−" : "+"} ${pcS(r)} = ${pcS(100 + (down ? -r : r))}`)}, and ${pcS(100 + (down ? -r : r))} as a decimal is ${eqS(dec(m))}.` }) ],
    tokens:[dec(m), pcS(100 + (down ? -r : r))] });
  return item({ mq:q, mEnd:"mul",
    q:down ? `Each year, the value of a machine is ${qp("tot", `× ${dec(m)}`)}.` : `Each year, the amount in an account is ${qp("tot", `× ${dec(m)}`)}.`,
    ask:down ? `What percentage of its value does it ${qp("pct", "lose each year")}?` : `What is the ${qp("pct", "interest rate")} each year?`,
    steps:[ step("num", { cat:"ci-mult", fields:[ fPct(down ? "Loses" : "Rate =", r, { unit:down ? "% each year" : "% p.a.", wrongs:keep([
        { v:m * 100, msg:down ? `${dec(m)} is ${pcS(m * 100)}: that is what is LEFT each year. The loss is 100% − ${pcS(m * 100)}.` : `${dec(m)} is ${pcS(m * 100)}: the whole amount and the interest together. The interest is the part above 100%.` } ]) }) ],
      why:() => `${dec(m)} is ${pcS(m * 100)}, and ${eqS(`${down ? `100% − ${pcS(m * 100)}` : `${pcS(m * 100)} − 100%`} = ${pcS(r)}`)}.` }) ],
    tokens:[pcS(r)].concat(hide) });
}
/* --- the final amount, and the interest --- */
function qAmount(o){
  const q = grow(o), inv = q.ctx === "inv";
  return item({ mq:q, q:headG(q),
    ask:(inv ? `What is the investment ${qp("tot", "worth at the end")}?` : `How much does ${q.name} ${qp("tot", "owe at the end")}?`) + toCent(q.End),
    steps:[ step("num", { cat:q.per === "year" ? "ci-amount" : "ci-period", fields:[ fMoney("Amount =", q.End, { wrongs:keep([
        slipSimple(q), slipTimesN(q), slipOne(q), ...slipsPer(q),
        { v:q.I, msg:`That is the interest. The question asks for the whole amount: add the ${fmt$(q.P)}.` } ]) }) ],
      why:() => whyA(q) }) ],
    tokens:[fmt$(q.End), fmt$(q.I)] });
}
function qInterest(o){
  const q = grow(Object.assign({ find:"I" }, o)), inv = q.ctx === "inv";
  return item({ mq:q, mEnd:"int", q:headG(q),
    ask:`How much ${qp("tot", "interest")} does ${inv ? "it earn" : q.name + " pay"}?${toCent(q.I)}`,
    steps:[ step("num", { cat:q.per === "year" ? "ci-interest" : "ci-period", fields:[ fMoney("Interest =", q.I, { wrongs:keep([
        { v:q.End, msg:`That is the final amount. The interest is what was added: take away the ${fmt$(q.P)}.` },
        { v:q.n * q.I1, on:q.n > 1, msg:`That is simple interest: the same ${fmt$(q.I1)} every ${uW(q)}. With compound interest, each ${uW(q)}'s interest is ${pcS(q.r)} of the new amount.` },
        { v:q.I1, on:q.n > 1, msg:`That is the first ${uW(q)}'s interest only.` },
        ...slipsPer(q).map(w => Object.assign({}, w, { v:w.v - q.P })) ]) }) ],
      why:() => `${whyA(q)} Interest: ${eqS(`${fmt$(q.End)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)}.` }) ],
    tokens:[fmt$(q.End), fmt$(q.I)] });
}
/* --- depreciation: what it is worth, and what it has lost --- */
function qDep(o){
  const q = dep(o), loss = q.find === "I", keepP = q.P * Math.pow(q.r / 100, q.n);
  return item({ mq:q, mEnd:loss ? "int" : "pow", q:headD(q),
    ask:(loss ? `How much value has it ${qp("tot", "lost")} after ${qp("hrs", timeWords(q))}?` : `What is it ${qp("tot", "worth")} after ${qp("hrs", timeWords(q))}?`) + toCent(loss ? q.I : q.End),
    steps:[ step("num", { cat:"ci-dep", fields:[ fMoney(loss ? "Value lost =" : "Value =", loss ? q.I : q.End, { wrongs:keep(loss ? [
        { v:q.End, msg:`That is what it is worth now. The loss is ${fmt$(q.P)} take away that.` },
        { v:q.n * q.I1, on:q.n > 1 && q.n * q.I1 < q.P, msg:`That takes off the same ${fmt$(q.I1)} every year. It loses ${pcS(q.r)} of what it is worth now, so each loss is smaller.` },
        { v:q.I1, on:q.n > 1, msg:`That is the first year's loss only.` } ] : [
        slipSimple(q), slipOne(q),
        { v:q.P * Math.pow(1 + q.r / 100, q.n), msg:`× ${dec(1 + q.r / 100)} makes it worth more. It loses ${pcS(q.r)}, so it keeps ${pcS(100 - q.r)}: × ${mS(q)}.` },
        { v:keepP, on:keepP >= 1, msg:`× ${dec(q.r / 100)} keeps only ${pcS(q.r)}. Losing ${pcS(q.r)} keeps ${pcS(100 - q.r)}: × ${mS(q)}.` },
        { v:q.I, msg:`That is the value it has lost. The question asks what it is worth now.` } ]) }) ],
      why:() => `Losing ${pcS(q.r)} keeps ${pcS(100 - q.r)}, so each year is × ${mS(q)}: ${eqS(`${fmt$(q.P)} × ${mP(q)} ${eqv(q.End)} ${fmt$(q.End)}`)}.${loss ? ` Lost: ${eqS(`${fmt$(q.P)} − ${fmt$(q.End)} = ${fmt$(q.I)}`)}.` : ""}` }) ],
    tokens:[fmt$(q.End), fmt$(q.I)] });
}
/* --- other compounding periods: the rate for each period and the number of periods --- */
function qSetup(pers){
  const per = pick(pers), q = grow({ per, R:PER_R[per], T:PER_T[per].filter(t => t !== 1 || per !== "half") }), u = uW(q);
  return item({ mq:q, mEnd:"rate", mEndS:"pow", q:headG(q),
    ask:`Before any multiplying: what is the ${qp("pct", `rate each ${u}`)}, and ${qp("hrs", `how many ${u}s`)} are there?`,
    steps:[ step("num", { cat:"ci-period", fields:[
        fPct(`Rate each ${u} =`, q.r, { unit:"%", wrongs:keep([ { v:q.R, msg:`${pcS(q.R)} is the rate for a whole year. Share it over the ${q.ppy} ${u}s in a year.` }, { v:q.R * q.ppy, msg:`Divide the yearly rate by ${q.ppy}; do not multiply it.` } ]) }),
        fNum(`Number of ${u}s =`, q.n, "", { inv:"Type a whole number, like 8.", wrongs:keep([ { v:q.T, on:q.T !== q.n, msg:`That is the number of years. There are ${q.ppy} ${u}s in each year.` }, { v:q.ppy, on:q.ppy !== q.n, msg:`That is the number of ${u}s in ONE year. The ${acct(q)} runs for ${timeWords(q)}.` } ]) }) ],
      why:() => `${eqS(`${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)}`)} each ${u}, and ${timeWords(q)} is ${eqS(`${fn(q.T)} × ${q.ppy} = ${q.n}`)} ${u}s.` }) ],
    tokens:[pcS(q.r), plural(q.n, u), `${q.n}&nbsp;${u}s`] });
}
/* --- compound and simple, side by side --- */
function qVs(o){
  const q = grow(Object.assign({ ctx:"inv", T:() => rnd(3, 6), ok:q => cents(q.I1) }, o)), sI = q.n * q.I1, diff = q.I - sI;
  return item({ mq:q, mEnd:"pow", mEndS:"split",
    q:`${q.name} invests ${qp("pay", fmt$(q.P))} at ${qp("pct", `${pcS(q.R)} p.a.`)} for ${qp("hrs", timeWords(q))}.`,
    ask:`How much ${qp("tot", "more")} interest does it earn if the interest is compounded yearly than with simple interest?${toCent(diff)}`,
    steps:[ step("num", { cat:"ci-compare", fields:[ fMoney("Extra =", diff, { wrongs:keep([
        { v:q.I, msg:`That is all of the compound interest. Take away the simple interest, ${q.n} × ${fmt$(q.I1)} = ${fmt$(sI)}.` },
        { v:sI, msg:`That is the simple interest. Compound interest earns ${fmt$(q.I)}: find the difference.` },
        { v:q.End, msg:`That is the final amount with compound interest. Compare the two amounts of interest.` } ]) }) ],
      why:() => `Compound: ${eqS(`${fmt$(q.P)} × ${mP(q)} ${eqv(q.End)} ${fmt$(q.End)}`)}, so ${fmt$(q.I)} interest. Simple: ${eqS(`${q.n} × ${fmt$(q.I1)} = ${fmt$(sI)}`)}. Extra: ${eqS(`${fmt$(q.I)} − ${fmt$(sI)} = ${fmt$(diff)}`)}, the interest earned on interest.` }) ],
    tokens:[fmt$(diff), fmt$(q.End), fmt$(q.I)] });
}
/* --- two offers: a higher rate compounded yearly against a lower one compounded monthly --- */
function qOffers(){
  let q, RA, A_A, diff;
  for(let t = 0; t < 200; t++){
    const RB = pick([6, 4.8, 7.2, 3.6, 8.4, 9, 12]), T = rnd(2, 5), P = 100 * pick([5000, 8000, 10000, 20000, 40000, 50000]);
    RA = +(RB + pick([.1, .2, .3, .4])).toFixed(2);
    if(USED.has("o" + RB + "|" + RA)) continue;
    q = mk({ name:who(), P, R:RB, per:"month", T }); A_A = P * Math.pow(1 + RA / 100, T); diff = A_A - q.End;
    if(Math.abs(diff) >= 100 && !halfCent(Math.abs(diff))){ USED.add("o" + RB + "|" + RA); break; }
  }
  const say = d => `Offer ${d > 0 ? "A" : "B"}, by ${fmt$(Math.abs(d))}`;
  const sA = q.P * (1 + RA / 100 * q.T), sB = q.P * (1 + q.R / 100 * q.T), yB = q.P * Math.pow(1 + q.R / 100, q.T);
  const cand = [ say(diff), say(-diff), say(sA - sB), say(A_A - yB), "They are worth the same", say(diff * 2) ];
  const opts = [{ h:cand[0], ok:true }];
  for(const c of cand.slice(1)) if(opts.length < 4 && !opts.some(x => x.h === c)) opts.push({ h:c, ok:false });
  return item({ mq:q, q:`${q.name} has ${qp("pay", fmt$(q.P))} to invest for ${qp("hrs", timeWords(q))} and is comparing two offers.`,
    extra:`<div class="offers"><div class="offer"><b>Offer A</b>${qp("pct", `${pcS(RA)} p.a.`)} compounded yearly</div><div class="offer"><b>Offer B</b>${qp("pct", `${pcS(q.R)} p.a.`)} compounded monthly</div></div>`,
    ask:`Which offer is worth more at the end, and by how much?`,
    steps:[ step("mc", { cat:"ci-compare", opts:shuffle(opts),
      why:() => `Offer A: ${eqS(`${fmt$(q.P)} × ${dec(1 + RA / 100)}${sup(q.T)} ≈ ${fmt$(A_A)}`)}. Offer B: ${pcS(q.R)} ÷ 12 = ${pcS(q.r)} a month for ${q.n} months: ${eqS(`${fmt$(q.P)} × ${mP(q)} ≈ ${fmt$(q.End)}`)}. ${say(diff)}.` }) ],
    tokens:[fmt$(Math.abs(diff)), fmt$(A_A), fmt$(q.End)] });
}
/* --- working backwards: the principal --- */
function qPrincipal(o){
  const q = roll(() => mk({ mode:"back", find:"P", name:who(), R:val(o.R), T:val(o.T), X:100 * pick(o.X || [5000, 10000, 20000, 2000, 8000, 50000, 12000, 30000]) }));
  const r = q.r / 100;
  return item({ mq:q, mEnd:"mul", mEndS:"pow",
    q:`${q.name} wants to have ${qp("tot", fmt$(q.X))} in ${qp("hrs", timeWords(q))}. An account pays ${qp("pct", `${pcS(q.R)} p.a.`)}, ${qp("mon", "compounded yearly")}.`,
    ask:`How much must ${q.name} ${qp("pay", "invest now")}?${toCent(q.P)}`,
    steps:[ step("num", { cat:"ci-principal", fields:[ fMoney("Invest", q.P, { wrongs:keep([
        { v:q.X * Math.pow(q.m, q.n), msg:`That goes forwards from ${fmt$(q.X)}. ${fmt$(q.X)} is the END: go back by dividing by ${mS(q)} each year.` },
        { v:q.X * Math.pow(1 - r, q.n), msg:`Taking ${pcS(q.r)} off is not the same as undoing a ${pcS(q.r)} increase. To undo × ${mS(q)}, divide by ${mS(q)}.` },
        { v:q.X / (1 + r * q.n), msg:`That undoes simple interest. Each year was × ${mS(q)}, so divide by ${mS(q)}, ${q.n} times.` },
        { v:q.X / q.m, on:q.n > 1, msg:`That goes back one year. Divide by ${mS(q)} for each of the ${q.n} years.` } ]) }) ],
      why:() => `Forwards, each year is × ${mS(q)}. Backwards is ÷ ${mS(q)}: ${eqS(`${fmt$(q.X)} ÷ ${mP(q)} ${eqv(q.P)} ${fmt$(q.P)}`)}.` }) ],
    tokens:[fmt$(q.P)] });
}
/* --- working backwards: the time (whole years) --- */
function qTime(kind){
  if(kind === "half"){
    const q = roll(() => { const R = pick([10, 12.5, 15, 20, 8, 12]); let n = 0, v = 1; while(v >= .5){ v *= 1 - R / 100; n++; }
      const it = pick(ITEMS); return mk({ mode:"dep", name:who(), ctx:it[0], P:100 * it[3] * rnd(Math.ceil(it[1] / it[3]), Math.floor(it[2] / it[3])), R, T:n }); });
    const n = q.n, sl = Math.floor(50 / q.r) + 1;
    return item({ mq:q, mEnd:"mul", mEndS:"pow", q:headD(q),
      ask:`After how many ${qp("hrs", "whole years")} is it first worth ${qp("tot", "less than half")} of what ${q.name} paid?`,
      steps:[ step("num", { cat:"ci-time", fields:[ fNum("After", n, "years", { inv:"Type a whole number of years, like 6.", wrongs:keep([
          { v:n - 1, msg:`After ${n - 1} years it is worth ${fmt$(amt(q, n - 1))}, which is still more than half of ${fmt$(q.P)}.` },
          { v:sl, on:sl !== n && sl !== n - 1, msg:`That is how long a straight line takes (the same ${fmt$(q.I1)} off every year). The loss gets smaller each year, so it takes longer.` },
          { v:n + 1, msg:`It is already under half after ${n} years: ${fmt$(amt(q, n))}.` } ]) }) ],
        why:() => `Half of ${fmt$(q.P)} is ${fmt$(q.P / 2)}. Keep multiplying by ${mS(q)}: after ${n - 1} years it is ${fmt$(amt(q, n - 1))}, and after ${n} years it is ${fmt$(amt(q, n))}.` }) ],
      tokens:[] });
  }
  const dbl = kind === "double";
  const q = roll(() => { const R = pick(dbl ? [5, 6, 8, 10, 12, 15, 20, 7, 9] : [10, 5, 8, 20, 6, 4, 12, 7.5]), P = 100 * pick([1000, 2000, 5000, 10000, 4000, 8000, 20000, 500]);
    if(dbl) return mk({ mode:"back", find:"T", name:who(), P, R, X:2 * P });
    const m = 1 + R / 100, n = rnd(4, 10), lo = P * Math.pow(m, n - 1), hi = P * Math.pow(m, n);
    for(const st of [P / 2, P / 4, P / 5, P / 10, P / 20]){ const X = Math.ceil((lo + 1) / st) * st; if(X <= hi - 1 && X > lo + 1) return mk({ mode:"back", find:"T", name:who(), P, R, X }); }
    return mk({ mode:"back", find:"T", name:who(), P, R, X:2 * P }); }, q => q.n >= 3 && q.n <= 16);
  const n = q.n, sT = Math.ceil((q.X - q.P) / q.I1 - 1e-9);
  return item({ mq:q, mEnd:"mul", mEndS:"pow",
    q:`${q.name} invests ${qp("pay", fmt$(q.P))} at ${qp("pct", `${pcS(q.R)} p.a.`)}, ${qp("mon", "compounded yearly")}.`,
    ask:q.X === 2 * q.P ? `After how many ${qp("hrs", "whole years")} has the investment first ${qp("tot", "at least doubled")}?` : `After how many ${qp("hrs", "whole years")} is it first worth ${qp("tot", fmt$(q.X))} or more?`,
    steps:[ step("num", { cat:"ci-time", fields:[ fNum("After", n, "years", { inv:"Type a whole number of years, like 6.", wrongs:keep([
        { v:n - 1, msg:`After ${n - 1} years it is ${fmt$(amt(q, n - 1))}, which is still under ${fmt$(q.X)}.` },
        { v:sT, on:sT !== n && sT !== n - 1, msg:`That is how long simple interest takes (${fmt$(q.I1)} a year). Compound interest gets there sooner, because the interest grows.` },
        { v:n + 1, msg:`It has already passed ${fmt$(q.X)} after ${n} years: ${fmt$(amt(q, n))}.` } ]) }) ],
      why:() => `Keep multiplying by ${mS(q)}: after ${n - 1} years it is ${fmt$(amt(q, n - 1))} (not yet), and after ${n} years it is ${eqS(`${fmt$(q.P)} × ${mP(q)} ${eqv(amt(q, n))} ${fmt$(amt(q, n))}`)}.` }) ],
    tokens:[] });
}
/* --- the overall change: 10% a year for 3 years is not 30% --- */
function qOverall(down, ns){
  let r, n, tot, key;
  for(let t = 0; t < 300; t++){
    r = pick(down ? [10, 20, 50, 25, 30, 40, 5] : [10, 20, 5, 50, 25, 30, 100, 40]); n = pick(ns);
    tot = Math.abs(Math.pow(1 + (down ? -1 : 1) * r / 100, n) - 1) * 100; key = "ov" + down + r + n;
    if(Math.abs(tot * 100 - Math.round(tot * 100)) < 1e-7 && !USED.has(key)) break;
  }
  USED.add(key); tot = Math.round(tot * 100) / 100;
  const q = mk({ mode:down ? "dep" : "grow", name:who(), ctx:down ? "car" : "inv", P:100000, R:r, T:n }), whole = down ? 100 - tot : 100 + tot;
  const thing = down ? pick(["A car loses", "A phone loses", "A machine loses"]) : pick(["The value of a block of land grows by", "A town's population grows by", "The price of a ticket rises by"]);
  return item({ mq:q, mEnd:"pow",
    q:`${thing} ${qp("pct", pcS(r))}${down ? " of its value" : ""} every year.`,
    ask:down ? `What percentage of its value has it lost ${qp("tot", "altogether")} after ${qp("hrs", plural(n, "year"))}?` : `By what percentage has it grown ${qp("tot", "altogether")} after ${qp("hrs", plural(n, "year"))}?`,
    steps:[ step("num", { cat:"ci-overall", fields:[ fPct(down ? "Lost altogether =" : "Grown altogether =", tot, { unit:"%", wrongs:keep([
        { v:n * r, msg:`Adding the percentages only works for simple interest. Each year is × ${mS(q)}, and ${eqS(`${mS(q)}${sup(n)} = ${dec(Math.pow(q.m, n))}`)}.` },
        { v:whole, msg:down ? `${pcS(whole)} is what is LEFT. The loss is 100% − ${pcS(whole)}.` : `${pcS(whole)} is the whole new amount. The growth is the part above 100%.` } ]) }) ],
      why:() => `Each year is × ${mS(q)}. ${eqS(`${mS(q)}${sup(n)} = ${dec(Math.pow(q.m, n))}`)}, which is ${pcS(whole)} of the start: ${down ? "a loss" : "growth"} of ${pcS(tot)}. (Try it with $1,000.)` }) ],
    tokens:[pcS(tot), pcS(whole), dec(Math.pow(q.m, n)), fmt$(q.End), fmt$(q.I)] });
}
/* --- spot the mistake --- */
function qMistake(kind){
  let q, text, working, opts;
  if(kind === "simple"){
    q = grow({ T:[3, 4], tidy:3, ctx:"inv", R:[10, 20, 5] });
    text = `${headG(q)} ${q.name} worked out the final amount like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>${q.n} × ${fmt$(q.I1)} = ${fmt$(q.n * q.I1)}<br>Amount = ${fmt$(simpleEnd(q))}`;
    opts = [ { h:`That is simple interest. Compounding takes ${pcS(q.R)} of the NEW amount each year: ${fmt$(q.P)} × ${mP(q)} = ${fmt$(q.End)}.`, ok:true },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`The interest should be taken off, not added: ${fmt$(q.P - q.n * q.I1)}.` },
             { h:`Nothing: the final amount is ${fmt$(simpleEnd(q))}.` } ];
  } else if(kind === "timesN"){
    q = grow({ T:[3, 4, 5], tidy:3, ctx:"inv", R:[10, 20, 5, 4] });
    text = `${headG(q)} ${q.name} worked out the final amount like this:`;
    working = `Each year is × ${mS(q)}<br>${fmt$(q.P)} × ${mS(q)} × ${q.n} = ${fmt$(q.P * q.m * q.n)}`;
    opts = [ { h:`× ${mS(q)}, ${q.n} times, is × ${mP(q)}, not × ${mS(q)} × ${q.n}. The amount is ${fmt$(q.End)}.`, ok:true },
             { h:`The multiplier should be ${dec(1 + q.R / 10)}, not ${mS(q)}.` },
             { h:`The ${q.n} should be divided, not multiplied: ${fmt$(q.P * q.m / q.n)}.` },
             { h:`Nothing: the final amount is ${fmt$(q.P * q.m * q.n)}.` } ];
  } else if(kind === "mult16"){
    q = grow({ T:[2, 3], tidy:2, ctx:"inv", R:[6, 4, 5, 8] });
    const bad = 1 + q.R / 10;
    text = `${headG(q)} ${q.name} started like this:`;
    working = `Add ${pcS(q.R)} each year, so multiply by ${dec(bad)}<br>${fmt$(q.P)} × ${dec(bad)}${sup(q.n)} = ${fmt$(q.P * Math.pow(bad, q.n))}`;
    opts = [ { h:`${pcS(q.R)} is ${dec(q.R / 100)}, so the multiplier is ${mS(q)}, not ${dec(bad)}. The amount is ${fmt$(q.End)}.`, ok:true },
             { h:`The power should be ${q.n + 1}, because the first year counts twice.` },
             { h:`The multiplier should be ${dec(q.R / 100)}: ${fmt$(q.P)} × ${dec(q.R / 100)}${sup(q.n)}.` },
             { h:`Nothing: × ${dec(bad)} adds ${pcS(q.R)}.` } ];
  } else if(kind === "depPlus"){
    q = dep({ T:[2, 3, 4], tidy:2, R:[10, 20, 15, 25] });
    const up = q.P * Math.pow(1 + q.r / 100, q.n);
    text = `${headD(q)} ${q.name} worked out its value after ${timeWords(q)} like this:`;
    working = `${fmt$(q.P)} × ${dec(1 + q.r / 100)}${sup(q.n)} = ${fmt$(up)}`;
    opts = [ { h:`× ${dec(1 + q.r / 100)} ADDS ${pcS(q.r)}. Losing ${pcS(q.r)} keeps ${pcS(100 - q.r)}: ${fmt$(q.P)} × ${mP(q)} = ${fmt$(q.End)}.`, ok:true },
             { h:`The power should be ${q.n - 1}, because nothing is lost in the first year.` },
             { h:`It should be ${fmt$(q.P)} × ${dec(q.r / 100)}${sup(q.n)}, using the ${pcS(q.r)} as a decimal.` },
             { h:`Nothing: the ${q.ctx} is worth ${fmt$(up)}.` } ];
  } else if(kind === "depStraight"){
    q = dep({ T:[3, 4], tidy:3, R:[10, 20, 15] });
    text = `${headD(q)} ${q.name} worked out its value after ${timeWords(q)} like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>${q.n} × ${fmt$(q.I1)} = ${fmt$(q.n * q.I1)}<br>Value = ${fmt$(simpleEnd(q))}`;
    opts = [ { h:`It loses ${pcS(q.R)} of what it is worth NOW, so each loss is smaller: ${fmt$(q.P)} × ${mP(q)} = ${fmt$(q.End)}.`, ok:true },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`The losses should be added to the price: ${fmt$(q.P + q.n * q.I1)}.` },
             { h:`Nothing: the ${q.ctx} is worth ${fmt$(simpleEnd(q))}.` } ];
  } else if(kind === "period" || kind === "periodN"){
    const per = pick(["quarter", "month", "half"]);
    q = grow({ per, R:PER_R[per].filter(r => r % 1 === 0), T:[2, 3], ctx:"inv" });
    const u = uW(q), bad = kind === "period" ? q.P * Math.pow(1 + q.R / 100, q.n) : q.P * Math.pow(q.m, q.T);
    text = `${headG(q)} ${q.name} worked out the final amount like this:`;
    working = kind === "period" ? `${timeWords(q)} is ${q.n} ${u}s<br>${fmt$(q.P)} × ${dec(1 + q.R / 100)}${sup(q.n)} ≈ ${fmt$(bad)}`
      : `${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)} each ${u}<br>${fmt$(q.P)} × ${mS(q)}${sup(q.T)} ≈ ${fmt$(bad)}`;
    opts = kind === "period" ? [
        { h:`${pcS(q.R)} is the rate for a whole year. Each ${u} is ${pcS(q.R)} ÷ ${q.ppy} = ${pcS(q.r)}, so multiply by ${mS(q)}: ${fmt$(q.End)}.`, ok:true },
        { h:`${timeWords(q)} is not ${q.n} ${u}s: the power should be ${q.T}.` },
        { h:`The rate should be multiplied by ${q.ppy}, giving × ${dec(1 + q.R * q.ppy / 100)}.` },
        { h:`Nothing: the final amount is ${fmt$(bad)}.` } ] : [
        { h:`The rate is right, but ${timeWords(q)} is ${q.n} ${u}s, so the power is ${q.n}, not ${q.T}: ${fmt$(q.End)}.`, ok:true },
        { h:`The rate should stay at ${pcS(q.R)}: ${fmt$(q.P)} × ${dec(1 + q.R / 100)}${sup(q.T)}.` },
        { h:`${pcS(q.R)} ÷ ${q.ppy} is not ${pcS(q.r)}: the division is wrong.` },
        { h:`Nothing: the final amount is ${fmt$(bad)}.` } ];
  } else {      /* overall: the percentages were added */
    const r = pick([10, 20]), n = 3, m = 1 + r / 100, tot = +((Math.pow(m, n) - 1) * 100).toFixed(2);
    q = mk({ name:who(), P:100000, R:r, T:n });
    text = `A house price grows by ${qp("pct", pcS(r))} every year for ${qp("hrs", "3 years")}. ${q.name} says:`;
    working = `${pcS(r)} + ${pcS(r)} + ${pcS(r)} = ${pcS(3 * r)}<br>“It has grown by ${pcS(3 * r)} altogether.”`;
    opts = [ { h:`Each year's ${pcS(r)} is of a bigger price. ${dec(m)}${sup(3)} = ${dec(Math.pow(m, 3))}, so it has grown by ${pcS(tot)}.`, ok:true },
             { h:`The percentages should be multiplied: ${r} × ${r} × ${r} = ${(r * r * r).toLocaleString("en-AU")}%.` },
             { h:`It only grows in the first year, so the growth is ${pcS(r)}.` },
             { h:`Nothing: ${pcS(r)} a year for 3 years is ${pcS(3 * r)}.` } ];
  }
  const right = opts[0].h;
  return item({ mq:q, q:text, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"ci-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ],
    tokens:[fmt$(q.End), fmt$(q.I), dec(Math.pow(q.m, q.n))] });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"One year at a time: a percentage of what is there now, year-by-year tables, and the multiplier for adding a percentage. Friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"The multiplier and its power: final amounts and interest over several years, a first look at depreciation, and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Half-yearly, quarterly and monthly compounding, depreciation, compound against simple, and working back to the principal." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Any numbers: monthly compounding, finding the time and the principal, comparing two offers, overall percentage change, and a mistake to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const yrs = (a, b) => () => rnd(a, b);
function buildPaper(level){
  USED = new Set();
  if(level === "sweet") return [
    qNext(false), qTable(2, "int"), qMult("inc", [10, 20, 5, 25, 50]), qTable(2, "end"), qNext(false),
    qAmount({ T:[2], tidy:2, ctx:"inv", R:[10, 20, 5] }), qMult("inc", [4, 6, 8, 3, 12, 15]), qTable(3, "end"),
    qAmount({ T:[3], tidy:3, ctx:"inv", R:[10, 20, 5, 4] }), qInterest({ T:[2], tidy:2, ctx:"inv", R:[10, 5, 20, 4, 8] }) ];
  if(level === "mild") return [
    qMult("dec", [10, 20, 25, 15, 5, 30]), qAmount({ T:yrs(3, 5), tidy:3, R:R_F }), qNext(true), qInterest({ T:yrs(3, 5), tidy:3, R:R_F }),
    qDep({ T:[2, 3], tidy:2 }), qMult("rate", [4.5, 6, 2.5, 7.5, 12, 3.5]), qAmount({ T:yrs(4, 8), R:[2.5, 3.5, 4.5, 6.5, 7.5, 12.5, 7, 9] }),
    qOverall(false, [2]), qDep({ T:[3, 4], find:"I", tidy:2 }), qMistake(pick(["simple", "timesN", "mult16"])) ];
  if(level === "medium") return [
    qSetup(["quarter", "half"]), qAmount(perPick(["half", "quarter"])), qDep({ T:yrs(3, 6), any:true, R:[12, 15, 18, 22.5, 12.5, 17.5, 8] }),
    qVs({ tidy:3 }), qSetup(["month"]), qAmount(perPick(["month"])), qPrincipal({ R:[10, 5, 20, 8, 4], T:[2, 3, 4] }),
    qInterest(perPick(["quarter", "half"])), qOverall(Math.random() < .5, [2, 3]), qMistake(pick(["depPlus", "depStraight", "period"])) ];
  return [
    qAmount(Object.assign(perPick(["month"]), { P:anyP })), qTime("target"), qPrincipal({ R:[3.5, 4.5, 5.5, 6.5, 7, 7.5, 9, 11, 12.5], T:yrs(3, 9), X:[3500, 7500, 12000, 18000, 24000, 36000, 45000, 60000] }),
    qOffers(), qTime("double"), qDep({ T:yrs(4, 9), any:true, find:pick(["A", "I"]), R:[8, 12, 12.5, 14, 16, 17.5, 18, 22, 22.5, 27.5] }),
    qInterest(Object.assign(perPick(["month", "quarter"]), { P:anyP, ctx:"loan" })), qTime("half"), qVs({ P:anyP, R:anyR, T:yrs(4, 9) }), qMistake(pick(["periodN", "overall", "depStraight"])) ];
}
function perPick(pers){ const per = pick(pers); return { per, R:PER_R[per], T:PER_T[per] }; }

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^[$×x*]\s*/, "").replace(/\s*(%\s*)?(p\.?a\.?|per annum|per year|a year)\.?$/, "").replace(/\s*(%|percent|years?|yrs?|months?|quarters?|half-years?|dollars?)\.?$/, "")
    .replace(/,/g, "").replace(/\s+/g, " ").trim();
  if(!s) return NaN;
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").trim();
  let m;
  if((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return +m[3] ? +m[1] + m[2] / m[3] : NaN;
  if((m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
  if(/^\d*\.?\d+$/.test(s)) return parseFloat(s);
  return NaN;
}
const dpOf = raw => { const m = String(raw).match(/\.(\d+)/); return m ? m[1].length : 0; };
const empty = s => String(s == null ? "" : s).trim() === "";
function moneyOK(c, ans){ return Math.abs(c - Math.round(ans)) < .5 + 1e-6 || (fracC(ans) && (Math.abs(c - Math.floor(ans)) < 1e-6 || Math.abs(c - Math.ceil(ans)) < 1e-6)); }
function markField(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:f.inv || (f.mode === "money" ? "Type an amount of money, like 385.50." : f.mode === "pct" ? "Type the percentage as a number, like 6.5." : "Type a number.") };
  if(f.mode === "money"){
    const c = v * 100;
    if(dpOf(raw) > 2 && Math.abs(c - f.ans) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(moneyOK(c, f.ans)) return { ok:true };
    if(dpOf(raw) === 0 && Math.round(f.ans) % 100 !== 0 && Math.abs(c - f.ans) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).find(x => Math.abs(c - x.v) < 1);
    return { ok:false, why:w ? w.msg : null };
  }
  if(Math.abs(v - f.ans) < 1e-6) return { ok:true };
  if(f.mode === "pct" && Math.abs(v * 100 - f.ans) < 1e-6) return { nudge:`Give it as a percentage, like 6.5, not as a decimal.` };
  const nd = (f.nudges || []).find(x => Math.abs(v - x.v) < 1e-6); if(nd) return { nudge:nd.msg };
  const w = (f.wrongs || []).find(x => Math.abs(v - x.v) < 1e-6);
  return { ok:false, why:w ? w.msg : null };
}
function markStep(it, s){
  if(s.t === "num"){
    const res = s.fields.map((f, i) => markField(f, s.vals[i]));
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
const curItem = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the bars if they help: press Show me</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
function answerHTML(it, s){
  const locked = s.last || s.skipped;
  if(s.t === "num") return `<div class="answers">` + s.fields.map((f, i) => {
    const m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : s.vals[i];
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*=\s*$/, ""))}${f.mode === "money" ? " in dollars" : f.mode === "pct" ? " as a percentage" : ""}"><span class="unit">${f.unit}</span></label>`;
  }).join("") + `</div>`;
  return `<div class="mcList">` + s.opts.map((o, i) => {
    const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    const show = locked && o.ok ? " right" : "";
    return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
  }).join("") + `</div>`;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = curItem(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.extra) h += it.extra;
  if(it.working) h += `<div class="working">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "num" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  drawModel();
  if(fitBoard()) drawModel();
  fitCard();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = curItem(), s = it.steps[0];
  lastInput = card.querySelector("input[data-i]:not([readonly])");
  card.querySelectorAll("input[data-i]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.i] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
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
  const el = $("qCard").querySelector("input[data-i]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok;
  const keep = S.step;
  loadModel(it, true);
  S.step = ok ? clamp(keep, 1, lastStep()) : lastStep(); S.pr = 1;      /* a wrong first answer: the whole story */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
}
function check(){
  const it = curItem(), s = it.steps[0];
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
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = curItem();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page (as the Area Model quizzes): the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 220, 560));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
/* a long question (a mistake to spot, two offers) is set a little smaller, so the card never scrolls on a laptop */
function fitCard(){
  const c = $("qCard"); c.classList.remove("tight", "tighter", "top");
  if(window.innerWidth <= 980) return;
  const over = () => c.scrollHeight > c.clientHeight + 1;
  if(over()){ c.classList.add("tight"); if(over()){ c.classList.add("tighter"); if(over()) c.classList.add("top"); } }
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); fitCard(); drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.compoundInterestQuiz.calc";
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["%", "%", "op"], ["x\u02b8", "^", "op"], ["=", "eq", "eq w2"]
  ];
  /* recursive descent: + − × ÷, powers (^), brackets, Ans, % (÷ 100), implicit × (3(4)) — no eval */
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()%^".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= unary(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } let v = prim(); while(peek() && peek().o === "%"){ take(); v /= 100; } if(peek() && peek().o === "^"){ take(); v = Math.pow(v, unary()); } return v; }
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
      if(shown != null){ expr = /^[+−×÷%^]$/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = curItem(); if(!it) return; const s = it.steps[0];
    lastInput.value = show(v); s.vals[+lastInput.dataset.i] = lastInput.value; lastInput.classList.remove("right", "wrong");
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
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":".", "%":"%", "^":"^" };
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
const CAT_NAMES = { "ci-next":"The next year", "ci-table":"Year-by-year tables", "ci-mult":"The multiplier", "ci-amount":"The final amount",
  "ci-interest":"The interest earned", "ci-dep":"Depreciation", "ci-period":"Other compounding periods", "ci-compare":"Compound and simple compared",
  "ci-overall":"Overall percentage change", "ci-principal":"Find the principal", "ci-time":"Find the time", "ci-mistake":"Spot the mistake" };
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
  $("certLine").innerHTML = `${CFG.title} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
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
    tool:CFG.tool, topic:"number",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.title + " — " + L0.name + ": " + s.score + "/" + s.total,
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
window.__CIQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, loadModel, MASK, drawModel, get ST(){ return ST; }, get IX(){ return IX; }, fmt$, fn, pcS, dec, derive, amt, mk,
  qNext, qTable, qMult, qAmount, qInterest, qDep, qSetup, qVs, qOffers, qPrincipal, qTime, qOverall, qMistake, get MQ(){ return MQ; } };
})();