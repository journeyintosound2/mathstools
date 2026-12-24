/* =====================================================================
   THE DRAWING BOARD (Jeff, 24 Dec 2026: students draw on the screen)
   One picture for each kind of graph, with something to drag, tap or
   type. The same picture, empty or filled in, goes on the worksheets.
   d: what is asked (k, the labels, the scale, the answer d.f)
   st: what the student has drawn (st.a)
   col / hist  a[i]: a column's height               pict  a[i]: symbols, in halves
   dot  a[i]: dots above a number                    stem  a[i]: the leaves as typed
   line a[i]: a reading, or null for no point        poly  a{h}: points at the class edges (even h) and middles (odd h)
   bar  a[j]: where the lines go, in cm              pie   a[j]: where the lines go, in degrees clockwise from the top
   rng  a: [low, high], a range for the next reading
   ===================================================================== */
/* the picture is narrower on a phone, so its words stay large enough to read */
const dzWide = d => d.W || (typeof innerWidth === "number" && innerWidth <= 700 ? 400 : 540);
const DZC = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#a16207", "#db2777"], DZF = ["#bfdbfe", "#fed7aa", "#ddd6fe", "#99f6e4", "#fde68a", "#fbcfe8"], DZD = ["#1d4ed8", "#c2410c", "#6d28d9", "#0f766e", "#854d0e", "#be185d"];
const DZOK = "#16a34a", DZNO = "#dc2626", DZINK = "#0f172a", DZGR = "#cbd5e1", DZG2 = "#e8edf3", DZHB = "#2563eb";
const n1 = x => Math.round(x * 10) / 10;
const dzNum = v => { const r = r10(v); return Math.abs(r) >= 10000 ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : V(r); };
const dzT = (x, y, t, o) => { o = o || {}; return `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || "middle"}" font-size="${o.fs || 13}" font-weight="${o.w || 700}" fill="${o.c || DZINK}"${o.cls ? ` class="${o.cls}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${n1(x)} ${n1(y)})"` : ""}${o.halo ? ` paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"` : ""}>${t}</text>`; };
const dzL = (a, b, c, e, col, w, x) => `<path d="M${n1(a)} ${n1(b)}L${n1(c)} ${n1(e)}" stroke="${col || DZINK}" stroke-width="${w || 1}" fill="none" stroke-linecap="round"${x || ""}/>`;
const dzR = (x, y, w, h, f, c, sw, x2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzC = (x, y, r, f, c, sw, x2) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzFit = (t, w, fs) => Math.min(fs, Math.max(8.5, w / Math.max(1, String(t).length * .56)));

/* the symbols of a pictogram, in a box 40 wide and 40 high */
const DZSY = {
  person:'<circle cx="20" cy="9" r="7"/><path d="M6 38c0-13 5-20 14-20s14 7 14 20z"/>',
  tree:'<path d="M20 1 35 24H25.500L36 33H23v6h-6v-6H4L14.500 24H5z"/>',
  cup:'<path d="M7 4h26l-3.500 32c-.2 2-1.500 3-3.500 3H14c-2 0-3.300-1-3.500-3z"/>',
  book:'<path d="M3 8c6-3 12-3 17 1 5-4 11-4 17-1v26c-6-3-12-3-17 1-5-4-11-4-17-1z"/>',
  can:'<path d="M9 7c0-3 5-5 11-5s11 2 11 5v26c0 3-5 5-11 5S9 36 9 33z"/>'
};
let dzId = 0;
const dzSym = (sy, x, y, s, half, col, op) => { const id = "dzh" + (++dzId); return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s / 40 * 1000) / 1000})" fill="${col}"${op ? ` opacity="${op}"` : ""}>${half ? `<clipPath id="${id}"><rect x="0" y="0" width="20" height="40"/></clipPath><g clip-path="url(#${id})">${DZSY[sy] || DZSY.person}</g>` : DZSY[sy] || DZSY.person}</g>`; };

/* ---------------- where everything goes ---------------- */
function dzGeo(d){
  const W = dzWide(d), u = d.H || (d.k === "pict" ? 60 + d.f.length * 46 : d.k === "bar" ? 192 : d.k === "pie" ? 348 : d.k === "dot" ? 226 : 318);
  const g = { W, H:u, k:d.k };
  if(d.k === "col" || d.k === "hist" || d.k === "line" || d.k === "poly" || d.k === "rng"){
    const wide = Math.max(...dzTicks(d).map(v => dzNum(v).length)); g.x = 34 + wide * 7.6; g.y = 30; g.w = W - g.x - 14; g.h = u - g.y - 54; g.y0 = g.y + g.h;
    g.Y = v => g.y0 - v / d.top * g.h; g.V = y => (g.y0 - y) / g.h * d.top;
    if(d.k === "col"){ g.slot = g.w / d.f.length; g.X = i => g.x + g.slot * (i + .5); g.cw = Math.min(g.slot * .62, 66); }
    if(d.k === "hist"){ g.pad = 12; g.slot = (g.w - 2 * g.pad) / d.f.length; g.X = i => g.x + g.pad + g.slot * (i + .5); g.cw = g.slot; g.E = i => g.x + g.pad + g.slot * i; }
    if(d.k === "poly"){ g.slot = g.w / (d.f.length + 1.5); g.E = i => g.x + g.slot * (.75 + i); g.X = i => g.E(i + .5); g.HX = h => g.E(h / 2); g.cw = g.slot; }
    if(d.k === "line" || d.k === "rng"){ const m = d.k === "rng" ? d.f.length + 1 : d.f.length; g.slot = g.w / m; g.X = i => g.x + g.slot * (i + .5); }
  }
  if(d.k === "pict"){ const lw = Math.min(130, Math.max(...d.cats.map(c => c.length)) * 8.4 + 18); g.x = lw; g.y = 30; g.rh = (u - 34 - 30) / d.f.length; g.m = d.slots || Math.ceil(Math.max(...d.f) / d.K) + 1; g.st = Math.min(46, (W - lw - 12) / g.m); g.s = Math.min(g.st - 7, g.rh - 9); g.Y = i => g.y + g.rh * (i + .5); }
  if(d.k === "dot"){ g.n = d.hi - d.lo + 1; g.x = 16; g.w = W - 32; g.slot = Math.min(56, g.w / g.n); g.x += (g.w - g.slot * g.n) / 2; g.w = g.slot * g.n; g.y0 = u - 48; g.mx = Math.max(...d.f) + 1; g.r = Math.min(10.5, g.slot * .36, (g.y0 - 32) / g.mx / 2.15); g.X = i => g.x + g.slot * (i + .5); g.Y = j => g.y0 - 8 - g.r - j * g.r * 2.15; }
  if(d.k === "bar"){ g.x = 20; g.w = W - 40; g.cm = g.w / d.cm; g.y = d.by || 48; g.h = 66; g.X = c => g.x + c * g.cm; }
  if(d.k === "pie"){ g.cx = W / 2; g.cy = d.cy || 184; g.r = 124; g.P = (a, r) => [g.cx + r * Math.sin(a * Math.PI / 180), g.cy - r * Math.cos(a * Math.PI / 180)]; }
  return g;
}
const dzTicks = d => { const o = []; for(let v = 0; v <= d.top + 1e-9; v += d.step) o.push(r10(v)); return o; };
/* the right drawing */
function dzAns(d){
  if(d.k === "bar"){ let s = 0; return d.f.slice(0, -1).map(v => (s = r10(s + v * d.cm / d.N))); }
  if(d.k === "pie"){ let s = 0; return d.f.slice(0, -1).map(v => (s = r10(s + v * 360 / d.N))); }
  if(d.k === "stem") return d.rows.map(r => r.join(" "));
  if(d.k === "pict") return d.f.map(v => v / d.K);
  if(d.k === "poly"){ const o = { "-1":0 }; d.f.forEach((v, i) => { o[2 * i + 1] = v; }); o[2 * d.f.length + 1] = 0; return o; }
  if(d.k === "rng") return [d.rng.lo, d.rng.hi];
  return d.f.slice();
}
/* an empty drawing */
function dzNew(d){
  if(d.k === "bar") return d.f.slice(0, -1).map((v, i) => Math.round((i + 1) * d.cm / d.f.length / d.snap) * d.snap);
  if(d.k === "pie") return d.f.slice(0, -1).map((v, i) => Math.round((i + 1) * 360 / d.f.length / d.snap) * d.snap);
  if(d.k === "stem") return d.rows.map(() => "");
  if(d.k === "poly") return {};
  if(d.k === "line") return d.f.map(() => null);
  if(d.k === "rng") return [0, d.top];   /* the whole scale: always too wide, so a nudge never scores */
  return d.f.map(() => 0);
}

/* a reading nobody took: no point there, and the line goes straight on to the next one, as in the tool */
/* ---------------- the picture ---------------- */
/* o.marks: right or wrong, for each part; o.key: draw the right answer over it; o.done: nothing to drag; o.paper: for the worksheet */
function dzSVG(d, a, o){
  o = o || {}; const g = dzGeo(d), W = g.W, H = g.H, live = !o.done && !o.paper; let b = "", t = "";
  const mk = i => o.marks ? (o.marks[i] ? DZOK : DZNO) : null, A = a || dzNew(d), title = d.title && !o.noTitle, ans = dzAns(d);
  /* on paper, a part left for the student is a line to write on: wl(x, y, w) */
  const wl = (x, y, w, lab) => (lab ? dzT(x, y - 1, lab, { a:"start", fs:10.5, w:650, c:"#64748b" }) : "") + dzL(x + (lab ? lab.length * 5.6 + 5 : 0), y + 2, x + w, y + 2, "#94a3b8", 1.2), blank = o.paper && o.wl;
  if(!title && blank && d.k !== "bar" && d.k !== "pie") b += wl(W * .16, 18, W * .7, "Title:");
  if(title) b += dzT(W / 2 + (g.x && d.k !== "bar" && d.k !== "dot" ? 10 : 0), 17, d.title, { fs:dzFit(d.title, W - 40, 14.5), w:800 });
  const hit = (i, x, y, w, h, lab, val) => live ? `<rect class="dzHit" data-dz="${i}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="transparent" tabindex="0" role="slider" aria-label="${esc(lab)}" aria-valuenow="${val == null ? 0 : val}" aria-valuemin="0" aria-valuemax="${r10(d.top || d.cm || 360)}"/>` : "";
  if(g.Y && g.V){
    /* the grid: thin lines for the small gaps, then the numbered ones */
    if(d.snap < d.step - 1e-9 && d.small !== false) for(let v = 0; v <= d.top + 1e-9; v += d.small || d.snap) b += dzL(g.x, g.Y(v), g.x + g.w, g.Y(v), DZG2, 1);
    dzTicks(d).forEach(v => { b += dzL(g.x, g.Y(v), g.x + g.w, g.Y(v), v ? DZGR : DZINK, v ? 1.2 : 2); if(!o.noNums && (o.nums !== "two" || v <= d.step + 1e-9)) b += dzT(g.x - 7, g.Y(v) + 4.5, dzNum(v), { a:"end", fs:12.5, w:650, c:"#334155" }); });
    b += dzL(g.x, g.y - 4, g.x, g.y0, DZINK, 2);
    if(!o.noNames){ b += dzT(13, g.y + g.h / 2, d.y, { rot:-90, fs:dzFit(d.y, g.h + 40, 12.5), w:650, c:"#334155" }); b += dzT(g.x + g.w / 2, H - 6, d.x, { fs:dzFit(d.x, g.w, 12.5), w:650, c:"#334155" }); }
    else if(blank) b += wl(g.x + g.w * .28, H - 6, g.w * .5) + dzL(12, g.y + g.h * .15, 12, g.y + g.h * .85, "#94a3b8", 1.2);
  }
  if(d.k === "col"){
    d.f.forEach((v, i) => { const x = g.X(i), y = g.Y(A[i] || 0), c = mk(i) || DZC[i % 6];
      if(A[i] > 0) b += dzR(x - g.cw / 2, y, g.cw, g.y0 - y, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6], c, 2);
      if(o.key && mk(i) === DZNO) b += dzR(x - g.cw / 2, g.Y(v), g.cw, g.y0 - g.Y(v), "rgba(22,163,74,.12)", DZOK, 2.4, ' stroke-dasharray="6 4"') + dzT(x, g.Y(v) - 6, dzNum(v), { c:"#15803d", w:800, halo:true });
      if((o.show || (o.paper && o.vals)) && A[i] > 0 && !(o.key && mk(i) === DZNO)) t += dzT(x, y - g.y < 12 ? y + (live ? 24 : 16) : y - (live ? 13 : 8), dzNum(A[i]), { c:DZD[i % 6], w:800, halo:true });
      if(live) t += dzKnob(x, y, DZC[i % 6]);
      b += o.noCats ? wl(x - g.slot * .4, g.y0 + 22, g.slot * .8) : dzT(x, g.y0 + 23, d.cats[i], { fs:dzFit(d.cats[i], g.slot - 4, 12.5) });
      t += hit(i, x - g.slot / 2, g.y - 14, g.slot, g.h + 40, `${d.cats[i]}: the height of the column`, A[i]); });
  }
  if(d.k === "hist"){
    d.f.forEach((v, i) => { const y = g.Y(A[i] || 0), x0 = g.E(i);
      if(A[i] > 0) b += dzR(x0, y, g.slot, g.y0 - y, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : "#bfdbfe", mk(i) || DZHB, 2);
      if(o.key && mk(i) === DZNO) b += dzR(x0 + 2, g.Y(v), g.slot - 4, g.y0 - g.Y(v), "rgba(22,163,74,.12)", DZOK, 2.4, ' stroke-dasharray="6 4"') + dzT(x0 + g.slot / 2, g.Y(v) - 6, dzNum(v), { c:"#15803d", w:800, halo:true });
      if(o.show && A[i] > 0 && !(o.key && mk(i) === DZNO)) t += dzT(x0 + g.slot / 2, y - g.y < 12 ? y + (live ? 24 : 16) : y - (live ? 13 : 8), dzNum(A[i]), { c:DZD[0], w:800, halo:true });
      if(live) t += dzKnob(x0 + g.slot / 2, y, DZHB);
      t += hit(i, x0, g.y - 14, g.slot, g.h + 40, `${d.ed[i]} to less than ${d.ed[i + 1]}: the height of the column`, A[i]); });
    d.ed.forEach((e, i) => { if(o.noEdges) b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6); else b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6) + dzT(g.E(i), g.y0 + 23, dzNum(e), { fs:12.5, w:650 }); });
  }
  if(d.k === "poly"){
    const n = d.f.length;
    d.f.forEach((v, i) => { if(!o.noCols) b += dzR(g.E(i), g.Y(v), g.slot, g.y0 - g.Y(v), "#dbeafe", "#93c5fd", 1.6); });
    d.ed.forEach((e, i) => { b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6) + dzT(g.E(i), g.y0 + 23, dzNum(e), { fs:12.5, w:650 }); });
    const join = (P, c, w, x) => { const K = Object.keys(P).map(Number).sort((p, q) => p - q); return K.length > 1 ? `<path d="M${K.map(h => n1(g.HX(h)) + " " + n1(g.Y(P[h]))).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x || ""}/>` : ""; };
    if(o.key && o.marks && !o.allOK) b += join(ans, DZOK, 3, ' stroke-dasharray="7 5"') + Object.keys(ans).map(h => dzC(g.HX(+h), g.Y(ans[h]), 4.5, "#fff", DZOK, 2.4)).join("");
    t += join(A, o.paper ? "#c2410c" : "#db2777", 3) + Object.keys(A).map(h => dzC(g.HX(+h), g.Y(A[h]), 6, o.marks ? (o.marks[h] ? DZOK : DZNO) : "#db2777", "#fff", 1.6)).join("");
    if(live){ t += `<circle class="dzGhost" r="6" fill="#db2777" opacity="0"/>`; t += `<rect class="dzHit" data-dz="p" x="${g.x}" y="${g.y - 14}" width="${g.w}" height="${n1(g.h + 34)}" fill="transparent" tabindex="0" role="application" aria-label="The histogram. Tap to put a point on it. With the keyboard: arrows to move, Enter to put a point."/>`; }
  }
  if(d.k === "line" || d.k === "rng"){
    const pts = d.k === "rng" ? d.f : A, n = d.f.length, m = d.k === "rng" ? n + 1 : n, L = (P, c, w, x) => { let p = "", up = true; P.forEach((v, i) => { if(v == null) return; p += (up ? "M" : "L") + n1(g.X(i)) + " " + n1(g.Y(v)); up = false; }); return `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x || ""}/>`; };
    const every = Math.max(1, Math.ceil(Math.max(...d.cats.slice(0, m).map(c => c.length)) * 6.8 / (g.slot - 3))); d.cats.slice(0, m).forEach((c, i) => { b += dzL(g.X(i), g.y0, g.X(i), g.y0 + 5, DZINK, 1.4); if((i % every === 0 || i === m - 1 && every === 1) && !o.noCats) b += dzT(g.X(i), g.y0 + 23, c, { fs:12.5 }); });
    if(o.key && o.marks && o.marks.includes(false)) b += L(d.f, DZOK, 2.6, ' stroke-dasharray="7 5"');
    b += L(pts, DZHB, 2.8);
    pts.forEach((v, i) => { if(v == null) return; t += dzC(g.X(i), g.Y(v), live && d.k === "line" ? 7.500 : 5.5, mk(i) && d.k === "line" ? mk(i) : DZHB, "#fff", 1.6); if(o.show && d.k === "line") t += dzT(g.X(i), g.Y(v) - 12, dzNum(v), { c:DZD[0], w:800, halo:true }); });
    if(o.key && o.marks && d.k === "line") d.f.forEach((v, i) => { if(!o.marks[i] && v != null) t += dzC(g.X(i), g.Y(v), 5, "#fff", DZOK, 2.4); if(!o.marks[i] && v == null) t += dzT(g.X(i), g.y0 - 10, "no reading", { fs:10.5, c:"#15803d", w:800, halo:true }); });
    if(live && d.k === "line") d.f.forEach((v, i) => { t += hit(i, g.X(i) - g.slot / 2, g.y - 14, g.slot, g.h + 40, `${d.cats[i]}: the point for this reading`, A[i]); });
    if(d.k === "rng"){
      const x = g.X(n), w = Math.min(g.slot * .84, 34), box = (r, c, f, x2) => dzR(x - w / 2, g.Y(r[1]), w, g.Y(r[0]) - g.Y(r[1]), f, c, 2.4, ' rx="5"' + (x2 || "")), U = d.sh || dzNum;
      b += dzR(x - g.slot * .48, g.y, g.slot * .96, g.h, "rgba(219,39,119,.05)", "#f9a8d4", 1.4, ' stroke-dasharray="5 5" rx="6"');
      if(a || live){ b += box(A, "#db2777", "rgba(219,39,119,.16)"); [0, 1].forEach(j => { const dy = j ? -11 : 21; if(live) t += dzKnob(x, g.Y(A[j]), "#db2777"); t += dzT(x - w / 2 - 6, g.Y(A[j]) + (j ? -2 : 11), U(A[j]), { a:"end", c:"#be185d", w:800, halo:true, fs:13.5 }); if(live) t += `<rect class="dzHit" data-dz="${j}" x="${n1(x - 26)}" y="${n1(g.Y(A[j]) - (j ? 24 : 6))}" width="52" height="30" fill="transparent" tabindex="0" role="slider" aria-label="${j ? "The highest" : "The lowest"} value you expect" aria-valuenow="${A[j]}"/>`; }); }
      if(o.key){ b += box([d.rng.lo, d.rng.hi], DZOK, "rgba(22,163,74,.16)", ' stroke-dasharray="6 4"'); if(d.real != null) t += dzC(x, g.Y(d.real), 7, "#ea580c", "#fff", 2) + dzT(Math.min(x, W - 34), g.Y(Math.max(d.real, A[1], d.rng.hi)) - 12, U(d.real), { c:"#c2410c", w:850, halo:true, fs:14 }); }
    }
  }
  if(d.k === "pict"){
    d.f.forEach((v, i) => { const y = g.Y(i), c = mk(i) || (o.paper ? "#334155" : DZHB), s = g.s; b += dzL(g.x - 6, g.y + g.rh * i, W - 8, g.y + g.rh * i, DZG2, 1.2);
      b += dzT(g.x - 14, y + 5, d.cats[i], { a:"end", fs:dzFit(d.cats[i], g.x - 18, 14) });
      if(live || o.slots) for(let j = 0; j < g.m; j++) b += dzR(g.x + j * g.st + 2, y - s / 2 - 1, g.st - 4, s + 2, "none", o.paper ? "#94a3b8" : "#e2e8f0", o.paper ? 1 : 1.2, ' rx="6" stroke-dasharray="3 4"');
      for(let j = 0; j < Math.ceil(A[i] - 1e-9); j++) b += dzSym(d.sy, g.x + j * g.st + (g.st - s) / 2, y - s / 2, s, A[i] - j < 1 - 1e-9, c);
      if(o.key && mk(i) === DZNO) t += dzT(W - 8, y + 5, `${dzNum(v / d.K)} symbol${v / d.K === 1 ? "" : "s"}`, { a:"end", c:"#15803d", w:850, halo:true, fs:13 });
      if(live) for(let j = 0; j < g.m; j++) t += `<rect class="dzHit slot" data-dz="${i}" data-j="${j}" x="${n1(g.x + j * g.st)}" y="${n1(y - g.rh / 2)}" width="${n1(g.st)}" height="${n1(g.rh)}" fill="transparent"${j ? "" : ` tabindex="0" role="slider" aria-label="${esc(d.cats[i])}: the number of symbols" aria-valuenow="${A[i]}"`}/>`; });
    b += dzL(g.x - 6, g.y, g.x - 6, g.y + g.rh * d.f.length, DZINK, 2);
    if(!d.noKey) b += dzSym(d.sy, W / 2 - 78, H - 25, 20, false, o.paper ? "#334155" : DZHB) + dzT(W / 2 - 50, H - 9, `stands for ${d.K} ${d.of}`, { a:"start", fs:14, w:800 });
  }
  if(d.k === "dot"){
    b += dzL(g.x - 6, g.y0, g.x + g.w + 6, g.y0, DZINK, 2.2);
    for(let i = 0; i < g.n; i++){ const x = g.X(i), m = mk(i); b += dzL(x, g.y0 - 4, x, g.y0 + 4, DZINK, 1.6); if(!o.noNums && (o.nums !== "two" || i < 2)) b += dzT(x, g.y0 + 20, dzNum(d.lo + i), { fs:13.5 });
      for(let j = 0; j < (A[i] || 0); j++) b += dzC(x, g.Y(j), g.r, m && j >= d.f[i] ? "#fecaca" : DZHB, m && j >= d.f[i] ? DZNO : "none", 1.8);
      if(o.key && m === DZNO) for(let j = A[i] || 0; j < d.f[i]; j++) b += dzC(x, g.Y(j), g.r - 1, "rgba(22,163,74,.12)", DZOK, 2, ' stroke-dasharray="4 3"');
      t += hit(i, x - g.slot / 2, 24, g.slot, g.y0, `${d.lo + i}: the number of dots`, A[i]); }
    b += o.noNames && blank ? wl(W * .3, H - 6, W * .4) : dzT(W / 2, H - 6, d.x, { fs:dzFit(d.x, W - 40, 12.5), w:650, c:"#334155" });
  }
  if(d.k === "bar"){
    const cut = [0, ...A, d.cm], rc = [0, ...ans, d.cm];
    if(!o.paper || o.key){ d.f.forEach((v, i) => { const x0 = g.X(cut[i]), x1 = g.X(cut[i + 1]), w = x1 - x0; b += dzR(x0, g.y, w, g.h, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6], DZC[i % 6], 1.8); if(w > 16) t += dzT(x0 + w / 2, g.y + g.h / 2 + 5, d.cats[i], { fs:dzFit(d.cats[i], w - 6, 14), w:800, c:DZINK, cls:"dzN" }); if(o.show && w > 30) t += dzT(x0 + w / 2, g.y + g.h / 2 + 22, `${dzNum(r10(cut[i + 1] - cut[i]))} cm`, { fs:11.5, c:"#334155", cls:"dzN" }); }); }
    else b += dzR(g.x, g.y, g.w, g.h, "#fff", DZINK, 2);
    if(!o.paper){ const y = g.y + g.h + 14; b += dzR(g.x - 8, y, g.w + 16, 32, "#fffbeb", "#fcd34d", 1.2, ' rx="4"'); for(let m = 0; m <= Math.round(d.cm * 10); m++){ const L = m % 10 === 0 ? 12 : m % 5 === 0 ? 9 : 5; b += dzL(g.X(m / 10), y, g.X(m / 10), y + L, "#78350f", m % 10 ? .8 : 1.3); if(m % 10 === 0) b += dzT(g.X(m / 10), y + 25, m / 10, { fs:12, w:700, c:"#78350f" }); } b += dzT(g.x + g.w, y + 46, "centimetres", { a:"end", fs:11, w:650, c:"#92400e" }); }
    if(o.key && o.marks && o.marks.includes(false)) rc.slice(1, -1).forEach((c, j) => { t += dzL(g.X(c), g.y - 8, g.X(c), g.y + g.h + 8, DZOK, 3, ' stroke-dasharray="6 5"'); });
    if(live) A.forEach((c, j) => { t += dzL(g.X(c), g.y - 6, g.X(c), g.y + g.h + 14, DZINK, 2.4) + dzKnob(g.X(c), g.y - 8, DZINK, true) + `<rect class="dzHit" data-dz="${j}" x="${n1(g.X(c) - 15)}" y="${g.y - 26}" width="30" height="${g.h + 40}" fill="transparent" tabindex="0" role="slider" aria-label="The line between ${esc(d.cats[j])} and ${esc(d.cats[j + 1])}" aria-valuenow="${c}" aria-valuemin="0" aria-valuemax="${d.cm}"/>`; });
  }
  if(d.k === "pie"){
    const cut = [0, ...A, 360], rc = [0, ...ans, 360], sec = (p, q, r) => { if(q - p >= 359.9) return `M${g.cx} ${g.cy - r}A${r} ${r} 0 1 1 ${g.cx - .1} ${g.cy - r}Z`; const P0 = g.P(p, r), P1 = g.P(q, r); return `M${g.cx} ${g.cy}L${n1(P0[0])} ${n1(P0[1])}A${r} ${r} 0 ${q - p > 180 ? 1 : 0} 1 ${n1(P1[0])} ${n1(P1[1])}Z`; };
    if(!o.paper || o.key) d.f.forEach((v, i) => { if(cut[i + 1] - cut[i] < .5) return; b += `<path d="${sec(cut[i], cut[i + 1], g.r)}" fill="${mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6]}" stroke="${DZC[i % 6]}" stroke-width="1.6"/>`; const w = cut[i + 1] - cut[i], P = g.P((cut[i] + cut[i + 1]) / 2, w < 32 ? g.r * .8 : g.r * .62); t += dzT(P[0], P[1] + (o.show ? -1 : 5), d.cats[i], { fs:w < 32 ? 11 : 13.5, w:800, cls:"dzN", halo:w < 32 }); if(o.show) t += dzT(P[0], P[1] + 14, `${dzNum(r10(w))}°`, { fs:12, w:750, c:"#334155", cls:"dzN" }); });
    else b += dzC(g.cx, g.cy, g.r, "#fff", DZINK, 2) + dzL(g.cx, g.cy, g.cx, g.cy - g.r, DZINK, 2) + dzC(g.cx, g.cy, 2.6, DZINK);
    if(!o.paper){ for(let m = 0; m < 360; m += 5){ const L = m % 30 === 0 ? 11 : m % 10 === 0 ? 7 : 4, p = g.P(m, g.r + 3), q = g.P(m, g.r + 3 + L); b += dzL(p[0], p[1], q[0], q[1], "#64748b", m % 30 ? .9 : 1.6); if(m % 30 === 0){ const z = g.P(m, g.r + 27); b += dzT(z[0], z[1] + 4, `${m}°`, { fs:11.5, w:700, c:"#475569" }); } } b += dzL(g.cx, g.cy, g.cx, g.cy - g.r, DZINK, 2.4); }
    if(o.key && o.marks && o.marks.includes(false)) rc.slice(1, -1).forEach(c => { const p = g.P(c, g.r + 6); t += dzL(g.cx, g.cy, p[0], p[1], DZOK, 3, ' stroke-dasharray="6 5"'); });
    if(live) A.forEach((c, j) => { const p = g.P(c, g.r - 2); t += dzL(g.cx, g.cy, p[0], p[1], DZINK, 2.4) + dzKnob(p[0], p[1], DZINK, true) + `<circle class="dzHit" data-dz="${j}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="20" fill="transparent" tabindex="0" role="slider" aria-label="The line between ${esc(d.cats[j])} and ${esc(d.cats[j + 1])}" aria-valuenow="${c}" aria-valuemin="0" aria-valuemax="360"/>`; });
  }
  return `<svg class="dz${live ? " live" : ""}" data-k="${d.k}" viewBox="0 0 ${W} ${H}" data-vw="${W}" data-vh="${H}" role="${live ? "group" : "img"}" aria-label="${esc(d.title || "A graph")}">${b}${t}</svg>`;
}
const dzKnob = (x, y, c, both) => `<g class="dzKnob" pointer-events="none"><circle cx="${n1(x)}" cy="${n1(y)}" r="9" fill="#fff" stroke="${c}" stroke-width="2.6"/>${both ? `<path d="M${n1(x - 4.5)} ${n1(y)}h9" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>` : `<path d="M${n1(x - 3.2)} ${n1(y - 1.7)}l3.200 -3.200 3.200 3.200M${n1(x - 3.2)} ${n1(y + 1.7)}l3.200 3.200 3.200 -3.200" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`;

/* the leaves of a stem-and-leaf plot, typed a row at a time */
const dzLeaves = s => (String(s || "").match(/\d/g) || []).map(Number);
function dzStem(d, a, o){
  o = o || {}; const lock = o.done;
  return `<div class="dzStem" role="group" aria-label="${esc(d.title)}"><div class="dzStT">${d.title}</div>` + d.rows.map((r, i) => { const m = o.marks ? (o.marks[i] ? " right" : " wrong") : "";
    return `<div class="dzStR"><span class="dzS">${d.lo + i}</span><input class="cell ans dzLv${m}" data-dzv="${i}" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40" value="${esc(a[i] || "")}"${lock ? " readonly" : ""} aria-label="The leaves for the stem ${d.lo + i}">${o.key && o.marks && !o.marks[i] ? `<span class="dzStK">${r.length ? r.join(" ") : "no leaves"}</span>` : ""}</div>`; }).join("") + `<div class="dzStKey">Key: ${d.key}</div></div>`;
}

/* ---------------- dragging, tapping, keys ---------------- */
/* every change redraws the picture; the pointer is followed on the window, so a redraw never drops a drag */
function dzBind(host, s, changed){
  const d = s.dz, snap = v => r10(Math.round(v / d.snap) * d.snap);
  const svg = () => host.querySelector("svg.dz"), redraw = f => { host.innerHTML = dzSVG(d, s.a, s.o()); if(f != null){ const e = host.querySelector(`[data-dz="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const el = svg(), m = el.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const set = (i, v) => { if(s.a[i] !== v){ s.a[i] = v; s.touched = true; changed(); return true; } return false; };
  const lim = (j, v) => { const A = s.a, top = d.k === "bar" ? d.cm : 360, a = j ? A[j - 1] + d.snap : d.snap, b = j < A.length - 1 ? A[j + 1] - d.snap : top - d.snap; return clamp(v, a, b); };
  const put = (i, p, g) => {
    if(d.k === "col" || d.k === "hist" || d.k === "line") return set(i, clamp(snap(g.V(p[1])), 0, d.top));
    if(d.k === "bar") return set(i, r10(lim(i, snap((p[0] - g.x) / g.cm))));
    if(d.k === "pie"){ let a = Math.atan2(p[0] - g.cx, g.cy - p[1]) * 180 / Math.PI; if(a < 0) a += 360; const c = s.a[i]; if(Math.abs(a - c) > 200) a = a < 180 ? 360 : 0; return set(i, r10(lim(i, snap(a)))); }
    if(d.k === "rng"){ const v = clamp(snap(g.V(p[1])), 0, d.top); return set(i, i ? Math.max(v, r10(s.a[0] + d.snap)) : Math.min(v, r10(s.a[1] - d.snap))); }
  };
  host.addEventListener("pointerdown", e => {
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h || e.button) return; e.preventDefault();
    const g = dzGeo(d), p = at(e), id = h.dataset.dz; let i = +id;
    if(d.k === "pict"){ const x = p[0] - g.x, v = clamp(Math.floor(x / g.st * 2) / 2 + .5, .5, g.m), now = s.a[i]; set(i, v === now ? v - .5 : v); redraw(i); return; }
    if(d.k === "dot"){ const c = s.a[i] || 0, top = g.Y(c - 1) - g.r; set(i, c && p[1] > top ? c - 1 : Math.min(c + 1, g.mx + 1)); redraw(i); return; }
    if(d.k === "poly"){ const q = polyAt(p, g), P = s.a, near = Object.keys(P).find(h2 => Math.hypot(g.HX(+h2) - p[0], g.Y(P[h2]) - p[1]) < 13); if(near != null) delete P[near]; else P[q.h] = q.v; s.touched = true; changed(); redraw(); return; }
    /* two lines close together share a handle's space: the nearest one is meant, or the one on the side the pointer moves to */
    const line2 = d.k === "bar" || d.k === "pie", val = q => { if(d.k === "bar") return (q[0] - g.x) / g.cm; let a = Math.atan2(q[0] - g.cx, g.cy - q[1]) * 180 / Math.PI; return a < 0 ? a + 360 : a; }, off = v => d.k === "bar" ? Math.abs(g.X(v) - p[0]) : Math.hypot(g.P(v, g.r - 2)[0] - p[0], g.P(v, g.r - 2)[1] - p[1]);
    let near = []; if(line2){ const D = s.a.map((v, j) => [off(v), j]).sort((x, y) => x[0] - y[0]); i = D[0][1]; near = D.filter(x => x[0] < D[0][0] + 14 && x[0] < 24).map(x => x[1]).sort((x, y) => x - y); }
    const was = s.a[i], on = d.k === "line" && was != null && Math.hypot(g.X(i) - p[0], g.Y(was) - p[1]) < 14, from = p; let moved = false;
    if(!on && !line2){ put(i, p, g); redraw(i); }
    const mv = ev => { const q = at(ev); if(!moved && Math.hypot(q[0] - from[0], q[1] - from[1]) < 4) return; if(!moved && near.length > 1){ const v = val(q), L = near.map(j => s.a[j]), up2 = v - val(from); i = Math.abs(up2) < 180 && up2 < 0 && v < Math.max(...L) ? near[0] : near[near.length - 1]; } moved = true; if(put(i, q, g)) redraw(i); };
    const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if(on && !moved){ set(i, null); redraw(i); } };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  const polyAt = (p, g) => { const n = d.f.length, h = clamp(Math.round((p[0] - g.E(0)) / g.slot * 2), -1, 2 * n + 1); return { h, v:clamp(snap(g.V(p[1])), 0, d.top) }; };
  if(d.k === "poly"){
    host.addEventListener("pointermove", e => { const el = host.querySelector(".dzGhost"); if(!el || e.pointerType === "touch") return; const g = dzGeo(d), q = polyAt(at(e), g); el.setAttribute("cx", g.HX(q.h)); el.setAttribute("cy", g.Y(q.v)); el.setAttribute("opacity", s.a[q.h] === q.v ? 0 : .35); });
    host.addEventListener("pointerleave", () => { const el = host.querySelector(".dzGhost"); if(el) el.setAttribute("opacity", 0); });
  }
  let kc = null;
  host.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h) return;
    const up = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key], i = +h.dataset.dz;
    if(d.k === "poly"){
      const n = d.f.length; kc = kc || { h:1, v:0 };
      if(e.key === "ArrowLeft") kc.h = Math.max(-1, kc.h - 1); else if(e.key === "ArrowRight") kc.h = Math.min(2 * n + 1, kc.h + 1); else if(e.key === "ArrowUp") kc.v = Math.min(d.top, r10(kc.v + d.snap)); else if(e.key === "ArrowDown") kc.v = Math.max(0, r10(kc.v - d.snap));
      else if(e.key === " " || e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); if(s.a[kc.h] === kc.v) delete s.a[kc.h]; else s.a[kc.h] = kc.v; s.touched = true; changed(); redraw("p"); } else return;
      e.preventDefault(); const g = dzGeo(d), el = host.querySelector(".dzGhost"); if(el){ el.setAttribute("cx", g.HX(kc.h)); el.setAttribute("cy", g.Y(kc.v)); el.setAttribute("opacity", .5); } return;
    }
    if((e.key === "Delete" || e.key === "Backspace") && d.k === "line"){ e.preventDefault(); set(i, null); redraw(i); return; }
    if(!up) return; e.preventDefault();
    const st = d.k === "pict" ? .5 : d.k === "dot" ? 1 : d.snap, c = s.a[i] == null ? (up > 0 ? -st : st) : s.a[i], v = r10(c + up * st), mx = d.k === "pict" ? dzGeo(d).m : d.k === "dot" ? dzGeo(d).mx + 1 : d.top;
    if(d.k === "bar" || d.k === "pie") set(i, r10(lim(i, v))); else if(d.k === "rng") set(i, i ? Math.max(Math.min(v, d.top), r10(s.a[0] + d.snap)) : Math.min(Math.max(0, v), r10(s.a[1] - d.snap))); else set(i, clamp(v, 0, mx));
    redraw(i);
  });
}

/* ---------------- marking a drawing ---------------- */
function dzMark(s){
  const d = s.dz, a = s.a, ans = dzAns(d), n = d.f ? d.f.length : 0;
  if(d.k === "stem"){
    if(d.rows.every((r, i) => empty(a[i]))) return { invalid:"Type the leaves first: the ones digit of every value." };
    const got = a.map(dzLeaves), mk = got.map((L, i) => L.join() === d.rows[i].join()), all = got.map((L, i) => L.slice().sort((p, q) => p - q).join() === d.rows[i].join());
    if(mk.every(Boolean)) return { ok:true, marks:mk };
    const bad = mk.map((x, i) => x ? -1 : i).filter(i => i >= 0), k = bad[0], st = d.lo + k;
    if(all.every(Boolean)) return { ok:false, marks:mk, fix:"Those are the right leaves. Now put the leaves in each row in order, from the smallest to the largest." };
    const big = a.some(x => /\d{3,}/.test(String(x)) ? false : /\b\d\d\b/.test(String(x)) && d.lo > 0 && String(x).match(/\b\d\d\b/g).some(z => Math.floor(+z / 10) >= d.lo && Math.floor(+z / 10) <= d.lo + d.rows.length - 1));
    const uq = !got[k].some((x, i) => got[k].indexOf(x) !== i) && d.rows[k].some((x, i) => d.rows[k].indexOf(x) !== i) && [...new Set(d.rows[k])].join() === got[k].slice().sort((p, q) => p - q).join();
    return { ok:false, marks:mk, fix:big ? "Only the ones digit goes in a leaf. The tens are already there, as the stem." : uq ? `A value that comes up twice needs two leaves. Look at the row for ${st}.` : !d.rows[k].length ? `Nothing is ${d.lo + k === 0 ? "below 10" : `in the ${st}0s`}, so that row stays empty.` : `Look again at the row for ${st}: ${d.rows[k].length} value${d.rows[k].length === 1 ? "" : "s"} ${d.rows[k].length === 1 ? "is" : "are"} ${st ? `in the ${st}0s` : "below 10"}.` };
  }
  if(!s.touched) return { invalid:{ col:"Drag the columns to their heights first.", hist:"Drag the columns to their heights first.", pict:"Tap to put the symbols in first.", dot:"Tap above the numbers to put the dots in first.", line:"Plot the points first.", poly:"Put the points in first.", bar:"Drag the lines first.", pie:"Drag the lines first.", rng:"Drag the two ends of the range first." }[d.k] };
  if(d.k === "rng"){
    const w = a[1] - a[0], sw = Math.max(d.rng.hi - d.rng.lo, d.dp ? .2 : 2), wide = w > sw * 2.6 + (d.dp ? .3 : 3), ov = Math.max(0, Math.min(a[1], d.rng.hi) - Math.max(a[0], d.rng.lo)), half = ov >= (d.rng.hi - d.rng.lo) * .5 - 1e-9;
    const ok = half && !wide; return { ok, marks:[ok], fix:ok ? null : wide ? "That range is too wide to be much use." : (a[0] + a[1]) / 2 > (d.rng.hi + d.rng.lo) / 2 ? "That range is too high." : (a[0] + a[1]) / 2 < (d.rng.hi + d.rng.lo) / 2 && !half ? "That range is too low." : "That range misses too many of the likely readings." };
  }
  if(d.k === "poly"){
    const mk = {}; Object.keys(a).forEach(h => { mk[h] = ans[h] != null && ans[h] === a[h]; }); const K = Object.keys(ans), miss = K.filter(h => a[h] !== ans[h]), extra = Object.keys(a).filter(h => !mk[h]);
    if(!miss.length && !extra.length) return { ok:true, marks:mk };
    const inner = K.filter(h => +h > 0 && +h < 2 * n), ends = K.filter(h => !inner.includes(h)), edge = Object.keys(a).filter(h => +h % 2 === 0 && a[h] > 0).length;
    return { ok:false, marks:mk, fix:edge >= 2 ? "Put each point above the middle of its class, not above the edge." : inner.every(h => a[h] === ans[h]) && !extra.length ? "The points on the columns are right. Now bring the line down to 0 at both ends: half a class before the first column and half a class after the last." : extra.length && ends.some(h => a[h] !== 0) && Object.keys(a).some(h => a[h] === 0) && inner.every(h => a[h] === ans[h]) ? "The line comes down to 0 at the middle of the next empty class on each side, half a class past the columns." : "Each point sits at the middle of the top of its column." };
  }
  if(d.k === "bar" || d.k === "pie"){
    const top = d.k === "bar" ? d.cm : 360, A0 = [0, ...a, top], R0 = [0, ...ans, top], tol = d.k === "bar" ? .051 : 2.01, mk = d.f.map((v, i) => Math.abs((A0[i + 1] - A0[i]) - (R0[i + 1] - R0[i])) <= tol), ok = mk.every(Boolean), i = mk.indexOf(false);
    if(ok) return { ok, marks:mk };
    const got = r10(A0[i + 1] - A0[i]), want = r10(R0[i + 1] - R0[i]), U = d.k === "bar" ? " cm" : "°", one = r10(top / d.N);
    return { ok, marks:mk, fix:`${Math.abs(got - d.f[i]) < .01 && d.f[i] !== want ? `${d.f[i]} is the number of ${d.of}, not ${d.k === "bar" ? "a length" : "an angle"}. ` : `Look at ${d.cats[i]}. `}${Number.isInteger(one * 10) || d.k === "bar" ? `Each ${d.one} gets ${d.k === "bar" ? `${dzNum(d.cm)} ÷ ${d.N} = ${dzNum(rd(d.cm / d.N, 2))} cm` : `360° ÷ ${d.N} = ${dzNum(one)}°`}, so ${d.cats[i]} is ${d.f[i]} × ${dzNum(rd(top / d.N, 2))}${U} = ${dzNum(want)}${U}.` : `${d.cats[i]} is ${d.f[i]} out of ${d.N}, so it gets ${d.f[i]}/${d.N} of ${top}${U}: ${dzNum(want)}${U}.`}` };
  }
  if(d.k === "pict"){
    const mk = d.f.map((v, i) => Math.abs(a[i] - ans[i]) < 1e-9), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    return { ok:false, marks:mk, fix:a[i] === d.f[i] ? `One symbol stands for ${d.K} ${d.of}, not 1. ${d.f[i]} ÷ ${d.K} = ${dzNum(ans[i])}, so ${d.cats[i]} needs ${dzNum(ans[i])} symbol${ans[i] === 1 ? "" : "s"}.` : `${d.cats[i]}: ${d.f[i]} ÷ ${d.K} = ${dzNum(ans[i])}, so it needs ${dzNum(ans[i])} symbol${ans[i] === 1 ? "" : "s"}${Number.isInteger(ans[i]) ? "" : ": the last one is only half"}.` };
  }
  if(d.k === "dot"){
    const mk = d.f.map((v, i) => (a[i] || 0) === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    const x = d.lo + i; return { ok:false, marks:mk, fix:d.f.every((v, j) => (a[j] || 0) === (v ? 1 : 0)) ? "A value that comes up again gets another dot on top of the first one." : `${x} comes up ${d.f[i] === 0 ? "no times" : d.f[i] === 1 ? "once" : d.f[i] === 2 ? "twice" : wordN(d.f[i]) + " times"} in the list, so it needs ${d.f[i] ? wordN(d.f[i]) : "no"} dot${d.f[i] === 1 ? "" : "s"}.` };
  }
  if(d.k === "line"){
    const mk = d.f.map((v, i) => a[i] === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    const gap = d.f.findIndex((v, j) => v == null && a[j] != null), m = d.f.findIndex((v, j) => v != null && a[j] == null);
    return { ok:false, marks:mk, fix:gap >= 0 ? `There is no reading for ${d.cats[gap]}, so there is no point there. We don’t know what it was.` : m >= 0 ? `The point for ${d.cats[m]} is missing.` : `The reading for ${d.cats[i]} is ${dzNum(d.f[i])}, and your point is at ${dzNum(a[i])}. ${d.gapT || ""}` };
  }
  const mk = d.f.map((v, i) => (a[i] || 0) === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
  const nm = d.k === "hist" ? `the class ${d.ed[i]} to <${d.ed[i + 1]}` : d.cats[i];
  return { ok:false, marks:mk, fix:d.raw && d.k === "hist" && d.f[i] !== (a[i] || 0) ? `Count again for ${nm}: ${d.f[i]} value${d.f[i] === 1 ? "" : "s"} go${d.f[i] === 1 ? "es" : ""} there. A value on an edge goes in the class that starts with it.` : `Look at ${nm}: it should be ${dzNum(d.f[i])}, and your column stops at ${dzNum(a[i] || 0)}. ${d.gapT || ""}` };
}
