/* =====================================================================
   THE CALCULATOR — a switch in the top bar; √ and x²; a Statistics mode
   (type the data: n, Σx, the mean, σx and sx, each can be put in the
   answer box); "Put in answer" copies the result into the box
   ===================================================================== */
const CALC_KEY = "mmt.dataCQuiz.calc";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUPN = n => String(n).replace("-", "⁻").replace(/\d/g, d => SUPS[+d]);
/* the calculator: the site's MMT-100AU, docked (tools/quiz-frame/calc/); its Statistics results can be tapped */
/*@DOCK@*/
const Calc = MMT_DOCK({
  key:CALC_KEY, input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
  put:(b, t) => { const it = cur(); if(!it) return false; b.value = t; it.steps[0].vals[+b.dataset.v] = t; },
  stats:true, statPut:() => { Q.statUsed = true; }
});

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = {
  "dc-cen":"Census or sample?", "dc-pop":"Population and sample", "dc-pc":"The percentage in a sample", "dc-scale":"From the sample to the town", "dc-close":"How close was the sample?",
  "dc-meth":"Ways of choosing a sample", "dc-fair":"Fair or biased?", "dc-sys":"Systematic samples", "dc-strat":"Stratified samples", "dc-size":"Sample size", "dc-width":"The middle 90",
  "dc-bias":"A biased sample against the town", "dc-dir":"Which way will it be biased?", "dc-bigger":"Does a bigger sample fix bias?", "dc-best":"The best way to choose", "dc-mis":"Spot the mistake (sampling)",
  "dc-word":"What's wrong with the question?", "dc-words":"Words that push", "dc-wpc":"How much the words changed", "dc-fairq":"The fairest question", "dc-nr":"Who didn't answer?", "dc-nrb":"Who didn't answer: the limits",
  "dc-check":"The report checklist", "dc-flaw":"A report's biggest problem", "dc-head":"A fairer headline", "dc-headn":"Headlines and numbers", "dc-axis":"A scale that doesn't start at 0",
  "dc-pict":"Picture graphs", "dc-dec":"Deciding with data", "dc-rmis":"Spot the mistake (reports)"
};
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
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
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
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"statistics-probability",
    level:L0.name, levelKey:Q.levelKey,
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
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  sam:{ sweet:`Census or sample, the population, the percentage in a sample, which way of choosing, fair or biased, every kth on a list, which sample size wobbles least, a biased sample against the town. The model beside.`,
    mild:`Reasons for a census or a sample, the sample, from the sample to the town, all five ways of choosing, a stratified share, which dot plot is which, how far off a biased sample is. The model beside.`,
    medium:`Which situation needs a census, the population and the sample in a sentence, every group's share, the middle 90, which way a biased sample goes and why, the best way to choose, spot the mistake. The model on request.`,
    spicy:`Year groups' shares that add up, a list with a pattern, how many people halve the spread, bias from a poll, spot the mistake. No model.` },
  rep:{ sweet:`Is the question fair, the words that push, the percentage of the replies, a report against the checklist, a picture graph and a scale that starts high, a headline, the expected cost of a decision. The model beside.`,
    mild:`What's wrong with a question, how much the words changed the answers, who didn't answer, a report's biggest problem, a fairer headline, crashes for every 1,000 cars, the fairest question. The model beside.`,
    medium:`Two questions in one and missing choices, the limits when people don't reply, graphs with new numbers, an insurer's expected cost, spot the mistake. The model on request.`,
    spicy:`The lowest and highest possible answers, how big a graph makes a change look and how big it really is, a recall from a sample, the safest road, a headline and a sample's margin. No model.` },
  mix:{ sweet:`Samples and sampling, surveys and reports: five of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`Both, with more judging and new numbers. The models on request.`, spicy:`The hardest of both. No model.` }
};
const SUB = { sam:"Ten questions on samples: census or sample, the population, ways of choosing, sample size and bias.", rep:"Ten questions on surveys and reports: the words of a question, who didn't answer, misleading reports and graphs, and decisions made with data.", mix:"Ten questions on samples, surveys and reports." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Everything in the quiz is made up.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag path">Path</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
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
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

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
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__DQC__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PC, rd, startIdx,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
