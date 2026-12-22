/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine (Prove It, or Definitions,
   Properties and Tests), its steps, its board, the proof as it builds
   underneath, and (where the answer is made on the board) its proof
   builder or its draggable shape. The steps that ask the class (a vote,
   "which reason?") aren't part of the model; a step the question needs
   live (write the proof, drag the shape) stays live until checked.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null, EK = null;                              /* the engine on the board, and its key */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 0 ? 0 : best;
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* what the class would be asked (a vote, a choice) isn't part of the model; what plays, plays by itself */
function dropSteps(){
  const st = E.ST, keepLive = (MQ.keepLive || []), s0 = MQ.steps[0], live = !(s0.last || s0.skipped) || (MQ.work && s0.t !== "proof");
  const keep = st.filter(s => !s.ch);
  keep.forEach(s => {
    const on = live && keepLive.includes(s.id);
    if(s.live && !on) s.live = false;
    if(s.sc && s.sc.live && !on) s.sc = Object.assign({}, s.sc, { live:false });
  });
  /* the family tree would name the new shape as it is dragged: it waits until the question is checked */
  if(MQ.noTree && live) keep.forEach(s => { if(s.sc && s.sc.tree) s.sc = Object.assign({}, s.sc, { tree:null }); });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : Math.min(1, lastStepM());
/* the student's proof and drag belong to the question: kept on the item, put back on the engine when it loads */
function keepWork(){ if(MQ && E && MQ.eng === EK){ MQ.bld = E.S.bld || MQ.bld; if(EK === "dpt") MQ.drag = E.S.drag || MQ.drag; } }
/* an svg has no hidden property: the attribute is set and taken off */
const hideEl = (el, on) => { if(el) el.toggleAttribute("hidden", !!on); };
function showEngine(k){
  ["prv", "dpt"].forEach(x => ["board", "bOv", "bStat"].forEach(id => { if(x !== k) hideEl($(id + "-" + x), true); }));
  if(k){ hideEl($("board-" + k), false); hideEl($("bOv-" + k), false); }
}
function loadModel(it, force){
  if(MQ === it && !force && !picDirty) return;
  keepWork();
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; EK = null; showEngine(null); return; }
  E = ENG[it.eng]; EK = it.eng;
  engineQ(it.eng, { mq:it.mq, P:it.P, flaw:it.flaw, pf:it.pf, set:it.set, bld:it.bld, drag:it.drag || {}, who:it.who });
  dropSteps();
  hintKey = ""; workKey = "\u0000";
  MS.step = clamp(it.mStep != null ? it.mStep : startIdx(it), 0, Math.max(limitStep(), startIdx(it))); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
  showEngine(it.eng);
}
/* the engine drew itself (a line chosen, a part tapped, a corner dragged) */
function engineRedraw(k){
  if(!E || EK !== k || !MQ) return;
  keepWork();
  paintModel();
}
function renderBoardQ(){
  const svg = $("board-" + EK);
  if(!E || !E.S.q){ if(svg) svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr; E.S.tw = MS.tw ? { dir:MS.tw.dir, dur:MS.tw.dur } : null;
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  $("boardCard").classList.toggle("isLive", !!(E.ST[MS.step] && (E.ST[MS.step].live || (E.ST[MS.step].sc || {}).live)));
  E.layoutBoard();
  try{ E.renderOverlay(); } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); }
  E.renderBoard();
}
let hintKey = "", workKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${s.tip || ""}${i >= lim && lim < lastStepM() && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ) || MS.step < 1){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
/* the proof (or the working) so far, as the tool's side panel shows it */
function renderWorkQ(){
  const box = $("mWork");
  if(!E || gated(MQ)){ if(!box.hidden){ box.hidden = true; box.innerHTML = ""; workKey = ""; } return; }
  let rows = [];
  try{ rows = E.workAt(MS.step); } catch(e){ rows = []; }
  let pts = null;
  const html = rows.map(r => {
    let h = r.h;
    if(r.dyn && MQ.noTree && !MQ.settled) return "";
    if(r.dyn){ try{ if(!pts) pts = E.livePts(E.sceneAt(MS.step)); h = r.dyn(pts); } catch(e){} }
    return `<div class="wl ${r.cls || ""}">${h}</div>`;
  }).join("");
  const k = html;
  if(k === workKey) return;
  workKey = k;
  box.hidden = !html;
  box.innerHTML = html;
  box.scrollTop = box.scrollHeight;
}
function panelHead(){
  const has = !!E && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStepM(), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ showEngine(null); $("mWork").hidden = true; $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ showEngine(null); hideEl($("board-" + EK), false); $("board-" + EK).textContent = ""; E.bumpQ(); renderHint(); renderWorkQ(); panelHead(); return; }
  showEngine(EK);
  renderBoardQ(); renderHint(); renderWorkQ(); panelHead();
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
  MS.tw = { dir, dur:st && st.dur || 1100 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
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
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
