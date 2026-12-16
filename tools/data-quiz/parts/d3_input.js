
/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };

/* =====================================================================
   DRAW A BOX PLOT — five handles on a scale (min, Q₁, median, Q₃, max).
   Drag a handle, or select it and use the arrow keys (Shift for bigger
   steps). Handles can't pass each other. The box is drawn as you go and
   each handle's value is written under the scale. A handle that hasn't
   been moved is drawn hollow.
   ===================================================================== */
const BXK = ["min", "q1", "med", "q3", "max"];
const BXL = { min:"min", q1:"Q₁", med:"median", q3:"Q₃", max:"max" };
const BOXW = new WeakMap();
function boxInput(host, s, f, locked){
  const S = f.S, W = 380, pl = 18, pr = 18, x0 = pl, x1 = W - pr, yAx = 92, H = 128, span = S.b - S.a;
  const X = v => x0 + (v - S.a) / span * (x1 - x0), V0 = px => S.a + (px - x0) / (x1 - x0) * span;
  const snap = v => clamp(Math.round(v / f.step) * f.step, S.a, S.b);
  if(!s.vals.length || s.vals.length !== 5){ s.vals = [.1, .3, .5, .7, .9].map(t => snap(S.a + t * span)); s.moved = [false, false, false, false, false]; }
  let sel = -1, drag = -1;
  function axisSvg(){
    let h = `<line class="bpAx" x1="${x0}" y1="${yAx}" x2="${x1}" y2="${yAx}"/>`;
    const minor = S.st >= 2 && span <= 70 ? 1 : S.st >= 2 && span / (S.st / (S.st === 5 ? 5 : 2)) <= 60 ? (S.st === 5 ? 1 : S.st / 2) : 0;
    if(minor) for(let v = Math.ceil(S.a / minor - 1e-9) * minor; v <= S.b + 1e-9; v += minor){ if(Math.abs(v / S.st - Math.round(v / S.st)) < 1e-9) continue; h += `<line class="bpTk m" x1="${X(v)}" y1="${yAx}" x2="${X(v)}" y2="${yAx + 4}"/>`; }
    for(let v = Math.ceil(S.a / S.st - 1e-9) * S.st; v <= S.b + 1e-9; v += S.st) h += `<line class="bpTk" x1="${X(v)}" y1="${yAx}" x2="${X(v)}" y2="${yAx + 7}"/><text class="bpN" x="${X(v)}" y="${yAx + 20}" text-anchor="middle">${V(v)}</text>`;
    if(f.unit) h += `<text class="bpU" x="${x1}" y="${yAx + 34}" text-anchor="end">${f.unit}</text>`;
    return h;
  }
  function draw(){
    const v = s.vals, cy = 52, bh = 28, mk = s.marks;
    let h = `<svg class="bpSvg${s.moved.every(Boolean) ? "" : " fresh"}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Draw the box plot: five handles on a scale">` + axisSvg();
    /* the correct box plot, faint and dashed, once the question is settled */
    if(locked && f.ans){ const A = f.ans, y = cy + bh / 2 + 22;
      h += `<g class="bpRight"><line x1="${X(A.min)}" y1="${y}" x2="${X(A.max)}" y2="${y}"/><rect x="${X(A.q1)}" y="${y - 7}" width="${Math.max(1, X(A.q3) - X(A.q1))}" height="14"/><line x1="${X(A.med)}" y1="${y - 7}" x2="${X(A.med)}" y2="${y + 7}"/></g>`; }
    h += `<line class="bpWh" x1="${X(v[0])}" y1="${cy}" x2="${X(v[1])}" y2="${cy}"/><line class="bpWh" x1="${X(v[3])}" y1="${cy}" x2="${X(v[4])}" y2="${cy}"/>`;
    h += `<rect class="bpBox" x="${X(v[1])}" y="${cy - bh / 2}" width="${Math.max(.5, X(v[3]) - X(v[1]))}" height="${bh}"/>`;
    BXK.forEach((k, i) => {
      const x = X(v[i]), st = mk ? (mk[i] ? " right" : " wrong") : "", on = i === sel ? " sel" : "", mv = s.moved[i] ? "" : " fresh";
      const tall = i === 0 || i === 4 ? bh * .7 : bh;
      h += `<g class="bpH${st}${on}${mv}" data-h="${i}" tabindex="${locked ? -1 : 0}" role="slider" aria-label="${BXL[k]}" aria-valuemin="${S.a}" aria-valuemax="${S.b}" aria-valuenow="${v[i]}" aria-valuetext="${BXL[k]} ${V(v[i])}">`
        + `<line class="bpBar" x1="${x}" y1="${cy - tall / 2}" x2="${x}" y2="${cy + tall / 2}"/>`
        + `<rect class="bpHit" x="${x - 11}" y="${cy - bh / 2 - 26}" width="22" height="${bh + 40}"/>`
        + `<circle class="bpKnob" cx="${x}" cy="${cy - bh / 2 - 12}" r="8"/>`
        + `<text class="bpLab" x="${x}" y="${cy - bh / 2 - (i % 2 ? 24 : 24)}" text-anchor="middle">${BXL[k]}</text>`
        + `<line class="bpDrop" x1="${x}" y1="${cy + bh / 2}" x2="${x}" y2="${yAx}"/></g>`;
    });
    h += `</svg>`;
    h += `<div class="bpVals">${BXK.map((k, i) => `<span class="bpV${s.marks ? (s.marks[i] ? " right" : " wrong") : ""}${s.moved[i] ? "" : " fresh"}"><b>${BXL[k]}</b> ${s.moved[i] ? V(v[i]) : "–"}</span>`).join("")}</div>`;
    host.innerHTML = h;
    /* labels that would sit on top of each other step up a row */
    const labs = [...host.querySelectorAll(".bpLab")];
    for(let i = 1; i < labs.length; i++){ const a = labs[i - 1].getBBox ? labs[i - 1].getBBox() : null, b = labs[i].getBBox ? labs[i].getBBox() : null;
      if(a && b && b.x < a.x + a.width + 2 && labs[i - 1].getAttribute("y") === labs[i].getAttribute("y")) labs[i].setAttribute("y", +labs[i].getAttribute("y") - 12); }
    if(locked) return;
    host.querySelectorAll(".bpH").forEach(g => {
      const i = +g.dataset.h;
      g.addEventListener("pointerdown", e => { e.preventDefault(); sel = i; drag = i; window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp, { once:true }); window.addEventListener("pointercancel", onUp, { once:true }); onMove(e); });
      g.addEventListener("keydown", e => {
        const big = e.shiftKey ? 5 : 1;
        const d = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key];
        if(d){ e.preventDefault(); setV(i, s.vals[i] + d * big * f.step); return; }
        if(e.key === "Home"){ e.preventDefault(); setV(i, S.a); } else if(e.key === "End"){ e.preventDefault(); setV(i, S.b); }
      });
      g.addEventListener("focus", () => { if(sel !== i){ sel = i; g.classList.add("sel"); } });
    });
  }
  function setV(i, val){
    const lo = i > 0 ? s.vals[i - 1] : S.a, hi = i < 4 ? s.vals[i + 1] : S.b;
    const nv = clamp(snap(val), lo, hi);
    s.moved[i] = true; s.vals[i] = nv; s.marks = null;
    const keep = i; draw();
    const el = host.querySelector(`.bpH[data-h="${keep}"]`); if(el) el.focus({ preventScroll:true });
  }
  const svgX = e => { const sv = host.querySelector(".bpSvg"), r = sv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  const onMove = e => { if(drag < 0) return; const lo = drag > 0 ? s.vals[drag - 1] : S.a, hi = drag < 4 ? s.vals[drag + 1] : S.b;
    const nv = clamp(snap(V0(svgX(e))), lo, hi); if(nv !== s.vals[drag] || !s.moved[drag]){ s.vals[drag] = nv; s.moved[drag] = true; s.marks = null; draw(); } };
  const onUp = () => { const was = drag; drag = -1; window.removeEventListener("pointermove", onMove); const el = host.querySelector(`.bpH[data-h="${was}"]`); if(el) el.focus({ preventScroll:true }); };
  draw();
  const api = { draw, setV, get sel(){ return sel; } };
  BOXW.set(host, api);
  return api;
}
