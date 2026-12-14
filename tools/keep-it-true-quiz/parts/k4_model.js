
/* =====================================================================
   THE MODEL ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
/* a line that shows the answer: x = 5, 5 = x, or a statement with no x left */
const showsAns = e => (isX1(e.L) && isNumS(e.R)) || (isNumS(e.L) && isX1(e.R)) || (lin(e.L).a.n === 0 && lin(e.R).a.n === 0);
/* a formula: the subject on its own on one side, nowhere on the other */
const showsSubj = (e, s) => lsolved(e, s) || (e.R.t === "v" && e.R.s === s && !lhas(e.L, s));
function revealMove(){
  const L = LINES(), lit = S.q && S.q.tab === 5;
  for(let j = 1; j < L.length; j++) if(lit ? showsSubj(L[j], S.q.s) : showsAns(L[j])) return j - 1;
  return L.length - 2;
}
const beforeMove = j => { const a = IDX["lcd" + j], b = IDX["m" + j]; return (a != null ? a : b != null ? b : lastStep() + 1) - 1; };
function stopIndex(st){
  if(st === "ans") return beforeMove(revealMove());
  if(st === "first"){
    const j = revealMove(), k = MOVES().findIndex(m => !isRewrite(m));
    if(k < 0 || k >= j) return beforeMove(j);
    return Math.min(IDX["m" + k], beforeMove(j));
  }
  if(st === "eqline"){ const id = ["eq", "tidy", "sub", "see", "dnl"].find(s => IDX[s] != null); return Math.min(IDX[id], beforeMove(revealMove())); }
  if(st && st.before != null) return beforeMove(st.before);
  if(st && st.beforeLcd){ const id = ST.find(s => /^lcd/.test(s.id)); return id ? IDX[id.id] - 1 : 1; }
  if(typeof st === "string" && IDX[st] != null) return IDX[st];
  return 1;
}
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  return clamp(stopIndex(MQ.stop), 1, lastStep());
}
const VIEW = mq => mq.tab === 5 ? (mq.env && S.set.twin ? "Numbers and letters" : "Change the subject") : mq.tab === 4 ? "The inequality" : mq.tab === 3 ? (mq.kind === "words" ? "The bar model" : "The formula") : S.set.dnl && BR >= 0 ? "The double number line" : mq.tab === 2 ? "Clear the fractions" : "The working";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; S.P = null; ST = []; IDX = {}; return; }
  S.set.tab = it.mq.tab;
  S.set.dnl = it.mq.tab === 1 && QZ.levelKey === "sweet";
  S.set.twin = window.innerWidth >= 600;          /* numbers beside letters needs the width: on a phone the letters alone */
  S.q = it.mq; S.R = derive(it.mq); S.ch = {}; S.P = S.R.plan; qKey++;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = VIEW(it.mq);
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx0 = 0;
  ST.forEach((s, i) => { if(!i || i > limitStep()) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}${i >= limitStep() && limitStep() < lastStep() ? " " + LOCK : ""}</span>`; mx0 = Math.max(mx0, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx0 + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ;
  const none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  renderBoard(); renderHint(); panelHead();
  it.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1700 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

