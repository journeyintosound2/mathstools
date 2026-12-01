/* =====================================================================
   NUMBER LINE — MISSING VALUE — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   Integers on a number line: find one jump from two numbers side by side,
   count on or back to the box; place numbers between the ticks; compare and order.
   Same lines, levels and mistakes as the worksheet generator.
   The level is how much of the counting the line does for you:
     Sweet   jumps of 1. The model marks the pair and draws the hops to the box,
             each hop labelled.                    Mild   jumps of 1, 2 or 5, the same model.
     Medium  jumps to 10: the model draws the hops but each is "?".
     Spicy   any jump to 10, the line alone.      Extra Hot  half jumps, the line alone.
   The model never prints what is asked: the box is "?" until the question is settled.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MINUS = "−";
const r1 = v => Math.round(v * 10) / 10;
function fmt(v){ v = r1(v); const d = Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1; const s = Math.abs(v).toFixed(d); return v < 0 ? MINUS + s : s; }
const eq = s => `<span class="eq">${s}</span>`;
const C = { line:"#334155", pair:"#2563eb", hop:"#7c3aed", box:"#7c3aed", land:"#15803d", tick:"#94a3b8" };

const LV = {
  sweet:{ jumps:[1], min:-20, max:20, hops:"value" },
  mild:{ jumps:[1, 2, 2, 5, 5], min:-40, max:30, hops:"value" },
  medium:{ jumps:[2, 5, 10, 10, 1], min:-100, max:60, hops:"blank" },
  spicy:{ jumps:[3, 4, 6, 7, 8, 9, 3, 4, 6], min:-120, max:80, hops:null },
  hot:{ jumps:[.5, 1.5, 2.5, .5, 2.5], min:-30, max:20, hops:null }
};
const TICKS = 7;
/* the worksheet generator's line: 7 ticks, an adjacent pair and one further away labelled */
const nice = v => { const a = Math.abs(v), i = Math.abs(v - Math.round(v)) < 1e-9; if(!i) return false; return a < 10 || Math.round(v) % 5 === 0; };
function makeLine(level, used){
  const L = LV[level];
  for(let t = 0; t < 2000; t++){
    const j = pick(L.jumps);
    const lo = Math.ceil((L.min + 3 * j) / j), hi = Math.floor((L.max - 3 * j) / j);
    if(lo > hi) continue;
    const mid = r1(R(lo, hi) * j + (level === "hot" ? .5 * pick([0, 1]) : 0));
    const vals = []; for(let i = 0; i < TICKS; i++) vals.push(r1(mid + (i - 3) * j));
    const neg = vals.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0);
    const tgt = neg.length && Math.random() < .68 ? pick(neg) : R(0, TICKS - 1);
    const pairs = []; for(let i = 0; i < TICKS - 1; i++){ if(i === tgt || i + 1 === tgt) continue; pairs.push({ i, s:(nice(vals[i]) ? 2 : 0) + (nice(vals[i + 1]) ? 2 : 0) + Math.random() }); }
    pairs.sort((a, b) => b.s - a.s);
    const pr = pairs[0].i;
    const fars = []; for(let k = 0; k < TICKS; k++){ if(k === tgt || k === pr || k === pr + 1) continue; fars.push({ k, s:(nice(vals[k]) ? 3 : 0) + Math.abs(k - pr) * .3 + Math.random() }); }
    fars.sort((a, b) => b.s - a.s);
    const key = vals[tgt] + "|" + j;
    if(used.has(key) && t < 1500) continue;
    used.add(key);
    return { vals, j, tgt, pair:pr, far:fars[0].k, shown:new Set([pr, pr + 1, fars[0].k]) };
  }
  return { vals:[-15, -10, -5, 0, 5, 10, 15], j:5, tgt:1, pair:3, far:6, shown:new Set([3, 4, 6]) };
}
/* the labelled number nearest the box: where the counting starts */
const nearest = q => [...q.shown].sort((a, b) => Math.abs(a - q.tgt) - Math.abs(b - q.tgt) || (q.vals[a] === 0 ? -1 : 0))[0];
function whyGap(q){
  const s = nearest(q), n = Math.abs(q.tgt - s), dir = q.tgt > s ? "right" : "left";
  return `${eq(fmt(q.vals[q.pair]))} and ${eq(fmt(q.vals[q.pair + 1]))} sit side by side, so one jump is ${eq(fmt(q.j))}. From ${eq(fmt(q.vals[s]))}, ${n} jump${n === 1 ? "" : "s"} ${dir} ${dir === "right" ? "adds" : "takes away"} ${eq(fmt(r1(n * q.j)))}: the box is ${eq(fmt(q.vals[q.tgt]))}.`;
}
/* place: ends and zero labelled, the number falls between the ticks */
function placeQ(level, used){
  const L = LV[level], step = { sweet:1, mild:5, medium:10, spicy:20, hot:1 }[level], n = 10;
  for(let t = 0; t < 400; t++){
    const lo = Math.floor(R(L.min, L.max - n * step) / step) * step, hi = lo + n * step;
    if(lo >= 0 || hi <= 0) continue;
    let v = level === "hot" ? r1(R(lo * 2 + 1, hi * 2 - 1) / 2) : R(lo + 1, hi - 1);
    if(level !== "sweet" && level !== "hot" && v % step === 0) continue;
    if(level === "hot" && Math.abs(v - Math.round(v)) < 1e-9) continue;
    if(v >= 0 && Math.random() < .75) continue;
    if(v === 0) continue;
    const key = "p" + v; if(used.has(key)) continue; used.add(key);
    return { lo, hi, step, n, v };
  }
  return { lo:-50, hi:50, step:10, n:10, v:-23 };
}
const placeTol = q => q.step === 1 ? (Number.isInteger(q.v) ? 0 : .01) : q.step * .3;
function numIn(level){ const L = LV[level]; return level === "hot" ? r1(R(L.min * 2, L.max * 2) / 2 + (Math.random() < .5 ? .3 : 0)) : R(L.min, L.max); }

/* ---------------------------------------------------------- the line as a picture in the card (mistakes) */
function lineSVG(q){
  const w = 520, fs = 19, x0 = 46, x1 = w - 46, dx = (x1 - x0) / (TICKS - 1), X = i => x0 + i * dx, yL = 26, H = yL + 62;
  const T = (x, y, s, fill) => `<text x="${x}" y="${y}" font-size="${fs}" fill="${fill}" font-weight="700" text-anchor="middle" dominant-baseline="central">${s}</text>`;
  let g = `<line x1="${x0 - 30}" y1="${yL}" x2="${x1 + 30}" y2="${yL}" stroke="${C.line}" stroke-width="2.5"/><polygon points="${x0 - 40},${yL} ${x0 - 28},${yL - 7} ${x0 - 28},${yL + 7}" fill="${C.line}"/><polygon points="${x1 + 40},${yL} ${x1 + 28},${yL - 7} ${x1 + 28},${yL + 7}" fill="${C.line}"/>`;
  for(let i = 0; i < TICKS; i++){
    g += `<line x1="${X(i)}" y1="${yL - 12}" x2="${X(i)}" y2="${yL + 12}" stroke="${C.line}" stroke-width="2.2"/>`;
    if(q.shown.has(i)) g += T(X(i), yL + 34, fmt(q.vals[i]), i === q.pair || i === q.pair + 1 ? C.pair : C.line);
    else if(i === q.tgt) g += `<rect x="${X(i) - 26}" y="${yL + 18}" width="52" height="32" rx="7" fill="#fff" stroke="${C.box}" stroke-width="2" stroke-dasharray="6 4"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${H}" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto" font-family="STIX Two Math, Cambria Math, Times New Roman, serif" role="img" aria-label="number line">${g}</svg>`;
}

/* ---------------------------------------------------------- questions */
function qJump(level, used){
  const q = makeLine(level, used);
  return { level, kind:"gap", ln:q, model:true, blankHops:true, q:"Find one jump from the two numbers side by side. Then fill in the box.",
    step:{ t:"num", cat:"nl-gap", fields:[{ lab:"One jump:", ans:q.j, neg:false }, { lab:"The box:", ans:q.vals[q.tgt], neg:true }], why:() => whyGap(q) } };
}
function qGap(level, used){
  const q = makeLine(level, used);
  return { level, kind:"gap", ln:q, model:true, q:"What number goes in the box?",
    step:{ t:"num", cat:"nl-gap", fields:[{ lab:"The box:", ans:q.vals[q.tgt], neg:true }], why:() => whyGap(q) } };
}
function qPlace(level, used){
  const p = placeQ(level, used);
  return { level, kind:"place", pl:p, model:true, q:`Click the line where ${eq(fmt(p.v))} goes.`,
    step:{ t:"pick", cat:"nl-place", lab:"Your arrow:", ans:p.v, tol:placeTol(p), fmt:() => "placed",
      why:() => {
        const k = Math.floor((p.v - p.lo) / p.step), a = r1(p.lo + k * p.step), b = r1(a + p.step);
        if(Math.abs(p.v - a) < 1e-9){ const n = Math.round(Math.abs(p.v) / p.step); return `Each mark is worth ${eq(fmt(p.step))}, so ${eq(fmt(p.v))} is ${n} mark${n === 1 ? "" : "s"} ${p.v < 0 ? "left" : "right"} of zero.`; }
        const near = Math.abs(p.v - a) < Math.abs(b - p.v) ? `nearer ${eq(fmt(a))}` : Math.abs(p.v - a) > Math.abs(b - p.v) ? `nearer ${eq(fmt(b))}` : "halfway";
        return `Each mark is worth ${eq(fmt(p.step))}, so ${eq(fmt(p.v))} is between ${eq(fmt(a))} and ${eq(fmt(b))}, ${near}.`;
      } } };
}
function qCompare(level, used){
  let a, b;
  for(let t = 0; t < 300; t++){
    a = numIn(level); b = numIn(level);
    if(Math.random() < .6){ a = -Math.abs(a); b = -Math.abs(b); }
    if(a === b || a === 0 || b === 0) continue;
    const key = "c" + a + "," + b; if(used.has(key)) continue; used.add(key); break;
  }
  const opts = [{ h:eq(`${fmt(a)} &lt; ${fmt(b)}`), ok:a < b }, { h:eq(`${fmt(a)} &gt; ${fmt(b)}`), ok:a > b }];
  const big = a > b ? a : b, small = a > b ? b : a;
  return { level, kind:"cmp", model:false, q:`Which is true?`, step:{ t:"mc", two:true, cat:"nl-compare", opts,
    why:() => `${eq(fmt(big))} is further right on the number line, so ${eq(fmt(big) + " &gt; " + fmt(small))}.${big < 0 ? " For negative numbers, closer to zero is bigger." : ""}` } };
}
function qOrder(level, used){
  let nums;
  for(let t = 0; t < 300; t++){
    const s = new Set(); while(s.size < 5) s.add(numIn(level));
    nums = [...s]; if(nums.filter(v => v < 0).length < 2) continue;
    const abs = nums.slice().sort((x, y) => Math.abs(x) - Math.abs(y));
    const asc = nums.slice().sort((x, y) => x - y);
    if(abs.join() === asc.join()) continue;
    const key = "o" + asc.join(); if(used.has(key)) continue; used.add(key); break;
  }
  const asc = nums.slice().sort((x, y) => x - y), absO = nums.slice().sort((x, y) => Math.abs(x) - Math.abs(y) || x - y);
  const negFlip = nums.filter(v => v < 0).sort((x, y) => y - x).concat(nums.filter(v => v >= 0).sort((x, y) => x - y));
  const rev = asc.slice().reverse();
  const cand = [asc, absO, negFlip, rev], seen = new Set(), opts = [];
  cand.forEach((c, i) => { const k = c.join(); if(seen.has(k)) return; seen.add(k); opts.push({ h:eq(c.map(fmt).join(",&nbsp; ")), ok:i === 0 }); });
  return { level, kind:"ord", model:false, q:`Which list is in order from <b>smallest to largest</b>?`, working:nums.map(fmt).join(",&nbsp; "),
    step:{ t:"mc", cat:"nl-order", opts:shuffle(opts), why:() => `Smallest is furthest left: ${eq(asc.map(fmt).join(", "))}. Two negatives: the one further from zero is smaller.` } };
}
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];
const MKH = { dir:"Counted the wrong way from the nearest number", unit:"Took each jump as 1", bigger:"Thought further from zero means bigger" };
function qMistake(level, used){
  if(!used.mk || !used.mk.length) used.mk = shuffle(["dir", "unit", "bigger"]);
  const mk = used.mk.pop(), name = pick(NAMES);
  const others = shuffle(Object.keys(MKH).filter(k => k !== mk));
  if(mk === "bigger"){
    const a = -R(2, 9), b = a - R(2, 8);
    const opts = shuffle([{ h:MKH.bigger, ok:true }, { h:MKH[others[0]], ok:false }, { h:MKH[others[1]], ok:false }]).concat([{ h:"Nothing — that is right", ok:false }]);
    return { level, kind:"mk", model:false, q:`${name} says:`, working:`${fmt(b)} is bigger than ${fmt(a)}, because ${fmt(Math.abs(b))} is bigger than ${fmt(Math.abs(a))}.`, ask:"What went wrong?",
      step:{ t:"mc", cat:"nl-mistake", opts, why:() => `${eq(fmt(b))} is further LEFT on the number line, so it is smaller: ${eq(fmt(a) + " &gt; " + fmt(b))}.` } };
  }
  let q, wrong, why;
  for(let t = 0; t < 200; t++){
    q = makeLine(level === "sweet" ? "mild" : level, used);
    const s = nearest(q);
    if(mk === "dir"){ wrong = r1(q.vals[s] - (q.tgt - s) * q.j); why = `The numbers get bigger to the right. From ${eq(fmt(q.vals[s]))}, ${Math.abs(q.tgt - s)} jump${Math.abs(q.tgt - s) === 1 ? "" : "s"} ${q.tgt > s ? "right" : "left"} is ${q.tgt > s ? "adding" : "taking away"} ${eq(fmt(q.j))}${Math.abs(q.tgt - s) === 1 ? "" : " each time"}.`; }
    else { if(q.j === 1) continue; wrong = r1(q.vals[s] + (q.tgt - s)); why = `Each jump is worth ${eq(fmt(q.j))}, not 1: ${eq(fmt(q.vals[q.pair]))} to ${eq(fmt(q.vals[q.pair + 1]))} is ${eq(fmt(q.j))}.`; }
    if(Math.abs(wrong - q.vals[q.tgt]) > 1e-9) break;
  }
  const opts = shuffle([{ h:MKH[mk], ok:true }, { h:MKH[others[0]], ok:false }, { h:MKH[others[1]], ok:false }]).concat([{ h:`Nothing — ${fmt(wrong)} is right`, ok:false }]);
  return { level, kind:"mk", model:false, q:`${name} says the box is ${eq(fmt(wrong))}.`, pic:lineSVG(q), ask:"What went wrong?",
    step:{ t:"mc", cat:"nl-mistake", opts, why:() => `${why} The box is ${eq(fmt(q.vals[q.tgt]))}.` } };
}

const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"Jumps of 1, −20 to 20. The model on the right marks the jump and counts to the box." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"Jumps of 1, 2 or 5. The same model, plus a mistake to spot." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"Jumps of 1, 2, 5 or 10, down to −100. The model draws the hops, but you work out what each is worth." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"Any jump up to 10. The line alone." },
  hot:{ name:"Extra Hot", ico:"\u{1F30B}", d:"Half jumps — 0.5, 1.5, 2.5. The line alone." }
};
const PAPERS = {
  sweet:  [qJump, qPlace, qCompare, qJump, qGap, qCompare, qPlace, qOrder, qGap, qCompare],
  mild:   [qJump, qGap, qPlace, qCompare, qMistake, qGap, qOrder, qPlace, qCompare, qGap],
  medium: [qGap, qPlace, qCompare, qGap, qMistake, qOrder, qGap, qPlace, qMistake, qCompare],
  spicy:  [qGap, qGap, qPlace, qCompare, qMistake, qOrder, qGap, qPlace, qCompare, qGap],
  hot:    [qGap, qGap, qPlace, qCompare, qMistake, qOrder, qGap, qPlace, qCompare, qGap]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the board */
function stepsOf(it){
  if(it.kind === "place" || !LV[it.level].hops) return ["The line"];
  return ["The line", "One jump", "Count to the box"];
}
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill } = ctx, fs = Math.max(16, Math.min(26, w / 30)), settled = it.settled;
  const arrows = (x0, x1, yL) => {
    el("line", { x1:x0 - 16, y1:yL, x2:x1 + 16, y2:yL, stroke:C.line, "stroke-width":3 });
    el("polygon", { points:`${x0 - 26},${yL} ${x0 - 13},${yL - 8} ${x0 - 13},${yL + 8}`, fill:C.line });
    el("polygon", { points:`${x1 + 26},${yL} ${x1 + 13},${yL - 8} ${x1 + 13},${yL + 8}`, fill:C.line });
  };
  if(it.kind === "place"){
    const p = it.pl, s = it.step, x0 = 52, x1 = w - 52, X = v => x0 + (v - p.lo) / (p.hi - p.lo) * (x1 - x0), yL = h * .56;
    arrows(x0, x1, yL);
    for(let i = 0; i <= p.n; i++){
      const v = p.lo + i * p.step, big = i === 0 || i === p.n || v === 0;
      el("line", { x1:X(v), y1:yL - (big ? 15 : 9), x2:X(v), y2:yL + (big ? 15 : 9), stroke:big ? C.line : C.tick, "stroke-width":big ? 3 : 2 });
      if(big) txt(X(v), yL + 36, fmt(v), fs, C.line, null, { "font-weight":800 });
    }
    const res = p.step === 1 && Number.isInteger(p.v) ? 1 : p.step === 1 ? .5 : 1;
    const toV = x => r1(Math.round(((x - x0) / (x1 - x0) * (p.hi - p.lo) + p.lo) / res) * res);
    if(s.val != null){
      const ok = s.marks ? s.marks[0] : null, col = ok === false ? "#dc2626" : ok ? C.land : C.hop;
      const x = X(s.val);
      el("line", { x1:x, y1:yL - 58, x2:x, y2:yL - 12, stroke:col, "stroke-width":3.5 });
      el("polygon", { points:`${x},${yL - 4} ${x - 9},${yL - 18} ${x + 9},${yL - 18}`, fill:col });
    }
    if(settled){
      const x = X(p.v);
      el("line", { x1:x, y1:yL + 12, x2:x, y2:yL + 46, stroke:C.land, "stroke-width":3 });
      pill(x, yL + 66, fmt(p.v), fs, { color:C.land, stroke:C.land, sw:2.2 });
    }
    if(!s.last && !s.skipped){
      const ghost = el("line", { x1:0, y1:yL - 50, x2:0, y2:yL - 12, stroke:C.hop, "stroke-width":3, opacity:0, "pointer-events":"none" });
      const hit = el("rect", { x:x0 - 10, y:yL - 80, width:x1 - x0 + 20, height:140, fill:"transparent", class:"hit", style:"cursor:crosshair" });
      const xOf = e => { const r = ctx.svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * w; };
      hit.addEventListener("pointermove", e => { const v = Math.max(p.lo, Math.min(p.hi, toV(xOf(e)))); ghost.setAttribute("x1", X(v)); ghost.setAttribute("x2", X(v)); ghost.setAttribute("opacity", .35); });
      hit.addEventListener("pointerleave", () => ghost.setAttribute("opacity", 0));
      hit.addEventListener("click", e => ctx.pick(Math.max(p.lo, Math.min(p.hi, toV(xOf(e))))));
    }
    return;
  }
  /* the gap line */
  const q = it.ln, x0 = 56, x1 = w - 56, dx = (x1 - x0) / (TICKS - 1), X = i => x0 + i * dx, yL = h * .6;
  arrows(x0, x1, yL);
  const bw = Math.min(dx * .78, fs * 3.4), bh = fs * 1.7;
  for(let i = 0; i < TICKS; i++){
    el("line", { x1:X(i), y1:yL - 13, x2:X(i), y2:yL + 13, stroke:C.line, "stroke-width":2.6 });
    const y = yL + 38;
    if(q.shown.has(i)) txt(X(i), y, fmt(q.vals[i]), fs, i === q.pair || i === q.pair + 1 ? C.pair : C.line, null, { "font-weight":800 });
    else if(i === q.tgt){
      el("rect", { x:X(i) - bw / 2, y:y - bh / 2, width:bw, height:bh, rx:9, fill:settled ? "#f0fdf4" : "#fff", stroke:settled ? C.land : C.box, "stroke-width":2.4, "stroke-dasharray":settled ? null : "7 5" });
      txt(X(i), y, settled ? fmt(q.vals[i]) : "?", fs, settled ? C.land : C.box, null, { "font-weight":900 });
    }
  }
  if(!LV[it.level].hops) return;
  const blank = it.blankHops || LV[it.level].hops === "blank";
  const jl = (sign) => settled || !blank ? (sign > 0 ? "+" : MINUS) + fmt(q.j) : (sign > 0 ? "+?" : MINUS + "?");
  const hop = (i0, i1, u, lab, col) => {
    if(u <= 0) return;
    const xa = X(i0), xb = X(i1), mid = (xa + xb) / 2, hh = Math.min(70, dx * .55), y0 = yL - 16;
    const p = el("path", { d:`M${xa} ${y0} Q${mid} ${y0 - hh * 1.5} ${xb} ${y0}`, fill:"none", stroke:col, "stroke-width":3.6, "stroke-linecap":"round" });
    let len = 200; try{ len = p.getTotalLength(); }catch(e){}
    p.setAttribute("stroke-dasharray", `${len * u} ${len}`);
    if(u >= .999){ const d = xb > xa ? -1 : 1; el("polygon", { points:`${xb},${y0} ${xb + d * 12},${y0 - 13} ${xb + d * 15},${y0 - 1}`, fill:col }); pill(mid, y0 - hh * .78 - 4, lab, fs * .8, { color:col, stroke:col, sw:2 }); }
  };
  /* step 1: the jump between the pair */
  if(k >= 1 || settled) hop(q.pair, q.pair + 1, k === 1 && !settled ? t : 1, jl(1), C.pair);
  /* step 2: hops from the nearest labelled number to the box, one after another */
  if(k >= 2 || settled){
    const s = nearest(q), n = Math.abs(q.tgt - s), d = q.tgt > s ? 1 : -1, u = k === 2 && !settled ? t : 1;
    for(let m = 0; m < n; m++){ const um = Math.max(0, Math.min(1, u * n - m)); hop(s + m * d, s + (m + 1) * d, um, jl(d), C.hop); }
  }
}

QuizFrame({
  tool:"negatives-on-the-number-line-student-quiz", title:"Number Line — Missing Value", mastery:"negatives-on-the-number-line", topic:"integers",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy", "hot"],
  levelSub:"Ten questions on integers on a number line. Find <b>one jump</b> from the two numbers side by side, then count to the box. On Sweet, Mild and Medium the line on the right is a model — press <b>Show me</b>. It never fills in the box for you.",
  buildPaper,
  cats:{ "nl-gap":"Missing value", "nl-place":"Place a number", "nl-compare":"Compare", "nl-order":"Order", "nl-mistake":"Spot the mistake" },
  board:{
    show:it => it.kind === "gap" || it.kind === "place",
    tag:it => it.kind === "place" ? "Click to mark it" : "Number line",
    steps:stepsOf, dur:(it, k) => k === 2 ? 1500 : 900, draw
  },
  hint:it => it.kind === "place" ? "Work out what each mark is worth first" : null
});
})();
