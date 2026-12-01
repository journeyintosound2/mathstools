/* =====================================================================
   ADDING AND SUBTRACTING INTEGERS — STUDENT QUIZ (rebuilt 2026-12-01)
   On the shared quiz frame (/online-quizzes/shared/qframe.js), with the
   teaching tool's model: + moves right, − moves left, and a move that
   crosses zero is split — TO ZERO FIRST, THEN THE REST.

   The level is how much of the number line the student keeps:
     Sweet   −10 to 10, every whole number a tick. Click where a move lands;
             the model draws the start, the jump to zero, then the rest.
     Mild    −20 to 10, still ticks. Mistakes and a story join in.
     Medium  −100 to 50, an open line: start, zero and "?" — no ticks to count.
     Spicy   no line, halves.        Extra Hot  no line, tenths.
   The model never prints the answer: where a move lands is "?" until the
   question is settled. Same moves and mistakes as the worksheet generator.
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
const C = { start:"#2563eb", zero:"#ea580c", rest:"#7c3aed", land:"#15803d", line:"#334155", tick:"#94a3b8" };

const LVL = {
  sweet:{ min:-10, max:10, step:1, units:true, bMax:12, model:"ticks" },
  mild:{ min:-20, max:10, step:1, units:true, bMax:20, model:"ticks" },
  medium:{ min:-100, max:50, step:1, units:false, bMax:120, model:"open" },
  spicy:{ min:-100, max:50, step:.5, units:false, bMax:120, model:null },
  hot:{ min:-100, max:50, step:.1, units:false, bMax:120, model:null }
};
const crosses = (a, e) => a !== 0 && e !== 0 && (a > 0) !== (e > 0);
/* the worksheet generator's move maker */
function makeMove(level, used, force){
  const lv = LVL[level], sc = lv.step === 1 ? 1 : lv.step === .5 ? 2 : 10;
  const want = force === "cross" ? true : force === "same" ? false : force === "any" ? null : Math.random() < .8;
  for(let t = 0; t < 4000; t++){
    const a = r1(R(lv.min * sc, lv.max * sc) / sc);
    const op = force === "add" ? "+" : force === "sub" ? "−" : (Math.random() < .5 ? "+" : "−");
    const b = r1(R(sc, Math.min(lv.max - lv.min, lv.bMax) * sc) / sc);
    const e = r1(op === "+" ? a + b : a - b);
    if(e < lv.min || e > lv.max || a === 0 || e === 0) continue;
    const c = crosses(a, e);
    if(want !== null && c !== want) continue;
    if(c && (Math.abs(a) < (lv.step === 1 ? 2 : .5) || Math.abs(e) < (lv.step === 1 ? 2 : .5))) continue;
    if(lv.units && Math.max(a, e, 0) - Math.min(a, e, 0) > 24) continue;
    const key = a + op + b;
    if(used.has(key) && t < 3000) continue;
    if((used.has("s" + a) || used.has("e" + e)) && t < 1500) continue;
    used.add(key); used.add("s" + a); used.add("e" + e);
    return { a, op, b, e, cross:c };
  }
  return { a:5, op:"−", b:13, e:-8, cross:true };
}
const sent = q => `${fmt(q.a)} ${q.op} ${fmt(q.b)}`;
const dirWord = q => q.op === "+" ? "right" : "left";
/* the two steps through zero, in words: the reason in every key */
function why(q){
  if(!q.cross) return `From ${eq(fmt(q.a))}, ${q.op === "+" ? "adding" : "subtracting"} ${eq(fmt(q.b))} moves ${eq(fmt(q.b))} to the ${dirWord(q)}: ${eq(`${sent(q)} = ${fmt(q.e)}`)}.`;
  const rest = r1(q.b - Math.abs(q.a));
  return `From ${eq(fmt(q.a))}, move ${dirWord(q)}: ${eq(fmt(Math.abs(q.a)))} gets to zero, then ${eq(fmt(rest))} more lands on ${eq(fmt(q.e))}. So ${eq(`${sent(q)} = ${fmt(q.e)}`)}.`;
}

/* ---------------------------------------------------------- questions */
const field = (lab, ans, o) => Object.assign({ lab, ans, neg:true }, o || {});
function base(level, mv, o){ return Object.assign({ level, mv, model:!!LVL[level].model }, o || {}); }
function qCalc(level, used){
  const mv = makeMove(level, used);
  return base(level, mv, { q:"Work it out.", step:{ t:"num", cat:"int-calc", fields:[ field(eq(sent(mv) + " ="), mv.e, { big:true }) ], why:() => why(mv) } });
}
function qPick(level, used){
  const mv = makeMove(level, used);
  return base(level, mv, { pick:true, q:`Click the number line where ${eq(sent(mv))} lands.`,
    step:{ t:"pick", cat:"int-line", lab:"It lands on", ans:mv.e, fmt, why:() => why(mv) } });
}
function qZero(level, used){
  const mv = makeMove(level, used, "cross");
  const toZ = Math.abs(mv.a), rest = r1(mv.b - toZ);
  return base(level, mv, { show:eq(sent(mv)), q:`The first ${eq(fmt(toZ))} take you from ${eq(fmt(mv.a))} to zero. How much further do you go past zero?`,
    step:{ t:"num", cat:"int-zero", fields:[ field("Past zero:", rest, { neg:false }) ],
      why:() => `${eq(fmt(mv.b))} altogether, ${eq(fmt(toZ))} of them to reach zero: ${eq(`${fmt(mv.b)} − ${fmt(toZ)} = ${fmt(rest)}`)} more, so it lands on ${eq(fmt(mv.e))}.` } });
}
function qMissing(level, used){
  const mv = makeMove(level, used, "any"), which = Math.random() < .5 ? "b" : "a";
  const shown = which === "b" ? `${fmt(mv.a)} ${mv.op} ? = ${fmt(mv.e)}` : `? ${mv.op} ${fmt(mv.b)} = ${fmt(mv.e)}`;
  const ans = which === "b" ? mv.b : mv.a;
  const w = which === "b"
    ? `From ${eq(fmt(mv.a))} to ${eq(fmt(mv.e))} is a move of ${eq(fmt(mv.b))} to the ${dirWord(mv)}${mv.op === "+" ? "" : ", and subtracting moves left"}: the missing number is ${eq(fmt(mv.b))}.`
    : `Undo the move: ${mv.op === "+" ? "subtracting" : "adding"} ${eq(fmt(mv.b))} from ${eq(fmt(mv.e))} goes back to ${eq(fmt(mv.a))}. Check: ${eq(`${sent(mv)} = ${fmt(mv.e)}`)}.`;
  /* the box takes the place of the ?, in one line of maths: −49 + [  ] = −42 */
  const [left, right] = shown.split("?").map(t => t.trim());
  return base(level, mv, { model:false, q:"Find the missing number.", step:{ t:"num", cat:"int-missing", fields:[ field(left ? eq(left) : "", ans, { big:true, unit:eq(right) }) ], why:() => w } });
}
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];
const MK = {
  way:{ h:"Moved the wrong way", d:q => `${q.op === "+" ? "Adding moves right" : "Subtracting moves left"}.` },
  lost:{ h:"Lost the negative sign after crossing zero", d:() => "It went past zero, so it is negative." },
  kept:{ h:"Kept the sign of the start, but the move crossed zero", d:() => "Crossing zero changes the side." },
  count:{ h:"Counted the start as a hop", d:() => "Count the jumps, not the ticks." }
};
function qMistake(level, used){
  if(!used.mk || !used.mk.length) used.mk = shuffle(["way", "lost", "kept"].concat(LVL[level].units ? ["count"] : []));
  const mk = used.mk.pop();
  let mv, wrong;
  for(let t = 0; t < 300; t++){
    if(mk === "way"){ mv = makeMove(level, used, Math.random() < .5 ? "add" : "sub"); wrong = mv.op === "+" ? mv.a - mv.b : mv.a + mv.b; }
    else if(mk === "lost"){ mv = makeMove(level, used, "cross"); if(mv.e > 0) continue; wrong = -mv.e; }
    else if(mk === "kept"){ mv = makeMove(level, used, "cross"); wrong = -mv.e; }
    else { mv = makeMove(level, used, "any"); if(mv.b < 3) continue; wrong = mv.op === "+" ? mv.e - 1 : mv.e + 1; }
    if(r1(wrong) !== r1(mv.e) && r1(wrong) !== 0) break;
  }
  const name = pick(NAMES), others = shuffle(Object.keys(MK).filter(k => k !== mk && (k !== "count" || LVL[level].units))).slice(0, 2);
  const opts = shuffle([{ h:MK[mk].h, ok:true }].concat(others.map(k => ({ h:MK[k].h, ok:false })))).concat([{ h:`Nothing — ${fmt(wrong)} is right`, ok:false }]);
  return base(level, mv, { model:false, q:`${name} worked out ${eq(sent(mv))} like this:`, working:`${sent(mv)} = ${fmt(wrong)}`, ask:`What went wrong?`,
    step:{ t:"mc", cat:"int-mistake", opts, why:() => `${MK[mk].d(mv)} ${why(mv)}` } });
}
/* stories: every one is a move on a number line that goes below zero */
const STORIES = [
  { k:"temp", ok:mv => true, unit:"°C", text:mv => mv.op === "+" ? `At 6 am the temperature was ${fmt(mv.a)}°C. By noon it had risen ${fmt(mv.b)}°C. What was the temperature at noon?` : `At midday the temperature was ${fmt(mv.a)}°C. Overnight it fell ${fmt(mv.b)}°C. What was the temperature in the morning?` },
  { k:"dive", ok:mv => mv.a < 0 && mv.e < 0, unit:"m", text:mv => mv.op === "+" ? `A diver is at ${fmt(mv.a)} m (${fmt(-mv.a)} m below the surface). She swims up ${fmt(mv.b)} m. Where is she now?` : `A diver is at ${fmt(mv.a)} m. He swims down another ${fmt(mv.b)} m. Where is he now?` },
  { k:"lift", ok:mv => Number.isInteger(mv.a) && Number.isInteger(mv.b) && Math.abs(mv.a) <= 30 && Math.abs(mv.e) <= 30, unit:"", lab:"Floor", text:mv => `A lift is on floor ${fmt(mv.a)} (the ground floor is 0 and basements are negative). It goes ${mv.op === "+" ? "up" : "down"} ${fmt(mv.b)} floors. Which floor is it on now?` },
  { k:"money", ok:mv => Number.isInteger(mv.a * 10), unit:"", lab:"Balance ($)", text:mv => mv.op === "+" ? `Jai's bank balance is $${fmt(mv.a)} (he owes the bank). He pays in $${fmt(mv.b)}. What is his balance now?` : `Ruby's bank balance is $${fmt(mv.a)}. She spends $${fmt(mv.b)}. What is her balance now?` }
];
function qContext(level, used){
  const order = used.st && used.st.length ? used.st : (used.st = shuffle(STORIES.slice()));
  for(let t = 0; t < 400; t++){
    const st = order[t % order.length], mv = makeMove(level, used, "any");
    if(!st.ok(mv)) continue;
    if(st.k === "money" && mv.a > 0 && mv.op === "+") continue;
    order.splice(order.indexOf(st), 1);
    return base(level, mv, { model:false, q:st.text(mv), step:{ t:"num", cat:"int-context", fields:[ field(st.lab || "Answer:", mv.e, { unit:st.unit }) ], why:() => why(mv) } });
  }
  return qCalc(level, used);
}

const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"−10 to 10 with every whole number marked. Click where a move lands, and work out sums. The model shows the start, the jump to zero, then the rest." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"−20 to 10, still with every number marked. Spot a mistake and solve a story too." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"−100 to 50. The model is an open number line — the start, zero and a question mark, nothing to count." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"No number line, and halves." },
  hot:{ name:"Extra Hot", ico:"\u{1F30B}", d:"No number line, and tenths: −4.7 − 3.6." }
};
const PAPERS = {
  sweet:  [qPick, qCalc, qZero, qCalc, qPick, qCalc, qZero, qMissing, qCalc, qPick],
  mild:   [qCalc, qPick, qZero, qCalc, qMistake, qCalc, qMissing, qContext, qCalc, qPick],
  medium: [qCalc, qCalc, qZero, qMissing, qMistake, qCalc, qContext, qCalc, qMissing, qContext],
  spicy:  [qCalc, qCalc, qMissing, qMistake, qCalc, qContext, qCalc, qMissing, qCalc, qContext],
  hot:    [qCalc, qCalc, qMissing, qCalc, qMistake, qContext, qCalc, qMissing, qCalc, qContext]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the model: the number line */
function stepsOf(it){
  if(it.pick) return ["Start here"];
  return it.mv.cross ? ["The start", "To zero first", "Then the rest"] : ["The start", "The jump"];
}
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill } = ctx, mv = it.mv, lv = LVL[it.level], units = lv.model === "ticks";
  const settled = it.settled, s = it.step, lastK = it.pick ? 99 : stepsOf(it).length - 1;
  const lo0 = Math.min(mv.a, 0, mv.e), hi0 = Math.max(mv.a, 0, mv.e), span = Math.max(1, hi0 - lo0);
  let lo, hi;
  if(units){ lo = Math.floor(lo0 - Math.max(2, span * .12)); hi = Math.ceil(hi0 + Math.max(2, span * .12)); }
  else { lo = lo0 - span * .14; hi = hi0 + span * .14; }
  const padX = 40, x0 = padX, x1 = w - padX, X = v => x0 + (v - lo) * (x1 - x0) / (hi - lo);
  const fs = Math.max(15, Math.min(24, w / 34)), yL = h * .64;
  // the line
  el("line", { x1:x0 - 14, y1:yL, x2:x1 + 14, y2:yL, stroke:C.line, "stroke-width":3 });
  el("polygon", { points:`${x0 - 22},${yL} ${x0 - 10},${yL - 7} ${x0 - 10},${yL + 7}`, fill:C.line });
  el("polygon", { points:`${x1 + 22},${yL} ${x1 + 10},${yL - 7} ${x1 + 10},${yL + 7}`, fill:C.line });
  const ppu = (x1 - x0) / (hi - lo);
  const hits = [];
  if(units){
    const every = ppu < 18 ? 5 : ppu < 30 ? 2 : 1;
    for(let v = Math.ceil(lo); v <= Math.floor(hi); v++){
      const big = v % 5 === 0;
      el("line", { x1:X(v), y1:yL - (big ? 13 : 8), x2:X(v), y2:yL + (big ? 13 : 8), stroke:big ? C.line : C.tick, "stroke-width":big ? 2.4 : 1.6 });
      if(v % every === 0 && v !== 0 && v !== mv.a && !(v === mv.e && (settled || k >= lastK))) txt(X(v), yL + 30, fmt(v), fs * .78, "#64748b", null, { class:"tk" });
      if(it.pick && !s.last && !s.skipped) hits.push(v);
    }
  }
  const major = (v, col, lab, y) => { el("line", { x1:X(v), y1:yL - 16, x2:X(v), y2:yL + 16, stroke:col, "stroke-width":3 }); if(lab != null) txt(X(v), yL + (y || 34), lab, fs, col, null, { "font-weight":800 }); };
  major(0, C.line, "0");
  const close = Math.abs(X(mv.a) - X(0)) < fs * 1.8;
  major(mv.a, C.start, fmt(mv.a), close ? 58 : 34);
  // arcs: partial with t when animating
  const arc = (from, to, col, lab, u) => {
    if(u <= 0) return;
    const xa = X(from), xb = X(to), mid = (xa + xb) / 2, hh = Math.min(h * .36, Math.max(40, Math.abs(xb - xa) * .5));
    const y0 = yL - 18, d = `M${xa} ${y0} Q${mid} ${y0 - hh * 1.6} ${xb} ${y0}`;
    const p = el("path", { d, fill:"none", stroke:col, "stroke-width":4, "stroke-linecap":"round" });
    let len = 300; try{ len = p.getTotalLength(); }catch(e){}
    p.setAttribute("stroke-dasharray", `${len * u} ${len}`);
    if(u >= .999){
      const dir = xb > xa ? -1 : 1, ah = 11;
      el("polygon", { points:`${xb},${y0} ${xb + dir * ah * 1.2},${y0 - ah * 1.3} ${xb + dir * ah * 1.55},${y0 - ah * .05}`, fill:col });
      if(lab) pill(mid, y0 - hh * .8 - 6, lab, fs * .9, { color:col, stroke:col, sw:2 });
    }
  };
  const sg = mv.op === "+" ? "+" : MINUS;
  /* the rest of a move that crossed zero lands on the answer, so its size is "?" until settled:
     working it out (11 − 3) is the student's job. The given part to zero is printed. */
  const restLab = settled ? sg + fmt(r1(mv.b - Math.abs(mv.a))) : sg + "?";
  if(!it.pick){
    if(mv.cross){
      arc(mv.a, 0, C.zero, sg + fmt(Math.abs(mv.a)), k > 1 ? 1 : k === 1 ? t : 0);
      arc(0, mv.e, C.rest, restLab, k > 2 ? 1 : k === 2 ? t : 0);
    } else arc(mv.a, mv.e, C.rest, sg + fmt(mv.b), k > 1 ? 1 : k === 1 ? t : 0);
  }
  // where it lands: "?" until the question is settled
  const landShown = settled || (k >= lastK && (t >= 1 || k > lastK));
  if(settled && !it.pick){ major(mv.e, C.land, null); txt(X(mv.e), yL + 34, fmt(mv.e), fs, C.land, null, { "font-weight":900 }); el("circle", { cx:X(mv.e), cy:yL, r:9, fill:C.land }); }
  else if(landShown && !it.pick){ pill(X(mv.e), yL + 36, "?", fs, { color:C.land, stroke:C.land, sw:2.4 }); el("circle", { cx:X(mv.e), cy:yL, r:9, fill:"#fff", stroke:C.land, "stroke-width":3 }); }
  if(it.pick){
    if(s.val != null){
      const ok = s.marks ? s.marks[0] : null;
      el("circle", { cx:X(s.val), cy:yL, r:12, fill:"none", stroke:ok === false ? "#dc2626" : ok ? C.land : C.rest, "stroke-width":3.5 });
    }
    if(settled){
      const sg2 = mv.op === "+" ? "+" : MINUS;
      if(mv.cross){ arc(mv.a, 0, C.zero, sg2 + fmt(Math.abs(mv.a)), 1); arc(0, mv.e, C.rest, restLab, 1); }
      else arc(mv.a, mv.e, C.rest, sg2 + fmt(mv.b), 1);
      el("circle", { cx:X(mv.e), cy:yL, r:9, fill:C.land });
      txt(X(mv.e), yL + (Math.abs(X(mv.e) - X(0)) < fs * 1.8 ? 58 : 34), fmt(mv.e), fs, C.land, null, { "font-weight":900 });
    }
  }
  el("circle", { cx:X(mv.a), cy:yL, r:9, fill:C.start });
  /* click targets last, so they sit on top; a faint ring follows the pointer */
  if(hits.length){
    const ghost = el("circle", { cx:X(0), cy:yL, r:12, fill:"none", stroke:C.rest, "stroke-width":3, opacity:0, "pointer-events":"none" });
    hits.forEach(v => {
      const hit = el("rect", { x:X(v) - ppu / 2, y:yL - 70, width:ppu, height:120, fill:"transparent", class:"hit", role:"button", "aria-label":fmt(v) });
      hit.addEventListener("mouseenter", () => { ghost.setAttribute("cx", X(v)); ghost.setAttribute("opacity", .4); });
      hit.addEventListener("mouseleave", () => ghost.setAttribute("opacity", 0));
      hit.addEventListener("click", () => ctx.pick(v));
    });
  }
}

QuizFrame({
  tool:"integer-addition-student-quiz", title:"Adding and Subtracting Integers", mastery:"integer-addition", topic:"integers",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy", "hot"],
  levelSub:"Ten questions. <b>+</b> moves right and <b>−</b> moves left; a move that crosses zero goes <b>to zero first, then the rest</b>. On Sweet and Mild the number line on the right is a model — press <b>Show me</b>. It never tells you the answer.",
  buildPaper,
  cats:{ "int-line":"Where it lands on the line", "int-zero":"Through zero", "int-calc":"Work it out", "int-missing":"Missing numbers", "int-mistake":"Spot the mistake", "int-context":"In a story" },
  board:{
    show:it => !!it.mv && it.model && !!LVL[it.level].model,
    tag:it => LVL[it.level].model === "open" ? "Open number line" : "Number line",
    steps:stepsOf, dur:() => 1100, draw
  },
  hint:it => it.pick ? "Count the hops on the line: + goes right, − goes left" : null
});
})();
