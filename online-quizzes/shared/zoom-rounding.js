/* =====================================================================
   ZOOM ROUNDING — the engine behind two student quizzes (rebuilt 2026-12-01)
     /online-quizzes/stage-3/number/whole-number-zoom.html   (whole numbers)
     /online-quizzes/stage-4/number/decimal-zoom.html        (decimals)
   Each page's quiz.js calls ZoomRounding({ mode:"whole"|"decimal", … }).
   The model is the old quizzes' zoom: the number line between the two
   neighbours at one place, zoomed in a place at a time, with halfway marked.
   Every number is a SCALED INTEGER (×10^D), so no rounding happens in floats.
     Sweet   estimate first on the line; the model zooms and marks the number.
     Mild    the same model; which numbers round to …, and a mistake.
     Medium  the model zooms and marks halfway, but not the number: use the digit.
     Spicy   no model: mixed places, zeros to keep, and stories.
   ===================================================================== */
window.ZoomRounding = function(Z){
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const DEC = Z.mode === "decimal", D = DEC ? 4 : 0, SC = Math.pow(10, D);
const p10 = e => Math.round(Math.pow(10, e));
const eq = s => `<span class="eq">${s}</span>`;
const commas = s => { const [a, b] = s.split("."); const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, ","); return b != null ? g + "." + b : g; };
/* a scaled value written with dp decimal places */
const fmtS = (v, dp) => commas((v / SC).toFixed(dp));
/* the number as typed: its own decimal places */
const own = q => fmtS(q.N, q.dp);
const dpOf = e => Math.max(0, -e);
/* halfway needs one more decimal place — but never for whole numbers */
const dpMid = e => DEC ? dpOf(e) + 1 : 0;
const PLACE = { 4:"ten thousand", 3:"thousand", 2:"hundred", 1:"ten", 0:"whole number", "-1":"tenth", "-2":"hundredth", "-3":"thousandth" };
const target = e => e > 0 ? `the nearest ${PLACE[e]}` : e === 0 ? "the nearest whole number" : `${-e} decimal place${e === -1 ? "" : "s"}`;
function interval(N, e){ const st = p10(e + D), lo = Math.floor(N / st) * st; return { e, st, lo, hi:lo + st, mid:lo + st / 2 }; }
const roundTo = (N, e) => { const I = interval(N, e); return N * 2 >= I.lo * 2 + I.st ? I.hi : I.lo; };

/* ---------------------------------------------------------- choosing numbers */
const TARGETS = DEC
  ? { sweet:[-1], mild:[-1, -2], medium:[-1, -2, -3, 0], spicy:[1, 0, -1, -2, -3] }
  : { sweet:[1], mild:[1, 2], medium:[2, 3], spicy:[1, 2, 3, 4] };
function makeNumber(level, e, used, opt){
  opt = opt || {};
  if(opt.carry){
    /* 3.96 → 4.0, 2 960 → 3 000: just below a whole one of the next place up */
    const dp = DEC ? Math.min(4, Math.max(0, -e + 1)) : 0, unit = p10(e - 1 + D);
    for(let t = 0; t < 400; t++){
      const B = R(1, DEC ? 60 : 30) * p10(e + 1 + D), N = B - R(1, 4) * unit, key = N + "@" + e;
      if(N <= 0 || used.has(key)) continue; used.add(key);
      return { N, dp, e };
    }
  }
  for(let t = 0; t < 2000; t++){
    let N, dp;
    if(DEC){
      dp = Math.min(4, Math.max(-e + 1, level === "sweet" ? 2 : R(-e + 1, Math.min(4, -e + 2))));
      if(e > 0) dp = R(1, 3);
      const whole = level === "spicy" ? R(e > 0 ? 10 : 0, 999) : R(0, level === "sweet" ? 20 : 99);
      N = whole * SC + R(1, p10(dp) - 1) * p10(D - dp);
    } else {
      dp = 0;
      const digits = { sweet:[2, 3], mild:[3, 4], medium:[4, 5], spicy:[4, 6] }[level];
      const nd = Math.max(e + 1, R(digits[0], digits[1]));
      N = R(p10(nd - 1), p10(nd) - 1);
    }
    const I = interval(N, e);
    if(N === I.lo) continue;                                   // already a whole one of that place
    if(N * 2 === I.lo * 2 + I.st && !opt.half) continue;       // exactly halfway: only when asked for
    if(opt.half && N * 2 !== I.lo * 2 + I.st) continue;
    if(roundTo(N, e) === 0) continue;
    const key = N + "@" + e; if(used.has(key)) continue; used.add(key);
    return { N, dp, e };
  }
  return { N:DEC ? 42738 : 3462, dp:DEC ? 4 : 0, e };
}
/* the places to zoom through: from the number's biggest place down to the target */
function zoomPath(q){
  const top = q.N >= SC ? Math.floor(Math.log10(q.N / SC)) : 0;
  const start = Math.max(q.e, Math.min(top, q.e + 2));
  const out = []; for(let e = start; e >= q.e; e--) out.push(e);
  return out;
}

/* ---------------------------------------------------------- questions */
const base = (level, q, o) => Object.assign({ level, rq:q, model:level !== "spicy" }, o);
function roundField(q){
  const ans = roundTo(q.N, q.e), dp = dpOf(q.e);
  return { lab:eq(own(q) + " ≈"), ans:ans / SC, kind:"text", right:fmtS(ans, dp).replace(/,/g, ""), wide:false, big:true,
    check:raw => {
      const s = String(raw).trim().replace(/[\s,]/g, "");
      if(!/^-?\d*\.?\d+$/.test(s)) return { invalid:"Type a number, like " + fmtS(ans, dp).replace(/,/g, "") + "." };
      const v = Math.round(parseFloat(s) * SC), have = (s.split(".")[1] || "").length;
      if(v !== ans) return false;
      if(have < dp) return { nudge:`That is the right value — now write it to ${dp} decimal place${dp === 1 ? "" : "s"}: keep the zero${dp - have > 1 ? "s" : ""} that ${dp - have > 1 ? "show" : "shows"} the place.` };
      if(have > dp) return { nudge:`Round it: write ${dp === 0 ? "no decimal places" : dp + " decimal place" + (dp === 1 ? "" : "s")}.` };
      return true;
    } };
}
function whyRound(q){
  const I = interval(q.N, q.e), dp = dpOf(q.e), up = roundTo(q.N, q.e) === I.hi;
  return `${eq(own(q))} is between ${eq(fmtS(I.lo, dp))} and ${eq(fmtS(I.hi, dp))}. Halfway is ${eq(fmtS(I.mid, dpMid(q.e)))}, and ${eq(own(q))} is ${q.N * 2 === I.lo * 2 + I.st ? "exactly halfway — that rounds up" : up ? "past halfway" : "before halfway"}, so it rounds ${up ? "up" : "down"} to ${eq(fmtS(roundTo(q.N, q.e), dp))}.`;
}
function qRound(level, used, opt){
  const e = pick(TARGETS[level]), q = makeNumber(level, e, used, opt);
  return base(level, q, { kind:"round", q:`Round ${eq(own(q))} to ${target(e)}.`,
    step:{ t:"num", cat:"rd-round", fields:[roundField(q)], why:() => whyRound(q) } });
}
const qRoundCarry = (level, used) => qRound(level, used, { carry:true });
const qRoundHalf = (level, used) => qRound(level, used, { half:true });
function qBetween(level, used){
  const e = pick(TARGETS[level]), q = makeNumber(level, e, used), I = interval(q.N, e), dp = dpOf(e);
  const what = e > 0 ? `multiples of ${p10(e).toLocaleString("en-AU")}` : e === 0 ? "whole numbers" : `numbers with ${dp} decimal place${dp === 1 ? "" : "s"}`;
  return base(level, q, { kind:"between", noMarkLabels:true, q:`${eq(own(q))} is between which two ${what}?`,
    step:{ t:"num", cat:"rd-between", fields:[{ lab:"Smaller:", ans:I.lo / SC, tol:1e-9 }, { lab:"Larger:", ans:I.hi / SC, tol:1e-9 }],
      why:() => `${eq(own(q))} is between ${eq(fmtS(I.lo, dp))} and ${eq(fmtS(I.hi, dp))}: the line from one to the next, split into ten.` } });
}
function qHalf(level, used){
  const e = pick(TARGETS[level]), q = makeNumber(level, e, used), I = interval(q.N, e), dp = dpOf(e), more = q.N * 2 > I.lo * 2 + I.st;
  return base(level, q, { kind:"half", q:`${eq(own(q))} is between ${eq(fmtS(I.lo, dp))} and ${eq(fmtS(I.hi, dp))}. Halfway is ${eq(fmtS(I.mid, dpMid(q.e)))}. Is ${eq(own(q))} past halfway?`,
    step:{ t:"mc", two:true, cat:"rd-half", opts:[{ h:"Yes — past halfway", ok:more }, { h:"No — before halfway", ok:!more }],
      why:() => `Compare ${eq(own(q))} with ${eq(fmtS(I.mid, dpMid(q.e)))}: it is ${more ? "bigger" : "smaller"}, so it is ${more ? "past" : "before"} halfway and rounds ${more ? "up" : "down"}.` } });
}
function qWhich(level, used){
  const e = pick(TARGETS[level].filter(x => x !== 1 || !DEC)), q = makeNumber(level, e, used), r = roundTo(q.N, e), dp = dpOf(e), st = p10(e + D);
  const fine = DEC ? p10(D - Math.min(4, dp + 2)) : Math.max(1, p10(e - 2));
  const mk = v => ({ v, h:eq(DEC ? fmtS(v, Math.min(4, dp + 2)).replace(/(\.\d*?[1-9])0+$/, "$1") : fmtS(v, 0)) });
  const right = mk(r - st / 2 + R(1, 4) * st / 10 + (DEC ? fine : 0));
  const wrongs = [mk(r + st / 2 + R(1, 3) * st / 10), mk(r - st / 2 - R(1, 3) * st / 10), mk(r + st + R(1, 3) * st / 10)];
  const opts = shuffle([{ h:right.h, ok:true }].concat(wrongs.filter(w => roundTo(w.v, e) !== r).slice(0, 3).map(w => ({ h:w.h, ok:false }))));
  return base(level, q, { kind:"which", model:false, q:`Which number rounds to ${eq(fmtS(r, dp))} (to ${target(e)})?`,
    step:{ t:"mc", cat:"rd-which", opts, why:() => `Numbers that round to ${eq(fmtS(r, dp))} are from ${eq(fmtS(r - st / 2, dpMid(e)))} up to (but not including) ${eq(fmtS(r + st / 2, dpMid(e)))}.` } });
}
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];
const MKH = { cut:"Cut the digits off instead of rounding", twice:"Rounded twice — one place at a time", zero:"Left out a zero that shows the place", digit:"Looked at the wrong digit", none:"Nothing — it is right" };
function qMistake(level, used){
  const kinds = DEC ? ["cut", "twice", "zero", "digit"] : ["cut", "twice", "digit"];
  if(!used.mk || !used.mk.length) used.mk = shuffle(kinds);
  const mk = used.mk.pop(), name = pick(NAMES);
  let q, wrong;
  for(let t = 0; t < 400; t++){
    const e = pick(TARGETS[level].filter(x => DEC ? x < 0 || mk !== "zero" : true));
    if(mk === "zero"){ if(e > -1) continue; q = makeNumber(level, e, used, { carry:true }); const r = roundTo(q.N, e); wrong = fmtS(r, dpOf(e)).replace(/0+$/, "").replace(/\.$/, ""); if(wrong === fmtS(r, dpOf(e))) continue; break; }
    q = makeNumber(level, e, used); const I = interval(q.N, e), r = roundTo(q.N, e);
    if(mk === "cut"){ if(r !== I.hi) continue; wrong = fmtS(I.lo, dpOf(e)); break; }
    if(mk === "twice"){ const r1 = roundTo(q.N, e - 1), r2 = roundTo(r1, e); if(r2 === r) continue; wrong = fmtS(r2, dpOf(e)); break; }
    if(mk === "digit"){ if(e - 2 + D < 0) continue; const I2 = interval(q.N, e - 1); const r2 = (Math.floor(q.N / p10(e - 2 + D)) % 10) >= 5 ? I.hi : I.lo; if(r2 === r) continue; wrong = fmtS(r2, dpOf(e)); void I2; break; }
  }
  const others = shuffle(kinds.filter(k => k !== mk)).slice(0, 2);
  const opts = shuffle([{ h:MKH[mk], ok:true }].concat(others.map(k => ({ h:MKH[k], ok:false })))).concat([{ h:MKH.none, ok:false }]);
  return base(level, q, { kind:"mk", model:false, q:`${name} rounded ${eq(own(q))} to ${target(q.e)}:`, working:`${own(q)} ≈ ${wrong}`, ask:"What went wrong?",
    step:{ t:"mc", cat:"rd-mistake", opts, why:() => whyRound(q) } });
}
const STORIES = DEC ? [
  (level, used) => { const q = makeNumber("spicy", -2, used); return { q, text:`Petrol costs ${eq("$" + own(q))} a litre on the pump's display. What is that to the nearest cent?`, pre:"$" }; },
  (level, used) => { const q = makeNumber("spicy", -1, used); return { q, text:`A long jump measures ${eq(own(q) + " m")}. Round it to one decimal place.`, unit:"m" }; },
  (level, used) => { const q = makeNumber("spicy", 0, used); return { q, text:`A bag of flour weighs ${eq(own(q) + " kg")}. About how many kilograms is that, to the nearest whole kilogram?`, unit:"kg" }; }
] : [
  (level, used) => { const q = makeNumber("spicy", 3, used); return { q, text:`The crowd at a match was ${eq(own(q))}. What is that to the nearest thousand?` }; },
  (level, used) => { const q = makeNumber("spicy", 2, used); return { q, text:`A school raised ${eq("$" + own(q))}. Round it to the nearest hundred dollars.`, pre:"$" }; },
  (level, used) => { const q = makeNumber("spicy", 1, used); return { q, text:`A car has travelled ${eq(own(q) + " km")}. What is that to the nearest ten kilometres?`, unit:"km" }; }
];
function qContext(level, used){
  if(!used.st || !used.st.length) used.st = shuffle(STORIES.slice());
  const s = used.st.pop()(level, used), q = s.q, f = roundField(q);
  if(s.pre) f.pre = s.pre; if(s.unit) f.unit = s.unit; f.lab = "≈";
  return base(level, q, { kind:"ctx", model:false, q:s.text, step:{ t:"num", cat:"rd-context", fields:[f], why:() => whyRound(q) } });
}
const PAPERS = {
  sweet:  [qBetween, qRound, qHalf, qRound, qRound, qBetween, qHalf, qRound, qRound, qRound],
  mild:   [qRound, qBetween, qRound, qWhich, qRound, qMistake, qRoundHalf, qHalf, qRound, qRound],
  medium: [qRound, qRoundCarry, qWhich, qMistake, qRound, qRound, qContext, qRoundHalf, qMistake, qRound],
  spicy:  [qRound, qRoundCarry, qMistake, qRound, qContext, qWhich, qRound, qMistake, qRoundHalf, qContext]
};
function buildPaper(level){
  const used = new Set();
  return PAPERS[level].map(f => {
    const it = f(level, used);
    if(level === "sweet" && it.kind === "round") it.gate = {
      btn:"Lock in my estimate", hint:"Estimate first: click the line where the number sits.", ready:x => x.est != null,
      done:x => { const I = interval(x.rq.N, x.rq.e), f = (x.rq.N - I.lo) / I.st, off = Math.abs(x.est - f); x.estOff = off; x.mStep = zoomPath(x.rq).length - 1;
        x.gateMsg = `Your estimate was ${off < .05 ? "spot on" : off < .12 ? "close" : "a little way off"} — the green dot shows where it really is.`; }
    };
    return it;
  });
}

/* ---------------------------------------------------------- the zoom line */
const stepsOf = it => {
  if(it.kind === "between") return ["The line"];
  const path = zoomPath(it.rq);
  return path.map((e, i) => i === 0 ? "Between which two?" : "Zoom in").concat(["Halfway"]);
};
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill, svg } = ctx, q = it.rq, settled = it.settled, gated = ctx.gated;
  const path = zoomPath(q), nZ = path.length, fs = Math.max(15, Math.min(24, w / 34));
  const L0 = 56, R0 = w - 56, yL = h * .55;
  /* which interval is on screen (and which it is coming from while zooming) */
  let kz = it.kind === "between" ? nZ - 1 : Math.min(k, nZ - 1), u = 1, kFrom = kz;
  if(gated || settled) kz = kFrom = nZ - 1;
  else if(it.kind !== "between" && k <= nZ - 1 && k > 0 && t < 1){ kFrom = k - 1; u = t; }
  const A = interval(q.N, path[kFrom]), B = interval(q.N, path[kz]);
  const e = u * u * (3 - 2 * u), wA = A.st, wB = B.st, width = wA * Math.pow(wB / wA, e);
  const fA = (q.N - A.lo) / wA, fB = (q.N - B.lo) / wB, frac = fA + (fB - fA) * e;
  const vlo = q.N - frac * width, X = v => L0 + (v - vlo) / width * (R0 - L0);
  el("line", { x1:L0 - 20, y1:yL, x2:R0 + 20, y2:yL, stroke:"#334155", "stroke-width":3 });
  el("polygon", { points:`${L0 - 30},${yL} ${L0 - 18},${yL - 7} ${L0 - 18},${yL + 7}`, fill:"#334155" });
  el("polygon", { points:`${R0 + 30},${yL} ${R0 + 18},${yL - 7} ${R0 + 18},${yL + 7}`, fill:"#334155" });
  const tickSet = (I, op) => { for(let i = 0; i <= 10; i++){ const v = I.lo + i * I.st / 10, x = X(v); if(x < L0 - 30 || x > R0 + 30) continue; const big = i === 0 || i === 10; el("line", { x1:x, y1:yL - (big ? 24 : 12), x2:x, y2:yL + (big ? 24 : 12), stroke:big ? "#0f172a" : "#94a3b8", "stroke-width":big ? 3 : 2, opacity:op }); } };
  if(kFrom !== kz) tickSet(A, 1 - e);
  tickSet(B, kFrom !== kz ? e : 1);
  const dp = dpOf(B.e);
  const lab = (v, s, op) => txt(Math.max(L0, Math.min(R0, X(v))), yL + 50, s, fs, "#0f172a", null, { "font-weight":800, opacity:op });
  lab(B.lo, fmtS(B.lo, dp), kFrom !== kz ? e : 1); lab(B.hi, fmtS(B.hi, dp), kFrom !== kz ? e : 1);
  if(kFrom !== kz){ const dA = dpOf(A.e); lab(A.lo, fmtS(A.lo, dA), 1 - e); lab(A.hi, fmtS(A.hi, dA), 1 - e); }
  /* halfway, on the last step */
  const halfOn = !gated && (settled || (it.kind !== "between" && k >= nZ));
  if(halfOn){
    const x = X(B.mid), op = settled || k > nZ ? 1 : t;
    el("line", { x1:x, y1:yL - 30, x2:x, y2:yL + 30, stroke:"#d97706", "stroke-width":3, "stroke-dasharray":"6 5", opacity:op });
    txt(x, yL + 52, "halfway " + fmtS(B.mid, dpMid(B.e)), fs * .78, "#b45309", null, { "font-weight":800, opacity:op });
  }
  /* the number itself: shown on Sweet and Mild (and after the question is settled) */
  const showN = !gated && (settled || it.level === "sweet" || it.level === "mild");
  if(showN){
    const x = X(q.N);
    el("line", { x1:x, y1:yL, x2:x, y2:yL - 40, stroke:"#15803d", "stroke-width":3 });
    el("circle", { cx:x, cy:yL - 40, r:8, fill:"#15803d" }); el("circle", { cx:x, cy:yL, r:5, fill:"#15803d" });
    if(!it.noMarkLabels || settled) pill(Math.max(L0 + 40, Math.min(R0 - 40, x)), yL - 68, own(q), fs * .9, { color:"#15803d", stroke:"#15803d", sw:2 });
  }
  /* the estimate (Sweet): clicked while gated, then kept faint beside the real place */
  if(it.est != null || gated){
    const I = interval(q.N, q.e), v = I.lo + (it.est == null ? .5 : it.est) * I.st, x = X(v), g = el("g", { opacity:gated ? 1 : .55 });
    el("rect", { x:x - 8, y:yL - 70, width:16, height:16, fill:"#f97316", transform:`rotate(45 ${x} ${yL - 62})` }, g);
    el("line", { x1:x, y1:yL - 54, x2:x, y2:yL, stroke:"#f97316", "stroke-width":3, "stroke-dasharray":"4 4" }, g);
    if(gated) txt(x, yL - 86, it.est == null ? "click the line" : "your estimate", fs * .7, "#ea580c", g, { "font-weight":900, "font-family":"var(--uiFont)" });
  }
  if(gated){
    const I = interval(q.N, q.e), hit = el("rect", { x:L0 - 20, y:yL - 100, width:R0 - L0 + 40, height:170, fill:"transparent", style:"cursor:crosshair" });
    hit.addEventListener("click", ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * w; it.est = Math.max(0, Math.min(1, (x - L0) / (R0 - L0))); void I; ctx.gateReady(); ctx.redraw(); });
  }
}
function note(it, k){
  if(it.kind === "between" || ctx0.gated) return "";
  const path = zoomPath(it.rq), kz = Math.min(it.settled ? path.length - 1 : k, path.length - 1), I = interval(it.rq.N, path[kz]), dp = dpOf(path[kz]);
  /* the number with the deciding digit picked out */
  const s = own(it.rq), digits = [...s]; let pos = -1, seen = 0;
  const de = path[kz] - 1, dot = s.indexOf(".");
  if(de >= 0){ const intPart = (dot < 0 ? s : s.slice(0, dot)).replace(/,/g, ""); const idx = intPart.length - 1 - de; let c = 0; for(let i = 0; i < digits.length; i++){ if(/\d/.test(digits[i]) && (dot < 0 || i < dot)){ if(c === idx){ pos = i; break; } c++; } } }
  else if(dot >= 0) pos = dot + (-de);
  void seen; void I; void dp;
  return `<span class="eq" style="font-size:1.5rem;color:#0f172a">${digits.map((ch, i) => i === pos ? `<b style="color:#d97706;text-decoration:underline">${ch}</b>` : ch).join("")}</span>`;
}
let ctx0 = { gated:false };

QuizFrame({
  tool:Z.tool, title:Z.title, mastery:Z.mastery, topic:Z.topic,
  levels:Z.levels, order:["sweet", "mild", "medium", "spicy"],
  levelSub:Z.levelSub,
  buildPaper,
  cats:{ "rd-round":"Round it", "rd-between":"Between which two?", "rd-half":"Past halfway?", "rd-which":"Which rounds to …?", "rd-mistake":"Spot the mistake", "rd-context":"In a story" },
  board:{
    show:it => !!it.model && it.kind !== "mk" && it.kind !== "which" && it.kind !== "ctx",
    tag:it => it.level === "medium" ? "Zoom (find the number yourself)" : "Zoom number line",
    steps:stepsOf, dur:(it, k) => k > 0 && k < zoomPath(it.rq).length ? 1300 : 800,
    draw:(ctx, it, k, t) => { ctx0 = ctx; draw(ctx, it, k, t); }, note
  },
  hint:it => { if(!DEC || it.kind !== "round" || it.gate) return null; const dp = dpOf(it.rq.e), r = fmtS(roundTo(it.rq.N, it.rq.e), dp); return dp > 0 && /0$/.test(r) ? "Keep the zeros that show the place — 4.30 to 2 decimal places, not 4.3." : null; },
  facets:S => { const out = []; S.items.forEach(it => { if(it.estOff != null) out.push("estimate:" + (it.estOff < .05 ? "close" : it.estOff < .12 ? "near" : "far")); }); return [...new Set(out)]; }
});
};
