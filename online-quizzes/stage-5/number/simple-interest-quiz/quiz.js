/* =====================================================================
   SIMPLE INTEREST — STUDENT QUIZ (2026-12-06)        built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/simple-interest-quiz/quiz-src.js + the teaching tool's
   number-line engine (tools/tool-shell/src/simple-interest.html), joined by
   tools/simple-interest-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Earning Money quiz's pattern: the card on the left is ONE question
   and ONE answer space; the panel on the right is THE MODEL — the teaching
   tool's own number lines for that question (a percentage of the principal,
   then the interest over time), every step of the strategy (Show me ▸ / ◀),
   and a marker the student can DRAG along the lines. The model never shows
   the answer: wherever the answer would be drawn or written (a label, the
   step text, the record, the marker) it reads "?" until the question is
   settled. Where the answer is the rate, the time or the principal, the
   marker hides that quantity everywhere on its own line — in a proportional
   model, any other point would make the question a single division.

   The ladder (MA5-FIN-C-01, simple interest):
     Sweet   a percentage of the principal (one year's interest), interest
             over whole years, the total. Friendly numbers.
     Mild    half-percent rates, months and part years, monthly rates, the
             total, a first "find the time" and "find the rate", a mistake.
     Medium  any numbers: months, quarterly rates, repayments, the rate, the
             time and the principal, a mistake to spot.
     Spicy   working backwards from a total or from the repayments, doubling
             time, comparing two offers, and a mistake to spot.

   The CALCULATOR is a switch in the top bar (or C); "Put in answer" copies
   the result into the box. A task link with ?calc=0 takes it away.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge (not to the cent, a decimal
   for a percentage) is free; Next on an unanswered question counts it as
   wrong. A wrong answer that matches a known slip gets its own message.
   Nothing typed is ever saved — marks and counts only.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"simple-interest-student-quiz", title:"Simple Interest", mastery:"simple-interest" };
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
  step:1, pr:1, tw:null, q:null, lastName:"", hIdx:-1, sumIdx:-1, carry:null,
  probe:{ on:false, h:0, w:0, lc:null, vc:0, act:false, hover:null, drag:false, last:null },
  set:{ bench:true, strat:true, formula:true, friendly:true, total:false, mode:"int" }
};
let MQ = null;          /* the question whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py)
   ===================================================================== */
  /* ---------------- money in CENTS; rates in percent; time in the rate's own periods ---------------- */
  function fmt$(c){
    const neg = c < 0, a = Math.abs(Math.round(c)), d = Math.floor(a / 100), ct = a % 100;
    return (neg ? "−$" : "$") + d.toLocaleString("en-AU") + (ct ? "." + String(ct).padStart(2, "0") : "");
  }
  const num = c => { const a = Math.round(c); return a % 100 ? (a / 100).toFixed(2) : String(a / 100); };
  const fmtAxis = c => { const d = c / 100; return "$" + (d >= 10000 ? (d / 1000).toLocaleString("en-AU") + "k" : d.toLocaleString("en-AU")); };
  const cents = v => Math.abs(v - Math.round(v)) < 1e-6;
  const whole$ = v => Math.abs(v / 100 - Math.round(v / 100)) < 1e-7;
  const nc = v => cents(v) ? "" : ` <span class="w">(to the nearest cent)</span>`;
  const dec = x => String(+(+x).toFixed(4));
  const FR = [[0, ""], [.25, "¼"], [.5, "½"], [.75, "¾"], [1 / 3, "⅓"], [2 / 3, "⅔"]];
  const fr = x => { const n = Math.floor(x + 1e-9), f = x - n; for(const [v, s] of FR) if(Math.abs(f - v) < 1e-6) return n === 0 && s ? s : n + s; return null; };
  const fn = x => fr(x) ?? String(+(+x).toFixed(2));
  const pcS = r => dec(+(+r).toFixed(2)) + "%";
  const tW = (p, unit) => `${fn(p)} ${unit}${p > 1 + 1e-9 ? "s" : ""}`;
  const nb = s => s.replace(/ /g, "&nbsp;");
  const PPY = { year:1, quarter:4, month:12 };                             /* periods in a year */
  const PERW = { year:"p.a.", month:"per month", quarter:"per quarter" };

  const NAMES = ["Ruben","Priya","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Marco","Lily"];
  const P_F = [500, 800, 1000, 1200, 1500, 2000, 2400, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000];
  const R_F = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 2.5, 4.5, 5.5, 7.5, 3.5, 6.5];


  const derive = q => { q.N = q.T * PPY[q.per] / PPY[q.tUnit]; q.I1 = q.P * q.R / 100; q.I = q.I1 * q.N; q.A = q.P + q.I; return q; };

  /* ---------------- strategies ----------------
     Every move starts from a pair already known and does the SAME thing to both amounts. */
  /* the time: from 1 period up to H periods (the strategies for multiplying, as in Earning Money) */
  function strategy(H, use){
    const M = (from, to, kind, k, half) => ({ from, to, kind, k, half:!!half });
    if(H <= 1) return [];
    if(!use || (H <= 7 && H !== 5)) return [M(1, H, "mul", H)];
    if(H === 5) return [M(1, 10, "mul", 10), M(10, 5, "div", 2)];
    if(H === 8) return [M(1, 10, "mul", 10), M(10, 8, "sub", 2)];
    if(H === 9) return [M(1, 10, "mul", 10), M(10, 9, "sub", 1)];
    const t = Math.floor(H / 10), d = H - 10 * t;
    let base, adj, half = false;
    if(d <= 4){ base = 10 * t; adj = d; }
    else if(d === 5){ base = 10 * t; adj = 5; half = true; }
    else { base = 10 * (t + 1); adj = d - 10; }
    const out = [M(1, 10, "mul", 10)];
    if(base > 10) out.push(M(10, base, "mul", base / 10));
    if(adj > 0) out.push(M(base, H, "add", adj, half));
    else if(adj < 0) out.push(M(base, H, "sub", -adj));
    return out;
  }
  function stratN(p, use){
    if(Math.abs(p * 2 - Math.round(p * 2)) > 1e-9) return [{ from:1, to:p, kind:"mul", k:p }];
    const n = Math.floor(p + 1e-9), half = p - n > .25;
    if(!use) return p === 1 ? [] : [{ from:1, to:p, kind:"mul", k:p }];
    const out = n >= 1 ? strategy(n, true) : [];
    if(half) out.push({ from:n, to:p, kind:"add", k:.5, halfHour:true });
    return out;
  }
  /* the percentage: from 100% down to R%. Benchmarks build it from 10%, 5% and 1%; otherwise through 1%. */
  function pctPlan(R, bench){
    const M = (from, to, kind, k, d) => ({ from, to, kind, k, d });
    const through = () => R === 1 ? [M(100, 1, "div", 100)] : [M(100, 1, "div", 100), M(1, R, "mul", R)];
    if(!bench || Math.abs(R * 2 - Math.round(R * 2)) > 1e-9 || R > 60) return through();
    const out = [M(100, 10, "div", 10)], known = new Set([100, 10]);
    const need1 = () => { if(!known.has(1)){ out.push(M(10, 1, "div", 10)); known.add(1); } };
    const need5 = () => { if(!known.has(5)){ out.push(M(10, 5, "div", 2)); known.add(5); } };
    const tens = k => { if(k > 1){ out.push(M(10, 10 * k, "mul", k)); known.add(10 * k); } return 10 * k; };
    if(Math.abs(R % 5 - 2.5) < 1e-9){                                       /* 2.5, 7.5, 12.5: a half of 5% */
      const b = R - 2.5;
      if(b > 10) return through();
      need5(); out.push(M(5, 2.5, "div", 2));
      if(b > 0) out.push(M(b, R, "add", 2.5, 2.5));
      return out;
    }
    const n = Math.floor(R + 1e-9), half = R - n > .25;
    if(n === 0){ need1(); out.push(M(1, .5, "div", 2)); return out; }
    const t = Math.floor(n / 10), d = n - 10 * t;
    let at = n;
    if(d === 0) tens(t);
    else if(t === 0 && d <= 4){ need1(); if(d > 1) out.push(M(1, d, "mul", d)); }
    else if(d === 5){ need5(); if(t > 0){ const b = tens(t); out.push(M(b, b + 5, "add", 5, 5)); } }
    else if(d <= 4){ const b = tens(t); need1(); out.push(M(b, n, "add", d, d)); }
    else if(d <= 7 && t === 0){ need5(); need1(); out.push(M(5, d, "add", d - 5, d - 5)); }
    else { const b = tens(t + 1); need1(); out.push(M(b, n, "sub", 10 - d, 10 - d)); }
    if(half){ need1(); out.push(M(at, at + .5, "add", .5, .5)); }
    return out;
  }

  /* ---------------- the steps (data) ----------------
     Two scenes, each a proportional relationship with its own number lines and its own graph:
       "pct"  dollars against percent of the principal (100% pairs with the principal)
       "time" interest against time (1 period pairs with one period's interest)
     The answer to the first is carried across to the second at the hand-over step (S.hIdx). */
  let ST = [], SC = [];
  const P$ = c => `<span class="cP">${fmt$(c)}</span>`, X = s => `<span class="cX">${s}</span>`, A$ = c => `<span class="cA">${fmt$(c)}</span>`;
  const AR = ` <span class="cQ">→</span> `;
  const MIN_CAM = 1.6, CAM_C = 118;
  const key = p => Math.round(p * 120);
  function scene(n, type){
    const sc = { n, type, PT:new Map(), rate:0, third:null, thirdIdx:-1, i0:-1, i1:-1, gradIdx:-1, target:null, ansP:null, unit:"year", gx0:100 };
    sc.col = type === "pct" ? "var(--pct)" : "var(--hrs)";
    sc.cls = type === "pct" ? "cR" : "cH";
    sc.hl = p => sc.type === "pct" ? pcS(p) : tW(p, sc.unit);
    sc.wl = w => tW(w, sc.third.unit);
    sc.toP = w => w / sc.third.ratio;
    return sc;
  }
  function pt(sc, p){
    let o = sc.PT.get(key(p));
    if(!o){ o = { p, v:p * sc.rate, w:null, sP:Infinity, sH:Infinity, sW:Infinity, ans:false, zero:p === 0, rate:false, anchor:false }; sc.PT.set(key(p), o); }
    return o;
  }
  const Mp = (sc, p) => `<span class="${sc.cls}">${nb(sc.hl(p))}</span>`;
  const Wp = s => `<span class="cW">${nb(s)}</span>`;
  const ptList = sc => [...sc.PT.values()].sort((a, b) => a.p - b.p);
  const cur = () => SC[S.hIdx >= 0 && S.step >= S.hIdx ? 1 : 0];

  function pushMove(sc, mv, o){
    const idx = ST.length, p = pt(sc, mv.to);
    p.sP = Math.min(p.sP, idx);
    if(o.mid !== false) p.sH = Math.min(p.sH, idx);
    if(o.w != null && p.w == null){ p.w = o.w; p.sW = idx; }
    ST.push({ sc:sc.n, ph:"move", line:o.line || "pay", late:!!o.late, mv, t:o.t, btn:o.btn || o.bot, cam:o.cam, gx:o.gx || sc.gxZ || sc.gx0, m:o.m, tip:o.tip, top:o.top, bot:o.bot, wop:o.wop });
    return idx;
  }

  /* the percentage of the principal, from 100% (or from a plan handed in) */
  function pctMoves(sc, R, opt){
    const u = sc.rate, plan = pctPlan(R, S.set.bench);
    plan.forEach((mv, i) => {
      const last = i === plan.length - 1, out = last && opt.green !== false ? A$ : P$;
      const vf = mv.from * u, v = mv.to * u;
      let calc, tip, top, bot;
      if(mv.kind === "div"){
        calc = `${P$(vf)} ÷ ${X(mv.k)}`; top = bot = `÷${mv.k}`;
        tip = mv.k === 2 ? `${pcS(mv.to)} is half of ${pcS(mv.from)}, so halve both amounts.`
          : `${pcS(mv.to)} is one ${mv.k === 10 ? "tenth" : "hundredth"} of ${pcS(mv.from)}, so divide both amounts by ${mv.k}.`;
      } else if(mv.kind === "mul"){
        calc = `${P$(vf)} × ${X(dec(mv.k))}`; top = bot = `×${dec(mv.k)}`;
        tip = `${pcS(mv.to)} is ${dec(mv.k)} lots of ${pcS(mv.from)}, so multiply both amounts by ${dec(mv.k)}.`;
      } else {
        const dv = mv.d * u, add = mv.kind === "add", sg = add ? "+" : "−";
        calc = `${P$(vf)} ${sg} ${X(fmt$(dv))}`; top = sg + fmt$(dv); bot = sg + pcS(mv.d);
        const what = mv.d === .5 ? `0.5% is half of 1%: half of ${fmt$(u)} is ${fmt$(dv)}.`
          : mv.d === 1 ? `1% is ${fmt$(u)}.`
          : mv.d < 5 && Number.isInteger(mv.d) ? `${pcS(mv.d)} is ${mv.d} × ${fmt$(u)} = ${fmt$(dv)}.`
          : `${pcS(mv.d)} is ${fmt$(dv)}.`;
        tip = `${pcS(mv.to)} is ${pcS(mv.d)} ${add ? "more" : "less"} than ${pcS(mv.from)}. ${what} ${add ? "Add it on" : "Take it away"} above and below the line.`;
      }
      if(last && opt.tail) tip += opt.tail(v);
      const first = mv.from === 100;
      pushMove(sc, mv, { t:pcS(mv.to), tip, top, bot, late:first, cam:first ? (mv.to === 10 ? 11.8 : 2.7) : Math.max(MIN_CAM, Math.max(mv.from, mv.to) * 1.18),
        m:`${Mp(sc, mv.to)}${AR}${calc} = ${out(v)}${last ? nc(v) : ""}` });
    });
    return plan;
  }

  /* counting up in whole units (years, months, quarters): c = { unit, r1, scale, line, lab(count), w(count), mid(pos), minCam } */
  function unitMoves(sc, plan, c, opt){
    const u = c.unit, us = u + "s", r1 = c.r1, val = new Map([[1, r1]]);
    plan.forEach((mv, i) => {
      const vf = val.get(mv.from), last = i === plan.length - 1, out = last && opt.green !== false ? A$ : P$, kf = fn(mv.k);
      let v, calc, tip, t, top, bot;
      if(mv.kind === "mul"){
        v = vf * mv.k; calc = `${P$(vf)} × ${X(kf)}`; t = tW(mv.to, u); top = bot = `×${kf}`;
        tip = mv.from === 1 ? `${tW(mv.to, u)} is ${kf} lots of 1 ${u}, so there is ${kf} times as much interest. Multiply both amounts by ${kf}.`
                            : `${fn(mv.to)} ${us} is ${kf} lots of ${fn(mv.from)} ${us}, so multiply both amounts by ${kf}.`;
      } else if(mv.kind === "div"){
        v = vf / mv.k; calc = `${P$(vf)} ÷ ${X(mv.k)}`; t = tW(mv.to, u); top = bot = `÷${mv.k}`;
        tip = `${fn(mv.to)} ${us} is half of ${fn(mv.from)} ${us}, so divide both amounts by ${mv.k}.`;
      } else {
        const dv = mv.halfHour ? r1 / 2 : mv.half ? val.get(10) / 2 : mv.k * r1, add = mv.kind === "add", sg = add ? "+" : "−";
        v = vf + (add ? 1 : -1) * dv; calc = `${P$(vf)} ${sg} ${X(fmt$(dv))}`;
        t = mv.halfHour ? `Half a ${u} more` : add ? `${mv.k} more ${mv.k === 1 ? u : us}` : `Back ${tW(mv.k, u)}`;
        const what = mv.halfHour ? `Half a ${u} is half of ${fmt$(r1)}, which is ${fmt$(dv)}.`
          : mv.half ? `5 ${us} is half of 10 ${us}: half of ${fmt$(val.get(10))} is ${fmt$(dv)}.`
          : mv.k === 1 ? `1 ${u} is ${fmt$(r1)}.` : `${mv.k} ${us} is ${mv.k} × ${fmt$(r1)} = ${fmt$(dv)}.`;
        tip = add ? `${fn(mv.to)} is ${fn(mv.k)} more than ${fn(mv.from)}. ${what} Add it on above and below the line.`
                  : `${fn(mv.to)} is ${mv.k} less than ${mv.from}. ${what} Take it away above and below the line.`;
        top = sg + fmt$(dv); bot = sg + tW(mv.halfHour ? .5 : mv.k, u);
      }
      val.set(mv.to, v);
      const from = mv.from * c.scale, to = mv.to * c.scale;
      if(last && opt.tail) tip += opt.tail(v);
      pushMove(sc, { from, to, kind:mv.kind }, { t, tip, top, bot, wop:bot, line:c.line, cam:Math.max(c.minCam || MIN_CAM, Math.max(from, to) * 1.18),
        m:`${c.lab(mv.to)}${AR}${calc} = ${out(v)}${last ? nc(v) : ""}`, w:c.w ? c.w(mv.to) : null, mid:c.mid ? c.mid(to) : true });
    });
    return plan;
  }

  const niceX = n => [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100].find(v => v >= Math.max(2, n * 1.15)) || Math.ceil(n * 1.2 / 10) * 10;
  const verb = q => q.ctx === "inv" ? "earns" : "pays";

  /* scene: 100% pairs with the principal; find R% of it */
  function pctForward(sc, q, btn){
    sc.i0 = ST.length;
    const z = pt(sc, 0), h = pt(sc, 100); z.sP = z.sH = sc.i0; h.sP = h.sH = sc.i0; h.anchor = true;
    const plan = pctPlan(q.R, S.set.bench), far = Math.max(q.R * 1.5, ...plan.map(m => m.to * 1.06));
    sc.gxZ = [10, 20, 25, 50, 100].find(v => v >= far) || 100;
    ST.push({ sc:sc.n, ph:"one", t:"The principal is 100%", btn:btn || "Start", cam:CAM_C, gx:100, m:`${Mp(sc, 100)}${AR}${P$(q.P)}`,
      tip:`The principal is the whole amount ${q.ctx === "inv" ? "invested" : "borrowed"}, so 100% pairs with ${fmt$(q.P)}. Percent and dollars stay in proportion.` });
    sc.gradIdx = ST.length;
    sc.target = { p:q.R, ts:"?", hs:pcS(q.R), from:sc.i0 };
    pctMoves(sc, q.R, { tail:v => ` So the interest for 1 ${q.per} is ${fmt$(v)}.` });
    pt(sc, q.R).ans = true; sc.ansP = q.R;
  }
  /* hand-over: one period's interest becomes the unit of a new relationship */
  function handToTime(sc, q){
    S.hIdx = sc.i0 = ST.length;
    const z = pt(sc, 0), one = pt(sc, 1); z.sP = z.sH = sc.i0; one.sP = one.sH = sc.i0; one.rate = true;
    sc.gradIdx = sc.i0;
    S.carry = { pa:q.R, pb:1, v:q.I1, cap:`every ${q.per}` };
    ST.push({ sc:sc.n, ph:"hand", t:`Every ${q.per} ${verb(q)} the same`, btn:`1 ${q.per}`, cam:MIN_CAM, gx:sc.gx0, m:`${Mp(sc, 1)}${AR}${P$(q.I1)}`,
      tip:`The principal never changes, so every ${q.per} ${verb(q)} the same ${fmt$(q.I1)}. 1 ${q.per} pairs with ${fmt$(q.I1)}: a new proportional relationship, interest against time.` });
  }
  /* scene: 1 period pairs with its interest; count up to the time asked */
  function timeForward(sc, q){
    const use = S.set.strat, r = q.I1, U = q.per, tail = v => ` So the interest for ${timeWords(q)} is ${fmt$(v)}.`;
    let plan = [], simple = false;
    if(q.tUnit === q.per){
      plan = unitMoves(sc, stratN(q.N, use), { unit:U, r1:r, scale:1, line:"pay", lab:n => Mp(sc, n) }, { tail });
      sc.target = { p:q.N, ts:"?", hs:tW(q.N, U), from:sc.i0 };
      simple = true;
    } else if(q.per === "year"){
      /* a yearly rate, the time in months (or quarters): they go under the line */
      const k = PPY[q.tUnit], tu = q.tUnit, w = q.T;
      sc.third = { unit:tu, ratio:k, ticks:k === 12 ? [1, 3, 6, 12] : [1, 2, 4] };
      sc.thirdIdx = ST.length;
      const one = pt(sc, 1), z = pt(sc, 0); one.w = k; one.sW = sc.thirdIdx; z.w = 0; z.sW = sc.thirdIdx;
      ST.push({ sc:sc.n, ph:"third", t:`${k} ${tu}s in a year`, btn:tu[0].toUpperCase() + tu.slice(1) + "s", cam:MIN_CAM, gx:sc.gx0, m:`${Wp(k + " " + tu + "s")} = ${Mp(sc, 1)}`,
        tip:`The time is in ${tu}s, so ${tu}s go under the line: ${k} ${tu}s sit under 1 year, and they earn the year's ${fmt$(r)}.` });
      sc.target = { p:q.N, ts:"?", hs:fr(q.N) ? tW(q.N, "year") : "?", ws:tW(w, tu), from:sc.thirdIdx };
      const lab = n => Wp(tW(n, tu)), mid = p => !!fr(p), W = p => p * k;
      const yrs = Math.floor(w / k + 1e-9), rem = w - k * yrs, frac = { 2:"half", 3:"a third", 4:"a quarter", 12:"one twelfth" };
      const cut = (d, lastOne) => pushMove(sc, { from:1, to:1 / d, kind:"div", k:d }, { line:"pm", t:tW(k / d, tu), top:`÷${d}`, bot:`÷${d}`, wop:`÷${d}`, cam:Math.max(.42, 1.18),
        m:`${lab(k / d)}${AR}${P$(r)} ÷ ${X(d)} = ${(lastOne ? A$ : P$)(r / d)}${lastOne ? nc(r / d) : ""}`, w:k / d, mid:mid(1 / d),
        tip:`${tW(k / d, tu)} is ${frac[d] || "1/" + d} of a year, so divide both amounts by ${d}.` + (lastOne ? tail(r / d) : "") });
      const times = (a, n, lastOne) => pushMove(sc, { from:a / k, to:a * n / k, kind:"mul", k:n }, { line:"pm", t:tW(a * n, tu), top:`×${n}`, bot:`×${n}`, wop:`×${n}`, cam:Math.max(1.18, a * n / k * 1.18),
        m:`${lab(a * n)}${AR}${P$(r * a / k)} × ${X(n)} = ${(lastOne ? A$ : P$)(r * a * n / k)}${lastOne ? nc(r * a * n / k) : ""}`, w:a * n, mid:mid(a * n / k),
        tip:`${tW(a * n, tu)} is ${n} lots of ${tW(a, tu)}, so multiply both amounts by ${n}.` + (lastOne ? tail(r * a * n / k) : "") });
      if(k === 12 && rem === 6 && yrs >= 1){
        if(yrs > 1) unitMoves(sc, strategy(yrs, use), { unit:"year", r1:r, scale:1, line:"pay", lab:n => Mp(sc, n), w:n => n * k }, { green:false });
        pushMove(sc, { from:yrs, to:yrs + .5, kind:"add" }, { line:"pm", t:"6 more months", top:`+${fmt$(r / 2)}`, bot:"+6 months", wop:"+6 months", cam:Math.max(MIN_CAM, (yrs + .5) * 1.18),
          m:`${lab(w)}${AR}${P$(r * yrs)} + ${X(fmt$(r / 2))} = ${A$(r * q.N)}${nc(r * q.N)}`, w, mid:true,
          tip:`6 months is half a year, so it is half of ${fmt$(r)}, which is ${fmt$(r / 2)}. Add it on above and below the line.` + tail(r * q.N) });
      } else if(rem === 0 && yrs >= 1){
        unitMoves(sc, strategy(yrs, use), { unit:"year", r1:r, scale:1, line:"pay", lab:n => Mp(sc, n), w:n => n * k }, { tail });
      } else {
        const d = [2, 4, 3].find(d => k % d === 0 && w % (k / d) === 0);      /* halves, quarters, thirds of a year */
        if(d){ const a = k / d, n = w / a; cut(d, n === 1); if(n > 1) times(a, n, true); }
        else {
          cut(k, w === 1);
          if(w > 1) unitMoves(sc, strategy(w, use), { unit:tu, r1:r / k, scale:1 / k, line:"pm", lab, w:n => n, mid, minCam:.3 }, { tail });
        }
      }
    } else {
      /* a monthly or quarterly rate, the time in years: a year is 12 months (4 quarters) */
      const k = PPY[U], T = q.T;
      sc.third = { unit:"year", ratio:1 / k, ticks:[1, 5, 10] };
      sc.thirdIdx = ST.length;
      const yr = pt(sc, k), z = pt(sc, 0); yr.w = 1; yr.sW = yr.sH = sc.thirdIdx; z.w = 0; z.sW = sc.thirdIdx;
      ST.push({ sc:sc.n, ph:"third", t:`${k} ${U}s in a year`, btn:"Years", cam:k * 1.18, gx:sc.gx0, m:`${Wp("1 year")} = ${Mp(sc, k)}`,
        tip:`The rate is for each ${U} but the time is in years, so years go under the line: 1 year sits under ${k} ${U}s.` });
      sc.target = { p:q.N, ts:"?", hs:"?", ws:tW(T, "year"), from:sc.thirdIdx };
      const one = T === 1;
      pushMove(sc, { from:1, to:k, kind:"mul", k }, { t:"1 year", top:`×${k}`, bot:`×${k}`, cam:k * 1.18, w:1,
        m:`${Wp("1 year")}${AR}${P$(r)} × ${X(k)} = ${(one ? A$ : P$)(r * k)}${one ? nc(r * k) : ""}`,
        tip:`1 year is ${k} ${U}s, so there is ${k} times as much interest. Multiply both amounts by ${k}.` + (one ? tail(r * k) : "") });
      if(!one) pushMove(sc, { from:k, to:k * T, kind:"mul", k:T }, { t:tW(T, "year"), top:`×${T}`, bot:`×${T}`, cam:k * T * 1.18, w:T,
        m:`${Wp(tW(T, "year"))}${AR}${P$(r * k)} × ${X(T)} = ${A$(r * k * T)}${nc(r * k * T)}`,
        tip:`${T} years is ${T} lots of 1 year, so multiply both amounts by ${T}.` + tail(r * k * T) });
    }
    const a = pt(sc, q.N); a.ans = true; sc.ansP = q.N;
    return { plan, simple };
  }
  const timeWords = q => tW(q.T, q.tUnit);
  const nText = q => q.tUnit === q.per ? fn(q.N) : fr(q.N) ? fn(q.N) : `${q.T}/${PPY[q.tUnit]}`;

  function buildForward(PCT, TM){
    const q = S.q;
    pctForward(PCT, q);
    handToTime(TM, q);
    const { plan, simple } = timeForward(TM, q);
    if(q.find === "A"){
      S.sumIdx = ST.length;
      ST.push({ sc:TM.n, ph:"sum", t:q.ctx === "inv" ? "Add the principal" : "Add the amount borrowed", btn:"Total", cam:ST[ST.length - 1].cam, gx:TM.gx0,
        m:`${P$(q.P)} + ${P$(q.I)} = <span class="cT">${fmt$(q.A)}</span>${nc(q.A)}`,
        tip:q.ctx === "inv" ? `The investment is worth the principal plus its interest: ${fmt$(q.A)}. On the graph the total starts at ${fmt$(q.P)} and climbs with the same gradient.`
                            : `${q.name} repays the amount borrowed plus the interest: ${fmt$(q.A)}. On the graph the total starts at ${fmt$(q.P)} and climbs with the same gradient.` });
    }
    if(S.set.formula){
      const mv = simple && plan.length > 1 ? { from:1, to:q.N, kind:"mul", k:q.N } : null;
      ST.push({ sc:TM.n, ph:"check", line:"pay", mv, t:"In one line: I = PRN", btn:"Formula", cam:ST[ST.length - 1].cam, gx:TM.gx0, top:`×${fn(q.N)}`, bot:`×${fn(q.N)}`,
        m:`<i>I</i> = <i>PRN</i> = ${P$(q.P)} × <span class="cR">${pcS(q.R)}</span> × <span class="cH">${nText(q)}</span> = ${A$(q.I)}${nc(q.I)}`,
        tip:`Both relationships in one line: ${fmt$(q.P)} × ${pcS(q.R)} is 1 ${q.per}'s interest, and × ${nText(q)} repeats it for ${timeWords(q)}. As a formula, I = PRN (the rate as a decimal, ${dec(q.R / 100)}).` });
    }
  }
  /* working backwards, the time: the percentage as usual, then "how many lots of one year's interest?" */
  function buildT(PCT, TM){
    const q = S.q;
    pctForward(PCT, q);
    handToTime(TM, q);
    TM.target = { p:q.N, ts:fmt$(q.I), tsCol:"var(--pay)", hs:"?", from:TM.i0 };
    pushMove(TM, { from:1, to:q.N, kind:"mul", k:q.N }, { t:"How many years?", btn:`×${fn(q.N)}`, top:`×${fn(q.N)}`, bot:`×${fn(q.N)}`, cam:Math.max(MIN_CAM, q.N * 1.18),
      m:`${P$(q.I)} ÷ ${P$(q.I1)} = ${X(fn(q.N))}${AR}<span class="cA">${nb(tW(q.N, "year"))}</span>`,
      tip:`How many lots of ${fmt$(q.I1)} make ${fmt$(q.I)}? ${num(q.I)} ÷ ${num(q.I1)} = ${fn(q.N)}, so it takes ${tW(q.N, "year")}.` });
    pt(TM, q.N).ans = true; TM.ansP = q.N;
    checkBack(TM, q);
  }
  /* working backwards from the interest: first share it over the years */
  function shareYears(sc, q){
    sc.i0 = ST.length;
    const z = pt(sc, 0), all = pt(sc, q.N); z.sP = z.sH = sc.i0; all.sP = all.sH = sc.i0;
    const cam = Math.max(MIN_CAM, q.N * 1.18);
    ST.push({ sc:sc.n, ph:"one", t:`The interest for ${tW(q.N, "year")}`, btn:"Start", cam, gx:sc.gx0, m:`${Mp(sc, q.N)}${AR}${P$(q.I)}`,
      tip:`The ${fmt$(q.I)} is the interest for all ${tW(q.N, "year")}. Simple interest is the same every year, so time and interest are in proportion.` });
    sc.target = { p:1, ts:"?", hs:"1 year", from:sc.i0 };
    sc.gradIdx = pushMove(sc, { from:q.N, to:1, kind:"div", k:q.N }, { t:"One year", top:`÷${fn(q.N)}`, bot:`÷${fn(q.N)}`, cam,
      m:`${Mp(sc, 1)}${AR}${P$(q.I)} ÷ ${X(fn(q.N))} = ${A$(q.I1)}${nc(q.I1)}`,
      tip:`${tW(q.N, "year")} shrink to 1 year, so divide both amounts by ${fn(q.N)}. One year's interest is ${fmt$(q.I1)}.` });
    pt(sc, 1).ans = true; sc.ansP = 1;
  }
  function buildR(TM, PCT){
    const q = S.q, u = PCT.rate;
    shareYears(TM, q);
    S.hIdx = PCT.i0 = ST.length;
    const z = pt(PCT, 0), h = pt(PCT, 100); z.sP = z.sH = PCT.i0; h.sP = h.sH = PCT.i0; h.anchor = true;
    PCT.target = { p:q.R, ts:fmt$(q.I1), tsCol:"var(--pay)", hs:"?", from:PCT.i0 };
    PCT.gxZ = [10, 20, 25, 50, 100].find(v => v >= q.R * 1.5) || 100;
    S.carry = { pa:1, pb:q.R, v:q.I1 };
    ST.push({ sc:1, ph:"hand", t:"What percent of the principal?", btn:"As a percent", cam:CAM_C, gx:100, m:`${P$(q.I1)} <span class="w">is what percent of</span> ${P$(q.P)}<span class="w">?</span>`,
      tip:`One year's interest is a part of the principal. The principal is 100%, so where does ${fmt$(q.I1)} sit on the percent line?` });
    PCT.gradIdx = pushMove(PCT, { from:100, to:1, kind:"div", k:100 }, { late:true, t:"1%", top:"÷100", bot:"÷100", cam:Math.max(2.7, q.R * 1.18),
      m:`${Mp(PCT, 1)}${AR}${P$(q.P)} ÷ ${X(100)} = ${P$(u)}`, tip:`1% is one hundredth of the principal, so divide both amounts by 100: ${fmt$(u)}.` });
    pushMove(PCT, { from:1, to:q.R, kind:"mul", k:q.R }, { t:"How many lots of 1%?", btn:`×${dec(q.R)}`, top:`×${dec(q.R)}`, bot:`×${dec(q.R)}`, cam:Math.max(2.7, q.R * 1.18),
      m:`${P$(q.I1)} ÷ ${P$(u)} = ${X(dec(q.R))}${AR}<span class="cA">${pcS(q.R)}&nbsp;p.a.</span>`,
      tip:`How many lots of ${fmt$(u)} make ${fmt$(q.I1)}? ${num(q.I1)} ÷ ${num(u)} = ${dec(q.R)}, so the rate is ${pcS(q.R)} p.a.` });
    pt(PCT, q.R).ans = true; PCT.ansP = q.R;
    checkBack(PCT, q);
  }
  function buildP(TM, PCT){
    const q = S.q, u = PCT.rate, camR = Math.max(MIN_CAM, q.R * 1.3);
    shareYears(TM, q);
    S.hIdx = PCT.i0 = ST.length;
    const z = pt(PCT, 0), r = pt(PCT, q.R); z.sP = z.sH = PCT.i0; r.sP = r.sH = PCT.i0;
    PCT.target = { p:100, ts:"?", hs:"100%", from:PCT.i0 };
    PCT.gxZ = [10, 20, 25, 50, 100].find(v => v >= q.R * 1.5) || 100;
    S.carry = { pa:1, pb:q.R, v:q.I1 };
    ST.push({ sc:1, ph:"hand", t:`It is ${pcS(q.R)} of the principal`, btn:pcS(q.R), cam:camR, gx:PCT.gxZ, m:`${Mp(PCT, q.R)}${AR}${P$(q.I1)}`,
      tip:`One year's interest is ${pcS(q.R)} of the principal, so ${pcS(q.R)} pairs with ${fmt$(q.I1)}. The principal is the whole amount: 100%.` });
    PCT.gradIdx = PCT.i0;
    if(q.R !== 1) pushMove(PCT, { from:q.R, to:1, kind:"div", k:q.R }, { t:"1%", top:`÷${dec(q.R)}`, bot:`÷${dec(q.R)}`, cam:camR,
      m:`${Mp(PCT, 1)}${AR}${P$(q.I1)} ÷ ${X(dec(q.R))} = ${P$(u)}`, tip:`${pcS(q.R)} shrinks to 1%, so divide both amounts by ${dec(q.R)}: 1% of the principal is ${fmt$(u)}.` });
    pushMove(PCT, { from:1, to:100, kind:"mul", k:100 }, { t:"100%", top:"×100", bot:"×100", cam:CAM_C, gx:100,
      m:`${Mp(PCT, 100)}${AR}${P$(u)} × ${X(100)} = ${A$(q.P)}`, tip:`The principal is the whole amount: 100 lots of 1%. Multiply both amounts by 100, so the principal is ${fmt$(q.P)}.` });
    pt(PCT, 100).ans = true; PCT.ansP = 100;
    checkBack(PCT, q);
  }
  function checkBack(sc, q){
    if(!S.set.formula) return;
    const g = (on, s) => on ? `<span class="cA">${s}</span>` : s, f = q.find;
    ST.push({ sc:sc.n, ph:"check", t:"Check with I = PRN", btn:"Check it", cam:ST[ST.length - 1].cam, gx:ST[ST.length - 1].gx,
      m:`<i>I</i> = <i>PRN</i> = ${g(f === "P", f === "P" ? fmt$(q.P) : P$(q.P))} × ${g(f === "R", f === "R" ? pcS(q.R) : `<span class="cR">${pcS(q.R)}</span>`)} × ${g(f === "T", f === "T" ? fn(q.N) : `<span class="cH">${fn(q.N)}</span>`)} = ${P$(q.I)}`,
      tip:`Put the answer back into the formula: ${fmt$(q.P)} × ${pcS(q.R)} × ${fn(q.N)} gives the ${fmt$(q.I)} interest in the question.` });
  }

  function buildSteps(){
    const q = S.q, f = q.find;
    ST = [{ ph:"card", t:"The question", sc:0, cam:MIN_CAM }];
    S.hIdx = S.sumIdx = -1; S.carry = null;
    const pctFirst = f === "I" || f === "A" || f === "T";
    SC = pctFirst ? [scene(0, "pct"), scene(1, "time")] : [scene(0, "time"), scene(1, "pct")];
    const PCT = SC[pctFirst ? 0 : 1], TM = SC[pctFirst ? 1 : 0];
    PCT.rate = q.P / 100; TM.rate = q.I1; TM.unit = q.per; TM.gx0 = niceX(q.N);
    if(f === "T") buildT(PCT, TM); else if(f === "R") buildR(TM, PCT); else if(f === "P") buildP(TM, PCT); else buildForward(PCT, TM);
    SC[0].i1 = S.hIdx - 1; SC[1].i1 = ST.length - 1;
    S.ans = f === "A" ? q.A : f === "R" ? q.R : f === "T" ? q.N : f === "P" ? q.P : q.I;
  }
  const lastStep = () => ST.length - 1;

  function stepA(i, a, b){
    if(i == null || i < 0 || !isFinite(i)) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const labA = i => !isFinite(i) ? 0 : ease(stepA(i, i === 1 ? .72 : .66, 1));
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  /* ---------------- camera: each scene shows its middle line from 0 to cam ----------------
     Most steps zoom first and then move. A "late" step (÷10 or ÷100 from the whole) draws its move across the
     whole line first, then zooms in to where it landed. */
  const camWin = st => st && st.late ? [.5, .95] : [0, .42];
  function sceneLog(sc, prop, dflt){
    const g = s => Math.log(s[prop] || dflt), k = S.step;
    if(k <= sc.i0) return g(ST[sc.i0]);
    if(k > sc.i1) return g(ST[sc.i1]);
    const w = camWin(ST[k]);
    return lerp(g(ST[k - 1]), g(ST[k]), ease(seg(S.pr, w[0], w[1])));
  }
  const sceneCam = sc => Math.exp(sceneLog(sc, "cam", MIN_CAM));
  const probeCamTarget = () => Math.max(sceneCam(cur()), S.probe.h * 1.15);
  const curCam = sc => S.probe.act && S.probe.lc != null && sc === cur() ? Math.exp(S.probe.lc) : sceneCam(sc);


  /* ---------------- SVG helpers ---------------- */
  function el(tag, attrs, parent){ const n = document.createElementNS(NS, tag); for(const k in attrs) n.setAttribute(k, attrs[k]); if(parent) parent.appendChild(n); return n; }
  function txt(parent, x, y, str, size, fill, anchor, weight, font){
    const t = el("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":size.toFixed(1), fill, "dominant-baseline":"central" }, parent);
    t.style.textAnchor = anchor || "middle";
    if(weight) t.style.fontWeight = weight;
    if(font) t.style.fontFamily = font;
    t.textContent = MASK(str); return t;
  }
  const MATH = getComputedStyle(document.documentElement).getPropertyValue("--mathFont") || "serif";
  const UI = getComputedStyle(document.documentElement).getPropertyValue("--uiFont") || "sans-serif";
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, size, font, weight) => { mctx.font = `${weight || 700} ${size}px ${font || MATH}`; return mctx.measureText(s).width; };
  function pill(parent, x, y, s, size, col, bg, o, font, tcol){
    s = MASK(s); const w = tw(s, size, font) + size * .9, h = size * 1.45;
    const g = el("g", { opacity:o.toFixed(3) }, parent);
    el("rect", { x:(x - w / 2).toFixed(1), y:(y - h / 2).toFixed(1), width:w.toFixed(1), height:h.toFixed(1), rx:(h / 2).toFixed(1), fill:bg, stroke:col, "stroke-width":1.5 }, g);
    txt(g, x, y + size * .04, s, size, tcol || col, "middle", 700, font);
    return g;
  }
  function arc(parent, x1, x2, y, hgt, dir, f, col, w, o){
    if(f <= 0 || o <= 0) return null;
    const cx = (x1 + x2) / 2, cy = y + dir * hgt * 2;
    const pt2 = t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y];
    const n = 36, pts = [];
    for(let i = 0; i <= n; i++) pts.push(pt2(f * i / n));
    const g = el("g", { opacity:o.toFixed(3) }, parent);
    el("path", { d:"M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L"), fill:"none", stroke:col, "stroke-width":w, "stroke-linecap":"round" }, g);
    const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = w * 3.4;
    if(Math.hypot(b[0] - a[0], b[1] - a[1]) > .01)
      el("path", { d:`M${(b[0] - L * Math.cos(ang - .5)).toFixed(1)} ${(b[1] - L * Math.sin(ang - .5)).toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(b[0] - L * Math.cos(ang + .5)).toFixed(1)} ${(b[1] - L * Math.sin(ang + .5)).toFixed(1)}`,
        fill:"none", stroke:col, "stroke-width":w, "stroke-linecap":"round", "stroke-linejoin":"round" }, g);
    return { apex:pt2(.5) };
  }

  /* ---------------- the number lines ----------------
     Dollars on top; under them the line the relationship is about (percent, or time). A third line (months under
     years, or years under months) slides in when the time is not in the rate's own period.
     A point is one x across every line. Everything is a pure function of (step, progress, probe), so Back plays
     every motion in reverse. Each scene has its own camera, from 0 to cam, zooming in log space between steps. */
  let DL = null, GEO = [];
  function geom(sc, W, H, fs){
    const m3 = !!sc.third, wP = m3 ? ease(stepA(sc.thirdIdx, .05, .5)) : 0;
    const yP = H / 2, yH = yP, yW = yP;      /* one line (28 Dec 2026) */
    const X0 = fs * 4.4, X1 = W - fs * 4.4, span = X1 - X0, cam = curCam(sc);
    return { W, H, fs, yP, yH, yW, X0, X1, span, cam, wP, m3, xOf:p => X0 + p / cam * span, arcY:lerp(1.9, 2.2, wP), rowY:{ t:yP - fs * lerp(1.08, 1.4, wP), h:yP + fs * lerp(1.14, .03, wP), w:yP + fs * 1.44 } };
  }
  function renderBoard(){
    const svg = $("board"), wrap = $("boardWrap");
    const W = Math.max(280, wrap.clientWidth), H = Math.max(160, wrap.clientHeight);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    const any3 = SC.some(s => s.third), fs = clamp(Math.min(H / (any3 ? 11.8 : 11.2), W / 23), 11, 30);
    const k = S.step, h = S.hIdx;
    GEO = [geom(SC[0], W, H, fs), geom(SC[1], W, H, fs)];
    DL = GEO[cur().n];
    el("rect", { x:0, y:0, width:W, height:H }, el("clipPath", { id:"bclip" }, el("defs", {}, svg)));
    const aA = k < h ? 1 : k === h ? 1 - ease(seg(S.pr, 0, .38)) : 0, aB = k < h ? 0 : 1;
    const said = [];
    if(aA > .005) renderScene(svg, SC[0], GEO[0], aA, said);
    if(aB > .005) renderScene(svg, SC[1], GEO[1], aB, said);
    /* the hand-over: one period's interest leaves the first lines and lands on the second */
    if(k === h && S.pr < 1 && S.carry){
      const c = S.carry, A = GEO[0], B = GEO[1], e = ease(seg(S.pr, .15, .7)), fo = 1 - ease(seg(S.pr, .82, 1));
      const x = lerp(A.xOf(c.pa), B.xOf(c.pb), e), yP = lerp(A.yP, B.yP, e), yH = lerp(A.yH, B.yH, e);
      const g = el("g", { opacity:fo.toFixed(3) }, svg), lift = Math.sin(Math.PI * e) * fs * .5;
      el("line", { x1:x, y1:yP, x2:x, y2:yH, stroke:"var(--ans)", "stroke-width":1.3, "stroke-dasharray":"3 5", opacity:.7 }, g);
      [yP, yH].forEach(y => el("line", { x1:x, y1:y - fs * .42, x2:x, y2:y + fs * .42, stroke:"var(--ans)", "stroke-width":Math.max(2.2, fs * .1), "stroke-linecap":"round" }, g));
      txt(g, x, lerp(A.rowY.t, B.rowY.t, e) - lift, fmt$(c.v), fs * (.95 + .12 * Math.sin(Math.PI * e)), "var(--ans)", "middle", 700);
      if(c.cap){ const co = Math.sin(Math.PI * seg(S.pr, .12, .8)); if(co > .01) pill(g, x, lerp(A.rowY.t, B.rowY.t, e) - lift - fs * 1.35, c.cap, fs * .6, "var(--ans)", "#fff", co, UI); }
      const mo = 1 - ease(seg(S.pr, .1, .45));
      if(mo > .01) txt(g, x, lerp(A.rowY.h, B.rowY.h, e), SC[0].hl(c.pa), fs * .9, "var(--ans)", "middle", 700).setAttribute("opacity", mo.toFixed(3));
    }
    svg.setAttribute("aria-label", said.length ? MASK(`Number line: ${said.join("; ")}.`) : "The number line appears with the first step.");
  }

  function renderScene(svg, sc, D, alpha, said){
    const { W, H, fs, yP, yH, yW, X0, X1, span, cam, wP, m3, xOf, rowY, arcY } = D;
    const isCur = sc === cur();
    const lineP = S.step < sc.i0 ? 0 : sc.n ? ease(stepA(sc.i0, .22, .6)) : ease(stepA(sc.i0, .42, .78));      /* the second lines draw in under the hand-over */
    if(lineP <= 0) return;
    const root = el("g", { opacity:alpha.toFixed(3) }, svg);
    const lx = X0 + (X1 + fs * .5 - X0) * lineP;
    const gL = el("g", {}, root);
    const names = sc.type === "pct" ? ["dollars", "percent"] : ["interest", sc.unit + "s", sc.third ? sc.third.unit + "s" : ""];
    const LINES = [[rowY.t, names[0], "var(--pay)", lineP], [rowY.h, names[1], sc.col, lineP]];
    if(m3) LINES.push([rowY.w, names[2], "var(--wk)", wP]);
    el("line", { x1:X0, y1:yP, x2:lx, y2:yP, stroke:"var(--line)", "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:lineP.toFixed(3) }, gL);
    LINES.forEach(([y, name, col, o]) => {
      if(o <= .005) return;
      
      const t = txt(gL, X0 - fs * .6, y, name, fs * .46, col, "end", 900, UI);
      t.setAttribute("opacity", o.toFixed(3)); t.style.letterSpacing = ".06em"; t.style.textTransform = "uppercase";
    });
    /* faint shared subdivisions: the same marks on the top two lines, because they are in proportion */
    const gM = el("g", {}, root);
    const sub = (x, d, o, col) => el("line", { x1:x, y1:yP - (d > 0 ? 0 : fs * .26), x2:x, y2:yP + (d < 0 ? 0 : fs * .26), stroke:col || "var(--line-soft)", "stroke-width":1.3, opacity:o.toFixed(3) }, gM);
    [1, 5, 10, 50].forEach(s => {
      const px = s / cam * span, o = clamp((px - 9) / 18, 0, 1) * .5 * lineP;
      if(o > .01) for(let p = s; p <= cam + 1e-9; p += s){
        const x = xOf(p); if(x > lx) break;
        sub(x, m3 ? -1 : 0, o * 1.3);
      }
    });
    if(m3) sc.third.ticks.forEach(s => {
      const pw = sc.toP(s) / cam * span, ow = clamp((pw - 9) / 18, 0, 1) * .5 * wP * lineP;
      if(ow > .01) for(let w = s; sc.toP(w) <= cam + 1e-9; w += s){
        const x = xOf(sc.toP(w)); if(x > lx) break;
        sub(x, 1, ow);
      }
    });
    const labels = [], gP = el("g", {}, root);
    const edge = x => clamp((X1 + fs * 1.1 - x) / (fs * 1.1), 0, 1);
    const tick = (x, d, col, o) => el("line", { x1:x, y1:yP, x2:x, y2:yP + d * fs * lerp(.58, .8, wP), stroke:col, "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:o.toFixed(3) }, gP);
    const link = (x, y1, y2, o, col) => el("line", { x1:x, y1, x2:x, y2, stroke:col || "var(--line-soft)", "stroke-width":1.3, "stroke-dasharray":"3 5", opacity:o.toFixed(3) }, gP);
    const tagged = {}, edgeTag = (d, s, col, o) => {
      if(o <= .01 || tagged[d]) return; tagged[d] = o > .5;
      const y = yP + d * fs * lerp(.38, .62, wP), x = X1 + fs * .85, str = s + " ▸", size = Math.min(fs * .56, (W - 3 - x) / tw(str, 1, UI, 900));      /* always inside the board */
      txt(gP, x, y, str, size, col, "start", 900, UI).setAttribute("opacity", o.toFixed(3));
    };

    /* what we're after */
    const T = sc.target, AP = T ? sc.PT.get(key(T.p)) : null;
    const tA = T ? ease(stepA(T.from, .45, .9)) * lineP : 0;
    if(tA > .01){
      const x = xOf(T.p), inside = clamp((X1 - x) / fs + 1, 0, 1);
      const oT = tA * (1 - labA(AP.sP)), oH = tA * (1 - labA(AP.sH)), oW = T.ws ? tA * wP * (1 - labA(AP.sW)) : 0;
      const soft = "var(--line-soft)", hCol = T.hs === "?" ? soft : sc.col, tCol = T.tsCol || soft;
      if(inside > .01){
        const k = inside * edge(x);
        link(x, yP, T.ws ? yW : yH, Math.max(oT, oH, oW) * k * .8);
        if(oH > .01) tick(x, m3 ? 0 : 1, soft, oH * k);
        if(oT > .01 && T.tsCol) tick(x, -1, soft, oT * k);
        if(oW > .01) tick(x, 1, "var(--wk)", oW * k);
        labels.push({ row:"t", x, s:T.ts, size:fs * .95, col:tCol, o:oT * k, pri:80 });
        labels.push({ row:"h", x, s:T.hs, size:fs * .9, col:hCol, o:oH * k, pri:80 });
        if(T.ws) labels.push({ row:"w", x, s:T.ws, size:fs * .9, col:"var(--wk)", o:oW * k, pri:80 });
      }
      if(inside < .99){
        const k = 1 - inside;
        edgeTag(-1, T.ts, tCol, oT * k); edgeTag(m3 ? 0 : 1, T.hs, hCol, oH * k);
        if(T.ws) edgeTag(1, T.ws, "var(--wk)", oW * k);
      }
    }

    /* the points we know: each line's label arrives with the step that found it */
    ptList(sc).forEach(o => {
      const x = xOf(o.p);
      const lP = labA(o.sP), lH = labA(o.sH), lW = m3 && o.w != null ? labA(o.sW) * wP : 0;
      if(lP > .5 && !o.zero) said.push(`${isFinite(o.sH) ? sc.hl(o.p) : o.w != null ? sc.wl(o.w) : ""} is ${fmt$(o.v)}`);
      if(x > X1 + fs * 1.2){
        /* the whole amount, once we have zoomed in: still there, off to the right */
        if(o.anchor){
          const k = clamp((x - X1) / fs - .6, 0, 1) * lineP;
          edgeTag(-1, fmt$(o.v), "var(--pay)", lP * k); edgeTag(m3 ? 0 : 1, sc.hl(o.p), sc.col, lH * k);
        }
        return;
      }
      const e = edge(x) * lineP, aP = lP * e, aH = lH * e, aW = lW * e;
      if(aP + aH + aW <= .01) return;
      const isAns = o.ans && lP > .5;
      const ink = isAns ? "var(--ans)" : "var(--ink)";
      if(aP > .01) link(x, yP, yH, Math.min(aP, Math.max(aH, aW)) * .7);
      if(aW > .01) link(x, yH, yW, Math.min(Math.max(aH, aP), aW) * .7);
      if(aP > .01) tick(x, -1, ink, aP);
      if(aH > .01) tick(x, m3 ? 0 : 1, ink, aH);
      else if(aP > .01 && aW > .01) tick(x, m3 ? 0 : 1, "var(--line-soft)", Math.min(aP, aW) * .6);
      if(aW > .01) tick(x, 1, isAns ? "var(--ans)" : "var(--wk)", aW);
      const recent = Math.max(o.sP === S.step ? 1 : 0, o.sH === S.step ? 1 : 0, o.sW === S.step ? 1 : 0);
      const pri = o.zero ? 10 : isAns ? 95 : recent ? 90 : o.ans ? 85 : o.rate || o.anchor ? 70 : 40 + Math.min(o.sP, o.sH, 50) / 2;      /* an answer, once found, is never hidden */
      const c = dflt => isAns ? "var(--ans)" : dflt;
      if(aP > .01) labels.push({ row:"t", x, s:o.zero ? "$0" : fmt$(o.v), size:fs * (o.zero ? .75 : .95), col:c("var(--pay)"), o:aP, pri, dy:-(1 - lP) * fs * .45 });
      if(aH > .01) labels.push({ row:"h", x, s:o.zero ? "0" : sc.hl(o.p), size:fs * (o.zero ? .75 : .9), col:c(sc.col), o:aH, pri, dy:(1 - lH) * fs * .45 });
      if(aW > .01) labels.push({ row:"w", x, s:o.zero ? "0" : sc.wl(o.w), size:fs * (o.zero ? .75 : .9), col:c("var(--wk)"), o:aW, pri, dy:(1 - labA(o.sW)) * fs * .45 });
    });

    /* the probe from the graph */
    const Pp = S.probe;
    if(isCur && Pp.w > .01 && (Pp.on || Pp.last != null)){
      const p = Pp.on ? Pp.h : Pp.last, v = p * sc.rate, x = xOf(p), o = ease(Pp.w) * lineP * edge(x);
      if(o > .01){
        el("line", { x1:x, y1:yP, x2:x, y2:lerp(yH, yW, wP), stroke:"var(--probe)", "stroke-width":2, "stroke-dasharray":"6 5", opacity:o.toFixed(3) }, gP);
        tick(x, -1, "var(--probe)", o); tick(x, m3 ? 0 : 1, "var(--probe)", o); if(m3) tick(x, 1, "var(--probe)", o * wP);
        labels.push({ row:"t", x, s:PH("t", fmt$(v)), size:fs * .9, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        labels.push({ row:"h", x, s:PH("h", sc.hl(p)), size:fs * .86, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        if(m3) labels.push({ row:"w", x, s:PH("w", sc.wl(p * sc.third.ratio)), size:fs * .86, col:"var(--probe)", o:o * wP, pri:100, pill:"var(--probe)", tcol:"#fff" });
      }
    }

    /* arcs: this step's move, and the last step's fading as this one arrives */
    const gA = el("g", { "clip-path":"url(#bclip)" }, root), Xe = X1 + fs * 1.5;
    const drawMove = (st, f, o) => {
      const mv = st.mv, w = Math.max(2.1, fs * .085);
      let xa = xOf(mv.from), xb = xOf(mv.to);
      /* an end that is off to the right: the arc comes in over the edge, as the tail of a longer jump */
      if(Math.min(xa, xb) >= Xe) return;
      if(xa > xb) xa = Math.min(xa, xb + 2 * (Xe - xb)); else xb = Math.min(xb, xa + 2 * (Xe - xa));
      const hgt = clamp(Math.abs(xb - xa) * .42, fs * .55, fs * 1.55), lo = o * ease(seg(f, .55, 1));
      const outer = (y, dir, lab, k) => {
        if(o * k <= .01) return;
        const t = arc(gA, xa, xb, y + dir * fs * arcY, hgt, dir, f, "var(--mv)", w, o * k);
        if(t && lo * k > .01) pill(gA, t.apex[0], t.apex[1] + dir * fs * .62, lab, fs * .78, "var(--mv)", "var(--mvT)", lo * k);
      };
      if(st.line === "pm"){ outer(yP, -1, st.top, 1); outer(yW, 1, st.wop, wP); }
      else { outer(yP, -1, st.top, 1); outer(yH, 1, st.bot, 1); }
    };
    const curSt = ST[S.step];
    if(curSt && curSt.mv && curSt.sc === sc.n) drawMove(curSt, curSt.late ? ease(stepA(S.step, .04, .46)) : ease(stepA(S.step, .3, .78)), lineP);
    const prevSt = ST[S.step - 1];
    if(prevSt && prevSt.mv && prevSt.sc === sc.n && S.pr < 1){ const fo = 1 - ease(seg(S.pr, 0, .3)); if(fo > .01) drawMove(prevSt, 1, fo * lineP); }

    /* labels last, by priority: a label that would sit on a more important one fades out of its way */
    const gT = el("g", {}, root), placed = { t:[], h:[], w:[] };
    labels.sort((a, b) => b.pri - a.pri);
    const boxOf = z => { const w = tw(z.s, z.size) + (z.pill ? z.size * .9 : 0), x = Math.max(z.x, Math.min(z.x + fs * 2, X0 - fs * .42 + w / 2)); return { w, x }; };
    const room = z => { const { w, x } = boxOf(z); let f = 1; placed[z.row].forEach(Q => { const gap = Math.abs(Q.x - x) - (Q.w + w) / 2; f = Math.min(f, clamp((gap - 1) / 9, 0, 1)); }); return f; };
    let zf = null;      /* the zeros come last; with three amounts they show together or not at all */
    labels.forEach(L => {
      const { w, x } = boxOf(L);
      let f = room(L);
      if(L.pri === 10 && wP > .5){ if(zf === null) zf = Math.min(...labels.filter(z => z.pri === 10).map(room)); f = zf; }
      const o = L.row === "h" && wP > .5 && f < .7 ? 0 : L.o * f;      /* on the line, a word that is half hidden would be struck through */
      if(o > .5) placed[L.row].push({ x, w });
      if(o <= .01) return;
      const y = rowY[L.row] + (L.dy || 0);
      if(L.pill) pill(gT, x, y, L.s, L.size, L.col, L.pill, o, null, L.tcol);
      else { if(L.row === "h" && wP > .01) el("rect", { x:(x - w / 2 - fs * .14).toFixed(1), y:(y - L.size * .62).toFixed(1), width:(w + fs * .28).toFixed(1), height:(L.size * 1.2).toFixed(1), rx:(fs * .2).toFixed(1), fill:"#fff", opacity:(o * wP).toFixed(3) }, gT); txt(gT, x, y, L.s, L.size, L.col, "middle", 700).setAttribute("opacity", o.toFixed(3)); }
    });
  }

  /* ---------------- the record under the lines ---------------- */
  function renderChain(){
    const box = $("chain"), items = [], sc = cur(), fade = S.step === S.hIdx ? ease(seg(S.pr, .5, .9)) : 1;
    ptList(sc).forEach(o => {
      if(o.zero || !isFinite(o.sP)) return;
      const a = labA(o.sP) * (sc.n === 1 ? fade : 1); if(a <= .01) return;
      const left = !isFinite(o.sH) && o.w != null ? `<span class="cW">${nb(sc.wl(o.w))}</span>`
        : sc.third && o.w != null && isFinite(o.sW) && sc.third.ratio > 1 && o.w !== sc.third.ratio ? `<span class="cW">${nb(sc.wl(o.w))}</span>`
        : `<span class="${sc.cls}">${nb(sc.hl(o.p))}</span>`;
      items.push({ s:o.sP, a, ans:o.ans, html:`${left}<span class="ar">→</span><span class="${o.ans ? "cA" : "cP"}">${fmt$(o.v)}</span>` });
    });
    if(S.sumIdx >= 0 && sc.n === 1){ const a = labA(S.sumIdx); if(a > .01) items.push({ s:S.sumIdx, a, html:`<span class="cP">total</span><span class="ar">→</span><span class="cT">${fmt$(S.q.A)}</span>` }); }
    items.sort((a, b) => a.s - b.s);
    const sig = items.map(i => i.html + i.a.toFixed(2)).join("|") + (MQ && MQ.settled ? "#" : "");
    if(box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = items.map(i => `<span class="chip${i.ans ? " ans" : ""}" style="opacity:${i.a.toFixed(3)}">${MASK(i.html)}</span>`).join("");
    while(box.children.length > 1 && box.scrollWidth > box.clientWidth + 1) box.removeChild(box.firstChild);   /* keep the newest */
  }

  /* ---------------- the step text keeps ONE height for the whole question ---------------- */
  let hintKey = "";
  function fitHint(hint){
    const key = ST.map(s => s.t + (s.tip || "")).join("|") + "@" + hint.clientWidth + "/" + getComputedStyle(hint).fontSize;
    if(key === hintKey) return;
    hintKey = key;
    const keep = hint.innerHTML; hint.style.minHeight = "";
    let mx = 0;
    ST.forEach((s, i) => { if(!i) return; hint.innerHTML = `<span><b>${i}. ${s.t}</b>${s.tip || ""}</span>`; mx = Math.max(mx, hint.scrollHeight); });
    hint.innerHTML = keep;
    hint.style.minHeight = mx + "px";
  }

  /* ---------------- statement + hint: hand over, never blank ---------------- */
  function renderText(){
    const k = S.step, st = ST[k], prev = k >= 2 ? ST[k - 1] : null;
    const handing = prev && S.pr < .42;
    const show = handing ? prev : st, n = handing ? k - 1 : k;
    const o = k === 0 ? 0 : handing ? 1 - ease(seg(S.pr, .1, .42)) : k === 1 ? ease(seg(S.pr, .62, .92)) : ease(seg(S.pr, .64, .92));
    const hid = show.hideAll && MQ && !MQ.settled, s = $("stmt"), si = $("stmtIn"), html = hid ? `<span class="cQ">?</span>` : MASK(show.m || "");
    const fk = html + "@" + s.clientWidth + "/" + ($("app").dataset.fsz || "s");
    if(s.dataset.sig !== fk){
      s.dataset.sig = fk; si.innerHTML = html; si.style.fontSize = "";
      const need = si.scrollWidth, room = s.clientWidth - 8;
      if(need > room && room > 0) si.style.fontSize = Math.max(.45, room / need).toFixed(3) + "em";
    }
    s.style.opacity = o.toFixed(3);
    const hint = $("bHint"), h = k === 0 ? "" : `<span><b>${n}. ${MASK(show.t)}</b>${hid ? "Check your answer to see this step." : MASK(show.tip || "")}</span>`;
    fitHint(hint);
    if(hint.dataset.sig !== h){ hint.innerHTML = h; hint.dataset.sig = h; }
    hint.style.opacity = o.toFixed(3);
    /* which relationship is on the board */
    const tag = $("sceneTag"), sc = cur(), on = k > 0;
    tag.hidden = !on;
    if(on){
      const pct = (k === S.hIdx && S.pr < .5 ? SC[0] : sc).type === "pct", lab = pct ? "1 · A percentage of the principal" : "2 · Interest over time";
      const name = SC[0].type === "pct" ? lab : (pct ? "2 · A percentage of the principal" : "1 · Interest over time");
      if(tag.textContent !== name){ tag.textContent = name; tag.className = "sceneTag " + (pct ? "pct" : "time"); }
    }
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
function PH(row, s){
  const it = MQ, h = it && it.probeHide;
  if(!h || it.settled || cur().type !== h.type) return s;
  return h.rows.includes(row) ? "?" : s;
}

/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step, drag
   ===================================================================== */
function buildModel(){
  const q = S.q;
  buildSteps();
  ST.forEach(s => { if(s.tip) s.tip = s.tip.replace(/\s*On the graph[\s\S]*$/, ""); });      /* the quiz has no graph panel */
  if(q.custom === "pctOnly"){
    /* one year's interest is the whole question: stop before the hand-over */
    ST.length = S.hIdx; SC[0].i1 = ST.length - 1; SC[1].i0 = SC[1].i1 = 0; S.hIdx = Infinity; S.sumIdx = -1;
  }
  if(q.find === "R" || q.find === "T"){
    /* the step that finds the answer writes it as a bare number: keep its words back until the question is settled */
    let last = -1; ST.forEach((s, i) => { if(s.ph === "move") last = i; });
    if(last > 0) ST[last].hideAll = true;
    if(q.find === "T") ST.forEach(s => { if(s.ph === "check") s.hideAll = true; });
  }
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  Object.assign(S.probe, { on:false, w:0, lc:null, vc:0, act:false, last:null, hover:null, drag:false });
  S.q = it.mq; buildModel(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, lastStep()); S.pr = 1;
}
function drawModel(){
  if(!MQ) return;
  renderText(); renderBoard(); renderChain(); panelHead();
  MQ.mStep = S.step;
}
const DUR = { one:1500, hand:2600, third:1400, move:1500, check:1300, sum:1400 };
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
  const Pp = S.probe, tgt = Pp.on ? 1 : 0;
  const kw = reduceMotion ? 1 : 1 - Math.exp(-dt / 190);
  if(Pp.w !== tgt){ Pp.w += (tgt - Pp.w) * kw; if(Math.abs(tgt - Pp.w) < .003) Pp.w = tgt; else busy = true; }
  if(Pp.act){
    const tl = Math.log(Pp.on ? probeCamTarget() : sceneCam(cur()));
    if(reduceMotion){ Pp.lc = tl; Pp.vc = 0; }
    else {
      const om = 5.5, h = dt / 1000;
      Pp.vc += ((tl - Pp.lc) * om * om - 2 * om * Pp.vc) * h;
      Pp.lc += Pp.vc * h;
      if(Math.abs(tl - Pp.lc) < .002 && Math.abs(Pp.vc) < .01){ Pp.lc = tl; Pp.vc = 0; } else busy = true;
    }
    if(!Pp.on && Pp.vc === 0 && Math.abs(Pp.lc - Math.log(sceneCam(cur()))) < .003){ Pp.act = false; Pp.lc = null; }
  }
  if(Pp.w === 0 && !Pp.on) Pp.last = null;
  if(Pp.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
const dropProbe = () => Object.assign(S.probe, { on:false, w:0, lc:null, vc:0, act:false, last:null, hover:null, drag:false });
function startTw(dir){
  const st = ST[S.step];
  if(S.step === S.hIdx) dropProbe();                      /* the marker belongs to one relationship */
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  S.tw = { dir, dur:st.dur || (st.late ? 2500 : DUR[st.ph]) || 1400 };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= lastStep()) return;
  clearProbe(); S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  clearProbe(); S.pr = 1; startTw(-1);
}
function modelEnd(){ if(!MQ) return; S.tw = null; S.step = lastStep(); S.pr = 1; dropProbe(); drawModel(); }
function linesShown(){ const sc = cur(); if(S.tw && S.step === S.hIdx) return false; return S.step > sc.i0 || (S.step === sc.i0 && S.pr >= .99); }
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k];
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${MASK(st.t)}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  $("mNext").disabled = k >= n && !S.tw;
  $("probeX").hidden = !S.probe.on;
  $("dragHint").classList.toggle("off", !linesShown() || S.probe.on || !!(MQ && MQ.dragged));
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* the marker: drag along the lines (or ← → on the board). It snaps to a sensible unit for the view. */
function snapStep(){
  const sc = cur(), cam = DL ? DL.cam : sceneCam(sc);
  if(sc.type === "pct") return cam <= 3.5 ? .1 : cam <= 14 ? .5 : 1;
  if(sc.third && sc.third.ratio > 1) return cam * sc.third.ratio <= 80 ? 1 / sc.third.ratio : 1;
  return cam <= 4.5 && !sc.third ? .5 : 1;
}
const probeMax = () => cur().type === "pct" ? 100 : Math.max(12, Math.ceil(sceneCam(cur()) * 2.5));
function setProbe(h){
  const Pp = S.probe;
  if(!Pp.act){ Pp.lc = Math.log(sceneCam(cur())); Pp.vc = 0; Pp.act = true; }
  Pp.on = true; Pp.h = clamp(h, 0, probeMax()); Pp.last = Pp.h; wake();
}
function clearProbe(){ if(S.probe.on){ S.probe.on = false; wake(); } }
const bsvg = $("board");
function unitAt(ev){
  if(!DL) return 0;
  const b = bsvg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * DL.W;
  const p = Math.max(0, (x - DL.X0) / (DL.X1 - DL.X0) * DL.cam), st = snapStep();
  return Math.round(p / st) * st;
}
const DRAG_TXT = "Drag along the lines";
function lineMsg(){
  const n = $("dragHint"); n.textContent = "Wait for the new lines to be drawn"; n.classList.add("warn"); n.classList.remove("off");
  clearTimeout(lineMsg.t); lineMsg.t = setTimeout(() => { n.classList.remove("warn"); n.textContent = DRAG_TXT; panelHead(); }, 2200);
}
bsvg.addEventListener("pointerdown", ev => {
  if(!MQ) return;
  if(!linesShown()){ lineMsg(); return; }
  S.probe.drag = true; MQ.dragged = true;
  try { bsvg.setPointerCapture(ev.pointerId); } catch(e){}
  setProbe(unitAt(ev)); ev.preventDefault();
});
bsvg.addEventListener("pointermove", ev => { if(S.probe.drag){ const h = unitAt(ev); if(Math.abs(h - S.probe.h) > 1e-9) setProbe(h); } });
const endDrag = () => { S.probe.drag = false; };
bsvg.addEventListener("pointerup", endDrag); bsvg.addEventListener("pointercancel", endDrag);
bsvg.addEventListener("keydown", e => {
  if(!MQ || !linesShown()) return;
  if(e.key === "ArrowRight" || e.key === "ArrowLeft"){
    const st = snapStep(), d = e.key === "ArrowRight" ? st : -st, t = cur().target;
    const h0 = S.probe.on ? S.probe.h : Math.round((t ? t.p : 1) / 2 / st) * st;
    setProbe(Math.round((h0 + (S.probe.on ? d : 0)) / st) * st); MQ.dragged = true; e.preventDefault();
  } else if(e.key === "Escape"){ clearProbe(); }
});
$("probeX").addEventListener("click", clearProbe);

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const lastNames = [];
function who(ctx){
  let n; do { n = pick(NAMES); } while(lastNames.includes(n));
  lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6);
  return { name:n, ctx:ctx || (Math.random() < .5 ? "inv" : "loan") };
}
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", extra:"", working:"", tokens:[], probeHide:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keep = ws => ws.filter(w => w && w.on !== false && isFinite(w.v));
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, o || {});
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"% p.a." }, o || {});
const fNum = (lab, ans, unit, o) => Object.assign({ lab, mode:"num", ans, pre:"", unit }, o || {});
const fracC = v => Math.abs(v - Math.round(v)) > 1e-6;   /* has a part of a cent */
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const tokTime = (n, u) => { const f = fn(n), us = u + (n > 1 + 1e-9 ? "s" : ""); return [`${f} ${us}`, `${f}&nbsp;${us}`, `×${f}`]; };

const P_S = [500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000];
const R_S = [2, 3, 4, 5, 6, 8, 10], R_M = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 7, 9, 12];
const anyP = () => 50 * rnd(12, 480), anyR = () => rnd(15, 125) / 10, loanR = () => rnd(45, 139) / 10;
/* a question's numbers: friendly ones keep every step of the model in whole dollars */
function fwd(o){
  const w = o.who || who(o.ctx);
  let q = null;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.P ? (typeof o.P === "function" ? o.P() : pick(o.P)) : pick(P_F));
    const R = typeof o.R === "function" ? o.R() : pick(o.R), T = typeof o.T === "function" ? o.T() : pick(o.T);
    q = derive({ ...w, P, R, per:o.per || "year", T, tUnit:o.tUnit || "year", find:o.find || "I" });
    const k = `${P}|${R}|${q.per}|${T}|${q.tUnit}`;
    if(USED.has(k) && t < 400) continue;
    if(o.ok && !o.ok(q)) continue;
    if(Math.abs(q.I - Math.floor(q.I) - .5) < .01 && t < 590) continue;      /* exactly half a cent: the interest and the total could round different ways */
    if(o.friendly ? whole$(q.I1) && whole$(q.I) && pctPlan(R, true).every(mv => whole$(mv.to * P / 100)) : cents(q.I1)){ USED.add(k); return q; }
  }
  return q;
}
const invests = q => q.ctx === "inv" ? "invests" : "borrows";
const earn = q => q.ctx === "inv" ? "earn" : "pay";
const head = (q, noTime) => `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} at ${qp("pct", `${pcS(q.R)} ${PERW[q.per]}`)} simple interest${noTime ? "" : ` for ${qp("hrs", timeWords(q))}`}.`;
const rDec = q => dec(q.R / 100);
/* how the time becomes a number of rate periods */
const partOfYear = q => fr(q.N) ? (q.N > 1 ? `${fn(q.N)} years` : `${fn(q.N)} of a year`) : `${nText(q)} of a year`;
function convWhy(q){
  if(q.tUnit === q.per) return "";
  if(q.per === "year") return `${timeWords(q)} is ${partOfYear(q)}. `;
  return `The rate is ${PERW[q.per]}, and ${timeWords(q)} is ${fn(q.N)} ${q.per}s. `;
}
const whyI = q => `${pcS(q.R)} of ${fmt$(q.P)} is ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)} each ${q.per}. ${convWhy(q)}${eqS(`${nText(q)} × ${fmt$(q.I1)} ${fracC(q.I) ? "≈" : "="} ${fmt$(q.I)}`)}.`;
function benchWhy(q){
  const plan = pctPlan(q.R, true), u = q.P / 100;
  const path = plan.length > 1 ? plan.map(mv => `${pcS(mv.to)} is ${fmt$(mv.to * u)}`).join(", ") + ". " : "";
  return `${path}In one step: ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)}.`;
}
function slipTime(q){
  if(q.tUnit === q.per) return null;
  return q.per === "year"
    ? { v:q.I1 * q.T, msg:`That uses ${q.T} as a number of years. ${timeWords(q)} is ${partOfYear(q)}.` }
    : { v:q.I1 * q.T, msg:`That uses ${q.T} ${q.per}s. The rate is ${PERW[q.per]}, and ${timeWords(q)} is ${fn(q.N)} ${q.per}s.` };
}
const catOf = q => q.per !== "year" ? "si-period" : q.tUnit !== "year" || q.T % 1 ? "si-part" : "si-interest";

/* --- a percentage of the principal: one year's interest --- */
function qPct(rates){
  const q = fwd({ R:rates, T:[1], friendly:true, P:P_S }); q.custom = "pctOnly";
  return item({ mq:q, q:head(q, true),
    ask:`How much interest does ${q.name} ${earn(q)} in ${qp("hrs", "one year")}?`,
    steps:[ step("num", { cat:"si-percent", fields:[ fMoney("Interest =", q.I1, { wrongs:keep([
        { v:q.P + q.I1, msg:`That is the principal plus the interest. The question asks for the interest only.` } ]) }) ],
      why:() => `${pcS(q.R)} of ${fmt$(q.P)}: ${benchWhy(q)}` }) ],
    tokens:[fmt$(q.I1)] });
}
/* --- the interest: years, months and part years, monthly and quarterly rates --- */
function qInt(o){
  const q = fwd(o);
  return item({ mq:q, q:head(q),
    ask:`How much interest does ${q.name} ${earn(q)}?${toCent(q.I)}`,
    steps:[ step("num", { cat:catOf(q), fields:[ fMoney("Interest =", q.I, { wrongs:keep([
        { v:q.I1, on:q.N !== 1, msg:`That is the interest for 1 ${q.per}. The ${q.ctx === "inv" ? "investment" : "loan"} runs for ${timeWords(q)}.` },
        { v:q.A, msg:`That is the total. The question asks for the interest only: take away the ${fmt$(q.P)}.` },
        slipTime(q) ]) }) ],
      why:() => whyI(q) }) ],
    tokens:[fmt$(q.I)] });
}
/* --- the total: the principal plus its interest --- */
function qTotal(o){
  const q = fwd(Object.assign({ find:"A" }, o)), inv = q.ctx === "inv";
  return item({ mq:q, q:head(q),
    ask:(inv ? `What is the investment ${qp("tot", "worth at the end")}?` : `How much does ${q.name} ${qp("tot", "repay altogether")}?`) + toCent(q.A),
    steps:[ step("num", { cat:"si-total", fields:[ fMoney("Total =", q.A, { wrongs:keep([
        { v:q.I, msg:`That is the interest. The total is the ${fmt$(q.P)} plus the interest.` },
        { v:q.P + q.I1, on:q.N !== 1, msg:`That adds only 1 ${q.per}'s interest. There are ${fn(q.N)} ${q.per}s of interest to add.` },
        slipTime(q) && { v:q.P + slipTime(q).v, msg:slipTime(q).msg } ]) }) ],
      why:() => `${whyI(q)} Total: ${eqS(`${fmt$(q.P)} + ${fmt$(q.I)} = ${fmt$(q.A)}`)}.` }) ],
    tokens:[fmt$(q.A), fmt$(q.I)] });
}
/* --- repayments: the total shared over the months, fortnights or weeks --- */
const FREQ = { month:[12, "monthly"], fortnight:[26, "fortnightly"], week:[52, "weekly"] };
function qRepay(o){
  const f = o.freq || "month", [ppy, word] = FREQ[f];
  const cnt = q => Math.round(q.N * PPY.year / PPY[q.per] * ppy);          /* q.N periods → years → repayments */
  const q = fwd(Object.assign({ find:"A", ctx:"loan", ok:q => { const n = q.N / PPY[q.per] * ppy; return Math.abs(n - Math.round(n)) < 1e-9 && (!o.exact || cents(q.A / Math.round(n))); } }, o));
  const n = cnt(q), rep = q.A / n;
  return item({ mq:q, q:`${head(q)} The loan and its interest are repaid in ${qp("hrs", `${n} equal ${word} repayments`)}.`,
    ask:`How much is each repayment?${toCent(rep)}`,
    steps:[ step("num", { cat:"si-repay", fields:[ fMoney("Repayment =", rep, { wrongs:keep([
        { v:q.A, msg:`That is the total to repay. Share it over the ${n} repayments.` },
        { v:q.I / n, msg:`That shares out only the interest. The ${fmt$(q.P)} borrowed has to be repaid too.` },
        { v:q.P / n, msg:`That repays the ${fmt$(q.P)} with no interest. Add the interest first.` },
        { v:q.A / (q.N / PPY[q.per]), on:q.N / PPY[q.per] !== n, msg:`That is a repayment for each year. There are ${n} ${word} repayments.` } ]) }) ],
      why:() => `${whyI(q)} Total to repay: ${eqS(`${fmt$(q.P)} + ${fmt$(q.I)} = ${fmt$(q.A)}`)}. Each repayment: ${eqS(`${fmt$(q.A)} ÷ ${n} ${fracC(rep) ? "≈" : "="} ${fmt$(rep)}`)}.` }) ],
    tokens:[fmt$(q.A), fmt$(q.I), fmt$(rep)] });
}

/* --- working backwards: the rate --- */
function qRate(o){
  o = o || {};
  const w = who(o.ctx), inv = w.ctx === "inv";
  let q, n = 0, rep = 0;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly ? pick(P_F) : anyP()), R = o.friendly ? pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 2.5, 4.5, 7.5]) : anyR();
    const T = o.repay ? pick([1.5, 2, 2.5, 3, 4]) : o.friendly ? rnd(2, 8) : pick([2, 3, 4, 5, 6, 7, 8, 1.5, 2.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"R" });
    if(!(o.friendly ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(o.repay){ n = Math.round(T * 12); rep = q.A / n; if(!cents(rep)) continue; }
    if(USED.has("r" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("r" + P + "|" + R + "|" + T); break;
  }
  const pT = qp("hrs", timeWords(q));
  let text, pre = "";
  if(o.repay){
    text = `${q.name} borrows ${qp("pay", fmt$(q.P))} and repays it, with simple interest, in ${qp("hrs", `${n} monthly repayments`)} of ${qp("pay", fmt$(rep))}.`;
    pre = `Total repaid: ${eqS(`${n} × ${fmt$(rep)} = ${fmt$(q.A)}`)}, so the interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)} over ${timeWords(q)} (${n} months). `;
  } else if(o.total){
    text = inv ? `${q.name} invests ${qp("pay", fmt$(q.P))}. After ${pT} of simple interest it is worth ${qp("tot", fmt$(q.A))}.`
               : `${q.name} borrows ${qp("pay", fmt$(q.P))} and, after ${pT} of simple interest, repays ${qp("tot", fmt$(q.A))} altogether.`;
    pre = `The interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)}. `;
  } else text = `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} for ${pT} and ${earn(q)}s ${qp("pay", fmt$(q.I))} simple interest.`;
  const whole = q.I / q.P * 100;
  return item({ mq:q, q:text, probeHide:{ type:"pct", rows:"h" },
    ask:`What is the ${qp("pct", "interest rate")} per annum?`,
    steps:[ step("num", { cat:"si-rate", fields:[ fPct("Rate =", q.R, { wrongs:keep([
        { v:whole, on:q.N !== 1, msg:`That is the interest as a percentage of the principal for all ${fn(q.N)} years. Share it over the years for the rate per year.` } ]) }) ],
      why:() => `${pre}One year's interest: ${eqS(`${fmt$(q.I)} ÷ ${fn(q.N)} = ${fmt$(q.I1)}`)}. As a percentage of the principal: ${eqS(`${fmt$(q.I1)} ÷ ${fmt$(q.P)} × 100 = ${dec(q.R)}`)}, so ${pcS(q.R)} p.a.` }) ],
    tokens:[pcS(q.R), `×${dec(q.R)}`] });
}
/* --- working backwards: the time --- */
function qTime(o){
  o = o || {};
  const w = who(o.double ? "inv" : o.ctx), inv = w.ctx === "inv";
  let q;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly || o.double ? pick(P_F) : anyP());
    const R = o.double ? pick([4, 5, 8, 10, 12.5, 2.5, 20]) : o.friendly ? pick(R_S.concat([7, 9, 12])) : anyR();
    const T = o.double ? 100 / R : o.friendly ? rnd(2, 9) : pick([2, 3, 4, 5, 6, 7, 8, 9, 2.5, 3.5, 4.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"T" });
    if(!(o.friendly || o.double ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(USED.has("t" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("t" + P + "|" + R + "|" + T); break;
  }
  const pR = qp("pct", `${pcS(q.R)} p.a.`);
  let text, ask, pre = "";
  if(o.double){
    text = `${q.name} invests ${qp("pay", fmt$(q.P))} at ${pR} simple interest.`;
    ask = `How many years will it take for the investment to ${qp("tot", "double in value")}?`;
    pre = `To double, the interest must equal the principal: ${fmt$(q.I)}. `;
  } else if(o.total){
    text = inv ? `${q.name} invests ${qp("pay", fmt$(q.P))} at ${pR} simple interest.` : `${q.name} borrows ${qp("pay", fmt$(q.P))} at ${pR} simple interest and repays ${qp("tot", fmt$(q.A))} altogether.`;
    ask = inv ? `How many years until the investment is worth ${qp("tot", fmt$(q.A))}?` : `For how many years was the loan?`;
    pre = `The interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)}. `;
  } else {
    text = `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} at ${pR} simple interest and ${earn(q)}s ${qp("pay", fmt$(q.I))} interest.`;
    ask = inv ? `For how many years is the money invested?` : `For how many years is the loan?`;
  }
  return item({ mq:q, q:text, ask, probeHide:{ type:"time", rows:"hw" },
    steps:[ step("num", { cat:"si-time", fields:[ fNum("Time =", q.N, "years", { wrongs:keep([
        { v:q.N * 12, msg:`That is the number of months. Give the time in years.` },
        { v:q.I / q.P * 100, on:Math.abs(q.I / q.P * 100 - q.N) > 1e-6, msg:`That is the interest as a percentage of the principal. Find one year's interest first, then see how many of them make ${fmt$(q.I)}.` } ]) }) ],
      why:() => `${pre}One year's interest: ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)}. How many of those make ${fmt$(q.I)}? ${eqS(`${fmt$(q.I)} ÷ ${fmt$(q.I1)} = ${fn(q.N)}`)} years.` }) ],
    tokens:tokTime(q.N, "year") });
}
/* --- working backwards: the principal --- */
function qPrincipal(o){
  o = o || {};
  const w = who(o.ctx), inv = w.ctx === "inv";
  let q;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly ? pick(P_F) : 100 * rnd(8, 240)), R = o.friendly ? pick(R_S.concat([2.5, 4.5, 7.5])) : pick([rnd(3, 24) / 2, rnd(2, 12)]);
    const T = o.friendly ? rnd(2, 6) : pick([2, 3, 4, 5, 6, 8, 2.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"P" });
    if(!(o.friendly ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(USED.has("p" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("p" + P + "|" + R + "|" + T); break;
  }
  return item({ mq:q, probeHide:{ type:"pct", rows:"t" },
    q:`${q.name} ${earn(q)}s ${qp("pay", fmt$(q.I))} simple interest in ${qp("hrs", timeWords(q))} at ${qp("pct", `${pcS(q.R)} p.a.`)}.`,
    ask:`How much did ${q.name} ${inv ? "invest" : "borrow"}?`,
    steps:[ step("num", { cat:"si-principal", fields:[ fMoney(inv ? "Invested =" : "Borrowed =", q.P, { wrongs:keep([
        { v:q.I1, msg:`That is one year's interest. It is ${pcS(q.R)} of the principal: divide by ${dec(q.R)} for 1%, then multiply by 100.` },
        { v:q.I / q.R * 100, on:q.N !== 1, msg:`That treats the ${fmt$(q.I)} as one year's interest. Share it over the ${fn(q.N)} years first.` } ]) }) ],
      why:() => `One year's interest: ${eqS(`${fmt$(q.I)} ÷ ${fn(q.N)} = ${fmt$(q.I1)}`)}. That is ${pcS(q.R)} of the principal, so 1% is ${eqS(`${fmt$(q.I1)} ÷ ${dec(q.R)} = ${fmt$(q.P / 100)}`)} and 100% is ${eqS(`100 × ${fmt$(q.P / 100)} = ${fmt$(q.P)}`)}.` }) ],
    tokens:[fmt$(q.P)] });
}

/* --- two offers: a yearly rate against a monthly one --- */
function qCompare(){
  const w = who("inv"), P = 100 * pick([2000, 4000, 5000, 6000, 8000, 10000, 12000]), T = rnd(2, 4);
  let r, RA;
  do { r = pick([.35, .4, .45, .5, .55, .6, .65]); RA = +(12 * r + pick([-.9, -.6, -.3, .3, .6, .9])).toFixed(2); } while(USED.has("c" + r + "|" + RA));
  USED.add("c" + r + "|" + RA);
  const q = derive({ ...w, P, R:r, per:"month", T, tUnit:"year", find:"I" });
  const IA = P * RA / 100 * T, IB = q.I, diff = IA - IB;
  const say = d => Math.abs(d) < .5 ? "They earn the same" : `Offer ${d > 0 ? "A" : "B"}, by ${fmt$(Math.abs(d))}`;
  const cand = [ say(diff), say(-diff), say(IA - P * r / 100 * T), say(diff / T), "They earn the same", say(diff * 2) ];
  const opts = [{ h:cand[0], ok:true }];
  for(const c of cand.slice(1)) if(opts.length < 4 && !opts.some(x => x.h === c)) opts.push({ h:c, ok:false });
  return item({ mq:q, q:`${q.name} has ${qp("pay", fmt$(P))} to invest for ${qp("hrs", tW(T, "year"))} and is comparing two simple interest offers.`,
    extra:`<div class="offers"><div class="offer"><b>Offer A</b>${qp("pct", `${pcS(RA)} p.a.`)}</div><div class="offer"><b>Offer B</b>${qp("pct", `${pcS(r)} per month`)}</div></div>`,
    ask:`Which offer earns more interest, and by how much?`,
    steps:[ step("mc", { cat:"si-compare", opts:shuffle(opts),
      why:() => `Offer A: ${eqS(`${dec(RA / 100)} × ${fmt$(P)} × ${T} = ${fmt$(IA)}`)}. Offer B is per month, and ${T} years is ${12 * T} months: ${eqS(`${dec(r / 100)} × ${fmt$(P)} × ${12 * T} = ${fmt$(IB)}`)}. ${say(diff)}. (${pcS(r)} a month is ${pcS(+(12 * r).toFixed(2))} a year.)` }) ],
    tokens:[fmt$(Math.abs(diff)), fmt$(IA), fmt$(IB)] });
}

/* --- spot the mistake --- */
function qMistake(kind){
  let q, text, working, opts;
  const nm = () => q.name;
  if(kind === "oneYear"){
    q = fwd({ R:R_S, T:[3, 4, 5, 6], friendly:true, P:P_S });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>Interest = ${fmt$(q.I1)}`;
    opts = [ { h:`That is one year's interest. Over ${q.T} years it is ${q.T} × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`The interest should be worked out on ${fmt$(q.A)}, not on ${fmt$(q.P)}.` },
             { h:`Nothing: the interest for ${q.T} years is ${fmt$(q.I1)}.` } ];
  } else if(kind === "pct6"){
    q = fwd({ R:[3, 4, 5, 6, 7, 8], T:[2, 3, 4, 5], friendly:true, P:P_S });
    text = `${head(q)} ${nm()} used the formula like this:`;
    working = `<i>I</i> = <i>PRN</i><br>= ${fmt$(q.P)} × ${dec(q.R)} × ${q.T}<br>= ${fmt$(q.P * q.R * q.T)}`;
    opts = [ { h:`${pcS(q.R)} means ${dec(q.R)} ÷ 100, so R is ${rDec(q)}: the interest is ${fmt$(q.I)}.`, ok:true },
             { h:`The ${q.T} years should divide, not multiply: ${fmt$(q.P * q.R / q.T)}.` },
             { h:`The principal should be added at the end: ${fmt$(q.P * q.R * q.T + q.P)}.` },
             { h:`Nothing: ${fmt$(q.P * q.R * q.T)} is the interest.` } ];
  } else if(kind === "months"){
    q = fwd({ R:R_S.concat([4.5, 7.5]), T:[18, 6, 30, 9, 15], tUnit:"month", friendly:true });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)} a year<br>${fmt$(q.I1)} × ${q.T} = ${fmt$(q.I1 * q.T)}`;
    const yrs = fn(q.N) + (q.N > 1 ? " years" : " of a year");
    opts = [ { h:`${q.T} months is ${yrs}, so multiply by ${fn(q.N)}, not ${q.T}: ${fmt$(q.I)}.`, ok:true },
             { h:`${q.T} months should be rounded to ${Math.max(1, Math.round(q.N + .01))} year${Math.round(q.N + .01) > 1 ? "s" : ""}: ${fmt$(q.I1 * Math.max(1, Math.round(q.N + .01)))}.` },
             { h:`The yearly interest should be divided by ${q.T}: ${fmt$(q.I1 / q.T)}.` },
             { h:`Nothing: ${fmt$(q.I1 * q.T)} is the interest.` } ];
  } else if(kind === "perMonth"){
    q = fwd({ per:"month", R:[.5, 1, 1.5, 2], T:[2, 3, 4], tUnit:"year", friendly:true });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>${fmt$(q.I1)} × ${q.T} = ${fmt$(q.I1 * q.T)}`;
    opts = [ { h:`The rate is per month, and ${q.T} years is ${q.N} months: ${q.N} × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`A monthly rate must be divided by 12 first: ${fmt$(q.I1 / 12 * q.T)}.` },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`Nothing: ${fmt$(q.I1 * q.T)} is the interest.` } ];
  } else if(kind === "total"){
    q = fwd({ R:R_M.concat(R_S), T:[2, 3, 4, 5], friendly:true, ctx:"loan", find:"A" });
    text = `${head(q)} Asked for the total to repay, ${nm()} wrote:`;
    working = `${rDec(q)} × ${fmt$(q.P)} × ${q.T} = ${fmt$(q.I)}<br>Total to repay = ${fmt$(q.I)}`;
    opts = [ { h:`That is only the interest. The total adds the amount borrowed: ${fmt$(q.A)}.`, ok:true },
             { h:`The interest is wrong: it should be ${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}.` },
             { h:`The total takes the interest off the loan: ${fmt$(q.P - q.I)}.` },
             { h:`Nothing: the total to repay is ${fmt$(q.I)}.` } ];
  } else {      /* compound: interest worked out on a growing balance */
    q = fwd({ R:[5, 10, 4, 8], T:[2], friendly:true, ctx:"inv", P:[1000, 2000, 5000, 10000, 4000] });
    const i2 = (q.P + q.I1) * q.R / 100;
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `Year 1: ${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>Year 2: ${pcS(q.R)} of ${fmt$(q.P + q.I1)} = ${fmt$(i2)}<br>Interest = ${fmt$(q.I1 + i2)}`;
    opts = [ { h:`Simple interest uses the original ${fmt$(q.P)} every year: 2 × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`Year 2 should use ${pcS(2 * q.R)}, because it is the second year.` },
             { h:`Only the second year counts, so the interest is ${fmt$(i2)}.` },
             { h:`Nothing: ${fmt$(q.I1 + i2)} is the simple interest.` } ];
  }
  const right = opts[0].h;
  return item({ mq:q, q:text, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"si-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ],
    tokens:[fmt$(q.I), fmt$(q.A)] });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"One year's interest as a percentage of the principal, the interest over whole years, and the total. Friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Half-percent rates, months and part years, monthly rates, the total, and a first look at finding the time and the rate." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Any numbers: months, quarterly rates, repayments on a loan, and working back to the rate, the time and the principal." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Working backwards from a total or from the repayments, doubling time, comparing two offers, and a mistake to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const yrs = (a, b) => () => rnd(a, b);
function buildPaper(level){
  USED = new Set();
  if(level === "sweet") return [
    qPct([10, 5]), qInt({ R:[10, 5], T:yrs(2, 4), friendly:true, P:P_S }), qPct([2, 3, 4]), qInt({ R:R_S, T:yrs(2, 6), friendly:true, P:P_S }),
    qTotal({ R:[10, 5, 4], T:yrs(2, 5), friendly:true, P:P_S }), qPct([6, 8]), qInt({ R:R_S, T:[5, 10, 8], friendly:true, P:P_S, ctx:"loan" }),
    qTotal({ R:R_S, T:yrs(2, 6), friendly:true, P:P_S }), qInt({ R:[3, 4, 6, 8], T:yrs(3, 9), friendly:true }), qInt({ R:[2.5, 4.5, 7.5], T:[2, 4], friendly:true, P:[2000, 4000, 6000, 8000, 10000] }) ];
  if(level === "mild") return [
    qInt({ R:R_M, T:yrs(2, 8), friendly:true }), qInt({ R:R_S.concat([4.5]), T:[6, 18, 30], tUnit:"month", friendly:true }),
    qTotal({ R:R_M, T:yrs(2, 6), friendly:true }), qInt({ per:"month", R:[.5, 1, 1.5, 2], T:[3, 4, 5, 6, 8, 9, 10], tUnit:"month", friendly:true }),
    qTime({ friendly:true }), qInt({ R:R_S.concat([12]), T:[3, 9, 4, 8, 15], tUnit:"month", friendly:true }),
    qInt({ per:"month", R:[.5, 1, 1.5], T:[2, 3], tUnit:"year", friendly:true }), qTotal({ R:R_S, T:[1.5, 2.5, 3.5, 4.5], friendly:true }),
    qRate({ friendly:true }), qMistake(pick(["oneYear", "pct6"])) ];
  if(level === "medium") return [
    qInt({ P:anyP, R:anyR, T:yrs(2, 9) }), qInt({ P:anyP, R:anyR, T:[7, 10, 5, 14, 20, 11], tUnit:"month" }),
    qRepay({ P:() => 100 * rnd(15, 120), R:[5, 6, 7.5, 8, 9, 10, 12], T:[1, 2, 3, 4], exact:true }), qRate({}),
    qInt({ per:"quarter", P:anyP, R:() => rnd(8, 30) / 10, T:yrs(3, 10), tUnit:"quarter" }), qTotal({ P:anyP, R:anyR, T:yrs(2, 7) }),
    qPrincipal({ friendly:true }), qTime({}), qTotal({ P:anyP, R:anyR, T:[8, 9, 15, 18, 30], tUnit:"month" }), qMistake(pick(["months", "total"])) ];
  return [
    qRate({ total:true }), qRepay({ P:() => 50 * rnd(40, 400), R:loanR, T:[18, 30, 24, 36, 42], tUnit:"month" }), qCompare(), qTime({ total:true }),
    qPrincipal({}), qTime({ double:true }), qInt({ per:pick(["month", "quarter"]), P:anyP, R:() => rnd(6, 22) / 10, T:yrs(2, 4), tUnit:"year" }),
    qRate({ repay:true, ctx:"loan" }), qRepay({ P:() => 100 * rnd(30, 250), R:loanR, T:[2, 3, 4, 5], freq:pick(["fortnight", "week"]) }), qMistake(pick(["perMonth", "compound"])) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^\$\s*/, "").replace(/\s*(%\s*)?(p\.?a\.?|per annum|per year|a year)\.?$/, "").replace(/\s*(%|percent|years?|yrs?|months?|dollars?)\.?$/, "")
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
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 385.50." : f.mode === "pct" ? "Type the rate as a number, like 6.5." : "Type a number of years, like 4 or 2.5." };
  if(f.mode === "money"){
    const c = v * 100;
    if(dpOf(raw) > 2 && Math.abs(c - f.ans) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(moneyOK(c, f.ans)) return { ok:true };
    if(f.ans >= 1000 && Math.abs(v - Math.round(f.ans)) < .5) return { nudge:"That is 100 times too big. A rate like 6% means 6 ÷ 100 = 0.06. Give the answer in dollars, like 1254.50." };
    if(dpOf(raw) === 0 && Math.round(f.ans) % 100 !== 0 && Math.abs(c - f.ans) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).find(x => Math.abs(c - x.v) < 1);
    return { ok:false, why:w ? w.msg : null };
  }
  if(Math.abs(v - f.ans) < 1e-6) return { ok:true };
  if(f.mode === "pct" && Math.abs(v * 100 - f.ans) < 1e-6) return { nudge:`Give the rate as a percentage, like 6.5, not as a decimal.` };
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? Press Show me, or drag along the line</span>`, "hint");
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
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*=\s*$/, ""))}${f.mode === "money" ? " in dollars" : f.mode === "pct" ? " as a percentage" : " in years"}"><span class="unit">${f.unit}</span></label>`;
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
  it.mq.revealed = true;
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
   THE CALCULATOR — the site's MMT-100AU, docked (tools/quiz-frame/calc/):
   a switch in the top bar, and "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.simpleInterestQuiz.calc";
/* =====================================================================
   THE CALCULATOR: the site's MMT-100AU, docked.
   Written from tools/quiz-frame/calc/dock.js, the one source: change it
   there, then build the quizzes again (README beside it).
   o = { key:  where "open or closed" is remembered (localStorage),
         input: () => the answer box used last (or null),
         put:   (box, text, value) => puts the result in that box, false if it can't,
         opened: () => runs when a student opens it,
         stats: true: the Statistics results can be tapped to put one in the answer
                (n, Σx, Σx², x̄, σx, sx; the quartiles and the median are left out: they are what the quiz asks for),
         statPut: () => runs when a statistic is put in }
   ===================================================================== */
const MMT_DOCK = o => {
  const id = x => document.getElementById(x), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  let open = false, pos = null;
  const frame = () => id("calcFrame");
  const win = () => { try{ return frame().contentWindow || null; } catch(e){ return null; } };
  const api = () => { try{ return win().MMTCalc || null; } catch(e){ return null; } };
  const box = () => { const b = o.input(); return b && !b.readOnly && !b.disabled && document.contains(b) ? b : null; };
  function size(){
    const el = id("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const room = innerHeight - (el.offsetHeight - frame().offsetHeight) - 24;
    const h = Math.round(Math.min(room, lim(small ? innerHeight * .62 : innerHeight - 150, 360, 640)));
    el.style.setProperty("--ch", h + "px"); el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = id("calc"); if(!pos){ el.style.left = el.style.top = el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = lim(pos.x, 6, innerWidth - r.width - 6); pos.y = lim(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){ if(allowed) id("calcPut").disabled = !box(); }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open) o.opened();
    id("calc").hidden = !open;
    const b = id("calcBtn"); b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(open)); b.classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", "/calculator/?embed=1");
    if(!quiet){ try{ localStorage.setItem(o.key, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); if(!quiet) focusIt(); }
  }
  /* with a keyboard and a mouse, what is typed next goes to the calculator */
  function focusIt(){ if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return; try{ win().focus(); } catch(e){} }
  const shake = () => { const b = id("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); };
  /* as few digits as it needs: 1016.5, not 1016.4999999999999 */
  const plain = v => String(+v.toPrecision(11));
  function put(v){
    const b = box(); if(!b) return false;
    if(v == null || !isFinite(v)){ shake(); return false; }
    if(o.put(b, plain(v), v) === false) return false;
    b.classList.remove("right", "wrong"); b.focus({ preventScroll:true });
    const cell = b.closest(".cell") || b; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
    return true;
  }
  /* the frame has loaded: Escape closes it, and a Statistics result can be tapped */
  function ready(){
    const w = win(), d = w && w.document; if(!d || !w.MMTCalc) return;
    d.addEventListener("keydown", e => { if(e.key === "Escape"){ toggle(false); const b = box(); if(b) b.focus({ preventScroll:true }); } });
    if(open && document.activeElement === frame()) focusIt();
    const tab = o.stats && d.getElementById("statResTable"); if(!tab) return;
    const st = d.createElement("style");
    st.textContent = "#statResTable tr:nth-child(n+7){display:none}#statResTable tr{cursor:pointer}#statResTable tr:hover td{background:rgba(22,163,74,.16)}"
      + "#statResTable td:last-child::after{content:' ↵';opacity:.55}.mmtTap{margin:.5em 0 0;font-size:4.4cqw;font-weight:700;text-align:center}";
    d.head.append(st);
    const p = d.createElement("p"); p.className = "mmtTap"; p.textContent = "Tap a result to put it in your answer."; tab.after(p);
    tab.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      const v = parseFloat(tr.cells[1].textContent.replace(/−/g, "-").replace(/[\s\u00a0\u202f]/g, ""));
      if(isFinite(v) && put(v) && o.statPut) o.statPut();
    });
  }
  function build(){
    if(!allowed){ id("calcBtn").hidden = true; id("calc").hidden = true; return; }
    frame().addEventListener("load", ready);
    id("calcBtn").addEventListener("click", () => toggle());
    id("calcClose").addEventListener("click", () => toggle(false));
    id("calcPut").addEventListener("mousedown", e => e.preventDefault());
    id("calcPut").addEventListener("click", () => { const c = api(); if(c) put(c.value); });
    /* a new question, or another box: can the result go anywhere? */
    if(id("qCard")) new MutationObserver(paint).observe(id("qCard"), { childList:true, subtree:true });
    document.addEventListener("focusin", paint);
    const head = id("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = id("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    const stop = () => { dg = null; }; head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    document.addEventListener("keydown", e => {
      if(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target && e.target.isContentEditable) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !id("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(o.key); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, put, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
};
const Calc = MMT_DOCK({
  key:CALC_KEY, input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
  put:(b, t) => { const it = curItem(); if(!it) return false; b.value = t; it.steps[0].vals[+b.dataset.i] = t; }
});

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "si-percent":"A percentage of the principal", "si-interest":"Simple interest over years", "si-part":"Months and part years",
  "si-period":"Monthly and quarterly rates", "si-total":"The total value", "si-repay":"Repayments", "si-rate":"Find the rate", "si-time":"Find the time",
  "si-principal":"Find the principal", "si-compare":"Compare two offers", "si-mistake":"Spot the mistake" };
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
window.__SIQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, snapStep, get ST(){ return ST; }, get SC(){ return SC; }, get DL(){ return DL; },
  cur, fmt$, fn, pcS, derive, qPct, qInt, qTotal, qRepay, qRate, qTime, qPrincipal, qCompare, qMistake, get MQ(){ return MQ; } };
})();