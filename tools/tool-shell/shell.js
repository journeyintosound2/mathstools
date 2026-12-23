/* ------------------------------------------------------------------
   MMT tool shell (the Area of a Trapezium shell, shared by the 2026-11-30
   upgrades). Topbar menus, side panel (P), full screen (F), font size,
   keys, and the step story in the panel. The tool supplies the hooks.
   ------------------------------------------------------------------ */
function MMTShell(o){
  "use strict";
  const $ = id => document.getElementById(id);
  const app = $("app");
  const KEY = o.store + ":shell";
  const S = { panel:true, fsz:"s", fs:false };
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){}
  if(saved && typeof saved === "object"){ if(typeof saved.panel === "boolean") S.panel = saved.panel; if(saved.fsz) S.fsz = saved.fsz; }
  else if(window.innerWidth >= 980 && window.innerWidth < 1100) S.panel = false;   /* a narrow laptop gives the board the room */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ panel:S.panel, fsz:S.fsz })); } catch(e){} };
  const relayout = () => { if(o.layout) o.layout(); if(o.render) o.render(); };

  /* menus */
  const menus = [...document.querySelectorAll(".menuWrap")].map(w => [w.querySelector("button"), w.querySelector(".dropMenu")]).filter(p => p[0] && p[1]);
  function closeMenus(){ menus.forEach(([b, m]) => { m.classList.remove("open"); b.setAttribute("aria-expanded", "false"); }); }
  menus.forEach(([b, m]) => {
    b.addEventListener("click", e => { e.stopPropagation(); const was = m.classList.contains("open"); closeMenus(); if(!was){ m.classList.add("open"); b.setAttribute("aria-expanded", "true"); } });
    m.addEventListener("click", e => e.stopPropagation());
  });
  document.addEventListener("click", closeMenus);

  /* side panel */
  function applyPanel(){
    app.classList.toggle("noPanel", !S.panel);
    const b = $("panelBtn"); if(!b) return;
    b.setAttribute("aria-pressed", String(!!S.panel));
    b.title = S.panel ? "Hide the side panel (P)" : "Show the side panel (P)";
  }
  function setPanel(on){ S.panel = !!on; save(); applyPanel(); relayout(); }
  if($("panelBtn")) $("panelBtn").addEventListener("click", () => setPanel(!S.panel));
  applyPanel();

  /* full screen */
  const fsEl = document.documentElement;
  const fsActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function setFs(on){
    S.fs = on; app.classList.toggle("fs", on);
    const b = $("fsBtn");
    if(b){ b.querySelector(".fsIn").toggleAttribute("hidden", on); b.querySelector(".fsOut").toggleAttribute("hidden", !on);
      b.title = on ? "Leave full screen (F)" : "Full screen (F)"; }
    closeMenus(); relayout();
  }
  function toggleFs(){
    if(!S.fs){ setFs(true); const req = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen;
      if(req){ try { const pr = req.call(fsEl); if(pr && pr.catch) pr.catch(() => {}); } catch(e){} } }
    else { if(fsActive()){ const ex = document.exitFullscreen || document.webkitExitFullscreen; try { const pr = ex.call(document); if(pr && pr.catch) pr.catch(() => {}); } catch(e){} } setFs(false); }
  }
  const onFsChange = () => { if(!fsActive() && S.fs) setFs(false); };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  if($("fsBtn")) $("fsBtn").addEventListener("click", toggleFs);

  /* font size */
  const applyFsz = () => { app.dataset.fsz = S.fsz || "s"; };
  applyFsz();
  if($("fszSel")){ $("fszSel").value = S.fsz; $("fszSel").addEventListener("change", e => { S.fsz = e.target.value; save(); applyFsz(); relayout(); }); }

  /* keys */
  /* a button or a link reached with the Tab key keeps Enter and Space for itself; one that was clicked gives them back to the tool (2026-12-24) */
  let byTab = false;
  document.addEventListener("keydown", e => { if(e.key === "Tab") byTab = true; }, true);
  document.addEventListener("pointerdown", () => { byTab = false; }, true);
  document.addEventListener("keydown", e => {
    const tag = (e.target && e.target.tagName) || "";
    if(byTab && (tag === "BUTTON" && (e.key === " " || e.key === "Enter") || tag === "A" && e.key === "Enter")) return;
    if(e.key === "Escape"){ closeMenus(); if(o.escape) o.escape(); if(S.fs && !fsActive()) setFs(false); return; }
    if(tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
    if(o.key && o.key(e) === true){ e.preventDefault(); return; }
    if(tag === "BUTTON" && (e.key === " " || e.key === "Enter")){ e.preventDefault(); e.target.blur(); }
    const k = e.key;
    if(k === "ArrowRight" && o.next){ e.preventDefault(); o.next(); }
    else if(k === "ArrowLeft" && o.back){ e.preventDefault(); o.back(); }
    else if(k === " " && o.again){ e.preventDefault(); o.again(); spin(); }
    else if((k === "Enter" || k === "n" || k === "N") && o.newQ){ e.preventDefault(); o.newQ(); }
    else if(k === "f" || k === "F"){ e.preventDefault(); toggleFs(); }
    else if(k === "p" || k === "P"){ e.preventDefault(); if(!S.fs) setPanel(!S.panel); }
    else if(o.modes && o.modes[k]){ e.preventDefault(); o.modes[k](); }
  });

  /* step story: lines 0..k are shown (a slow reveal), the current one ringed */
  function spin(){ const b = $("againIcon"); if(!b) return; b.classList.remove("spin"); void b.offsetWidth; b.classList.add("spin"); }
  const compact = () => !S.panel || S.fs;
  function story(steps, k, opt){
    opt = opt || {};
    const n = steps.length, box = $("story");
    if(box){
      let html = "";
      for(let i = 0; i <= Math.min(k, n - 1); i++){
        const s = steps[i];
        html += `<div class="sLine ${i === k ? (i === n - 1 ? "done" : "cur") : "done"}" data-i="${i}"><div class="lab"><span class="n">${i + 1}</span><span>${s.t}</span></div>` +
          (s.m ? `<div class="m">${s.m}</div>` : "") + (s.tip && i === k ? `<div class="tip">${s.tip}</div>` : "") + `</div>`;
      }
      if(box.dataset.sig !== html){ box.innerHTML = html; box.dataset.sig = html; const sc = $("storyScroll"); if(sc) sc.scrollTop = sc.scrollHeight; }
    }
    if($("stepCount")) $("stepCount").textContent = `Step ${Math.min(k, n - 1) + 1} of ${n}`;
    const atEnd = k >= n - 1, busy = !!opt.busy;
    const nextLabel = atEnd ? (opt.doneLabel || "Done ✓") : (steps[k + 1] && steps[k + 1].btn ? steps[k + 1].btn + " ▸" : "Next ▸");
    ["nextBtn", "miniNext"].forEach(id => { const b = $(id); if(!b) return; b.innerHTML = nextLabel; b.disabled = atEnd; b.classList.toggle("busy", busy); b.classList.toggle("end", atEnd); });
    ["backBtn", "miniBack"].forEach(id => { const b = $(id); if(b) b.disabled = k <= 0 && !busy; });
    if($("againBtn")) $("againBtn").disabled = k <= 0 && !busy;
    if($("allBtn")) $("allBtn").disabled = atEnd;
    if($("miniSteps")) $("miniSteps").hidden = !compact();
    const hint = $("hint");
    if(hint){
      let h;
      if(compact()){ const s = steps[Math.min(k, n - 1)]; h = `<b>${Math.min(k, n - 1) + 1}. ${s.t}</b>${s.m ? ` &nbsp;<span class="eq">${s.m}</span>` : ""}`; }
      else h = opt.idle || "";
      const inner = `<div class="hIn">${h}</div>`;
      if(hint.dataset.sig !== inner){ hint.innerHTML = inner; hint.dataset.sig = inner; }
    }
  }
  [["nextBtn", "next"], ["miniNext", "next"], ["backBtn", "back"], ["miniBack", "back"], ["againBtn", "again"], ["againIcon", "again"], ["allBtn", "all"]].forEach(([id, f]) => {
    const b = $(id); if(b && o[f]) b.addEventListener("click", () => { o[f](); if(f === "again") spin(); });
  });
  if($("newBtn") && o.newQ) $("newBtn").addEventListener("click", () => o.newQ());

  /* The "Your own" box: whole, on the screen and on top of the cards, at any width (2026-12-24).
     It is fixed to the screen, or the board's card would cut it off; on a phone it sits high up, so a keyboard doesn't cover it. */
  const ownBox = $("ownPop"), ownRow = ownBox && ownBox.closest(".boardTop"), OWNFIT = ["position", "left", "right", "top", "bottom", "width", "maxHeight", "overflowY", "transform"];
  function fitOwn(){
    if(ownBox.dataset.fit){ OWNFIT.forEach(k => { ownBox.style[k] = ""; }); delete ownBox.dataset.fit; }
    if(ownRow) ownRow.classList.toggle("popOpen", !ownBox.hidden);
    if(ownBox.hidden) return;
    const W = document.documentElement.clientWidth, H = window.innerHeight, r = ownBox.getBoundingClientRect(), b = $("ownBtn") && $("ownBtn").getBoundingClientRect();
    if(!r.width) return;
    const w = W < 600 ? W - 16 : Math.min(r.width, W - 16);
    Object.assign(ownBox.style, { position:"fixed", width:w + "px", right:"auto", bottom:"auto", transform:"none", maxHeight:(H - 16) + "px", overflowY:"auto",
      left:Math.round(Math.max(8, Math.min(r.left, W - 8 - w))) + "px" });
    ownBox.dataset.fit = "1";
    const h = ownBox.offsetHeight, top = W < 600 ? 64 : b && b.width ? b.bottom + 8 : r.top;
    ownBox.style.top = Math.round(Math.max(8, Math.min(top, H - h - 8))) + "px";
  }
  if(ownBox && window.MutationObserver){
    new MutationObserver(fitOwn).observe(ownBox, { attributes:true, attributeFilter:["hidden"] });
    window.addEventListener("resize", () => { if(!ownBox.hidden) fitOwn(); });
  }

  let rz = 0;
  const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if(!o.busyResize || !o.busyResize()) relayout(); }); };
  const wrap = $("boardWrap");
  if(window.ResizeObserver && wrap) new ResizeObserver(onResize).observe(wrap); else window.addEventListener("resize", onResize);

  return { S, closeMenus, setPanel, toggleFs, story, compact, spin, get panel(){ return S.panel; }, get fs(){ return S.fs; } };
}
