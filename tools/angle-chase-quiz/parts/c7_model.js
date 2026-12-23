/* =====================================================================
   THE MODEL ON THE BOARD: the teaching tool's engine for the question's
   figure. Before checking, each step shows WHERE to look (the half turn,
   the slide, the angles a fact connects) and asks a question; the value
   reads "?" and the reason isn't named. After checking, the tool's own
   words, the values and the reasons are there. The steps that need the
   class (a vote, an arm to drag) aren't part of the model.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && it.after);
/* the figure is always there, large. At Medium its steps are on request; at Spicy they come only after checking */
const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* the steps that ask the class (a vote, an arm to drag) aren't part of the model. A first step shows the figure alone */
const DROPS = new Set(["pred", "pick", "can", "drag", "tilt"]);
function dropSteps(){
  const st = E.ST, keep = st.filter(s => !DROPS.has(s.id));
  if(MQ.mq.tab !== 6) keep.splice(1, 0, { id:"fig", t:"The figure", tip:MQ.steps[0].t === "chain" ? "Look at what is marked. What do we want to find?" : "Look at what is marked.", w:[], dur:500 });
  if(MQ.R && MQ.R.chain && !MQ.R.chain.length){ const i = keep.findIndex(s => s.id === "chain"); if(i > 0) keep.splice(i, 1); }
  if(MQ.only) for(let i = keep.length - 1; i > 0; i--) if(!MQ.only.includes(keep[i].id)) keep.splice(i, 1);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
/* before checking, a step asks where to look; after it, the tool's own words */
const LOCKED = {
  corner:R => R.kind === "find" ? ["Find the corner", `The middle letter of ∠${R.nm} is the corner. Then follow the two arms.`] : ["Find the corner", "The corner’s letter goes in the middle of the name. Then a letter from each arm."],
  turn:(R, L) => ["Turn through them all", `Start at O${L[0]} and turn through every marked angle. How far is that altogether?`],
  half:R => ["Half a turn", `Give the ${R.val}° angle half a turn about the point where the lines cross. Where does it land?`],
  where:() => ["Where are they?", "Between the two lines, or not? On the same side of the transversal, or on opposite sides?"],
  chain:() => ["The working", "The numbers show the order the angles were found in. Which fact gives each one?"],
  par:() => ["The marks", "Look for arrowheads on the two lines. What do they tell us?"],
  move:R => R.pair === "alt" ? ["Half a turn", `Turn the ${R.g}° angle half a turn about M, the point halfway between the crossings. Where does it land?`] : ["Slide it along", `Slide the ${R.g}° angle along to the other crossing. Where does it land?`]
};
function patchSteps(it){
  const locked = !it.settled, R = it.R;
  E.ST.forEach(s => {
    if(!locked && lastStepM() <= 1 && s.id !== "card"){ s.t = "The figure"; s.tip = "Compare it with the explanation."; return; }
    if(!locked){ if(s.id === "given") s.t = "What we know"; if(it.aux && s.id === "given") s.tip = `${R.words}`; return; }
    if(it.stepT && it.stepT[s.id]){ [s.t, s.tip] = it.stepT[s.id]; return; }
    const m = /^s(\d+)$/.exec(s.id);
    if(m && R.chain){ const c = R.chain[+m[1]]; s.t = `Find ${c.name}`; s.tip = hintFor(c); return; }
    if(s.id === "given"){ s.t = "What we know"; s.tip = it.steps[0].efirst !== undefined && R.eqn ? "The angles are written with x. How are the two marked angles related?" : it.steps[0].t === "chain" ? "Look at what is marked. What do we want to find?" : "Look at what is marked."; return; }
    if(LOCKED[s.id]) [s.t, s.tip] = LOCKED[s.id](R, R.L || []);
  });
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = AC;
  const S = E.S;
  Object.assign(S.set, MODELSET);
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, TRANSIENT, { votes:{}, aux:it.aux });
  E.buildSteps(); dropSteps(); patchSteps(it); if(E.reset) E.reset();
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard(); paintTap();
}
let hintKey = "", revKey = "";
const LOCK = () => `<span class="lock">${MQ && MQ.steps[0].t === "chain" ? "Check your answer to see the values and the reasons." : "Check your answer to see the steps."}</span>`;
const tipText = s => itXt(s.tip);
/* x and y in the step words are italic */
const itXt = s => String(s || "").replace(/(^|[^A-Za-z&;#<\/"=-])([xyr])(?![A-Za-z;>"=])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xy])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${itXt(s.t)}</b> ${tipText(s) || ""}${i >= lim && MQ && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK() : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  /* a taller hint takes room from the board: size the board again */
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
/* is there a step to look at before checking? */
const hasHelp = it => { const a = E && E.IDX[Array.isArray(it.stop) ? it.stop[0] : it.stop]; return a != null && a > startIdx(it) || !!it.stepT; };
const HINT_FIG = () => lastStepM() <= 1 ? "Use the angles, not your eyes." : !hasHelp(MQ) ? "After you check, the steps are here to look through." : Q.levelKey === "spicy" ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.";
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), fig = has && figOnly(MQ);
  const none = has && (lastStepM() <= 1 || (!MQ.settled && limitStep() <= startIdx(MQ) && (!fig || !hasHelp(MQ) || MQ.stop === MQ.start)));
  $("stepBox").style.visibility = has && !none && !(fig && Q.levelKey === "spicy") ? "" : "hidden";
  if(!has) return;
  $("mBack").style.visibility = fig ? "hidden" : "";
  if(fig){ $("stepCap").innerHTML = "Stuck?"; $("mNext").disabled = false; $("mNext").innerHTML = "Show me &#9656;"; $("mNext").title = "Ask for the model (recorded)"; return; }
  const n = MQ.settled ? lastStepM() : Math.max(limitStep(), 1), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? itXt(st.t) : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && !MQ.settled && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the values and the reasons" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("work").classList.remove("picInModel"); $("tapLayer").innerHTML = ""; return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); $("tapLayer").innerHTML = ""; renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  /* at Medium the first press asks for the model, and that is recorded */
  if(figOnly(MQ)){ if(Q.levelKey !== "medium") return; MQ.modelOpen = true; MQ.modelUsed = true; hintKey = ""; feedback(MQ); }
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* ---------- angles to click on the board: the same as the ones on the card ---------- */
function paintTap(){
  const it = MQ, lay = $("tapLayer"), s = it && it.steps[0];
  if(!it || !it.tapG || it.settled || !E || MS.tw){ if(lay.innerHTML){ lay.innerHTML = ""; lay.dataset.sig = ""; } return; }
  lay.setAttribute("viewBox", `0 0 ${E.G.W} ${E.G.H}`);
  let h = ""; try{ E.G.e = 1; E.sceneAt(MS.step); h = tapSVG(it.tapG(E), s.sel, E.G.u); } catch(e){ if(window.__ACQ_DEBUG__) console.error(e); }
  if(lay.dataset.sig !== h || !lay.innerHTML){ lay.innerHTML = h; lay.dataset.sig = h; }
}
