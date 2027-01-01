/* ---------- the end of x, to drag: before and after checking. x is a length nobody knows, so every picture has to work for any of them ---------- */
(() => {
  const w = $("boardWrap"), at = e => { const m = $("board").getScreenCTM(); if(!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
  const can = () => E && E.handDown && MQ && !gated(MQ) && !MS.tw; let on = false;
  w.addEventListener("pointerdown", e => { if(!can() || e.button) return; const p = at(e); if(!p || !E.handDown(p)) return; on = true; try{ w.setPointerCapture(e.pointerId); } catch(x){} w.classList.add("grabbing"); e.preventDefault(); });
  w.addEventListener("pointermove", e => { if(!can()) return; const p = at(e); if(!p) return; if(!on){ w.classList.toggle("canGrab", !!E.handOver(p)); return; } E.handMove(p); paintModel(); });
  const up = () => { if(!on) return; on = false; w.classList.remove("grabbing"); if(E){ E.S.drag = null; E.handUp(); } paintModel(); };
  w.addEventListener("pointerup", up); w.addEventListener("pointercancel", up);
})();
