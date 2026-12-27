/* =====================================================================
   COMBINED SIGNS — STUDENT QUIZ (rebuilt 2026-12-01, on the shared quiz frame)
   The teaching tool's model: FACE, THEN WALK. The sign in the middle sets which
   way the walker faces (+ face right, − turn around); the sign of the number sets
   how they walk (positive forwards, negative backwards). So 5 − (−3) faces left
   and walks backwards: they move right, the same as 5 + 3.
   The level is how much of that model the student keeps:
     Sweet   −10 to 10, ticks, the walker, and "which way?" questions.
     Mild    −20 to 20, ticks, the walker; a mistake and the one-sign version.
     Medium  −20 to 20, an open line: the walker but nothing to count.
     Spicy   −50 to 50, no line.   Extra Hot  −100 to 100, halves, and zero.
   The model never prints the answer: where the walker stops is "?" until settled.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MINUS = "−";
const r1 = v => Math.round(v * 10) / 10;
function fmt(v){ v = r1(v); const d = Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1; const s = Math.abs(v).toFixed(d); return v < 0 ? MINUS + s : s; }
const br = v => `(${v > 0 ? "+" : ""}${fmt(v)})`;
const eq = s => `<span class="eq">${s}</span>`;
const C = { a:"#2563eb", b:"#7c3aed", land:"#15803d", line:"#334155", tick:"#94a3b8", face:"#ea580c" };
const SPR_BASE = "/interactive-tools/stage-4/number/integer-combined-signs/";
const SPR = { still:SPR_BASE + "still.png", right:[SPR_BASE + "walk-right-1.png", SPR_BASE + "walk-right-2.png"], left:[SPR_BASE + "walk-left-1.png", SPR_BASE + "walk-left-2.png"] };
Object.values(SPR).flat().forEach(u => { const im = new Image(); im.src = u; });

const LVL = {
  sweet:{ min:-10, max:10, half:false, zero:false, model:"ticks", n:9 },
  mild:{ min:-20, max:20, half:false, zero:false, model:"ticks", n:15 },
  medium:{ min:-20, max:20, half:false, zero:false, model:"open", n:20 },
  spicy:{ min:-50, max:50, half:false, zero:false, model:null, n:50 },
  hot:{ min:-100, max:100, half:true, zero:true, model:null, n:100 }
};
function operand(lv){
  const sc = lv.half ? 2 : 1;
  for(;;){ const v = R(-lv.n * sc, lv.n * sc) / sc; if(v === 0 && !lv.zero) continue; if(Math.abs(v) < 1 && !lv.zero) continue; return v; }
}
/* force: { op, bSign } — "−−" is the one the quiz is about */
function makeQ(level, used, force){
  const lv = LVL[level]; force = force || {};
  for(let t = 0; t < 6000; t++){
    const a = operand(lv), b = operand(lv);
    const op = force.op || (Math.random() < .5 ? "+" : "−");
    if(force.bSign && Math.sign(b) !== force.bSign) continue;
    if(!force.bSign && b > 0 && Math.random() < .6) continue;          // mostly a negative second number: that is the topic
    const e = r1(op === "+" ? a + b : a - b);
    if(e < lv.min || e > lv.max) continue;
    if(lv.model === "ticks" && (Math.max(a, e, 0) - Math.min(a, e, 0) > (level === "sweet" ? 16 : 30))) continue;
    if(Math.abs(e) < 1e-9 && !lv.zero && t < 3000) continue;
    const key = a + op + b;
    if(used.has(key) && t < 4000) continue;
    used.add(key);
    return { a, op, b, e };
  }
  return { a:5, op:"−", b:-3, e:8 };
}
const sent = q => `${fmt(q.a)} ${q.op} ${br(q.b)}`;
const faceR = q => q.op === "+";
const moveR = q => (q.op === "+" ? 1 : -1) * Math.sign(q.b) > 0;
const oneSign = q => { const s = (q.op === "+" ? 1 : -1) * Math.sign(q.b); return `${fmt(q.a)} ${s > 0 ? "+" : MINUS} ${fmt(Math.abs(q.b))}`; };
function why(q){
  const face = faceR(q) ? "<b>+</b>: face right" : "<b>−</b>: turn around and face left";
  const walk = q.b > 0 ? "walk forwards" : "walk backwards";
  return `Start at ${eq(fmt(q.a))}. ${face}. ${eq(br(q.b))} is ${q.b > 0 ? "positive" : "negative"}: ${walk} ${eq(fmt(Math.abs(q.b)))}, which moves ${moveR(q) ? "right" : "left"}. So ${eq(sent(q))} is ${eq(oneSign(q))} ${eq("= " + fmt(q.e))}.`;
}

/* ---------------------------------------------------------- questions */
const base = (level, q, o) => Object.assign({ level, mv:q, model:!!LVL[level].model }, o);
function qCalc(level, used, force){
  const q = makeQ(level, used, force);
  return base(level, q, { q:"Work it out.", step:{ t:"num", cat:"ics-calc", fields:[{ lab:eq(sent(q) + " ="), ans:q.e, neg:true, big:true }], why:() => why(q) } });
}
function qWay(level, used){
  const q = makeQ(level, used, { bSign:-1 });
  const opts = [{ h:"→ Right", ok:moveR(q) }, { h:"← Left", ok:!moveR(q) }];
  return base(level, q, { wayOnly:true, q:`In ${eq(sent(q))}, the walker is at ${eq(fmt(q.a))}. Which way do they move for ${eq(br(q.b))}?`,
    step:{ t:"mc", two:true, cat:"ics-way", opts, why:() => `${faceR(q) ? "+ keeps them facing right" : "− turns them around to face left"}, and ${eq(br(q.b))} is negative, so they walk backwards: that moves ${moveR(q) ? "right" : "left"}.` } });
}
function qSame(level, used){
  let q = makeQ(level, used, { bSign:-1 }); for(let t = 0; q.a === 0 && t < 50; t++) q = makeQ(level, used, { bSign:-1 });
  const s = oneSign(q), b = fmt(Math.abs(q.b)), a = fmt(q.a);
  const all = [`${a} + ${b}`, `${a} ${MINUS} ${b}`, `${fmt(-q.a)} ${MINUS} ${b}`, `${fmt(-q.a)} + ${b}`];
  const opts = shuffle(all.map(h => ({ h:eq(h), ok:h === s })));
  return base(level, q, { model:false, q:`Which is the same as ${eq(sent(q))}?`,
    step:{ t:"mc", cat:"ics-same", opts, why:() => `${faceR(q) ? "Facing right" : "Facing left"} and walking backwards moves ${moveR(q) ? "right" : "left"} — the same as ${moveR(q) ? "adding" : "subtracting"} ${eq(b)}: ${eq(s)}.` } });
}
function qMissing(level, used){
  const q = makeQ(level, used, {}), which = Math.random() < .55 ? "b" : "a";
  const shown = which === "b" ? `${fmt(q.a)} ${q.op} (<b>?</b>) = ${fmt(q.e)}` : `<b>?</b> ${q.op} ${br(q.b)} = ${fmt(q.e)}`;
  const ans = which === "b" ? q.b : q.a;
  const w = which === "b"
    ? `From ${eq(fmt(q.a))} to ${eq(fmt(q.e))} is a move ${q.e > q.a ? "right" : "left"}. ${faceR(q) ? "Facing right" : "Facing left"}, that is walking ${(q.e > q.a) === faceR(q) ? "forwards" : "backwards"}, so the number is ${eq(fmt(q.b))}. Check: ${eq(sent(q) + " = " + fmt(q.e))}.`
    : `Undo the second move from ${eq(fmt(q.e))}: it went ${moveR(q) ? "right" : "left"} ${eq(fmt(Math.abs(q.b)))}, so the start was ${eq(fmt(q.a))}. Check: ${eq(sent(q) + " = " + fmt(q.e))}.`;
  /* the box takes the place of the ?, in one line of maths: −14 + ( [  ] ) = −20 */
  const [left, right] = shown.split("<b>?</b>").map(t => t.trim());
  return base(level, q, { model:false, q:"Find the missing number.", step:{ t:"num", cat:"ics-missing", fields:[{ lab:left ? eq(left) : "", unit:eq(right), ans, neg:true, big:true }], why:() => w } });
}
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];
const MK = {
  minusneg:{ h:"Treated − (−) as subtracting", d:q => `Two minus signs: − turns around to face left and the negative number walks backwards, which moves right. ${eq(sent(q))} is ${eq(oneSign(q))}.` },
  plusneg:{ h:"Treated + (−) as adding", d:q => `Facing right and walking backwards moves left. ${eq(sent(q))} is ${eq(oneSign(q))}.` },
  lost:{ h:"Lost the negative sign of the answer", d:() => "The walker ends up left of zero, so the answer is negative." },
  first:{ h:"Ignored the sign of the first number", d:q => `The start is ${eq(fmt(q.a))}, ${q.a < 0 ? "left" : "right"} of zero.` }
};
function qMistake(level, used){
  if(!used.mk || !used.mk.length) used.mk = shuffle(["minusneg", "plusneg", "lost", "first"]);
  const mk = used.mk.pop();
  let q, wrong;
  for(let t = 0; t < 400; t++){
    if(mk === "minusneg"){ q = makeQ(level, used, { op:"−", bSign:-1 }); wrong = q.a + q.b; }
    else if(mk === "plusneg"){ q = makeQ(level, used, { op:"+", bSign:-1 }); wrong = q.a - q.b; }
    else if(mk === "lost"){ q = makeQ(level, used, { bSign:-1 }); if(q.e >= 0) continue; wrong = -q.e; }
    else { q = makeQ(level, used, { bSign:-1 }); if(q.a >= 0) continue; wrong = q.op === "+" ? -q.a + q.b : -q.a - q.b; }
    wrong = r1(wrong);
    if(wrong !== q.e) break;
  }
  const name = pick(NAMES), others = shuffle(Object.keys(MK).filter(k => k !== mk)).slice(0, 2);
  const opts = shuffle([{ h:MK[mk].h, ok:true }].concat(others.map(k => ({ h:MK[k].h, ok:false })))).concat([{ h:`Nothing — ${fmt(wrong)} is right`, ok:false }]);
  return base(level, q, { model:false, q:`${name} worked out ${eq(sent(q))}:`, working:`${sent(q)} = ${fmt(wrong)}`, ask:"What went wrong?",
    step:{ t:"mc", cat:"ics-mistake", opts, why:() => `${MK[mk].d(q)} The answer is ${eq(fmt(q.e))}.` } });
}
/* stories: each one is a difference, so it is a subtraction of a negative */
const STORIES = [
  hi => { const a = R(2, 15), b = -R(2, 15); return { q:{ a, op:"−", b, e:a - b }, text:`At noon it was ${fmt(a)}°C. At midnight it was ${fmt(b)}°C. How many degrees warmer was noon?`, unit:"°C", lab:"Warmer by" }; },
  hi => { const a = R(3, 30), b = -R(4, 40); return { q:{ a, op:"−", b, e:a - b }, text:`A gull flies ${fmt(a)} m above the sea. A diver is at ${fmt(b)} m. How far above the diver is the gull?`, unit:"m", lab:"Distance" }; },
  hi => { const a = R(5, 40), b = -R(5, 60); return { q:{ a, op:"−", b, e:a - b }, text:`Jai has $${fmt(a)} in his account. Ruby's account is at $${fmt(b)} (she owes the bank). How much more does Jai have?`, unit:"", lab:"$" }; }
];
function qContext(level, used){
  if(!used.st || !used.st.length) used.st = shuffle([0, 1, 2]);
  const s = STORIES[used.st.pop()](level);
  return { level, mv:s.q, model:false, q:s.text, step:{ t:"num", cat:"ics-context", fields:[{ lab:s.lab + (s.lab === "$" ? "" : ":"), ans:s.q.e, neg:true, unit:s.unit }],
    why:() => `The difference is ${eq(`${fmt(s.q.a)} − ${br(s.q.b)}`)}. Subtracting a negative moves right: ${eq(`${fmt(s.q.a)} + ${fmt(-s.q.b)} = ${fmt(s.q.e)}`)}.` } };
}

const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"−10 to 10. Which way does the walker go? Then work it out with the walker on the line: <b>face</b>, then <b>walk</b>." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"−20 to 20, still with every number marked. Write it with one sign, and spot a mistake." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"−20 to 20. The walker is on an open number line — no marks to count." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"−50 to 50. No number line." },
  hot:{ name:"Extra Hot", ico:"\u{1F30B}", d:"−100 to 100 with halves and zero. No number line." }
};
const PAPERS = {
  sweet:  [qWay, qCalc, qWay, qCalc, qSame, qCalc, qWay, qCalc, qSame, qCalc],
  mild:   [qCalc, qWay, qSame, qCalc, qMistake, qCalc, qSame, qMissing, qCalc, qContext],
  medium: [qCalc, qSame, qCalc, qMistake, qMissing, qCalc, qContext, qCalc, qMissing, qCalc],
  spicy:  [qCalc, qCalc, qSame, qMistake, qCalc, qMissing, qContext, qCalc, qMissing, qCalc],
  hot:    [qCalc, qCalc, qMistake, qCalc, qMissing, qContext, qCalc, qMissing, qCalc, qCalc]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the model: face, then walk */
const stepsOf = it => it.wayOnly ? ["The first number", "Face"] : ["The first number", "Face", "Walk"];
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill } = ctx, q = it.mv, lv = LVL[it.level], ticks = lv.model === "ticks", settled = it.settled;
  const lo0 = Math.min(q.a, 0, q.e), hi0 = Math.max(q.a, 0, q.e), span = Math.max(1, hi0 - lo0);
  const lo = ticks ? Math.floor(lo0 - Math.max(2, span * .12)) : lo0 - span * .16, hi = ticks ? Math.ceil(hi0 + Math.max(2, span * .12)) : hi0 + span * .16;
  const x0 = 40, x1 = w - 40, X = v => x0 + (v - lo) * (x1 - x0) / (hi - lo), ppu = (x1 - x0) / (hi - lo);
  const fs = Math.max(15, Math.min(24, w / 34)), yL = h * .7;
  el("line", { x1:x0 - 14, y1:yL, x2:x1 + 14, y2:yL, stroke:C.line, "stroke-width":3 });
  el("polygon", { points:`${x0 - 22},${yL} ${x0 - 10},${yL - 7} ${x0 - 10},${yL + 7}`, fill:C.line });
  el("polygon", { points:`${x1 + 22},${yL} ${x1 + 10},${yL - 7} ${x1 + 10},${yL + 7}`, fill:C.line });
  const lastK = stepsOf(it).length - 1, hideE = !it.wayOnly && (settled || k >= lastK);
  if(ticks){
    const every = ppu < 18 ? 5 : ppu < 30 ? 2 : 1;
    for(let v = Math.ceil(lo); v <= Math.floor(hi); v++){
      const big = v % 5 === 0;
      el("line", { x1:X(v), y1:yL - (big ? 13 : 8), x2:X(v), y2:yL + (big ? 13 : 8), stroke:big ? C.line : C.tick, "stroke-width":big ? 2.4 : 1.6 });
      if(v % every === 0 && v !== 0 && v !== q.a && !(v === q.e && hideE)) txt(X(v), yL + 30, fmt(v), fs * .78, "#64748b", null, { class:"tk" });
    }
  }
  el("line", { x1:X(0), y1:yL - 16, x2:X(0), y2:yL + 16, stroke:C.line, "stroke-width":3 }); txt(X(0), yL + 34, "0", fs, C.line, null, { "font-weight":800 });
  /* the two moves are vectors: arrows stacked above the line */
  const vec = (from, to, y, col, lab, u) => {
    if(u <= 0) return;
    const xa = X(from), xb = xa + (X(to) - xa) * u;
    el("line", { x1:xa, y1:y, x2:xb, y2:y, stroke:col, "stroke-width":5, "stroke-linecap":"round" });
    if(u >= .999){
      const d = xb > xa ? 1 : -1;
      el("polygon", { points:`${xb + d * 4},${y} ${xb - d * 10},${y - 8} ${xb - d * 10},${y + 8}`, fill:col });
      if(lab){
        /* the label never sits under the walker: slide it clear along the line (or past the other side of them) */
        let px = (xa + xb) / 2; const py = y - fs * 1.05, hw = lab.length * fs * .86 * .3 + 14, wx = X(walkAt()), ww = iw / 2 + 6;
        if(Math.abs(px - wx) < hw + ww && py + fs * .6 > yL - 4 - ih){
          const dir = px <= wx ? -1 : 1; px = wx + dir * (hw + ww);
          if(px - hw < 4 || px + hw > w - 4) px = wx - dir * (hw + ww);
        }
        pill(px, py, lab, fs * .86, { color:col, stroke:col, sw:2 });
      }
    }
  };
  const ih = Math.min(h * .3, 96), iw = ih * .62;
  /* where the walker stands in this frame (the same sums as the drawing below) */
  const walkAt = () => { if(settled && !it.wayOnly) return q.e; if(k === 0) return q.a * t; if(k >= 2){ const u = k === 2 ? t : 1; return q.a + (q.e - q.a) * u; } return q.a; };
  const yA = yL - 34, yB = yL - 34 - fs * 2.6;
  vec(0, q.a, yA, C.a, fmt(q.a) + (q.a > 0 ? " forwards" : " backwards"), k === 0 ? t : 1);
  el("line", { x1:X(q.a), y1:yL - 16, x2:X(q.a), y2:yL + 16, stroke:C.a, "stroke-width":3 });
  txt(X(q.a), yL + (Math.abs(X(q.a) - X(0)) < fs * 1.8 ? 58 : 34), fmt(q.a), fs, C.a, null, { "font-weight":800 });
  /* walker: stands at 0, walks to a (facing right), turns to face, walks b */
  let pos = q.a * (k === 0 ? t : 1), src = SPR.right[0], flip = 1;
  const fr = Math.floor((performance.now() / 180)) % 2;
  if(k === 0){ src = t < 1 ? SPR.right[fr] : SPR.right[0]; }
  else if(k === 1){ if(faceR(q)) src = SPR.right[0]; else if(t < .5){ src = SPR.right[0]; flip = 1 - 2 * t; } else { src = SPR.left[0]; flip = 2 * t - 1; } }
  else if(k >= 2){ const u = k === 2 ? t : 1; pos = q.a + (q.e - q.a) * u; src = (faceR(q) ? SPR.right : SPR.left)[u < 1 ? fr : 0]; }
  if(settled && !it.wayOnly){ pos = q.e; src = (faceR(q) ? SPR.right : SPR.left)[0]; }
  if(k >= 1){
    const fl = faceR(q) ? "+ : face right →" : "− : turn around, face left ←";
    pill(w / 2, 34, fl, fs * .9, { color:C.face, stroke:C.face, sw:2, op:k === 1 ? Math.min(1, t * 2) : 1 });
  }
  if(k >= 2 || (settled && !it.wayOnly)){
    const u = settled ? 1 : k === 2 ? t : 1;
    vec(q.a, q.e, yB, C.b, `${q.op === "−" ? "− " : ""}${br(q.b)} ${q.b > 0 ? "forwards" : "backwards"}`, u);
  }
  const img = el("image", { href:src, x:-iw / 2, y:-ih, width:iw, height:ih, preserveAspectRatio:"xMidYMax meet" });
  img.setAttribute("transform", `translate(${X(pos)} ${yL - 4}) scale(${Math.max(.06, Math.abs(flip))} 1)`);
  // where it lands: "?" until settled
  if(!it.wayOnly){
    if(settled){ el("circle", { cx:X(q.e), cy:yL, r:9, fill:C.land }); txt(X(q.e), yL + (Math.abs(X(q.e) - X(0)) < fs * 1.8 ? 58 : 34), fmt(q.e), fs, C.land, null, { "font-weight":900 }); }
    else if(k >= lastK && t >= 1){ el("circle", { cx:X(q.e), cy:yL, r:9, fill:"#fff", stroke:C.land, "stroke-width":3 }); pill(X(q.e), yL + 36, "?", fs, { color:C.land, stroke:C.land, sw:2.4 }); }
  }
  el("circle", { cx:X(q.a), cy:yL, r:7, fill:C.a });
}

QuizFrame({
  tool:"integer-combined-signs-student-quiz", title:"Combined Signs", mastery:"integer-combined-signs", topic:"integers",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy", "hot"],
  levelSub:"Ten questions like <b>5 − (−3)</b>. <b>Face, then walk</b>: the sign in the middle sets which way you face (+ right, − turn around); the sign of the number sets the walk (positive forwards, negative backwards). On Sweet, Mild and Medium the walker beside each question is a model — press <b>Show me</b>.",
  buildPaper,
  cats:{ "ics-way":"Which way?", "ics-same":"Write it with one sign", "ics-calc":"Work it out", "ics-missing":"Missing numbers", "ics-mistake":"Spot the mistake", "ics-context":"In a story" },
  board:{
    show:it => !!it.mv && it.model && !!LVL[it.level].model,
    tag:it => LVL[it.level].model === "open" ? "Open number line" : "Face, then walk",
    steps:stepsOf, dur:(it, k) => k === 1 ? 900 : 1500, draw
  },
  hint:it => it.wayOnly ? "Face first (the sign in the middle), then walk (the sign of the number)" : null
});
})();
