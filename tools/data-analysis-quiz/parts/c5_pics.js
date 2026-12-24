/* =====================================================================
   THINGS TO DO ON THE SCREEN (Jeff, 24 Dec 2026: students build a set of
   data that fits the clues). The same pictures, empty or filled in, go on
   the worksheets.
   d.k  bd   dots to put on a number line: d.n of them, or up to d.max more beside d.fixed; d.clues to fit (any right answer counts)
        bal  a triangle to drag to where the data balance (the mean), or a line to drag to the middle (the median)
        tw   towers of cubes, one of them to drag to its height
   s.a  bd: the student's values, in the order they were put down   bal: a number   tw: a number
   ===================================================================== */
const PH = () => typeof innerWidth === "number" && innerWidth <= 700;
const dzWide = d => d.W || (PH() ? 344 : 540);
const DZOK = "#16a34a", DZNO = "#dc2626", DZINK = "#0f172a", DZMEAN = "#ea580c", DZMED = "#15803d", DZB = "#2563eb", DZOWN = "#db2777";
const TWC = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#a16207", "#db2777"], TWF = ["#bfdbfe", "#fed7aa", "#ddd6fe", "#99f6e4", "#fde68a", "#fbcfe8"];
const n1 = x => Math.round(x * 10) / 10;
const dzNum = v => { const r = r10(v); return Math.abs(r) >= 10000 ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : V(r); };
const dzT = (x, y, t, o) => { o = o || {}; return `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || "middle"}" font-size="${o.fs || 13}" font-weight="${o.w || 700}" fill="${o.c || DZINK}"${o.cls ? ` class="${o.cls}"` : ""}${o.halo ? ` paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"` : ""}>${t}</text>`; };
const dzL = (a, b, c, e, col, w, x) => `<path d="M${n1(a)} ${n1(b)}L${n1(c)} ${n1(e)}" stroke="${col || DZINK}" stroke-width="${w || 1}" fill="none" stroke-linecap="round"${x || ""}/>`;
const dzR = (x, y, w, h, f, c, sw, x2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzC = (x, y, r, f, c, sw, x2) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzFit = (t, w, fs) => Math.min(fs, Math.max(8.5, w / Math.max(1, String(t).length * .56)));
const sortA = a => a.slice().sort((x, y) => x - y);
/* how many at each value */
const stackOf = L => { const m = new Map(); L.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; };
const DIRT = { up:"goes up", down:"goes down", same:"stays the same" };

/* ---------------- where everything goes ---------------- */
function dzGeo(d){
  const W = dzWide(d), g = { W, k:d.k };
  if(d.k === "tw"){
    const n = d.v.length, top = d.top; g.H = d.H || 292; g.y0 = g.H - 32; g.yt = 32; g.c = Math.min((g.y0 - g.yt) / top, (W - 40) / n * .62, 30); g.slot = Math.min((W - 24) / n, g.c * 2.5 + 14); g.x = W / 2 - g.slot * n / 2; g.X = i => g.x + g.slot * (i + .5); g.Y = v => g.y0 - v * g.c; g.V = y => (g.y0 - y) / g.c;
    return g;
  }
  const n = Math.round((d.hi - d.lo) / (d.st || 1)) + 1, st = d.st || 1; g.n = n; g.slot = Math.min(56, (W - 24) / n); g.w = g.slot * n; g.x = (W - g.w) / 2; g.X = v => g.x + g.slot * ((v - d.lo) / st + .5); g.V = x => ((x - g.x) / g.slot - .5) * st + d.lo;
  const most = d.k === "bd" ? Math.max(d.rows || 0, ...[0, ...stackOf(d.fixed || []).values()].map(c => c + (d.k === "bd" ? Math.min(3, d.n || d.max || 2) : 0))) : Math.max(...stackOf(d.v).values());
  const top = d.k === "bd" ? (d.bare ? 8 : 34) : 24, bot = d.k === "bal" && d.what !== "med" ? 88 : 46;
  g.r = Math.min(11, g.slot * .4); g.rows = most; g.H = d.H || Math.max(150, top + bot + (most + .6) * g.r * 2.12 + (d.title ? 22 : 0)); g.y0 = g.H - bot; g.top = top + (d.title ? 22 : 0);
  g.r = Math.min(g.r, (g.y0 - g.top) / (most + .5) / 2.12); g.Yd = j => g.y0 - 7 - g.r - j * g.r * 2.12;
  return g;
}
const dzNew = d => d.k === "bd" ? [] : d.k === "tw" ? 0 : d.lo;
const dzAns = d => d.k === "bd" ? d.sol.slice() : d.ans;
const dzAll = (d, a) => (d.fixed || []).concat(a || []);

/* ---------------- the picture ---------------- */
/* o.done: nothing to drag; o.key: draw the right answer; o.ok: it was right; o.paper: for the worksheet */
function dzSVG(d, a, o){
  o = o || {}; const g = dzGeo(d), W = g.W, H = g.H, live = !o.done && !o.paper; let b = "", t = "";
  const line = () => { const every = g.slot >= (d.hi >= 100 ? 26 : 19) ? 1 : g.slot >= 10 ? 2 : 5; const bm = d.k === "bal" && d.what !== "med"; if(bm) b += dzR(g.x - 6, g.y0, g.w + 12, 28, "#f1f5f9", "#475569", 2.2, ' rx="3"'); else b += dzL(g.x - 4, g.y0, g.x + g.w + 4, g.y0, DZINK, 2.4); for(let i = 0; i < g.n; i++){ const v = r10(d.lo + i * (d.st || 1)), x = g.X(v); b += dzL(x, bm ? g.y0 : g.y0 - 4, x, bm ? g.y0 + 6 : g.y0 + 4, DZINK, 1.7); if(i % every === 0) b += dzT(x, g.y0 + (bm ? 22 : 21), dzNum(v), { fs:every > 1 ? 13 : dzFit(dzNum(v), g.slot - 3, 14.5), w:750 }); } if(d.x && !o.noNames) b += dzT(W / 2, g.y0 + (bm ? 80 : 40), d.x, { fs:dzFit(d.x, W - 30, 13), w:700, c:"#334155" }); if(d.title) b += dzT(W / 2, 16, d.title, { fs:dzFit(d.title, W - 20, 14.5), w:800 }); };
  if(d.k === "bd"){
    const F = d.fixed || [], A = a || [], m = new Map(), need = d.n || 0; line();
    if(!o.paper) b += dzT(W / 2, g.top - 14, A.length ? `${F.length ? "You added" : "Your values"}: ${sortA(A).map(dzNum).join(", ")}${need ? ` (${A.length} of ${need})` : ""}` : need ? `Put in ${wordN(need)} dots` : "Tap to add a dot", { fs:15, w:800, c:A.length ? "#be185d" : "#64748b" });
    /* somewhere to tap: a column above every number */
    if(live) for(let i = 0; i < g.n; i++){ const v = r10(d.lo + i * (d.st || 1)); b += `<rect class="dzHit col" data-v="${v}" x="${n1(g.X(v) - g.slot / 2)}" y="${n1(g.top)}" width="${n1(g.slot)}" height="${n1(g.H - g.top)}" fill="transparent" tabindex="0" role="button" aria-label="${dzNum(v)}: ${A.filter(x => x === v).length} of your dots here. Enter adds one, Delete takes one off."/>`; }
    sortA(F).forEach(v => { const j = m.get(v) || 0; m.set(v, j + 1); b += dzC(g.X(v), g.Yd(j), g.r, "#94a3b8"); });
    A.forEach((v, i) => { const j = m.get(v) || 0; m.set(v, j + 1); t += dzC(g.X(v), g.Yd(j), g.r, o.ok ? DZOK : o.paper ? DZINK : DZOWN, "#fff", 1.4, live ? ` class="dzDot" data-dot="${i}"` : ""); });
  }
  if(d.k === "bal"){
    line(); const m = new Map(), med = d.what === "med"; sortA(d.v).forEach(v => { const j = m.get(v) || 0; m.set(v, j + 1); b += dzC(g.X(v), g.Yd(j), g.r, DZB); });
    const tri = (v, c, dash) => { const x = g.X(v); return med ? dzL(x, g.top - 6, x, g.y0 + 5, c, 3.4, dash ? ' stroke-dasharray="7 5"' : "") : `<path d="M${n1(x)} ${n1(g.y0 + 30)}l13 24h-26z" fill="${dash ? "#fff" : c}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"${dash ? ' stroke-dasharray="5 4"' : ""}/>`; };
    if(o.key){ t += tri(d.ans, DZOK, !o.ok); if(!o.ok) t += dzT(clamp(g.X(d.ans), 40, W - 40), med ? g.top - 10 : g.y0 + 68, `${med ? "median" : "mean"} ${d.ansT}`, { c:"#15803d", w:850, halo:true, fs:14 }); }
    if(!o.paper && !(o.key && o.ok)) t += tri(a == null ? d.lo : a, med ? DZMED : DZMEAN);
    if(live) t += `<rect class="dzHit" data-dz="0" x="${n1(g.X(a) - 24)}" y="${n1(med ? g.top - 12 : g.y0 + 20)}" width="48" height="${n1(med ? g.y0 - g.top + 22 : 46)}" fill="transparent" tabindex="0" role="slider" aria-label="${med ? "The middle of the data" : "The balance point"}" aria-valuemin="${d.lo}" aria-valuemax="${d.hi}" aria-valuenow="${a}"/>`;
  }
  if(d.k === "tw"){
    const c = g.c, box = (i, j, f, s, x) => dzR(g.X(i) - c / 2, g.Y(j + 1) + .6, c, c - 1.2, f, s, 1.6, ` rx="${n1(c * .16)}"${x || ""}`);
    b += dzL(g.x - 2, g.y0, g.x + g.slot * d.v.length + 2, g.y0, DZINK, 2.4);
    d.v.forEach((h0, i) => { const h = i === d.miss ? (o.paper ? (o.key ? d.ans : 0) : a || 0) : h0, col = i === d.miss ? (o.ok ? DZOK : DZOWN) : TWC[i % 6], f = i === d.miss ? (o.ok ? "#bbf7d0" : "#fbcfe8") : TWF[i % 6];
      for(let j = 0; j < h; j++) b += box(i, j, o.paper ? "#fff" : f, o.paper ? "#334155" : col);
      if(i === d.miss){ if(o.key && !o.ok) for(let j = 0; j < d.ans; j++) t += box(i, j, "rgba(22,163,74,.12)", DZOK, ' stroke-dasharray="5 4"'); if(!h && !o.key) b += dzR(g.X(i) - c / 2, g.Y(3), c, c * 3, "none", "#94a3b8", 1.6, ` rx="${n1(c * .16)}" stroke-dasharray="5 4"`) + dzT(g.X(i), g.Y(1.5) + 6, "?", { fs:18, c:"#db2777", w:900 }); }
      if(h && !(i === d.miss && o.key && !o.ok)) b += dzT(g.X(i), g.Y(h) - 7, dzNum(h), { fs:14.5, w:800, c:i === d.miss ? "#be185d" : DZINK });
      if(i === d.miss && o.key && !o.ok) t += dzT(g.X(i) + c * .5 + 5, g.Y(d.ans) + 14, dzNum(d.ans), { a:"start", fs:15, w:850, c:"#15803d", halo:true });
      b += dzT(g.X(i), g.y0 + 20, d.labs[i], { fs:dzFit(d.labs[i], g.slot - 2, 13.5), w:750 }); });
    if(live){ const x = g.X(d.miss), y = g.Y(a || 0); t += `<g class="dzKnob" pointer-events="none"><circle cx="${n1(x)}" cy="${n1(y)}" r="10" fill="#fff" stroke="${DZOWN}" stroke-width="2.6"/><path d="M${n1(x - 3.4)} ${n1(y - 1.8)}l3.400 -3.400 3.400 3.400M${n1(x - 3.4)} ${n1(y + 1.8)}l3.400 3.400 3.400 -3.400" fill="none" stroke="${DZOWN}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><rect class="dzHit" data-dz="0" x="${n1(x - g.slot / 2)}" y="${n1(g.yt - 26)}" width="${n1(g.slot)}" height="${n1(g.y0 - g.yt + 40)}" fill="transparent" tabindex="0" role="slider" aria-label="${esc(d.labs[d.miss])}: the height of the tower" aria-valuemin="0" aria-valuemax="${d.top}" aria-valuenow="${a || 0}"/>`; }
  }
  return `<svg class="dz${live ? " live" : ""}" data-k="${d.k}" viewBox="0 0 ${W} ${n1(H)}" data-vw="${W}" data-vh="${n1(H)}" role="${live ? "group" : "img"}" aria-label="${esc(d.title || d.x || "A picture of the data")}">${b}${t}</svg>`;
}

/* ---------------- dragging, tapping, keys ----------------
   every change redraws the picture; the pointer is followed on the window, so a redraw never drops a drag */
function dzBind(host, s, changed){
  const d = s.dz, svg = () => host.querySelector("svg.dz"), st = d.st || 1;
  const redraw = f => { host.innerHTML = dzSVG(d, s.a, s.o()); if(f != null){ const e = host.querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const m = svg().getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const done = () => { s.touched = true; changed(); }, full = () => s.a.length >= (d.n || d.max);
  const say = m => { const f = $("fb"); if(f && s.first === null) setPrompt(m, m ? "warn" : ""); };
  const colAt = x => { const g = dzGeo(d); return clamp(r10(Math.round((g.V(x) - d.lo) / st) * st + d.lo), d.lo, d.hi); };
  const track = (mv, up) => { const u = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", u); removeEventListener("pointercancel", u); if(up) up(ev); }; addEventListener("pointermove", mv); addEventListener("pointerup", u); addEventListener("pointercancel", u); };
  const FULL = () => d.n ? `That is all ${wordN(d.n)} dots. Drag a dot to move it, or tap it to take it off.` : `You can add ${wordN(d.max)} at most. Drag a dot to move it, or tap it to take it off.`;
  host.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e);
    if(d.k === "bd"){
      const dot = e.target.closest && e.target.closest("[data-dot]"), col = e.target.closest && e.target.closest("[data-v]"); if(!dot && !col) return; e.preventDefault();
      let i = dot ? +dot.dataset.dot : -1, moved = false, fresh = false;
      if(!dot){ if(full()){ say(FULL()); return; } s.a.push(colAt(p[0])); i = s.a.length - 1; fresh = true; done(); say(""); redraw(); }
      track(ev => { const q = at(ev); if(!moved && Math.abs(q[0] - p[0]) < 5) return; moved = true; const v = colAt(q[0]); if(s.a[i] !== v){ s.a[i] = v; done(); redraw(); } }, () => { if(!moved && !fresh){ s.a.splice(i, 1); done(); say(""); redraw(); } });
      return;
    }
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h) return; e.preventDefault(); const g = dzGeo(d);
    const put = q => { const v = d.k === "tw" ? clamp(Math.round(g.V(q[1])), 0, d.top) : clamp(r10(Math.round(g.V(q[0]) / d.snap) * d.snap), d.lo, d.hi); if(v !== s.a){ s.a = v; done(); redraw(); } };
    const off = d.k === "bal" ? p[0] - g.X(s.a) : 0; if(d.k === "tw") put(p);
    track(ev => { const q = at(ev); put([q[0] - off, q[1]]); });
  });
  host.addEventListener("keydown", e => {
    const c = e.target.closest && e.target.closest("[data-v]"), h = e.target.closest && e.target.closest("[data-dz]");
    if(c && d.k === "bd"){
      const v = +c.dataset.v, f = `[data-v="${v}"]`;
      if(e.key === "ArrowLeft" || e.key === "ArrowRight"){ e.preventDefault(); const n = host.querySelector(`[data-v="${r10(v + (e.key === "ArrowLeft" ? -st : st))}"]`); if(n) n.focus({ preventScroll:true }); return; }
      if(e.key === "Enter" || e.key === " " || e.key === "ArrowUp"){ e.preventDefault(); e.stopPropagation(); if(full()){ say(FULL()); return; } s.a.push(v); done(); say(""); redraw(f); }
      else if(e.key === "Delete" || e.key === "Backspace" || e.key === "ArrowDown"){ e.preventDefault(); const i = s.a.lastIndexOf(v); if(i >= 0){ s.a.splice(i, 1); done(); say(""); redraw(f); } }
      return;
    }
    if(h){ const u = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key]; if(!u) return; e.preventDefault(); const v = d.k === "tw" ? clamp((s.a || 0) + u, 0, d.top) : clamp(r10(s.a + u * d.snap), d.lo, d.hi); if(v !== s.a){ s.a = v; done(); } redraw('[data-dz="0"]'); }
  });
}

/* ---------------- marking ---------------- */
function dzMark(s){
  const d = s.dz, a = s.a;
  if(!s.touched) return { invalid:{ bd:"Tap above the numbers to put the dots in first.", bal:d.what === "med" ? "Drag the green line first." : "Drag the orange triangle first.", tw:"Drag the pink tower up first." }[d.k] };
  if(d.k === "tw"){ const ok = a === d.ans; return { ok, marks:[ok], fix:ok ? null : d.fixT ? d.fixT(a) : "" }; }
  if(d.k === "bal"){ const ok = Math.abs(a - d.ans) <= d.tol + 1e-9; return { ok, marks:[ok], fix:ok ? null : d.fixT ? d.fixT(a) : "" }; }
  if(d.n && a.length < d.n) return { invalid:`Put in all ${wordN(d.n)} dots first. You have ${wordN(a.length)}.` };
  if(!a.length) return { invalid:"Tap above the numbers to add a dot first." };
  const mk = d.clues.map(c => !!c.ok(a, dzAll(d, a))), ok = mk.every(Boolean), i = mk.indexOf(false);
  return { ok, marks:mk, fix:ok ? null : d.clues[i].fix(a, dzAll(d, a)) };
}
/* the clues, as chips over the number line; ticked or crossed once it is checked */
const clueH = (d, mk) => d.clues ? `<div class="clues">${d.clues.map((c, i) => `<span class="clue${mk ? mk[i] ? " right" : " wrong" : ""}">${mk ? `<b>${mk[i] ? "✓" : "✗"}</b> ` : ""}${c.t}</span>`).join("")}</div>` : "";
