
/* =====================================================================
   THE MODEL ON THE BOARD: load, step, two views
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
const lastStep = () => ST.length - 1;
const idxK = (k, from) => { for(let i = from || 1; i < ST.length; i++) if(ST[i].kind === k) return i; return -1; };
/* "answer": the step before the board shows an answer: a factor = 0, the answers, no answer, the square root, does it fit */
const ANSK = ["b1", "ans", "none", "root", "fit"];
function stopIndex(st){
  if(!st || st === "last") return lastStep();
  if(st === "answer"){ for(let i = 1; i < ST.length; i++) if(ANSK.includes(ST[i].kind)) return i - 1; return lastStep(); }
  if(st.startsWith("before:")){ for(const k of st.slice(7).split("|")){ const i = idxK(k); if(i >= 0) return i - 1; } return stopIndex("answer"); }
  if(st.startsWith("nth:")){ const [, k, n] = st.split(":"); let c = 0; for(let i = 1; i < ST.length; i++) if(ST[i].kind === k && ++c === +n) return i; return lastStep(); }
  const i = idxK(st); return i < 0 ? 1 : i;
}
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled) return lastStep();
  return clamp(stopIndex(MQ.stop), 0, lastStep());
}
/* the first step the model shows: 1 (step 0 is the tool's question card), or 0 when the model must stop before step 1 */
const loStep = () => Math.min(1, limitStep());
const graphLocked = it => !!(it && it.lockGraph && !it.settled);
function curView(it){
  if(!it) return "work";
  let v = it.view || "work";
  if(v === "graph" && graphLocked(it)) v = it.hasArea ? "area" : "work";
  if(v === "area" && !it.hasArea) v = "work";
  return v;
}
const TAGLINE = it => "The model";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.test = null;
  if(!it || !it.mq){ S.q = null; ST = []; WR = []; qKey++; return; }
  if(!it.R) it.R = derive(it.mq);
  S.q = it.mq; ST = it.R.ST; WR = it.R.WR; qKey++; S.set.tab = S.tab = it.mq.tab; S.door = it.door || "best"; VX = it.vx || "x";
  hintKey = "";
  S.step = clamp(it.mStep || 1, loStep(), limitStep()); S.pr = 1;
  $("viewTag").textContent = TAGLINE(it);
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx0 = 0;
  ST.forEach((s, i) => { if((!i && loStep()) || i > limitStep()) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}${i >= limitStep() && limitStep() < lastStep() ? " " + LOCK : ""}</span>`; mx0 = Math.max(mx0, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = Math.min(mx0, 120) + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const lock = k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : "";
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${lock}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  $("viewSw").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= loStep() && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
  const v = curView(MQ), lockG = graphLocked(MQ);
  $("vArea").hidden = !MQ.hasArea;
  [["vArea", "area"], ["vGraph", "graph"], ["vWork", "work"]].forEach(([id, k]) => { $(id).classList.toggle("on", v === k); $(id).setAttribute("aria-pressed", String(v === k)); });
  $("vGraph").classList.toggle("locked", lockG);
  $("vGraph").title = lockG ? "The graph would show where it meets the x-axis (the answers), so it opens once you've checked" : "Show the graph";
}
function renderBoard(){
  const v = curView(MQ);
  $("board").style.display = v === "graph" ? "" : "none";
  $("area").style.display = v === "area" ? "" : "none";
  $("workPane").hidden = v !== "work";
  if(v === "graph") drawPlane(); else if(v === "area") drawArea(); else renderWork();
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
  if(g){ $("board").textContent = ""; $("area").style.display = "none"; $("workPane").hidden = true; renderHint(); panelHead(); return; }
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
  if(S.step <= loStep()) return;
  S.pr = 1; startTw(-1);
}
let lockT = 0;
function setView(v){
  const it = MQ; if(!it || !it.mq) return;
  if(v === "graph" && graphLocked(it)){
    const n = $("lockNote"); n.hidden = false; n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake");
    clearTimeout(lockT); lockT = setTimeout(() => { n.hidden = true; }, 3200);
    return;
  }
  it.view = v; $("lockNote").hidden = true;
  paintModel();
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("vGraph").addEventListener("click", () => setView("graph"));
$("vArea").addEventListener("click", () => setView("area"));
$("vWork").addEventListener("click", () => setView("work"));
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = clamp(it.mStep0 || 1, loStep(), limitStep()); S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
