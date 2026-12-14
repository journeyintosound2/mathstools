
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
const CAT_NAMES = { "kt-solve":"Solving equations", "kt-frac":"Solving with fractions", "kt-move":"What was done to both sides", "kt-next":"Writing the next line",
  "kt-lcd":"The lowest common denominator", "kt-check":"Still true? (substituting)", "kt-always":"How many answers", "kt-mistake":"Spot the mistake", "kt-paths":"Many paths, one answer",
  "kt-back":"Working backwards", "kt-write":"Writing the equation from words", "kt-story":"Word problems", "kt-formula":"Formulas",
  "iq-solve":"Solving inequalities", "iq-flip":"Turning the sign round", "iq-test":"Testing a number", "iq-which":"Which numbers work", "iq-graph":"Number lines",
  "iq-whole":"The largest or smallest whole number", "iq-mistake":"Spot the mistake (inequalities)", "iq-paths":"Two ways (inequalities)",
  "cs-move":"The first move", "cs-twin":"With numbers, with letters", "cs-solve":"Changing the subject", "cs-next":"The next line (formulas)", "cs-use":"Formula first, then numbers",
  "cs-check":"Checking a formula with numbers", "cs-mistake":"Spot the mistake (formulas)" };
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
const CT = `<span class="lvTag">Core</span>`, PT = `<span class="lvTag path">Path</span>`;
const DESC = {
  moves:{ sweet:`${CT} What was done to both sides, the next line in boxes, two-step equations, brackets and x on both sides, put a number in to check, spot the mistake. Whole-number answers. The model beside, starting on the double number line.`,
    mild:`${CT} Type the move, the next line after expanding, brackets with x on both sides, how many answers (one, every number or none), check a number, spot the mistake, the missing number. The model beside.`,
    medium:`${CT} Negative answers, type the next line in full, the move for brackets on both sides, how many answers, spot the mistake, two different ways to the same answer, the missing number. The model on request.`,
    spicy:`${PT} Fraction answers, long working, type the next line, spot the mistake, who is right, k so it is true for every number. No model.` },
  fractions:{ sweet:`${CT} x over a number and one fraction: the lowest common denominator, the line after multiplying every term, solve, check a number, spot the mistake. The model beside.`,
    mild:`${CT} A fraction each side, one fraction with a number term, type the move, spot the mistake, two different ways. The model beside.`,
    medium:`${PT} Two fractions: the LCD, the line after × the LCD (brackets kept), solve, spot the mistake, the missing number, type the next line. The model on request.`,
    spicy:`${PT} Two fractions with a minus, three fractions, type the next line, spot the mistake, who is right, the missing number. No model.` },
  words:{ sweet:`${CT} Which equation matches the story, solve a story (think of a number, numbers in a row, ages, a gym fee), substitute into a formula and solve. The model beside.`,
    mild:`${CT} Sharing, brackets in the story, perimeters, P = 2(l + w), the area of a trapezium. The model beside.`,
    medium:`${CT} Tickets, two hire plans that cost the same, F = 1.8C + 32 in decimals, s = ½(u + v)t. The model on request.`,
    spicy:`${CT} Two plans, tickets, the interest rate in I = PRN as a percentage, C = 5(F − 32)/9. No model.` },
  ineq:{ sweet:`${PT} Read a number line, solve and graph (no sign to turn), test a number, show it on a number line, the largest whole number, and a first look at dividing by a negative. The model beside.`,
    mild:`${PT} Dividing by a negative turns the sign round: does it turn or not, solve, which number doesn't work, draw it on a number line, test the boundary, spot the kept sign. The model beside.`,
    medium:`${PT} x on both sides, negative brackets, fractions, spot the mistake, two ways (one turns the sign, one doesn't), the smallest whole number. The model on request.`,
    spicy:`${PT} Fractions, x on both sides with a negative, fraction answers, spot the mistake, who is right, draw it. No model.` },
  subject:{ sweet:`${PT} One or two moves (C = 2πr, v = u + at): the first move, the same formula with numbers and with letters, type the new formula, use it, check one with numbers. The model beside.`,
    mild:`${PT} Fractions (s = d/t, I = V/R, the mean): the first move, the next line, type the formula, use it, spot the mistake, check one with numbers. The model beside.`,
    medium:`${PT} Squares and square roots (A = πr², E = ½mv², Pythagoras), the subject twice (factorise), spot the mistake, formula first. The model on request.`,
    spicy:`${PT} Square roots, the subject in two places, spot the mistake, check a formula, formula first. No model.` },
  mix:{ sweet:`Two questions from each page: choosing the moves, clearing fractions, words and formulas, inequalities and changing the subject. The model beside.`,
    mild:`The same mix, a step harder. The model beside.`,
    medium:`Negative answers, two fractions, harder stories, turning the sign round, squares and square roots. The model on request.`,
    spicy:`The hardest of all five. No model.` }
};
const SUB = { moves:"Ten questions on solving equations: the same move on both sides keeps it true.", fractions:"Ten questions on equations with fractions: multiply every term by the lowest common denominator.",
  words:"Ten questions on equations from words and formulas.", ineq:"Ten questions on inequalities: the same moves keep it true, and multiplying or dividing by a negative turns the sign round.",
  subject:"Ten questions on changing the subject of a formula: undo what was done to the letter, last thing first.",
  mix:"Ten questions on solving equations and inequalities: moves, fractions, words and formulas, inequalities, changing the subject." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. ${CFG.scope === "subject" ? `Type a formula like <b>(v − u)/a</b>.` : `Type a fraction like <b>7/2</b>.`}`;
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
window.__KITQ__ = { S, QZ, CFG, fmt, FMT, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markEq, markMove, readNum, readLin, readEq,
  derive, makeQ, okQ, qText, pathOf, solveSet, valAt, eqT, eqH, modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, slipsOf, wrongLines,
  lT, lH, parseLit, readLitAns, markLit, markSgn, markNl, makeLit, litDerive, litMisAll, FLIPR, nlPic,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
