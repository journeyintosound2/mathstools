/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 240, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "sl-pairs":"Pairs that make an equation true", "sl-graph":"Where the lines cross", "sl-intercepts":"Where a line crosses an axis",
  "sl-howmany":"One, none or infinitely many", "sl-estimate":"Estimating, then exact", "sl-sub":"Substituting", "sl-subject":"Making a letter the subject",
  "sl-elim":"Adding or taking away", "sl-scale":"Multiplying first", "sl-receipts":"Receipts (bar models)", "sl-solve":"Solving the pair",
  "sl-other":"Finding the other letter", "sl-check":"Still true? (checking)", "sl-mistake":"Spot the mistake", "sl-k":"The missing number",
  "sl-write":"Writing the equations", "sl-story":"Word problems", "sl-meaning":"What the answer means", "sl-why":"Why it works" };
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? QZ.items.filter(x => x.settled) : QZ.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : QZ.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(QZ.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = QZ.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) QZ.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + QZ.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:QZ.levelKey,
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
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const PT2 = `<span class="lvTag path">Path</span>`;
const DESC = {
  graph:{ sweet:`${PT2} Pairs that make one equation true, a point on the line or not, a table for each equation, and the pair that works for both: click where the lines cross. Whole numbers. The model beside.`,
    mild:`${PT2} Where a line crosses the axes (the model draws the first, you do the second), click a point on one line but not the other, one solution, none or infinitely many from the picture. The model beside.`,
    medium:`${PT2} Negative numbers, how many solutions from the equations alone (gradients and intercepts), estimate a crossing between grid points. The model on request.`,
    spicy:`${PT2} Estimate, then find the crossing exactly (fractions), the missing number for no solution or infinitely many, a line through a given point. No model.` },
  sub:{ sweet:`${PT2} Both say what y is: which equation comes next, solve, put one into the other (in brackets), find the other letter, check a pair in both. Whole numbers. The model beside.`,
    mild:`${PT2} x = … into the other (brackets), the best first step, spot the bracket left out, solve. The model beside.`,
    medium:`${PT2} Negative answers, make a letter the subject first (typed, with a worked example), the sign of a negative bracket, solve. The model on request.`,
    spicy:`${PT2} Fraction answers, every letter cancels (no solution or infinitely many), find k, make the subject, solve. No model.` },
  elim:{ sweet:`${PT2} Receipts as a bar model, add or take away, the result of ① − ②, solve. Whole numbers. The model beside.`,
    mild:`${PT2} Multiply first: by what, and the equation it gives; solve, spot the side not multiplied, receipts. The model beside.`,
    medium:`${PT2} Multiply both, negative answers, parallel or the same line, taking away a negative, solve. The model on request.`,
    spicy:`${PT2} Fraction answers, why it works, the missing number, spot the mistake. No model.` },
  words:{ sweet:`${PT2} Two numbers, coins and ages: which pair of equations matches the story, solve it, does a pair fit both facts? The model beside.`,
    mild:`${PT2} Two plans that cost the same, a rectangle, tickets: the equations, solve, what the crossing point means. The model beside.`,
    medium:`${PT2} Write each fact as an equation (typed, with a worked example), solve, spot the wrong equation, what the point means. The model on request.`,
    spicy:`${PT2} Which plan is cheaper (beyond the crossing), write both equations, solve, spot the mistake. No model.` },
  mix:{ sweet:`${PT2} Two questions on graphs, three on substitution, three on elimination and two word problems. The model beside.`,
    mild:`${PT2} The same mix, a step harder. The model beside.`,
    medium:`${PT2} Negative answers, multiplying first, parallel lines, writing the equations. The model on request.`,
    spicy:`${PT2} The hardest of all four. No model.` }
};
const SUB = { graph:"Ten questions on solving simultaneous equations with graphs: the point on both lines.", sub:"Ten questions on solving simultaneous equations by substitution: put one into the other.",
  elim:"Ten questions on solving simultaneous equations by elimination: add or take away so a letter goes.", words:"Ten questions on simultaneous equations from words: two facts, two equations, one answer.",
  mix:"Ten questions on simultaneous equations: graphs, substitution, elimination and word problems." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question, with the graph and the working: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  QZ.levelKey = k; QZ.items = buildPaper(k); QZ.i = 0; MQ = null;
  if(k === "spicy") QZ.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(QZ.i > 0){ QZ.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(QZ.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:QZ.items.filter(x => x.settled).length, correct:QZ.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__TLQ__ = { S, QZ, CFG, FMT, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markEq2, readNum, readEq2, readExp2, sameLine,
  derive, makeQ1, okQ2, meet, at2, abc, eq2T, subPlan, elimPlan, substOf, combOf, modelNext, modelBack, limitStep, stopIndex, loadModel, revealIdx, paintModel, modelTag, setView, planeGeom,
  get ST(){ return ST; }, get WR(){ return WR; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
