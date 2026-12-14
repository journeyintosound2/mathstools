
/* =====================================================================
   THE MODEL ON THE BOARD: load, step, two views
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
const lastStep = () => ST.length - 1;
const idxK = (k, from) => { for(let i = from || 1; i < ST.length; i++) if(ST[i].kind === k) return i; return -1; };
/* the step that first shows a letter's value: the last move before "Find", else the step that made the one-letter line */
function revealIdx(){
  const f = idxK("find"); if(f < 0) return lastStep();
  for(let i = f - 1; i >= 1; i--){ const k = ST[i].kind; if(k === "move") return i; if(k === "subst" || k === "comb" || k === "special") return i; }
  return f;
}
function stopIndex(st){
  if(!st || st === "last") return lastStep();
  if(st === "reveal") return revealIdx() - 1;
  if(st === "method"){ const i = ST.findIndex((s, j) => j > 0 && ["method", "subj", "subst", "scale", "comb"].includes(s.kind)); const r = revealIdx() - 1; return i < 0 ? r : Math.min(i, r); }
  if(st.startsWith("before:")){ const i = idxK(st.slice(7)); return i < 0 ? lastStep() : i - 1; }
  if(st.startsWith("nth:")){ const [, k, n] = st.split(":"); let c = 0; for(let i = 1; i < ST.length; i++) if(ST[i].kind === k && ++c === +n) return i; return lastStep(); }
  const i = idxK(st); return i < 0 ? 1 : i;
}
/* a worked example on other numbers shows all of the steps it was chosen for, even before checking */
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled && !MQ.example) return lastStep();
  return clamp(stopIndex(MQ.stop), 1, lastStep());
}
const graphLocked = it => !!(it && it.lockGraph && !it.settled);
function curView(it){ return !it ? "work" : it.view === "graph" && graphLocked(it) ? "work" : it.view || "work"; }
const TAGLINE = it => it.example ? "A worked example (other numbers)" : it.mq.rec ? "The receipts" : "The model";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.test = null;
  if(!it || !it.mq){ S.q = null; ST = []; WR = []; qKey++; return; }
  if(!it.R) it.R = derive(it.mq);
  S.q = it.mq; ST = it.R.ST; WR = it.R.WR; qKey++; S.set.tab = it.mq.tab;
  hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = TAGLINE(it);
  $("viewTag").classList.toggle("ex", !!it.example);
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
  h.style.minHeight = Math.min(mx0, 120) + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const lock = k >= lim && lim < lastStep() && !S.tw ? " " + (MQ.example ? `<span class="lock">That's the example: now do yours.</span>` : LOCK) : "";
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
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? (MQ.example ? "End of example" : "Check first") : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
  const v = curView(MQ), lockG = graphLocked(MQ);
  $("vGraph").classList.toggle("on", v === "graph"); $("vWork").classList.toggle("on", v === "work");
  $("vGraph").classList.toggle("locked", lockG);
  $("vGraph").setAttribute("aria-pressed", String(v === "graph")); $("vWork").setAttribute("aria-pressed", String(v === "work"));
  $("vGraph").title = lockG ? "The graph shows where the lines cross, so it opens once you've checked" : "Show the graph";
  $("vGraph").querySelector(".t").textContent = MQ.mq.rec && S.step < idxK("letters") ? "The bars" : "The graph";
}
function renderBoard(){
  const v = curView(MQ);
  $("board").style.display = v === "graph" ? "" : "none";
  $("workPane").hidden = v !== "work";
  if(v === "graph") drawPlane(); else renderWork();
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
  if(g){ $("board").textContent = ""; $("workPane").hidden = true; renderHint(); panelHead(); return; }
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
$("vWork").addEventListener("click", () => setView("work"));
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
