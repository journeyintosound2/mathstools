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
const CAT_NAMES = { "zp-product":"A product is 0", "zp-factor":"Factorising (monic)", "zp-solve":"Factorise, then solve", "zp-zero":"Make one side 0 first",
  "zp-mistake":"Spot the mistake", "zp-word":"Word problems: does it fit?", "zp-back":"Working backwards",
  "nm-product":"A product is 0 (a number in front of x)", "nm-first":"The first move", "nm-split":"a × c and the two numbers", "nm-factor":"Factorising (non-monic)",
  "nm-solve":"Solving non-monic quadratics", "nm-zero":"Make one side 0, then solve", "nm-mistake":"Spot the mistake (non-monic)", "nm-back":"Working backwards (non-monic)",
  "cm-test":"The quick test b² − 4ac", "cm-method":"Choosing a method", "cm-factor":"Solving by factorising", "cm-formula":"The quadratic formula", "cm-square":"Completing the square",
  "cm-none":"No answer", "cm-choose":"Solving with a method of your choice", "cm-form":"Formulas and stories", "cm-reduce":"Reducible to a quadratic", "cm-mistake":"Spot the mistake in the formula" };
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
  zp:{ sweet:`${PT2} A product is 0 only if a factor is 0: solve (x − 2)(x − 5) = 0, x(x − 4) = 0 and (x − 3)² = 0, is this an answer, read the answers off the graph, two numbers that multiply and add. The model beside.`,
    mild:`${PT2} Factorise x² + bx + c, then solve; make one side 0 first; x² − 9 = 0 and x² = 5x; the first move; spot the mistake (÷ x, and "= 8"). The model beside.`,
    medium:`${PT2} = a number that isn't 0, negative answers, word problems (does the answer fit?), factorising with negatives. The model on request.`,
    spicy:`${PT2} Write an equation from its answers, the c for one answer, harder equations and stories. No model.` },
  nm:{ sweet:`${PT2} A number in front of x: (2x − 3)(x + 4) = 0 has a fraction answer, 3x(x − 5) = 0, divide every term first, a × c and the two numbers. The model beside.`,
    mild:`${PT2} Factorise ax² + bx + c, solve, × (−1) when x² is negative, x² terms only, spot the mistake. The model beside.`,
    medium:`${PT2} Make one side 0 first, factorise fully (the common factor too), negatives, fraction answers. The model on request.`,
    spicy:`${PT2} Write an equation from its answers (fractions), harder rearranging, factorise fully. No model.` },
  cm:{ sweet:`${PT2} The quick test b² − 4ac, how many answers, which method is quickest, solve by factorising and with the formula. The model beside.`,
    mild:`${PT2} a, b and c, the formula with exact surds and to 2 decimal places, completing the square, one answer and no answer. The model beside.`,
    medium:`${PT2} a ≠ 1 with the formula, a ball thrown up and a path round a lawn, equations reducible to quadratics, your choice of method. The model on request.`,
    spicy:`${PT2} The k for one answer, spot the mistake in the formula, harder formulas, stories and quartics. No model.` },
  mix:{ sweet:`${PT2} Four on the zero product, three non-monic, three choosing a method. The model beside.`,
    mild:`${PT2} The same mix, a step harder: factorising, × (−1), the formula and surds. The model beside.`,
    medium:`${PT2} = a number, stories, factorise fully, a ≠ 1 with the formula. The model on request.`,
    spicy:`${PT2} The hardest of all three. No model.` }
};
const SUB = { zp:"Ten questions on the zero product and monic quadratics: a product is 0 only if a factor is 0.", nm:"Ten questions on non-monic quadratics: a number in front of x², and fraction answers.",
  cm:"Ten questions on choosing a method: factorise, complete the square, the formula, and the quick test b² − 4ac.", mix:"Ten questions mixing all three: the zero product, non-monic, and choosing a method." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: the area model, the graph and the working. Press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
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
window.__ZPQ__ = { S, QZ, CFG, FMT, LEVELS, ORDER, PLANS, MIXS, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markSet, markPr, markFx, markEqf, markAbc, readNum, readSet, readPoly, prettySet, prettyPoly,
  derive, makeQ, ansOf, formulaAns, factorOf, modelNext, modelBack, limitStep, loStep, stopIndex, loadModel, paintModel, modelTag, setView, planeGeom, NONE_V, curView,
  get VX(){ return VX; },
  get ST(){ return ST; }, get WR(){ return WR; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
