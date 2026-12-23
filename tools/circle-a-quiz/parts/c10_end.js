/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.circlesAQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const frame = () => $("calcFrame");
  const api = () => { try{ const w = frame().contentWindow; return w && w.MMTCalc ? w.MMTCalc : null; } catch(e){ return null; } };
  function size(){
    const el = $("calc"), small = innerWidth <= 700;
    const h = Math.round(clamp((small ? innerHeight * .62 : innerHeight - 150), 360, 640));
    el.style.setProperty("--ch", h + "px");
    el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){
    if(!allowed) return;
    const b = $("calcPut"); if(b) b.disabled = !lastInput || lastInput.readOnly || !document.contains(lastInput);
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* the model's keys, pressed on this calculator */
  function play(keys){
    if(!allowed) return;
    if(!open) toggle(true);
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    set(lastInput, String(+v.toPrecision(10)));
    lastInput.focus({ preventScroll:true });
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("calcPut").addEventListener("mousedown", e => e.preventDefault());
    $("calcPut").addEventListener("click", putInAnswer);
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !$("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, play, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
/* the answers, by kind of question */
const CAT_NAMES = {
  "ch-part":"Name the part of a circle", "ch-half":"Half a chord", "ch-equal":"Equal chords", "ch-pyth":"Chord, radius and distance (Pythagoras’ theorem)", "ch-chain":"Equal chords, several steps",
  "ch-tan":"A tangent and its radius", "ch-ctx":"Circles in context", "ch-cen":"Find the centre", "ch-true":"Chords: always, sometimes or never?", "ch-mis":"Chords: spot the mistake",
  "ar-arc":"Which arc does the angle stand on?", "ar-cc":"Angle at the centre and at the circumference", "ar-ref":"The reflex angle at the centre", "ar-same":"Angles on the same arc", "ar-semi":"Angle in a semicircle",
  "ar-chain":"Angles on an arc, several steps", "ar-alg":"Angles on an arc, written with x", "ar-true":"Angles: always, sometimes or never?", "ar-mis":"Angles: spot the mistake",
  "cy-is":"Is it a cyclic quadrilateral?", "cy-opp":"Opposite angles of a cyclic quadrilateral", "cy-ext":"Exterior angle of a cyclic quadrilateral", "cy-cen":"A cyclic quadrilateral and the centre", "cy-test":"Are the four points on a circle?",
  "cy-chain":"Cyclic quadrilaterals, several steps", "cy-alg":"Cyclic quadrilaterals, written with x", "cy-true":"Cyclic: always, sometimes or never?", "cy-mis":"Cyclic: spot the mistake"
};
/* the reasons, by theorem */
const RCAT_NAMES = {
  "cr-perp":"Reason: perpendicular from the centre to a chord", "cr-equal":"Reason: equal chords", "cr-tan":"Reason: tangent ⊥ radius", "cr-cc":"Reason: angle at the centre is twice", "cr-same":"Reason: angles standing on the same arc",
  "cr-semi":"Reason: angle in a semicircle", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-cyce":"Reason: exterior angle, cyclic quadrilateral", "cr-gen":"Reason: triangles, turns and parallel lines", "cr-draw":"Choose the line to draw in"
};
const CATS = Object.keys(CAT_NAMES), RCATS = Object.keys(RCAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
/* the score out of ten is for the answers; every reason (and every line to draw in) is counted apart */
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {}, rcats = {}; let rs = 0, rt = 0;
  counted.forEach(it => it.steps.forEach(s => {
    const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++;
    if(s.t === "chain") s.rows.forEach((r, i) => { if(!r.r) return; const k = r.draw ? "cr-draw" : rcat(r.r), ok = !!(s.rfirst && s.rfirst[i]); rcats[k] = rcats[k] || [0, 0]; rcats[k][1]++; rt++; if(ok){ rcats[k][0]++; rs++; } });
  }));
  return { score, total, counted:counted.length, cats, rcats, rs, rt };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after && it.cat !== "ar-arc");
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b><small>answers</small></span>${s.rt ? `<span class="cS rs"><b>${s.rs} / ${s.rt}</b><small>reasons</small></span>` : ""}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const rP = s.rt ? s.rs / s.rt : null, aP = s.total ? s.score / s.total : 0;
  $("certTalk").textContent = rP == null ? "" : aP >= .8 && rP >= .8 ? "Your answers and your reasons are both strong." : aP - rP > .15 ? "Your answers are stronger than your reasons. Next time, say which fact you are using before you calculate." : rP - aP > .15 ? "You know which fact to use. Check the working more carefully next time." : "Look at the lists below to see what to practise next.";
  const col = (names, src, h) => { const k = Object.keys(names).filter(c => src[c]); return k.length ? `<div><h3>${h}</h3>${k.map(c => `<div class="cbL"><span>${names[c].replace(/^Reason: /, "").replace(/^./, m => m.toUpperCase())}</span><b class="${src[c][0] === src[c][1] ? "full" : ""}">${src[c][0]} / ${src[c][1]}</b></div>`).join("")}</div>` : ""; };
  $("certBreak").innerHTML = col(CAT_NAMES, s.cats, "Answers") + col(RCAT_NAMES, s.rcats, "Reasons");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(skipStep); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels.
     The answers and the reasons are separate skills, and reasons:n/t is the total for the reasons */
  const obj = (names, src) => Object.keys(names).filter(c => src[c]).map(c => ({ typeId:c, label:names[c], correct:src[c][0], total:src[c][1] }));
  const types = obj(CAT_NAMES, s.cats).concat(obj(RCAT_NAMES, s.rcats))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, s.rt ? `reasons:${s.rs}/${s.rt}` : null, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement-space",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": answers " + s.score + "/" + s.total + (s.rt ? ", reasons " + s.rs + "/" + s.rt : ""),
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
  chord:{ sweet:`Name the parts of a circle, halve a chord, equal chords, a tangent and its radius. One step each, and a reason from two choices. The model beside.`,
    mild:`Turned diagrams, a chord with Pythagoras’ theorem, two steps, find the centre, spot the mistake. A reason from three choices. The model beside.`,
    medium:`Isosceles triangles on equal chords, a polygon in a circle, water in a pipe, tangents, several steps. A reason from four choices. The model on request.`,
    spicy:`An arch, two parallel chords (two answers), a tangent and a chord, lengths that aren’t whole. Choose the line to draw in. The steps come only after you check.` },
  arc:{ sweet:`Which arc does the angle stand on? Click it. Then the angle at the centre, the same arc and the semicircle, one step each, with a reason from two choices. The model beside.`,
    mild:`Turned diagrams, crossed chords, a diameter, two radii, spot the mistake. One, two or three steps with a reason for each, from three choices. The model beside.`,
    medium:`The reflex angle, the centre outside the angle, a radius drawn in, several steps with a reason for each, from four choices. The model on request.`,
    spicy:`Angles written with x, parallel chords, a radius to draw in, working backwards, several theorems. The steps come only after you check.` },
  cyc:{ sweet:`Is it a cyclic quadrilateral? Opposite angles and the exterior angle, one or two steps, with a reason from two choices. The model beside.`,
    mild:`The centre as well, the exterior angle both ways, are the four points on a circle?, spot the mistake. A reason from three choices. The model beside.`,
    medium:`A diameter or equal sides in the quadrilateral, several steps, angles written with x. A reason from four choices. The model on request.`,
    spicy:`Angles written with x, three steps with different theorems, always, sometimes or never, mistakes that hide. The steps come only after you check.` },
  mix:{ sweet:`Chords, angles on an arc and cyclic quadrilaterals in turn, one or two steps, with a reason from two choices. The models beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The models beside.`,
    medium:`All three, with the diagrams that are easy to misread, and a reason from four choices. The models on request.`, spicy:`The hardest of all three. The steps come only after you check.` }
};
const SUB = { chord:"Ten questions on chords, the centre, and the tangent at a point.", arc:"Ten questions on angles at the centre and at the circumference.", cyc:"Ten questions on cyclic quadrilaterals.", mix:"Ten questions: chords, angles on an arc, and cyclic quadrilaterals." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} Most questions ask for <b>an answer and the reason for it</b>, and the two are marked separately, so you get two scores.${CFG.scope === "chord" ? "" : " “Angles standing on the same arc” is sometimes called “angles in the same segment”."}`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  /* at Spicy a question about a rule has no model to explain it; a figure keeps its steps for after checking */
  if(k === "spicy") Q.items.forEach(it => { if(it.after) it.mq = null; });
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
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: answers ${s.score}/${s.total}${s.rt ? `, reasons ${s.rs}/${s.rt}` : ""}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
window.__CAQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, RSN, RSS, A_RS, QCONF, USEIT, HINTS,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, RCAT_NAMES, pickOpt, slipsFor, gated,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
