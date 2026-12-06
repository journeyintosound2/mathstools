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
  /* ---------------- money in CENTS (kept exact, rounded only to show); rates in percent ---------------- */
  function fmt$(c){
    const neg = c < -0.5, a = Math.abs(Math.round(c + (c < 0 ? -1e-6 : 1e-6))), d = Math.floor(a / 100), ct = a % 100;
    return (neg ? "−$" : "$") + d.toLocaleString("en-AU") + (ct ? "." + String(ct).padStart(2, "0") : "");
  }
  const num = c => { const a = Math.round(c + 1e-6); return a % 100 ? (a / 100).toFixed(2) : String(a / 100); };
  const fmtAxis = c => { const d = c / 100; return "$" + (d >= 10000 ? (d / 1000).toLocaleString("en-AU") + "k" : d.toLocaleString("en-AU")); };
  const cents = v => Math.abs(v - Math.round(v)) < 1e-4;
  const nc = v => cents(v) ? "" : ` <span class="w">(nearest cent)</span>`;
  const dec = (x, dp) => String(+(+x).toFixed(dp == null ? 6 : dp));
  const pcS = r => dec(r, 4) + "%";
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const FR = [[0, ""], [.25, "¼"], [.5, "½"], [.75, "¾"]];
  const fn = x => { const n = Math.floor(x + 1e-9), f = x - n; for(const [v, s] of FR) if(Math.abs(f - v) < 1e-6) return n === 0 && s ? s : n + s; return dec(x, 2); };
  const PPY = { year:1, half:2, quarter:4, month:12 };
  const PERW = { year:"yearly", half:"half-yearly", quarter:"quarterly", month:"monthly" };
  const UNIT = { year:"year", half:"half-year", quarter:"quarter", month:"month" };
  const CAP = { year:"Year", half:"Half-year", quarter:"Quarter", month:"Month" };
  const plural = (k, u) => `${k} ${u}${k === 1 ? "" : "s"}`;
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supH = k => `<sup>${k}</sup>`;

  const NAMES = ["Ruben","Priya","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Marco","Lily"];
  const ITEMS = [["car", 18000, 42000, 1000], ["ute", 30000, 64000, 2000], ["laptop", 1200, 3200, 200], ["tractor", 60000, 140000, 10000], ["phone", 1000, 2000, 100],
    ["caravan", 40000, 90000, 5000], ["coffee machine", 2000, 6000, 500], ["delivery van", 36000, 60000, 2000], ["camera", 1500, 4500, 500], ["forklift", 20000, 48000, 4000]];


  function series(P, m, upTo){ const A = [P]; for(let k = 1; k <= upTo; k++) A.push(r6(A[k - 1] * m)); return A; }
  function derive(q){
    q.ppy = PPY[q.per]; q.g = q.mode === "dep" ? -1 : 1;
    const r12 = v => Math.round(v * 1e12) / 1e12;                      /* tidy the float, keep the precision: 10% a year monthly is 0.8333...% */
    q.r = r12(q.R / q.ppy); q.m = r12(1 + q.g * q.r / 100);
    if(q.find === "P"){ q.n = Math.round(q.T * q.ppy); q.P = q.X / Math.pow(q.m, q.n); }
    if(q.find === "T"){ let k = 0, v = q.P; while(v < q.X - 1e-4 && k < 400){ v = r6(v * q.m); k++; } q.n = k; q.T = k; }
    else q.n = Math.round(q.T * q.ppy);
    q.I1 = q.P * q.r / 100;
    q.A = series(q.P, q.m, Math.max(q.n, 3) + 2);
    if(q.find === "P") q.A[q.n] = q.X;
    q.End = q.A[q.n]; q.I = Math.abs(q.End - q.P);
    return q;
  }
  const amt = (q, k) => { while(q.A.length <= k) q.A.push(r6(q.A[q.A.length - 1] * q.m)); return q.A[k]; };
  const simple = (q, k) => Math.max(0, q.P + q.g * k * q.I1);
  const mS = q => dec(q.m);
  const unitW = q => UNIT[q.per];
  const timeWords = q => q.T < 1 && q.per === "month" ? plural(Math.round(q.T * 12), "month") : `${fn(q.T)} year${q.T > 1 + 1e-9 ? "s" : ""}`;


  /* the tip for year 1: how to find the percentage without a calculator */
  function benchTip(q){
    const P = q.P, r = q.r, d = v => fmt$(v);
    if(!S.set.bench) return `1% is ${d(P / 100)} (÷ 100). ${dec(r, 4)} lots of that is ${d(q.I1)}.`;
    const t = P / 10, o = P / 100, f = P / 20;
    if(r === 10) return `10% is one tenth: ${d(P)} ÷ 10 = ${d(t)}.`;
    if(r === 5) return `10% is ${d(t)}, and 5% is half of that: ${d(f)}.`;
    if(r === 20) return `10% is ${d(t)}, so 20% is double: ${d(2 * t)}.`;
    if(r === 25) return `25% is one quarter: ${d(P)} ÷ 4 = ${d(P / 4)}.`;
    if(r === 50) return `50% is one half: ${d(P)} ÷ 2 = ${d(P / 2)}.`;
    if(r === 15) return `10% is ${d(t)} and 5% is ${d(f)}, so 15% is ${d(t + f)}.`;
    if(r === 30) return `10% is ${d(t)}, so 30% is 3 lots: ${d(3 * t)}.`;
    if(r === 1) return `1% is one hundredth: ${d(P)} ÷ 100 = ${d(o)}.`;
    if(r === 2 || r === 3 || r === 4) return `1% is ${d(o)}, so ${r}% is ${r} lots: ${d(r * o)}.`;
    if(r === 6 || r === 7) return `5% is ${d(f)} and 1% is ${d(o)}, so ${r}% is ${d(f)} + ${d((r - 5) * o)} = ${d(q.I1)}.`;
    if(r === 8 || r === 9) return `10% is ${d(t)} and 1% is ${d(o)}, so ${r}% is ${d(t)} − ${d((10 - r) * o)} = ${d(q.I1)}.`;
    if(r === 12) return `10% is ${d(t)} and 1% is ${d(o)}, so 12% is ${d(t)} + ${d(2 * o)} = ${d(q.I1)}.`;
    if(r === 2.5) return `10% is ${d(t)}, 5% is ${d(f)}, and 2.5% is half again: ${d(f / 2)}.`;
    if(r === 1.5 || r === .5 || r === 2.5 || r === 4.5 || r === 3.5) return `1% is ${d(o)} and half of 1% is ${d(o / 2)}, so ${dec(r)}% is ${d(q.I1)}.`;
    return `1% is ${d(o)} (÷ 100). ${dec(r, 4)} lots of that is ${d(q.I1)}.`;
  }

  /* ---------------- the steps (data) ----------------
     Each step: { ph, t (title), m (the line of maths), tip, btn, dur, cam:{x, y} }.  x = the last period on screen, y = the top of
     the dollar axis (cents).  IX names the steps the drawing asks about; a step that is not in this question is -1. */
  let ST = [], IX = {}, HAND = 3;
  const P$ = v => `<span class="cP">${fmt$(v)}</span>`, R$ = s => `<span class="cR">${s}</span>`, X$ = s => `<span class="cX">${s}</span>`,
    A$ = v => `<span class="cA">${fmt$(v)}</span>`, I$ = v => `<span class="cI">${fmt$(v)}</span>`, H$ = s => `<span class="cH">${s}</span>`, W$ = s => `<span class="w">${s}</span>`;
  /* EVERY LINE ON SCREEN IS TRUE AS WRITTEN. Amounts are carried exactly and shown to the cent, so a line worked from
     the SHOWN numbers can land a cent away from the shown answer (22.5% of $1,414.38 is $318.24 on a calculator when the
     exact start was $1,414.375). Such a line reads "≈" and drops "(nearest cent)". The line is evaluated as printed. */
  function shownVal(e){
    e = e.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/[$,]/g, "").replace(/(\d+(?:\.\d+)?)%\s*of/g, "($1/100)*").replace(/(\d+(?:\.\d+)?)%/g, "($1)").replace(/\^(\d+)/g, "**$1").trim();
    if(!/^[\d\s.+\-*/()]+$/.test(e)) return null;
    try { return Function("return (" + e + ")")(); } catch(x){ return null; }
  }
  function truthful(m){
    const cut = m.indexOf("→"), head = cut < 0 ? m : m.slice(0, cut), tail = cut < 0 ? "" : m.slice(cut);
    const t = head.replace(/<sup>(.*?)<\/sup>/g, "^$1").replace(/<span class="w">\(nearest cent\)<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\?\s*$/, "");
    if(/…|≈/.test(t)) return m;
    const parts = t.split("="); if(parts.length !== 2) return m;
    const a = shownVal(parts[0]), b = shownVal(parts[1]); if(a == null || b == null) return m;
    if(Math.abs(a - b) <= .005 + 1e-7) return m;
    return head.replace(" = ", " ≈ ").replace(/ ?<span class="w">\(nearest cent\)<\/span>/g, "") + tail;
  }
  function add(o){ if(o.m) o.m = truthful(o.m); ST.push(o); return ST.length - 1; }
  function zoomTo(q){
    if(q.g < 0) return Math.max(q.n + 2, Math.min(40, Math.ceil(100 / q.r) + 2));
    const z = Math.ceil(Math.log(8) / Math.log(q.m) / 5) * 5;
    return clamp(z, Math.max(2 * q.n, q.n + 5), 120);
  }
  function buildFwd(){
    const q = S.q, n = q.n, dep = q.g < 0, u = unitW(q), U = CAP[q.per], nm = q.name, A = k => amt(q, k), ms = mS(q), rs = pcS(q.r);
    HAND = Math.min(n, 3);
    const yE = dep ? q.P * 1.5 : Math.max(A(HAND) * 1.22, q.P * 2), camE = { x:Math.max(HAND, 2), y:yE };
    const camN = { x:Math.max(n, 2), y:dep ? q.P * 1.3 : Math.max(A(n) * 1.2, q.P * 1.5) };
    const Z = q.Z = zoomTo(q), camZ = { x:Z, y:dep ? q.P * 1.16 : amt(q, Z) * 1.1 };
    const it = dep ? `the ${q.ctx}` : q.ctx === "inv" ? "the investment" : "the loan", chg = dep ? "loss" : "interest";
    IX = { P:[], A:[], pred:-1, y3:-1, rate:-1, rest:-1, int:-1, formula:-1, ex:-1, mulArc:-1 };
    add({ ph:"card", t:"The question", cam:camE });
    IX.start = add({ ph:"start", btn:"Start", t:dep ? "What it is worth today" : "The principal", cam:camE,
      m:`${W$(`${U} 0:`)} ${P$(q.P)}`,
      tip:dep ? `The bar is the ${fmt$(q.P)} ${nm} pays for the ${q.ctx}. Time runs along the bottom.` : `The bar is the ${fmt$(q.P)} ${nm} ${q.ctx === "inv" ? "invests" : "borrows"}. Time runs along the bottom, one bar for each ${u}.` });
    if(q.per !== "year") IX.rate = add({ ph:"rate", t:`The rate for each ${u}`, cam:camE,
      m:`${R$(pcS(q.R))} ÷ ${q.ppy} ${Math.abs(+dec(q.r, 4) - q.r) < 1e-9 ? "=" : "≈"} ${R$(rs)} ${W$(`each ${u}`)}`,
      tip:`Interest is added ${q.ppy} times a year, so each ${u} gets ${q.ppy === 2 ? "half" : q.ppy === 4 ? "a quarter" : "a twelfth"} of ${pcS(q.R)}. ${timeWords(q)[0].toUpperCase() + timeWords(q).slice(1)} is ${plural(n, u)}.` });
    for(let k = 1; k <= HAND; k++){
      const a0 = A(k - 1), a1 = A(k), ch = Math.abs(a1 - a0);
      const sum = `${P$(a0)} ${dep ? "−" : "+"} ${R$(fmt$(ch))} = ${P$(a1)}${nc(a1)}`;
      if(k === 1){
        IX.P[1] = add({ ph:"pct", t:dep ? `${rs} of its value` : `${rs} of the principal`, cam:camE, m:`${R$(rs)} of ${P$(a0)} = ${R$(fmt$(ch))}${nc(ch)}`,
          tip:`The whole bar is 100%. ${benchTip(q)}` });
        IX.A[1] = add({ ph:"add", t:dep ? "Take it off" : "Add the interest", cam:camE, m:sum,
          tip:dep ? `After 1 ${u} ${it} is worth ${fmt$(a1)}. That is the new starting point.` : `After 1 ${u} ${it} is ${fmt$(a1)}. The interest is not paid out: it stays in.` });
      } else if(k === 2){
        const pv = Math.max(0, a0 + q.g * q.I1);
        if(S.set.pred) IX.pred = add({ ph:"pred", t:`Predict ${u} 2`, cam:camE, m:`${P$(a0)} ${dep ? "−" : "+"} ${R$(fmt$(q.I1))} = ${P$(pv)} ${W$("?")}`,
          tip:dep ? `A straight line would take off the same ${fmt$(q.I1)} every ${u}: double the time, double the loss. Is that what happens?`
            : `Simple interest adds the same ${fmt$(q.I1)} every ${u}: double the time, double the interest. Is that what happens here?` });
        IX.P[2] = add({ ph:"pct", t:"What is 100% now?", cam:camE, m:`${R$(rs)} of ${P$(a0)} = ${R$(fmt$(ch))}${nc(ch)}`,
          tip:dep ? `${it[0].toUpperCase() + it.slice(1)} is only worth ${fmt$(a0)} now, so it loses ${rs} of ${fmt$(a0)}, not of ${fmt$(q.P)}.`
            : `The ${fmt$(q.I1)} stayed in, so the interest is ${rs} of ${fmt$(a0)}, not of ${fmt$(q.P)}.` });
        const dv = Math.abs(a1 - pv);
        IX.A[2] = add({ ph:"add", t:dep ? "Take it off" : "Add it", cam:camE, m:sum,
          tip:!S.set.pred ? (dep ? `The loss is smaller this ${u}, because ${rs} of a smaller amount is less.` : `The interest is bigger this ${u}, because ${rs} of a bigger amount is more.`)
            : dep ? `${fmt$(dv)} more than the prediction. It lost less, because ${rs} of a smaller amount is less.`
            : `${fmt$(dv)} more than the prediction: that is ${rs} of last ${u}'s ${fmt$(q.I1)} interest. Interest is earning interest.` });
      } else {
        IX.y3 = add({ ph:"y3", t:`${U} 3`, cam:camE, dur:3200, m:`${R$(rs)} of ${P$(a0)} = ${R$(fmt$(ch))} ${W$("→")} ${P$(a1)}${nc(a1)}`,
          tip:`The same two moves: find ${rs} of what is there now, then ${dep ? "take it off" : "add it"}. What do you notice about the ${chg} each ${u}?` });
      }
    }
    IX.mul = add({ ph:"mul", t:dep ? `Take off ${rs} is × ${ms}` : `Add ${rs} is × ${ms}`, cam:camE, dur:2600,
      m:`${R$("100%")} ${dep ? "−" : "+"} ${R$(rs)} = ${R$(pcS(100 + q.g * q.r))} ${W$("→")} ${X$("× " + ms)}`,
      tip:dep ? `Each new value is ${pcS(100 - q.r)} of the last one, so every ${u} the value is multiplied by ${ms}.`
        : `Each new amount is ${pcS(100 + q.r)} of the last one, so every ${u} the amount is multiplied by ${ms}.` });
    if(n > HAND) IX.rest = add({ ph:"rest", t:"Keep multiplying", cam:camN, dur:clamp(1500 + 520 * (n - HAND), 2200, 5200),
      m:`${P$(A(HAND))} ${X$(`× ${ms}`)} ${n - HAND > 1 ? `${X$(`× ${ms}`)}${n - HAND > 2 ? " …" : ""} ` : ""}= ${P$(A(n))}${nc(A(n))}`,
      tip:`${n - HAND === 1 ? "One more multiplication reaches" : `${n - HAND} more multiplications reach`} ${u} ${n}. Each bar is ${ms} times the one before.` });
    IX.pow = add({ ph:"pow", t:n === 1 ? "One multiplication" : `${n} multiplications in one`, cam:camN,
      m:`${P$(q.P)} ${X$(`× ${ms}${supH(n)}`)} = ${q.find === "A" ? A$(A(n)) : P$(A(n))}${nc(A(n))}`,
      tip:`× ${ms}, ${n} times, is × ${ms}${supH(n)}. After ${timeWords(q)} ${dep ? `the ${q.ctx} is worth` : it + " is"} ${fmt$(A(n))}.` });
    if(q.find === "I") IX.int = add({ ph:"int", t:dep ? "The value lost" : "The interest", cam:camN,
      m:dep ? `${P$(q.P)} − ${P$(A(n))} = ${A$(q.I)}${nc(q.I)}` : `${P$(A(n))} − ${P$(q.P)} = ${A$(q.I)}${nc(q.I)}`,
      tip:dep ? `The ${q.ctx} has lost ${fmt$(q.I)} of its value: what it cost, take away what it is worth now.` : `The interest is what was added: the final amount take away the principal.` });
    IX.curve = add({ ph:"curve", t:"The tops make a curve", cam:camN, m:`${X$(`× ${ms}`)} ${W$(`every ${u}:`)} ${W$(dep ? "the steps get smaller" : "the steps get bigger")}`,
      tip:dep ? `Each step down is smaller than the last, so the graph flattens out. It is not a straight line.` : `Each step up is bigger than the last, so the graph bends upwards. It is not a straight line.` });
    const sN = simple(q, n);
    IX.split = add({ ph:"split", t:dep ? "Next to a straight line" : "Where the interest came from", cam:camN, dur:2400,
      m:dep ? `${W$("Straight line:")} ${R$(fmt$(sN))} ${W$("· Curve:")} ${P$(A(n))}`
        : `${R$(fmt$(n * q.I1))} + ${I$(A(n) - sN)} = ${P$(A(n) - q.P)}${nc(A(n))}`,
      tip:dep ? `The dashed line takes off the same ${fmt$(q.I1)} every ${u}. The curve takes off ${rs} of what is left, so it falls more slowly.`
        : `Amber: ${rs} of the principal, ${fmt$(q.I1)} every ${u}. That is all simple interest pays (the dashed line). Pink: interest earned on earlier interest.` });
    const sZ = simple(q, Z);
    IX.zoom = add({ ph:"zoom", t:"Leave it for longer", cam:camZ, dur:3400,
      m:`${W$(`After ${plural(Z, u)}:`)} ${P$(amt(q, Z))} ${W$(dep ? "· straight line:" : "· simple:")} ${R$(fmt$(sZ))}`,
      tip:dep ? `The straight line reaches $0 after ${fn(Math.round(100 / q.r * 4) / 4)} ${u}s. The curve keeps ${pcS(100 - q.r)} of whatever is left, so it never reaches $0.`
        : `The gap keeps widening. The longer the money stays, the more of the growth is interest on interest.` });
    if(S.set.formula) IX.formula = add({ ph:"formula", t:"As a formula", cam:camN, dur:2400,
      m:`<i>A</i> = <i>P</i>(1 ${dep ? "−" : "+"} <i>R</i>)<sup><i>n</i></sup> = ${P$(q.P).replace("$", "")} × (1 ${dep ? "−" : "+"} ${R$(dec(q.r / 100))})${supH(n)} = ${q.find === "A" ? A$(A(n)) : P$(A(n))}`,
      tip:`<i>P</i> is the ${dep ? "starting value" : "principal"}, <i>R</i> is the rate for each ${u} as a decimal, and <i>n</i> is the number of ${u}s.` });
    if(S.set.whatIf) IX.ex = add({ ph:"ex", t:"What if…?", btn:"What if…?", cam:camN, dur:900, m:"",
      tip:`Move the sliders. What changes the curve more: the rate or the time?` });
    S.ans = q.find === "I" ? q.I : A(n);
  }

  /* working backwards: find the time (keep multiplying until the target is passed), or find the principal (divide back) */
  function buildBack(){
    const q = S.q, n = q.n, ms = mS(q), A = k => amt(q, k), nm = q.name;
    IX = { P:[], A:[], pred:-1, y3:-1, rate:-1, rest:-1, int:-1, formula:-1, ex:-1, mul:-1, pow:-1, curve:-1, split:-1, zoom:-1, start:-1 };
    HAND = 0;
    if(q.find === "T"){
      const cam = { x:Math.max(n, 3), y:Math.max(A(n), q.X) * 1.2 }, cam0 = { x:Math.min(Math.max(n, 3), 4), y:cam.y };
      add({ ph:"card", t:"The question", cam:cam0 });
      IX.start = add({ ph:"start", btn:"Start", t:"The start and the target", cam:cam0, m:`${P$(q.P)} ${W$("→")} ${A$(q.X)} ${W$("?")}`,
        tip:`The bar is the ${fmt$(q.P)} ${nm} invests. The green line is the target, ${fmt$(q.X)}.` });
      IX.mul = add({ ph:"bmul", t:`Each year is × ${ms}`, cam:cam0, m:`${P$(q.P)} ${X$("× " + ms)} = ${P$(A(1))}${nc(A(1))}`,
        tip:`Adding ${pcS(q.r)} is multiplying by ${ms}. After 1 year: ${fmt$(A(1))}. Not there yet.` });
      IX.rest = add({ ph:"bgrow", t:"Keep multiplying until it passes", cam, dur:clamp(1400 + 520 * (n - 1), 2200, 6000),
        m:`${W$(`Year ${n - 1}:`)} ${P$(A(n - 1))} ${W$(`· year ${n}:`)} ${P$(A(n))}`,
        tip:`Multiply by ${ms} again and again. After ${n - 1} years it is still under ${fmt$(q.X)}. After ${n} years it is over.` });
      IX.pow = add({ ph:"bans", t:`${plural(n, "year")}`, cam, m:`${P$(q.P)} ${X$(`× ${ms}${supH(n)}`)} = ${P$(A(n))} ${W$("≥")} ${P$(q.X)} ${W$("→")} <span class="cA">${plural(n, "year")}</span>`,
        tip:`Interest is added at the end of each year, so ${nm} needs ${plural(n, "whole year")}.` });
      IX.curve = add({ ph:"curve", t:"Where the curve crosses", cam, m:`${X$(`× ${ms}`)} ${W$("every year: the curve passes")} ${P$(q.X)} ${W$(`in year ${n}`)}`,
        tip:`The curve crosses the target line between year ${n - 1} and year ${n}. Each step up is bigger than the last.` });
      if(S.set.formula) IX.formula = add({ ph:"formula", t:"Check with the formula", cam, dur:1800,
        m:`<i>A</i> = <i>P</i>(1 + <i>R</i>)<sup><i>n</i></sup> = ${num(q.P)} × (1 + ${R$(dec(q.r / 100))})${supH(n)} = ${P$(A(n))}`,
        tip:`With <i>n</i> = ${n - 1} the formula gives ${fmt$(A(n - 1))}, which is under the target. With <i>n</i> = ${n} it gives ${fmt$(A(n))}.` });
      S.ans = n;
    } else {
      const cam = { x:Math.max(n, 3), y:q.X * 1.24 };
      add({ ph:"card", t:"The question", cam });
      IX.start = add({ ph:"start", btn:"Start", t:"Start from the end", cam, m:`${W$(`Year ${n}:`)} ${P$(q.X)} ${W$("· year 0:")} <span class="cA">?</span>`,
        tip:`${nm} wants ${fmt$(q.X)} at the end of year ${n}. That bar is known. The first bar is not.` });
      IX.mul = add({ ph:"pmul", t:`Going back is ÷ ${ms}`, cam, m:`${W$("forwards")} ${X$("× " + ms)} ${W$("· backwards")} ${X$("÷ " + ms)}`,
        tip:`Each year the amount is multiplied by ${ms}. To go back a year, undo that: divide by ${ms}.` });
      IX.rest = add({ ph:"pwalk", t:"Divide back to the start", cam, dur:clamp(1400 + 560 * n, 2400, 6000),
        m:`${P$(q.X)} ${X$(`÷ ${ms}`)}${n > 1 ? ` ${X$(`÷ ${ms}`)}` : ""}${n > 2 ? " …" : ""} = ${A$(q.P)}${nc(q.P)}`,
        tip:`${n} divisions, one for each year, back to year 0.` });
      IX.pow = add({ ph:"pans", t:"The principal", cam, m:`${P$(q.X)} ${X$(`÷ ${ms}${supH(n)}`)} = ${A$(q.P)}${nc(q.P)}`,
        tip:`Dividing by ${ms}, ${n} times, is dividing by ${ms}${supH(n)}. ${nm} must invest ${fmt$(q.P)} now.` });
      IX.curve = add({ ph:"curve", t:"Check it forwards", cam, m:`${P$(q.P)} ${X$(`× ${ms}${supH(n)}`)} = ${P$(q.X)}`,
        tip:`Going forwards from ${fmt$(q.P)}, multiplying by ${ms} each year, lands on ${fmt$(q.X)}.` });
      if(S.set.formula) IX.formula = add({ ph:"formula", t:"As a formula", cam, dur:1800,
        m:`<i>P</i> = <i>A</i> ÷ (1 + <i>R</i>)<sup><i>n</i></sup> = ${num(q.X)} ÷ (1 + ${R$(dec(q.r / 100))})${supH(n)} = ${A$(q.P)}`,
        tip:`The formula <i>A</i> = <i>P</i>(1 + <i>R</i>)<sup><i>n</i></sup>, rearranged: divide the final amount by the multiplier, ${n} times.` });
      S.ans = q.P;
    }
  }
  function buildSteps(){ ST = []; if(S.q.mode === "back") buildBack(); else buildFwd(); S.ex.R = S.q.R; S.ex.T = S.q.T; }
  const lastStep = () => ST.length - 1;

  function stepA(i, a, b){
    if(i == null || i < 0 || !isFinite(i)) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const eA = (i, a, b) => ease(stepA(i, a, b));
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;
  const exOn = () => IX.ex >= 0 && S.step === IX.ex;

  /* the What if...? numbers: the question with the sliders' rate and time */
  function exQ(){
    const q = S.q, e = S.ex, key = e.R + "|" + e.T + "|" + q.P + q.per + q.mode;
    if(S.exCache && S.exCache.key === key) return S.exCache.q;
    const x = derive({ mode:q.mode, name:q.name, ctx:q.ctx, P:q.P, R:e.R, per:q.per, T:e.T, find:"A" });
    S.exCache = { key, q:x };
    return x;
  }


  /* ---------------- drawing: the board is one SVG string a frame, a pure function of (step, progress) ---------------- */
  const CS = getComputedStyle(document.documentElement);
  const MATH = CS.getPropertyValue("--mathFont") || "serif", UI = CS.getPropertyValue("--uiFont") || "sans-serif";
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, size, font, weight) => { mctx.font = `${weight || 700} ${size}px ${font || MATH}`; return mctx.measureText(s).width; };
  const C = { bar:"#bfdbfe", barS:"#2563eb", pay:"#1d4ed8", pct:"#b45309", pctF:"#fde68a", pctS:"#d97706", ioiF:"#fbcfe8", ioiS:"#db2777", ioi:"#be185d",
    ans:"#15803d", ansF:"#bbf7d0", mv:"#7c3aed", mvF:"#f5f3ff", time:"#0f766e", grid:"#e9eef4", axis:"#334155", soft:"#94a3b8", ink:"#0f172a", ghost:"#94a3b8", red:"#dc2626" };
  let O = [], G = null, LASTK = -1, FIRSTK = 0;
  const f1 = v => Math.round(v * 10) / 10;
  const oa = o => o >= .999 ? "" : ` opacity="${Math.max(0, o).toFixed(3)}"`;
  function rect(x, y, w, h, fill, stroke, o, sw, dash, rx){
    if(!(o > .004) || w <= 0 || h <= 0) return;
    O.push(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw || 1.5}"` : ""}${dash ? ` stroke-dasharray="${dash}"` : ""}${rx ? ` rx="${rx}"` : ""}${oa(o)}/>`);
  }
  function line(x1, y1, x2, y2, stroke, w, o, dash){
    if(!(o > .004)) return;
    O.push(`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}${oa(o)}/>`);
  }
  function path(d, stroke, w, o, dash, fill){
    if(!(o > .004)) return;
    O.push(`<path d="${d}" fill="${fill || "none"}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}${oa(o)}/>`);
  }
  function text(x, y, s, size, fill, o, anchor, weight, font){
    if(!(o > .004)) return;
    O.push(`<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(size)}" fill="${fill}" dominant-baseline="central" style="text-anchor:${anchor || "middle"};font-weight:${weight || 700}${font ? `;font-family:${font.replace(/"/g, "'")}` : ""}"${oa(o)}>${MASK(s)}</text>`);
  }
  const supT = k => `<tspan dy="-0.42em" font-size="68%">${k}</tspan>`;
  /* a rounded label; `plain` is what to measure when s carries markup */
  function pill(x, y, s, size, col, bg, o, font, tcol, plain, anchor){
    if(!(o > .004)) return 0;
    s = MASK(s); if(plain) plain = MASK(plain); const w = tw(plain || s, size, font) + size * .9, h = size * 1.5;
    const cx = anchor === "start" ? x + w / 2 : anchor === "end" ? x - w / 2 : x;
    O.push(`<g${oa(o)}>`);
    rect(cx - w / 2, y - h / 2, w, h, bg, col, 1, 1.5, null, f1(h / 2));
    text(cx, y + size * .04, s, size, tcol || col, 1, "middle", 700, font);
    O.push(`</g>`);
    return w;
  }
  /* an arrow that bows upward from (x1, y1) to (x2, y2); f is how much of it is drawn; returns its highest point */
  function arcTo(x1, y1, x2, y2, apexY, f, col, w, o){
    const mx = (x1 + x2) / 2, cy = 2 * apexY - (y1 + y2) / 2;
    const pt = t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2];
    const apex = pt(.5);
    if(!(f > .004) || !(o > .004)) return apex;
    const N = 28, pts = []; for(let i = 0; i <= N; i++) pts.push(pt(f * i / N));
    let d = "M" + pts.map(p => f1(p[0]) + " " + f1(p[1])).join("L");
    const a = pts[N - 1], b = pts[N], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = w * 3.2;
    if(Math.hypot(b[0] - a[0], b[1] - a[1]) > .01)
      d += `M${f1(b[0] - L * Math.cos(ang - .5))} ${f1(b[1] - L * Math.sin(ang - .5))}L${f1(b[0])} ${f1(b[1])}L${f1(b[0] - L * Math.cos(ang + .5))} ${f1(b[1] - L * Math.sin(ang + .5))}`;
    path(d, col, w, o);
    return apex;
  }

  function geom(){
    const svg = $("board"), W = svg.clientWidth || 800, H = svg.clientHeight || 420, fz = 1;
    const fs = clamp(Math.min(W / 42, H / 18), 10, 19) * fz, q = S.q;
    const L = fs * 4.4, R = fs * 1.2, T = fs * 1.1, B = fs * (q.ppy > 1 ? 4 : 2.9);
    return { W, H, fs, L, R, T, B, pw:W - L - R, ph:H - T - B, x0:L, y0:H - B, narrow:W < 520 };
  }
  const blend = (a, b, e) => ({ x:Math.exp(lerp(Math.log(a.x + 1), Math.log(b.x + 1), e)) - 1, y:Math.exp(lerp(Math.log(a.y), Math.log(b.y), e)) });
  /* over = the What if...? strip lies along the top of the graph, so leave it room */
  const camOfQ = (x, over) => ({ x:Math.max(x.n, 2), y:x.g < 0 ? x.P * (over ? 1.55 : 1.3) : Math.max(x.End * (over ? 1.5 : 1.2), x.P * 1.5) });
  const wiOver = () => !shell.panel && !!G && !G.narrow;
  function camNow(){
    const k = S.step, b = exOn() ? camOfQ(exQ(), wiOver()) : ST[k].cam, a = ST[Math.max(0, k - 1)].cam;
    if(a.x === b.x && a.y === b.y) return b;
    return blend(a, b, ease(seg(S.pr, 0, ST[k].ph === "zoom" ? .62 : .5)));
  }
  /* tick values that fade in and out by how far apart they are; each step in the chain divides the next */
  function ticks(maxV, pxPer, minPx, hi, minStep){
    const out = new Map();
    let d = Math.ceil(Math.log10(Math.max(maxV, 1e-9)));
    for(let i = 0; i < 16; i++, d--){
      for(const s of [hi * Math.pow(10, d), Math.pow(10, d)]){
        if(minStep && s < minStep - 1e-9) return [...out].map(([v, o]) => ({ v, o }));
        const a = clamp((s * pxPer - minPx) / (minPx * .45), 0, 1);
        if(a <= 0) return [...out].map(([v, o]) => ({ v, o }));
        for(let j = 0; j * s <= maxV * 1.0001; j++){ const v = Math.round(j * s * 1000) / 1000; out.set(v, Math.max(out.get(v) || 0, a)); }
      }
    }
    return [...out].map(([v, o]) => ({ v, o }));
  }
  function slot(cam){
    const sw = G.pw / (cam.x + 1);
    return { sw, bw:Math.min(sw * .56, G.fs * 4.7), cx:k => G.x0 + sw * (k + .5), Y:v => G.y0 - G.ph * v / cam.y };
  }
  function axes(cam, q, V){
    const { fs, x0, y0, pw, ph } = G, pxPer = ph / cam.y, sw = V.sw;
    O.push(`<defs><clipPath id="plotClip"><rect x="${f1(x0 - 2)}" y="-40" width="${f1(pw + 4)}" height="${f1(y0 + 40)}"/></clipPath></defs>`);
    for(const t of ticks(cam.y, pxPer, fs * 2.2, 5)){
      const y = y0 - t.v * pxPer; if(y < G.T - 1) continue;
      if(t.v > 0) line(x0, y, x0 + pw, y, C.grid, 1, t.o);
      text(x0 - fs * .55, y, fmtAxis(t.v), fs * .76, C.soft, t.o, "end", 800, UI);
    }
    line(x0, y0, x0 + pw, y0, C.axis, 2, 1); line(x0, y0, x0, G.T - fs * .3, C.axis, 2, 1);
    for(const t of ticks(cam.x + .001, sw, fs * 1.75, 5, 1)){
      const k = Math.round(t.v), x = V.cx(k); if(x > x0 + pw + 1) continue;
      line(x, y0, x, y0 + fs * .32, C.axis, 1.5, t.o);
      text(x, y0 + fs * 1.05, String(k), fs * .95, C.time, t.o, "middle", 700);
    }
    text(x0 + pw, y0 + fs * (q.ppy > 1 ? 3.35 : 2.2), (CAP[q.per] + "s").toUpperCase(), fs * .62, C.time, 1, "end", 900, UI);
    if(q.ppy > 1){
      const yw = sw * q.ppy;
      for(let y = 1; y * q.ppy <= cam.x + .5; y++){
        const s = plural(y, "year"), o = clamp((yw - tw(s, fs * .7, UI, 800) - 4) / 14, 0, 1), x = V.cx(y * q.ppy);
        line(x, y0 + fs * 1.7, x, y0 + fs * 2, C.time, 1.5, o * .6);
        text(x, y0 + fs * 2.55, s, fs * .7, C.time, o * .85, "middle", 800, UI);
      }
    }
  }
  /* the amount above a bar: shrinks to fit its slot, and gives up below a readable size unless it must show */
  function barLabel(V, k, v, o, col, force, dy){
    if(!(o > .004)) return;
    const fs = G.fs, s = fmt$(v), w1 = tw(s, 1), size = Math.min(fs * .98, V.sw * .96 / w1);
    if(size < fs * .7 && !force) return;
    const sz = force ? Math.max(size, fs * .8) : size, w = w1 * sz, x = clamp(V.cx(k), G.x0 + w / 2 + 2, G.x0 + G.pw + G.R - w / 2 - 2);
    text(x, V.Y(v) - fs * (dy || .78), s, sz, col || C.pay, o);
  }
  function mulArc(V, kFrom, kTo, vFrom, vTo, f, o, str, plain){
    if(!(o > .004)) return;
    const fs = G.fs, lift = fs * 1.62, x1 = V.cx(kFrom), x2 = V.cx(kTo), y1 = V.Y(vFrom) - lift, y2 = V.Y(vTo) - lift;
    const span = Math.abs(x2 - x1), ap = Math.max(fs * .9, Math.min(y1, y2) - clamp(span * .2, fs * .5, fs * 1.5));
    if(span < 13) return;
    const apex = arcTo(x1, y1, x2, y2, ap, f, C.mv, span < 40 ? 1.5 : 2.2, o);
    const size = fs * .8 * clamp(span / (fs * 4.2), .6, 1);
    if(span >= fs * 3.3) pill(apex[0], apex[1], str, size, C.mv, C.mvF, o * seg(f, .45, .9), null, null, plain);
  }
  function curveD(V, P, m, k0, k1){
    const N = Math.max(8, Math.min(160, Math.ceil((k1 - k0) * 8))), pts = [];
    for(let i = 0; i <= N; i++){ const x = lerp(k0, k1, i / N); pts.push(f1(G.x0 + V.sw * (x + .5)) + " " + f1(V.Y(P * Math.pow(m, x)))); }
    return "M" + pts.join("L");
  }
  function simpleD(V, q, k1){
    const z = q.g < 0 ? q.P / q.I1 : Infinity, X = x => f1(G.x0 + V.sw * (x + .5));
    let d = `M${X(0)} ${f1(V.Y(q.P))}L${X(Math.min(k1, z))} ${f1(V.Y(simple(q, Math.min(k1, z))))}`;
    if(k1 > z) d += `L${X(k1)} ${f1(V.Y(0))}`;
    return d;
  }
  /* a bar in three colours: the principal, the same interest on it every period, and the interest on interest */
  function stack(V, q, k, o, sp){
    const { cx, bw, Y } = V, x = cx(k) - bw / 2, a = amt(q, k), thin = bw < 5;
    rect(x, Y(a), bw, Y(0) - Y(a), C.bar, thin ? null : C.barS, o, thin ? 0 : 1.5);
    if(sp > 0 && q.g > 0 && k > 0){
      const s = simple(q, k);
      rect(x, Y(s), bw, Y(q.P) - Y(s), C.pctF, thin ? null : C.pctS, o * sp, 1.2);
      rect(x, Y(a), bw, Y(s) - Y(a), C.ioiF, thin ? null : C.ioiS, o * sp, 1.2);
      if(!thin && (Y(q.P) - Y(q.P + q.I1)) > 4) for(let j = 1; j < k; j++) line(x, Y(q.P + j * q.I1), x + bw, Y(q.P + j * q.I1), C.pctS, 1, o * sp * .7);
    }
  }
  /* which colour is which; the values are in the table beside it */
  function key(q, o){
    if(!(o > .004)) return;
    const fs = G.fs, dep = q.g < 0, sz = fs * .74, rh = fs * 1.3, sx = fs * 1.5;
    const cols = dep ? [[["curve", `The ${q.ctx}'s value`]], [["dash", "A straight line"]]]
      : [[["curve", "Compound interest"], ["dash", "Simple interest"]], [["ioi", "Interest on interest"], ["pct", "Interest on the principal"]]];
    const cw = cols.map(c => sx + Math.max(...c.map(r => tw(r[1], sz, UI, 800))) + fs * 1.1), rows = cols[0].length;
    const w = cw.reduce((a, b) => a + b, 0) + fs * .5, h = rh * rows + fs * .55;
    const x = dep ? G.x0 + G.pw - w - fs * .3 : G.x0 + fs * .8, y = G.T - fs * .2;
    O.push(`<g${oa(o)}>`);
    rect(x, y, w, h, "rgba(255,255,255,.94)", "#e2e8f0", 1, 1.5, null, f1(fs * .6));
    let cx0 = x + fs * .6;
    cols.forEach((c, ci) => {
      c.forEach((r, i) => {
        const yy = y + fs * .28 + rh * (i + .5);
        if(r[0] === "curve") line(cx0, yy, cx0 + fs * 1.05, yy, C.pay, 3, 1);
        else if(r[0] === "dash") line(cx0, yy, cx0 + fs * 1.05, yy, C.pct, 2.2, 1, "5 4");
        else rect(cx0 + fs * .14, yy - fs * .38, fs * .76, fs * .76, r[0] === "ioi" ? C.ioiF : C.pctF, r[0] === "ioi" ? C.ioiS : C.pctS, 1, 1.2, null, 2);
        text(cx0 + sx, yy, r[1], sz, C.axis, 1, "start", 800, UI);
      });
      cx0 += cw[ci];
    });
    O.push(`</g>`);
  }
  function probeMark(V, q, k){
    if(S.probe == null || k !== S.probe) return;
    const fs = G.fs, a = amt(q, k), x = V.cx(k);
    rect(x - V.bw / 2 - 2, V.Y(a) - 2, V.bw + 4, V.Y(0) - V.Y(a) + 2, "none", C.ink, 1, 2, null, 2);
    const s = `${CAP[q.per]} ${k}: ${fmt$(a)}`, w = tw(s, fs * .86) + fs * .8;
    pill(clamp(x, G.x0 + w / 2, G.x0 + G.pw - w / 2), Math.max(fs * .9, V.Y(a) - fs * 1.15), s, fs * .86, C.ink, "#fff", 1);
  }

  /* ---------------- compound interest and depreciation: the story ---------------- */
  const WA = { s0:0, s1:.5, f0:.3, f1:.85, l0:.8, m0:.4, m1:.75 }, W3 = { s0:.4, s1:.68, f0:.55, f1:.88, l0:.86, m0:.2, m1:.42 };
  function bornFwd(k){
    const q = S.q, n = q.n;
    if(k === 0) return { e:eA(IX.start, .12, .7), lab:eA(IX.start, .6, 1) };
    if(k <= HAND){
      const y3 = k === 3, i = y3 ? IX.y3 : IX.A[k], pi = y3 ? IX.y3 : IX.P[k], w = y3 ? W3 : WA;
      return { hand:true, i, mk:eA(pi, w.m0, w.m1), slide:eA(i, w.s0, w.s1), fly:eA(i, w.f0, w.f1), e:eA(i, w.s0, w.f1), lab:eA(i, w.l0, 1), amber:1 - eA(i + 1, 0, .45) };
    }
    if(k <= n){ const d = n - HAND, a = .3 + .6 * (k - HAND - 1) / d, e = eA(IX.rest, a, Math.min(1, a + Math.max(.6 / d, .18))); return { e, lab:seg(e, .75, 1) }; }
    const d = q.Z - n, a = .3 + .62 * (k - n - 1) / d, e = eA(IX.zoom, a, Math.min(1, a + Math.max(.62 / d, .12)));
    return { e, lab:seg(e, .75, 1) };
  }
  function drawFwd(){
    const q = S.q, n = q.n, dep = q.g < 0, fs = G.fs, cam = camNow(), V = slot(cam), { sw, bw, cx, Y } = V, A = k => amt(q, k);
    const u = unitW(q), ms = mS(q), rs = pcS(q.r);
    axes(cam, q, V);
    const sp = dep ? 0 : eA(IX.split, .08, .55), cmp = eA(IX.split, .05, .5), cv = eA(IX.curve, 0, .45), dim = 1 - .6 * cv * (1 - cmp);
    const zoomed = S.step >= IX.zoom, Kmax = zoomed ? q.Z : n, ansE = q.find === "A" ? eA(IX.pow, .55, 1) : 0;
    const B = []; for(let k = 0; k <= Kmax; k++) B.push(bornFwd(k));
    LASTK = -1; FIRSTK = 0; for(let k = 0; k <= Kmax; k++){ if(B[k].e >= 1) LASTK = k; else break; }

    /* the prediction: what simple interest (a straight line) would give for period 2 */
    let gFade = 0, pv = 0;
    if(IX.pred >= 0){
      gFade = 1 - eA(IX.y3 >= 0 ? IX.y3 : IX.mul, 0, .4); pv = Math.max(0, A(1) + q.g * q.I1);
      const ge = eA(IX.pred, .1, .6), ga = ge * gFade;
      if(ga > 0){
        const x = lerp(cx(1), cx(2), ge) - bw / 2;
        rect(x, Y(pv), bw, Y(0) - Y(pv), "rgba(148,163,184,.08)", C.ghost, ga, 2, "6 5");
        line(x, Y(A(1)), x + bw, Y(A(1)), C.ghost, 1.5, ga, "3 4");
        const inside = dep && Y(0) - Y(pv) > fs * 2;      /* depreciation: the percent ruler's pill sits just above the ghost's top */
        text(cx(2), inside ? Y(pv) + fs * 1.05 : Y(pv) - fs * .78, fmt$(pv) + "?", fs * .98, C.soft, eA(IX.pred, .6, 1) * (1 - eA(IX.A[2], 0, .3)) * gFade);
      }
    }

    O.push(`<g clip-path="url(#plotClip)">`);
    for(let k = 0; k <= Kmax; k++){
      const b = B[k]; if(!(b.e > 0) && !(b.mk > 0)) continue;
      const a1 = A(k), x = cx(k) - bw / 2;
      if(b.hand && (b.fly < 1 || b.amber > 0)){
        const a0 = A(k - 1), ch = Math.abs(a1 - a0), hS = Y(0) - Y(ch);
        if(dep){
          /* a copy slides across carrying its top slice; the slice lifts off and leaves a dashed outline */
          const xs = lerp(cx(k - 1), cx(k), b.slide) - bw / 2;
          if(b.slide > 0) rect(xs, Y(a1), bw, Y(0) - Y(a1), C.bar, C.barS, Math.min(1, b.slide * 2.5) * dim);
          rect(xs, Y(a0) - b.fly * fs * 1.4, bw, hS, C.pctF, C.pctS, b.mk * (1 - b.fly) * .92, 1.5);
          rect(x, Y(a0), bw, hS, "none", C.pctS, b.fly * b.amber * .8, 1.5, "4 4");
        } else {
          /* a copy of last period's bar slides across; the slice lifts off the bottom of the old bar and lands on top */
          if(b.fly >= 1) rect(x, Y(a1), bw, Y(0) - Y(a1), C.bar, C.barS, dim);
          else if(b.slide > 0) rect(lerp(cx(k - 1), cx(k), b.slide) - bw / 2, Y(a0), bw, Y(0) - Y(a0), C.bar, C.barS, Math.min(1, b.slide * 2.5) * dim);
          const xf = lerp(cx(k - 1), cx(k), b.fly) - bw / 2, yb = lerp(Y(0), Y(a0), b.fly) - Math.sin(Math.PI * b.fly) * fs * 1.1;
          rect(xf, yb - hS, bw, hS, C.pctF, C.pctS, b.mk * (b.fly >= 1 ? b.amber : .92) * dim, 1.5);
        }
      } else if(k === 0 && b.e < 1){
        const h = (Y(0) - Y(a1)) * b.e; rect(x, Y(0) - h, bw, h, C.bar, C.barS, Math.min(1, b.e * 3));
      } else if(b.hand || k === 0){
        stack(V, q, k, dim, sp);
      } else {
        /* a bar that arrives by multiplying: it starts at the last bar's height and stretches (or shrinks) to its own */
        if(b.e < 1){ const v = lerp(A(k - 1), a1, b.e); rect(x, Y(v), bw, Y(0) - Y(v), C.bar, bw < 5 ? null : C.barS, b.e * dim); if(sp > 0 && b.e > .5) stack(V, q, k, (b.e - .5) * 2 * dim, sp); }
        else stack(V, q, k, dim, sp);
      }
    }
    /* the sliver between the prediction and what really happened */
    if(IX.pred >= 0){
      const sl = eA(IX.A[2], .84, 1) * gFade;
      if(sl > 0){
        rect(cx(2) - bw / 2, Y(A(2)), bw, Math.max(1.5, Y(pv) - Y(A(2))), C.ioiF, C.ioiS, sl, 1.5);
        line(cx(2) - bw / 2 - 4, Y(pv), cx(2) + bw / 2 + 4, Y(pv), C.ghost, 1.5, sl, "5 4");
      }
    }
    /* the interest (or the loss) as one piece of the last bar */
    const ie = eA(IX.int, .1, .7) * (1 - cv), ieL = eA(IX.int, .5, 1) * (1 - cv);
    if(ie > 0){
      const lo = Math.min(q.P, A(n)), hi = Math.max(q.P, A(n));
      rect(cx(n) - bw / 2, Y(hi), bw, Y(lo) - Y(hi), C.ansF, C.ans, ie * (dep ? .75 : .9), 1.8, dep ? "5 4" : null);
    }
    /* the curve through the tops, then the straight line next to it */
    const cd = eA(IX.curve, .15, .95), ze = eA(IX.zoom, .3, 1);
    if(cd > 0){
      const kTo = n * cd + (zoomed ? (q.Z - n) * ze : 0);
      path(curveD(V, q.P, q.m, 0, kTo), C.pay, 3, 1);
      const r = clamp(sw * .08, 0, fs * .3);
      if(r >= 2.2) for(let k = 0; k <= Math.min(kTo + 1e-6, Kmax); k++) O.push(`<circle cx="${f1(cx(k))}" cy="${f1(Y(A(k)))}" r="${f1(r)}" fill="${C.pay}" stroke="#fff" stroke-width="1.5"/>`);
    }
    const sl2 = eA(IX.split, .3, .9);
    if(sl2 > 0) path(simpleD(V, q, n * sl2 + (zoomed ? (q.Z - n) * ze : 0)), C.pct, 2.4, 1, "7 6");
    O.push(`</g>`);
    if(ie > 0){
      line(cx(0) + bw / 2, Y(q.P), cx(n) + bw / 2 + fs * .6, Y(q.P), C.barS, 1.5, ie * .8, "5 5");
      { const wI = tw(fmt$(q.I), fs * .86) + fs * .86 * .9;      /* thin bars (36 months): the pill is wider than its bar, so keep it on the board */
        pill(clamp(cx(n), G.x0 + wI / 2 + 2, G.x0 + G.pw + G.R - wI / 2 - 2), (Y(q.P) + Y(A(n))) / 2, fmt$(q.I), fs * .86, C.ans, "#fff", ieL); }
    }
    if(ansE > 0){ const a = A(n); rect(cx(n) - bw / 2, Y(a), bw, Y(0) - Y(a), "none", C.ans, ansE * (cx(n) <= G.x0 + G.pw ? 1 : 0), 3); }

    /* the amounts above the bars */
    for(let k = 0; k <= Kmax; k++){
      const b = B[k]; if(!(b.lab > 0) || cx(k) > G.x0 + G.pw + 1) continue;
      const must = k === n || (zoomed && k === q.Z && S.step === IX.zoom) || k === S.probe;
      barLabel(V, k, A(k), b.lab * (must ? 1 : 1 - cv), k === n && ansE > .5 ? C.ans : C.pay, must);
    }

    /* the percent ruler beside the bar being worked on: 100% is whatever is there NOW */
    const rIn = eA(IX.P[1], 0, .3), rOut = eA(IX.rest >= 0 ? IX.rest : IX.pow, 0, .4), ra = rIn * (1 - rOut);
    if(ra > 0){
      let rp = 0; if(IX.P[2] >= 0) rp += eA(IX.P[2], 0, .35); if(IX.y3 >= 0) rp += eA(IX.y3, 0, .2);
      const j = Math.min(Math.floor(rp + 1e-9), HAND - 1), f = rp - j, top = lerp(A(j), A(Math.min(j + 1, HAND)), f);
      const gap = sw - bw, x = lerp(cx(j), cx(j + 1), f) + bw / 2 + Math.min(fs * .75, gap * .2), tk = fs * .32, small = gap < fs * 4.4;
      line(x, Y(0), x, Y(top), C.pctS, 2.2, ra); line(x - tk, Y(0), x + tk, Y(0), C.pctS, 2.2, ra); line(x - tk, Y(top), x + tk, Y(top), C.pctS, 2.2, ra);
      text(x + fs * .5, Y(top) - (dep ? fs * .75 : 0), "100%", fs * (small ? .68 : .86), C.pct, ra, "start");
      /* the slice: r% of that bar, named in dollars */
      const kk = j + 1, bb = B[kk];
      if(bb && bb.hand && f < 1e-6 && bb.mk > 0){
        const ch = Math.abs(A(kk) - A(j)), yS = dep ? Y(A(kk)) : Y(ch), yM = dep ? (Y(A(j)) + Y(A(kk))) / 2 : (Y(0) + Y(ch)) / 2, o = bb.mk * (1 - bb.fly) * ra;
        line(x - tk, yS, x + tk, yS, C.pctS, 2.2, o);
        if(bb.fly < 1){
          const s = `${rs} → ${fmt$(ch)}`, sz = fs * (small ? .7 : .86), w = tw(s, sz) + sz * .9;
          pill(Math.min(x + fs * .55, G.W - w - 2), clamp(yM, fs, G.y0 - fs * .9), s, sz, C.pct, "#fffbeb", o, null, null, null, "start");
        }
      }
      /* add r% is x m: the next bar's top is at (100 + r)% of this one */
      const e2 = eA(IX.mul, .06, .42);
      if(e2 > 0 && HAND >= 1){
        const yN = Y(A(HAND)), xb = cx(HAND) - bw / 2;
        if(!dep) line(x, Y(top), x, lerp(Y(top), yN, e2), C.pctS, 2.2, ra);
        line(x - tk, yN, x + tk, yN, C.pctS, 2.2, ra * e2);
        line(x + tk, yN, xb, yN, C.pctS, 1.5, ra * e2 * .8, "3 4");
        text(x + fs * .5, yN - fs * .72, pcS(100 + q.g * q.r), fs * (small ? .68 : .86), C.pct, ra * e2, "start");
      }
    }

    /* x m between the bars, then all of them as one power */
    const arcFade = (1 - eA(IX.pow, 0, .45)) * (1 - cv);
    if(arcFade > 0) for(let k = 1; k <= n; k++){
      const a = k <= HAND ? eA(IX.mul, .34 + .18 * (k - 1), .56 + .18 * (k - 1)) : B[k].e;
      mulArc(V, k - 1, k, A(k - 1), A(k), a, Math.min(1, a * 3) * arcFade, `× ${ms}`);
    }
    const big = eA(IX.pow, .3, .85) * (1 - cv);
    if(big > 0 && n > 1){
      const lift = fs * 1.62, x1 = cx(0), x2 = cx(n), y1 = Y(q.P) - lift, y2 = Y(A(n)) - lift, ap = Math.max(fs * .95, Math.min(y1, y2) - fs * 1.5);
      const apex = arcTo(x1, y1, x2, y2, ap, big, C.mv, 2.6, Math.min(1, big * 3));
      pill(apex[0], Math.max(apex[1], fs * 1.05), `× ${ms}${supT(n)}`, fs * .95, C.mv, C.mvF, seg(big, .5, 1), null, null, `× ${ms}${n}`);
    }

    /* the sliver's label, and simple interest's number lines breaking */
    if(IX.pred >= 0){
      const sl = eA(IX.A[2], .88, 1) * gFade, dv = Math.abs(A(2) - pv);
      if(sl > 0) pill(cx(2) + bw / 2 + fs * .5, (Y(A(2)) + Y(pv)) / 2, `${dep ? "" : "+"}${fmt$(dv)}${dep ? " more" : ""}`, fs * .8, C.ioi, "#fff", sl, null, null, null, "start");
      const ia = eA(IX.pred, .05, .45) * gFade;
      if(ia > 0 && !G.narrow){
        const fs = G.fs * .9;
        const w = Math.min(G.pw * .48, fs * 21), h = fs * 5.75, x = dep ? G.x0 + G.pw - w - fs * .3 : G.x0 + fs * .8, y = G.T, st = eA(IX.A[2], .86, 1);
        const X = t => x + fs * 1.6 + (w - fs * 4.4) * t, tot2 = Math.abs(A(2) - q.P);
        O.push(`<g${oa(ia)}>`);
        rect(x, y, w, h, "rgba(255,255,255,.95)", "#e2e8f0", 1, 1.5, null, f1(fs * .7));
        text(x + fs * .7, y + fs * .75, dep ? "A STRAIGHT LINE: THE SAME LOSS EVERY " + u.toUpperCase() : "SIMPLE INTEREST: THE SAME EVERY " + u.toUpperCase(), fs * .6, C.soft, 1, "start", 900, UI);
        line(X(0), y + fs * 3.3, X(1) + fs * .8, y + fs * 3.3, C.pay, 2, 1); line(X(0), y + fs * 4.05, X(1) + fs * .8, y + fs * 4.05, C.time, 2, 1);
        [0, 1, 2].forEach(i => {
          const xx = X(i / 2);
          line(xx, y + fs * 3.05, xx, y + fs * 3.55, C.pay, 2, 1); line(xx, y + fs * 3.8, xx, y + fs * 4.3, C.time, 2, 1);
          text(xx, y + fs * 2.5, fmt$(i * q.I1), fs * .82, C.pay, 1);
          text(xx, y + fs * 4.95, i ? plural(i, u) : "0", fs * .78, C.time, 1);
        });
        if(st > 0){
          const xx = X(1), wS = tw(fmt$(2 * q.I1), fs * .82) * .62;
          line(xx - wS, y + fs * 2.7, xx + wS, y + fs * 2.3, C.red, 2.2, st);
          text(xx, y + fs * 1.62, fmt$(tot2), fs * .86, C.ioi, st);
        }
        O.push(`</g>`);
      }
    }
    key(q, eA(IX.split, .5, 1));
    if(S.probe != null && S.probe <= LASTK && cx(S.probe) <= G.x0 + G.pw) probeMark(V, q, S.probe);
  }

  /* ---------------- What if...? : the same picture with the sliders' rate and time ---------------- */
  function drawEx(){
    const q = exQ(), base = S.q, n = q.n, dep = q.g < 0, fs = G.fs, cam = camNow(), V = slot(cam), { cx, bw, Y } = V;
    axes(cam, q, V);
    LASTK = n; FIRSTK = 0;
    O.push(`<g clip-path="url(#plotClip)">`);
    for(let k = 0; k <= n; k++) stack(V, q, k, 1, 1);
    if(Math.abs(base.m - q.m) > 1e-9) path(curveD(V, base.P, base.m, 0, n), C.soft, 2, .9, "3 5");
    path(curveD(V, q.P, q.m, 0, n), C.pay, 3, 1);
    path(simpleD(V, q, n), C.pct, 2.4, 1, "7 6");
    /* double (or half) the starting amount: where the bars first pass it */
    const tgt = dep ? q.P / 2 : q.P * 2; let kd = -1;
    for(let k = 1; k <= n; k++) if(dep ? amt(q, k) <= tgt + 1e-6 : amt(q, k) >= tgt - 1e-6){ kd = k; break; }
    if(kd > 0){ line(G.x0, Y(tgt), cx(kd), Y(tgt), C.ans, 1.8, 1, "6 5"); O.push(`<circle cx="${f1(cx(kd))}" cy="${f1(Y(amt(q, kd)))}" r="${f1(Math.max(3.2, fs * .32))}" fill="${C.ans}" stroke="#fff" stroke-width="1.5"/>`); }
    O.push(`</g>`);
    if(kd > 0) text(G.x0 + fs * .5, Y(tgt) - fs * .6, dep ? `half: ${fmt$(tgt)}` : `double: ${fmt$(tgt)}`, fs * .74, C.ans, 1, "start", 850, UI);
    S.exKd = kd;
    barLabel(V, n, q.End, 1, C.pay, true);
    if(S.probe != null && S.probe <= n) probeMark(V, q, S.probe);
  }

  /* ---------------- working backwards ---------------- */
  /* when bar k is born (0 to 1), for the table as well as the bars */
  function bornBack(k){
    const q = S.q, n = q.n;
    if(q.find === "T"){
      if(k === 0) return eA(IX.start, .1, .55);
      if(k === 1) return eA(IX.mul, .2, .7);
      const d = n - 1, a = .28 + .62 * (k - 2) / d; return eA(IX.rest, a, Math.min(1, a + Math.max(.62 / d, .18)));
    }
    if(k === n) return eA(IX.start, .1, .55);
    const a = .12 + .7 * (n - 1 - k) / n; return eA(IX.rest, a, Math.min(1, a + Math.max(.7 / n, .2)));
  }
  function drawBack(){
    const q = S.q, n = q.n, fs = G.fs, cam = camNow(), V = slot(cam), { sw, bw, cx, Y } = V, A = k => amt(q, k), ms = mS(q), T = q.find === "T";
    axes(cam, q, V);
    const E = []; for(let k = 0; k <= n; k++) E.push(bornBack(k));
    LASTK = -1; FIRSTK = 0;
    if(T){ for(let k = 0; k <= n; k++){ if(E[k] >= 1) LASTK = k; else break; } }
    else { LASTK = E[n] >= 1 ? n : -1; FIRSTK = n; for(let k = n; k >= 0; k--){ if(E[k] >= 1) FIRSTK = k; else break; } }
    const ansE = eA(IX.pow, .4, 1), cv = eA(IX.curve, 0, .45);
    O.push(`<g clip-path="url(#plotClip)">`);
    for(let k = 0; k <= n; k++){
      const e = E[k]; if(!(e > 0)) continue;
      const from = T ? (k ? A(k - 1) : 0) : (k < n ? A(k + 1) : 0), v = lerp(from, A(k), e), x = cx(k) - bw / 2, ans = (T ? k === n : k === 0) ? ansE : 0;
      rect(x, Y(v), bw, Y(0) - Y(v), C.bar, C.barS, Math.min(1, e * 3) * (1 - .45 * cv));
      if(ans > 0) rect(x, Y(v), bw, Y(0) - Y(v), C.ansF, C.ans, ans, 3);
    }
    const cd = eA(IX.curve, .15, .95);
    if(cd > 0){
      path(curveD(V, q.P, q.m, 0, n * cd), C.pay, 3, 1);
      const r = clamp(sw * .08, 0, fs * .3);
      if(r >= 2.2) for(let k = 0; k <= n * cd + 1e-6; k++) O.push(`<circle cx="${f1(cx(k))}" cy="${f1(Y(A(k)))}" r="${f1(r)}" fill="${C.pay}" stroke="#fff" stroke-width="1.5"/>`);
    }
    O.push(`</g>`);
    if(T){
      const te = eA(IX.start, .45, .9), y = Y(q.X);
      line(G.x0, y, G.x0 + G.pw * te, y, C.ans, 2.2, 1, "8 6");
      pill(G.x0 + fs * .6, y - fs * 1.05, `target ${fmt$(q.X)}`, fs * .8, C.ans, "#f0fdf4", eA(IX.start, .75, 1), null, null, null, "start");
      if(cd >= 1 || S.step > IX.curve){
        const xs = Math.log(q.X / q.P) / Math.log(q.m), px = G.x0 + sw * (xs + .5), o = eA(IX.curve, .9, 1);
        line(px, y, px, G.y0, C.ans, 1.8, o, "4 4");
        O.push(`<circle cx="${f1(px)}" cy="${f1(y)}" r="${f1(fs * .36)}" fill="#fff" stroke="${C.ans}" stroke-width="2.5"${oa(o)}/>`);
      }
    } else {
      const qm = eA(IX.start, .55, 1) * (1 - E[0]);
      pill(cx(0), G.y0 - fs * 1.5, "?", fs * 1.2, C.ans, "#f0fdf4", qm);
    }
    for(let k = 0; k <= n; k++){
      const e = E[k], isAns = (T ? k === n : k === 0);
      const must = isAns || k === S.probe || (!T && k === n);
      if(T && !must && Math.abs(Y(A(k)) - fs * .78 - Y(q.X)) < fs * .62) continue;      /* the target line would strike it through; it is in the table */
      barLabel(V, k, A(k), seg(e, .75, 1) * (must ? 1 : 1 - cv), isAns && ansE > .5 ? C.ans : C.pay, must);
    }
    const arcFade = (1 - eA(IX.pow, 0, .45)) * (1 - cv);
    if(arcFade > 0) for(let k = 1; k <= n; k++){
      if(T){ const a = E[k]; mulArc(V, k - 1, k, A(k - 1), A(k), a, Math.min(1, a * 3) * arcFade, `× ${ms}`); }
      else { const a = k === n ? Math.max(eA(IX.mul, .2, .8), E[k - 1]) : E[k - 1]; mulArc(V, k, k - 1, A(k), A(k - 1), a, Math.min(1, a * 3) * arcFade, `÷ ${ms}`); }
    }
    const big = eA(IX.pow, .3, .85) * (1 - cv);
    if(big > 0 && n > 1){
      const lift = fs * 1.62, ka = T ? 0 : n, kb = T ? n : 0, y1 = Y(A(ka)) - lift, y2 = Y(A(kb)) - lift, ap = Math.max(fs * .95, Math.min(y1, y2) - fs * 1.5);
      const apex = arcTo(cx(ka), y1, cx(kb), y2, ap, big, C.mv, 2.6, Math.min(1, big * 3));
      pill(apex[0], Math.max(apex[1], fs * 1.05), `${T ? "×" : "÷"} ${ms}${supT(n)}`, fs * .95, C.mv, C.mvF, seg(big, .5, 1), null, null, `× ${ms}${n}`);
    }
    if(S.probe != null && S.probe <= LASTK && S.probe >= FIRSTK) probeMark(V, q, S.probe);
  }

  function renderBoard(){
    G = geom(); O = [];
    if(S.step > 0 || S.pr < 1){
      if(exOn() && S.pr >= .5) drawEx(); else if(S.q.mode === "back") drawBack(); else drawFwd();
    } else { const cam = camNow(); axes(cam, S.q, slot(cam)); LASTK = -1; }
    const svg = $("board"), html = O.join("");
    svg.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    if(svg.__html !== html){ svg.innerHTML = html; svg.__html = html; }
  }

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