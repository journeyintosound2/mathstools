/* =====================================================================
   FRACTION TO PERCENTAGE — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   The teaching tool's double number line: fraction above, percentage below,
   1 whole = 100%. Every model question opens with an ESTIMATE (drag the marker,
   never marked), then the line is split into the fraction's parts, then
   Show me names one part (100 ÷ d %). The student counts on; the answer is
   never on the line until the question is settled.
     Sweet   friendly fractions (the answer is a whole number), the model.
     Mild    friendly, then percentages that stop (12.5%), some past one whole.
     Medium  friendly, stopping and repeating (33⅓%), improper ones too.
     Spicy   Medium's questions with no number line.
   No unit fractions anywhere: with one part named, 1/d would BE the answer.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
function isTerminating(d){ let x = d; while(x % 2 === 0) x /= 2; while(x % 5 === 0) x /= 5; return x === 1; }
const fmtNum = x => String(Number(x.toFixed(8)));
function pctOf(n, d){
  const N = 100 * n, g = gcd(N, d) || 1, rn = N / g, rd = d / g, whole = Math.floor(rn / rd), rem = rn - whole * rd;
  return { rn, rd, whole, rem, kind:rd === 1 ? "int" : isTerminating(rd) ? "dec" : "rec", value:rn / rd };
}
const fracH = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
function pctHTML(n, d){ const p = pctOf(n, d); if(p.kind === "int") return p.whole + "%"; if(p.kind === "dec") return fmtNum(p.value) + "%"; return (p.whole > 0 ? p.whole + " " : "") + fracH(p.rem, p.rd) + "%"; }
const eq = s => `<span class="eq">${s}</span>`;

const DENS = { int:{ model:[4, 5, 10, 20, 25], plain:[4, 5, 10, 20, 25, 50] }, dec:{ model:[8, 16], plain:[8, 16, 32, 40] }, rec:{ model:[3, 6, 7, 9, 12], plain:[3, 6, 7, 9, 11, 12, 15] } };
const MAX_TICKS = 24;
const slots = spec => { const out = []; spec.forEach(([kind, count, impFrom]) => { for(let i = 0; i < count; i++) out.push({ kind, improper:impFrom != null && i >= impFrom }); }); return out; };
const PLANS = { sweet:slots([["int", 10, null]]), mild:slots([["int", 5, 3], ["dec", 5, 3]]), medium:slots([["int", 3, 2], ["dec", 3, 2], ["rec", 4, 3]]) };
PLANS.spicy = PLANS.medium;
const MODEL = { sweet:true, mild:true, medium:true, spicy:false };
function makeQuestion(slot, useModel, seen){
  const dens = DENS[slot.kind][useModel ? "model" : "plain"];
  for(let t = 0; t < 800; t++){
    const d = pick(dens);
    let n = slot.improper ? d + R(1, Math.max(1, Math.min(d - 1, 8))) : R(2, d - 1);
    if(slot.improper && n / d > 2.2) continue;
    if(n < 2 || n === d) continue;
    if(pctOf(n, d).kind !== slot.kind) continue;
    if(useModel && (n > d ? n + 1 : d) > MAX_TICKS) continue;
    if(seen.has(n + "/" + d)) continue;
    seen.add(n + "/" + d);
    return { n, d, kind:slot.kind, improper:slot.improper };
  }
  return Object.assign({ kind:slot.kind, improper:false }, { int:{ n:3, d:4 }, dec:{ n:3, d:8 }, rec:{ n:2, d:3 } }[slot.kind]);
}
function why(q){
  const p = pctOf(q.n, q.d), one = pctOf(1, q.d);
  const oneS = one.kind === "rec" ? (one.whole ? one.whole + " " : "") + fracH(one.rem, one.rd) + "%" : fmtNum(one.value) + "%";
  return `100% is split into ${q.d} equal parts, so one part is ${eq("100 ÷ " + q.d + " = " + oneS)}. ${q.n} of those parts make ${eq(pctHTML(q.n, q.d))}.${p.kind === "rec" ? " Rounded to one decimal place is fine." : ""}`;
}
function buildPaper(level){
  const seen = new Set();
  return PLANS[level].map(sl => {
    const q = makeQuestion(sl, MODEL[level], seen), exact = 100 * q.n / q.d;
    const it = {
      level, fq:q, model:MODEL[level],
      q:`Write ${eq(fracH(q.n, q.d))} as a percentage.`,
      step:{ t:"num", cat:"f2p-" + q.kind, fields:[{ lab:eq(fracH(q.n, q.d) + " ="), ans:exact, unit:"%", tol:q.kind === "rec" ? .05 : 1e-9, big:true,
        right:q.kind === "rec" ? (pctOf(q.n, q.d).whole + " " + pctOf(q.n, q.d).rem + "/" + pctOf(q.n, q.d).rd) : fmtNum(exact),
        nudge:(raw, v) => Math.abs(v * 100 - exact) < 1e-6 && Math.abs(exact - v) > 1e-6 && !/%/.test(raw) ? "That is the decimal. Multiply by 100 to write it as a percentage." : null }],
        why:() => why(q) }
    };
    if(MODEL[level]) it.gate = {
      btn:"Lock in my estimate", hint:"Estimate first: drag the orange marker to where you think it sits.", ready:x => x.est != null,
      done:x => { const est = Math.round(x.est * 1000) / 10, off = Math.abs(est - exact); x.estOff = off;
        x.gateMsg = `Your estimate was <b>${est}%</b> — ${off < 5 ? "very close!" : off < 12 ? "not far off." : "now see where it really sits."}`; },
      advance:true
    };
    return it;
  });
}

const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"Friendly fractions — every answer is a whole number. Estimate first, then the whole is split into equal parts; <b>Show me</b> names one part. You work out the rest." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"Friendly fractions, then percentages that stop but are not whole — like 12.5%. Some go past one whole." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"Friendly, stopping and repeating — like 33⅓%. Improper fractions too." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"Medium's questions with no number line. Just the fraction and the answer box." }
};

/* ---------------------------------------------------------- the double number line */
const C = { frac:"#1e293b", acc:"#7c3aed", pct:"#1d4ed8", target:"#db2777", muted:"#64748b", est:"#f97316", tick:"#334155" };
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill, svg } = ctx, q = it.fq, n = q.n, d = q.d, value = n / d, settled = it.settled;
  const amax = value > 1 ? (n + 1) / d : 1, L0 = Math.max(118, w * .14), L1x = w - 44, X = v => L0 + v / amax * (L1x - L0), yL = h * .52;
  const fs = Math.max(16, Math.min(24, w / 30));
  const gated = ctx.gated, placed = !gated && (k >= 1 || settled), named = !gated && (k >= 2 || settled);
  const u1 = k === 1 && !settled ? t : 1;
  /* the part of the line up to the fraction, shaded */
  if(placed) el("rect", { x:L0, y:yL - 11, width:Math.max(0, (X(value) - L0) * u1), height:9, rx:4.5, fill:C.acc, "fill-opacity":.22 });
  if(named) el("rect", { x:L0, y:yL + 2, width:Math.max(0, X(1 / d) - L0), height:9, rx:4.5, fill:C.pct, "fill-opacity":.22, opacity:k === 2 && !settled ? t : 1 });
  el("line", { x1:L0, y1:yL, x2:L1x, y2:yL, stroke:C.frac, "stroke-width":4, "stroke-linecap":"round" });
  txt(14, yL - 44, "Fraction", fs * .62, C.muted, null, { "text-anchor":"start", "font-family":"var(--uiFont)", "font-weight":900 });
  txt(14, yL + 46, "Percentage", fs * .62, C.muted, null, { "text-anchor":"start", "font-family":"var(--uiFont)", "font-weight":900 });
  const endT = (x, c) => el("line", { x1:x, y1:yL - 24, x2:x, y2:yL + 24, stroke:c, "stroke-width":5, "stroke-linecap":"round" });
  endT(L0, C.frac); txt(L0, yL - 44, "0", fs, C.frac, null, { "font-weight":800 }); txt(L0, yL + 46, "0%", fs, C.pct, null, { "font-weight":800 });
  endT(X(1), C.frac); txt(X(1), yL - 44, "1 whole", fs * .9, C.frac, null, { "font-weight":900, "font-family":"var(--uiFont)" }); txt(X(1), yL + 46, "100%", fs, C.pct, null, { "font-weight":800 });
  const fracSVG = (cx, cy, a, b, size, col, op) => { const g = el("g", { opacity:op == null ? 1 : op }); txt(cx, cy - size * .55, String(a), size, col, g, { "font-weight":800 }); el("line", { x1:cx - size * .55, y1:cy, x2:cx + size * .55, y2:cy, stroke:col, "stroke-width":2.4 }, g); txt(cx, cy + size * .6, String(b), size, col, g, { "font-weight":800 }); return g; };
  if(placed){
    const maxK = Math.round(amax * d);
    for(let i = 1; i <= maxK; i++){
      if(i === d) continue;
      const isT = i === n, x = X(i / d);
      el("line", { x1:x, y1:yL - (isT ? 20 : 13), x2:x, y2:yL + (isT ? 20 : 13), stroke:isT ? C.target : C.tick, "stroke-width":isT ? 4.5 : 2.6, "stroke-linecap":"round", opacity:Math.min(1, u1 * 1.4) });
    }
    const nearEnd = Math.abs(X(value) - X(1)) < fs * 2.4;
    fracSVG(X(value), yL - (nearEnd ? 104 : 62), n, d, fs, C.target, u1);
  }
  if(named){
    const x2 = X(1 / d), r = (x2 - L0) / 2, one = pctOf(1, d);
    el("path", { d:`M ${L0} ${yL + 16} A ${r} ${Math.min(26, r * 1.4)} 0 0 0 ${x2} ${yL + 16}`, fill:"none", stroke:C.pct, "stroke-width":3, opacity:.85 });
    const s1 = one.kind === "rec" ? `${one.whole ? one.whole + " " : ""}${one.rem}/${one.rd}%` : fmtNum(one.value) + "%";
    pill(x2, yL + 88, s1, fs * .85, { color:C.pct, stroke:C.pct, sw:2 });
    fracSVG(x2, yL - (Math.abs(x2 - X(value)) < fs * 2 ? 104 : 62) - (Math.abs(x2 - X(value)) < fs * 2 ? 0 : 0), 1, d, fs * .72, C.muted);
  }
  if(settled){
    const p = pctOf(n, d), s2 = p.kind === "rec" ? `${p.whole ? p.whole + " " : ""}${p.rem}/${p.rd}%` : fmtNum(p.value) + "%";
    el("circle", { cx:X(value), cy:yL, r:10, fill:"#fff", stroke:C.target, "stroke-width":4.5 });
    pill(X(value), yL + (named && Math.abs(X(1 / d) - X(value)) < fs * 3.4 ? 128 : 88), s2, fs, { color:C.target, stroke:C.target, sw:2.4 });
  } else if(placed){
    el("circle", { cx:X(value), cy:yL, r:10, fill:"#fff", stroke:C.target, "stroke-width":4 });
    pill(X(value), yL + (named && Math.abs(X(1 / d) - X(value)) < fs * 3.4 ? 128 : 88), "?%", fs, { color:C.target, stroke:C.target, sw:2.4 });
  }
  /* the estimate marker: dragged while gated, then held faintly for comparison */
  if(it.est != null || gated){
    const v = it.est == null ? amax / 2 : it.est, px = L0 + v / amax * (L1x - L0), g = el("g", { opacity:gated ? 1 : .45 });
    el("line", { x1:px, y1:yL - 16, x2:px, y2:yL + 16, stroke:C.est, "stroke-width":3.5, "stroke-linecap":"round" }, g);
    el("path", { d:`M ${px} ${yL + 8} l -11 20 l 22 0 Z`, fill:C.est, stroke:"#fff", "stroke-width":2 }, g);
    if(gated) txt(px, yL + 52, it.est == null ? "drag me" : "your estimate", fs * .7, C.est, g, { "font-weight":900, "font-family":"var(--uiFont)", class:"tk" });
  }
  if(gated){
    const hit = el("rect", { x:L0 - 20, y:yL - 70, width:L1x - L0 + 40, height:150, fill:"transparent", style:"cursor:ew-resize" });
    const toV = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * w; return Math.max(0, Math.min(amax, (x - L0) / (L1x - L0) * amax)); };
    const set = e => { it.est = toV(e); ctx.gateReady(); ctx.redraw(); };
    hit.addEventListener("pointerdown", e => {
      e.preventDefault(); set(e);
      const mv = ev => set(ev), up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    });
  }
}

QuizFrame({
  tool:"fraction-to-percentage-student-quiz", title:"Fraction to Percentage", mastery:"fraction-to-percentage", topic:"fdp",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy"],
  levelSub:"Ten fractions to write as percentages. One whole is 100%. On Sweet, Mild and Medium you <b>estimate first</b> on the double number line, then the whole is split into equal parts and <b>Show me</b> names one part. It never gives you the answer.",
  buildPaper,
  cats:{ "f2p-int":"Whole-number percentages", "f2p-dec":"Percentages that stop", "f2p-rec":"Percentages that repeat" },
  board:{
    show:it => !!it.model,
    tag:() => "Double number line",
    steps:() => ["Your estimate", "Split the whole", "One part"], dur:() => 900, draw
  },
  hint:() => "Type it with or without %. A repeating one can be 33 1/3 or 33.3",
  facets:S => { const out = []; S.items.forEach(it => { if(it.estOff != null) out.push("estimate:" + (it.estOff < 5 ? "close" : it.estOff < 12 ? "near" : "far")); if(it.fq.improper) out.push("improper"); }); return [...new Set(out)]; }
});
})();
