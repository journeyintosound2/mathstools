/* =====================================================================
   PICTURES (tools/trig-d-quiz/pics.js), drawn in px for the card, in the
   series' colours (across, cos and x blue; up, sin and y orange; tan
   green; the angle purple; what we want pink; the related angle teal):
   PD.circle  the unit circle with the stick at θ and the point P, its
              coordinates printed (or one of them asked for)
   PD.graph   y = sin x, cos x or tan x from 0° to 360° on a grid, with
              points marked and a level line
   PD.incl    a line through the origin at θ to the x-axis (m = tan θ)
   PD.half    the special triangles: half a square, half an equilateral
              triangle, with the sides as the question gives them
   PD.pick    the unit circle with a point at every multiple of 30° and
              45°: click every solution (the equations at Sweet and Mild)
   ===================================================================== */
const PD = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e6eefb", axis:"#475569", sin:"#ea580c", sinD:"#c2410c",
    cos:"#2563eb", cosD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", ang:"#7c3aed", unk:"#db2777", rel:"#0e7490", ok:"#16a34a", bad:"#dc2626" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const R2 = Math.PI / 180, cs = a => Math.cos(a * R2), sn = a => Math.sin(a * R2);
  const MF = `var(--mathFont, 'Cambria Math', Cambria, 'STIX Two Math', serif)`;
  /* a label: italic letters in ‹…›, a halo so lines don't cut it */
  /* a label with a square root in it (√3, −√3/2, 1/√2): the font's √ sits high and has no bar,
     so the root is drawn: a tick and a bar over the number, the rest of the label set around it */
  const cw = (t, fs) => [...t.replace(/[‹›]/g, "")].reduce((n, ch) => n + fs * (/[0-9]/.test(ch) ? .56 : /[\/]/.test(ch) ? .42 : ch === " " ? .3 : /[−=+]/.test(ch) ? .72 : .55), 0);
  function radTxt(x, y, s, o){
    const fs = o.fs || 15, c = o.c || COL.ink, w = o.w || 650, parts = [], re = /√(\d+)/g;
    let m, last = 0;
    while((m = re.exec(s))){ if(m.index > last) parts.push({ t:s.slice(last, m.index) }); parts.push({ r:m[1] }); last = re.lastIndex; }
    if(last < s.length) parts.push({ t:s.slice(last) });
    const tick = fs * .5, wid = parts.map(p => p.r ? tick + cw(p.r, fs) + fs * .06 : cw(p.t, fs)), total = wid.reduce((a, b) => a + b, 0);
    let x0 = o.a === "start" ? x : o.a === "end" ? x - total : x - total / 2;
    const yb = y + fs * .35, yt = yb - fs * .86;
    let h = "";
    parts.forEach((p, i) => {
      if(p.r){
        const xs = x0, xe = x0 + wid[i];
        const d = `M${f1(xs)} ${f1(yb - fs * .36)} L${f1(xs + fs * .11)} ${f1(yb - fs * .43)} L${f1(xs + fs * .26)} ${f1(yb + fs * .04)} L${f1(xs + tick - fs * .04)} ${f1(yt)} L${f1(xe)} ${f1(yt)}`;
        h += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(fs * .32)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<text x="${f1(xs + tick)}" y="${f1(yb)}" font-size="${fs}" font-weight="${w}" text-anchor="start" fill="${c}" font-family="${MF}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${esc(p.r)}</text>`;
      } else if(p.t.trim()) h += `<text x="${f1(x0)}" y="${f1(yb)}" font-size="${fs}" font-weight="${w}" text-anchor="start" fill="${c}" font-family="${MF}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${esc(p.t).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`)}</text>`;
      x0 += wid[i];
    });
    return h;
  }
  function txt(x, y, s, o){
    o = o || {};
    if(/√\d/.test(String(s)) && !o.ui) return radTxt(x, y, String(s), o);
    const fs = o.fs || 15, c = o.c || COL.ink, w = o.w || 650, fam = o.ui ? "" : ` font-family="${MF}"`;
    const body = esc(s).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`).replace(/\^\{([^}]*)\}/g, `<tspan dy="-.45em" font-size=".7em">$1</tspan><tspan dy=".45em"> </tspan>`);
    return `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${fs}" font-weight="${w}" text-anchor="${o.a || "middle"}" fill="${c}"${fam} stroke="#fff" stroke-width="${o.halo === false ? 0 : 4}" stroke-linejoin="round" paint-order="stroke">${body}</text>`;
  }
  const ln = (a, b, c, w, dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w || 2}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`;
  const PA = (C, r, a) => [C[0] + r * cs(a), C[1] - r * sn(a)];
  function arcPath(C, r, a0, a1){
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 4)), pts = [];
    for(let i = 0; i <= n; i++){ const p = PA(C, r, a0 + (a1 - a0) * i / n); pts.push(f1(p[0]) + "," + f1(p[1])); }
    return pts.join(" ");
  }
  /* the axes and the circle: W×W, the circle's radius r */
  function frame(W, o){
    o = o || {};
    const C = [W / 2, W / 2], r = W * (o.rf || .34);
    let h = ln([C[0] - r * 1.32, C[1]], [C[0] + r * 1.32, C[1]], COL.axis, 1.6) + ln([C[0], C[1] + r * 1.32], [C[0], C[1] - r * 1.32], COL.axis, 1.6);
    h += txt(C[0] + r * 1.38, C[1], "‹x›", { fs:15, c:COL.axis, a:"start" }) + txt(C[0] + 6, C[1] - r * 1.38, "‹y›", { fs:15, c:COL.axis, a:"start" });
    h += `<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${f1(r)}" fill="none" stroke="${COL.ink}" stroke-width="2"/>`;
    if(o.ticks !== false){
      h += txt(C[0] + r + 4, C[1] + 11, "1", { fs:12, c:COL.muted, a:"start", ui:true }) + txt(C[0] - r - 4, C[1] + 11, "−1", { fs:12, c:COL.muted, a:"end", ui:true })
        + txt(C[0] + 5, C[1] - r - 9, "1", { fs:12, c:COL.muted, a:"start", ui:true }) + txt(C[0] + 5, C[1] + r + 11, "−1", { fs:12, c:COL.muted, a:"start", ui:true });
    }
    if(o.quads) [[1, 45], [2, 135], [3, 225], [4, 315]].forEach(([q, a]) => { const p = PA(C, r * .72, a); h += txt(p[0], p[1], ["", "1st", "2nd", "3rd", "4th"][q], { fs:12, c:COL.soft, ui:true, w:800 }); });
    return { C, r, h };
  }
  /* ---------------- the unit circle with P ----------------
     o: { th (degrees, any; drawn from 0 with its turns), W, px, py (the coordinates as printed: strings, "?" for asked),
          arc (true: the angle's arc, with its label lab), lab, drop (a dashed line down to the x-axis), quads, aria } */
  function circle(o){
    const W = o.W || 300, F = frame(W, o), C = F.C, r = F.r, th = o.th;
    let h = `<svg class="pdPic pdCircle" viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(o.aria || "The unit circle")}">` + F.h;
    const P = PA(C, r, th);
    if(o.arc !== false){
      const turns = Math.abs(th) > 360, n = Math.max(12, Math.ceil(Math.abs(th) / 5)), pts = [], r0 = r * .2;
      for(let i = 0; i <= n; i++){ const t = th * i / n, rr = r0 + (turns ? r * .1 * Math.abs(t) / 360 : 0); const p = PA(C, rr, t); pts.push(f1(p[0]) + "," + f1(p[1])); }
      h += `<polyline points="${pts.join(" ")}" fill="none" stroke="${COL.ang}" stroke-width="2.2"/>`;
      const last = PA(C, r0 + (turns ? r * .1 * Math.abs(th) / 360 : 0), th), prev = PA(C, r0 + (turns ? r * .1 * Math.abs(th * .97) / 360 : 0), th * .97);
      const d = [last[0] - prev[0], last[1] - prev[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L], nn = [-u[1], u[0]];
      h += `<path d="M${f1(last[0])} ${f1(last[1])} L${f1(last[0] - u[0] * 8 + nn[0] * 4)} ${f1(last[1] - u[1] * 8 + nn[1] * 4)} L${f1(last[0] - u[0] * 8 - nn[0] * 4)} ${f1(last[1] - u[1] * 8 - nn[1] * 4)} Z" fill="${COL.ang}"/>`;
      if(o.lab){ const mid = th / 2, lp = PA(C, r * .2 + 22, Math.abs(th) > 300 ? th * .25 : mid); h += txt(lp[0], lp[1], o.lab, { fs:14, c:COL.ang }); }
    }
    if(o.drop){ h += ln(P, [P[0], C[1]], COL.sin, 2.2, "5 4") + ln(C, [P[0], C[1]], COL.cos, 3); }
    h += ln(C, P, COL.ink, 3) + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="5" fill="${COL.ink}"/>`;
    /* P's label: outside the circle, along the stick */
    const lp = PA(C, r + 26, th), right = cs(th) > .25, left = cs(th) < -.25;
    const lab = o.px != null ? `P(${o.px}, ${o.py})` : "P";
    h += txt(lp[0] + (right ? -6 : left ? 6 : 0), lp[1] + (sn(th) < -.5 ? 6 : sn(th) > .5 ? -6 : 0), lab, { fs:15, a:right ? "start" : left ? "end" : "middle", c:COL.ink });
    return h + `</svg>`;
  }
  /* ---------------- a graph: y = f(x), 0° to 360° ----------------
     o: { f, W, H, pts:[{ a, v?, lab, c, drop }], k (a level line), kLab, aria, both (sin and cos together) } */
  function graph(o){
    const W = o.W || 440, H = o.H || 250, f = o.f, tan = f === "tan";
    const lo = tan ? -3.2 : -1.2, hi = tan ? 3.2 : 1.2, L = 40, Rm = 18, T = 16, B = 26;
    const X = a => L + (W - L - Rm) * a / 360, Y = v => T + (H - T - B) * (hi - v) / (hi - lo);
    let h = `<svg class="pdPic pdGraph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A graph")}">`;
    for(let a = 0; a <= 360; a += 30) h += ln([X(a), Y(hi)], [X(a), Y(lo)], a % 90 ? "#eef2f7" : COL.grid, a % 90 ? 1 : 1.4);
    const ys = tan ? [-3, -2, -1, 1, 2, 3] : [-1, -.5, .5, 1];
    ys.forEach(v => { h += ln([X(0), Y(v)], [X(360), Y(v)], COL.grid, 1.1); });
    h += ln([X(0), Y(0)], [X(360) + 8, Y(0)], COL.axis, 1.6) + ln([X(0), Y(hi)], [X(0), Y(lo)], COL.axis, 1.6);
    /* the axis numbers go on after the curves, on a white halo, so a curve never runs through one */
    let labs = "";
    for(let a = 90; a <= 360; a += 90) labs += txt(X(a) + (a === 360 ? -4 : 0), Y(0) + 13, a + "°", { fs:11.5, c:COL.muted, ui:true, w:700 });
    if(o.fine) for(let a = 30; a < 360; a += 30) if(a % 90) labs += txt(X(a), Y(0) + 13, a + "°", { fs:10, c:COL.soft, ui:true, w:600 });
    ys.forEach(v => { h += txt(X(0) - 5, Y(v), (v < 0 ? "−" : "") + Math.abs(v), { fs:11, c:COL.muted, a:"end", ui:true, w:700 }); });
    h += txt(X(360) + 10, Y(0) - 10, "‹x›", { fs:14, c:COL.axis, a:"start" });
    const curve = (g, c) => {
      if(g === "tan"){
        let out = "";
        [[0, 90], [90, 270], [270, 360]].forEach(([a0, a1]) => {
          const pts = [];
          for(let a = a0; a <= a1; a += 1){ if(Math.abs(cs(a)) < .02) continue; const v = sn(a) / cs(a); if(v < lo - .5 || v > hi + .5) continue; pts.push(f1(X(a)) + "," + f1(Y(Math.max(lo, Math.min(hi, v))))); }
          if(pts.length > 1) out += `<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`;
        });
        [90, 270].forEach(a => { out += ln([X(a), Y(hi)], [X(a), Y(lo)], COL.soft, 1.4, "5 5"); });
        return out;
      }
      const pts = []; for(let a = 0; a <= 360; a += 2) pts.push(f1(X(a)) + "," + f1(Y(g === "sin" ? sn(a) : cs(a))));
      return `<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`;
    };
    if(o.both){ h += curve("sin", COL.sin) + curve("cos", COL.cos); h += txt(X(95), Y(1) - 10, "‹y› = sin ‹x›", { fs:13, c:COL.sinD, a:"start" }) + txt(X(8), Y(1) - 10, "‹y› = cos ‹x›", { fs:13, c:COL.cosD, a:"start" }); }
    else { h += curve(f, COL[f]); const la = f === "sin" ? 100 : f === "cos" ? 200 : 20, lv = f === "tan" ? 2.4 : f === "sin" ? 1.05 : -1.05;
      h += txt(X(la), Y(lv) - (f === "cos" ? -14 : 8), `‹y› = ${f} ‹x›`, { fs:13, c:COL[f + "D"], a:"start" }); }
    h += labs;
    if(o.k != null){ const yk = Math.max(lo, Math.min(hi, o.k)); h += ln([X(0), Y(yk)], [X(360), Y(yk)], COL.unk, 2, "7 5"); if(o.kLab !== false) h += txt(X(360), Y(yk) + (yk >= 0 ? -10 : 14), o.kLab || `‹y› = ${o.k}`, { fs:13, c:COL.unk, a:"end" }); }
    (o.pts || []).forEach(p => {
      const v = p.v != null ? p.v : f === "sin" ? sn(p.a) : f === "cos" ? cs(p.a) : sn(p.a) / cs(p.a), c = p.c || COL.ang;
      if(p.drop !== false) h += ln([X(p.a), Y(v)], [X(p.a), Y(0)], c, 1.6, "4 4");
      h += `<circle cx="${f1(X(p.a))}" cy="${f1(Y(v))}" r="5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
      if(p.lab) h += txt(X(p.a) + (p.dx || 0), Y(v) + (v >= 0 ? -14 : 16) + (p.dy || 0), p.lab, { fs:13, c });
    });
    return h + `</svg>`;
  }
  /* ---------------- a line through the origin at θ to the x-axis ----------------
     o: { th (0–180, not 90), W, H, lab (θ's label), mLab (the line's label), aria } */
  function incl(o){
    const W = o.W || 340, H = o.H || 240, C = [W / 2, H * .62], s = Math.min(W, H) * .2, th = o.th;
    let h = `<svg class="pdPic pdIncl" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A line")}">`;
    for(let i = -6; i <= 6; i++){ const x = C[0] + i * s * .5; if(x > 4 && x < W - 4) h += ln([x, 6], [x, H - 6], "#eef2f7", 1); }
    for(let i = -6; i <= 6; i++){ const y = C[1] + i * s * .5; if(y > 4 && y < H - 4) h += ln([6, y], [W - 6, y], "#eef2f7", 1); }
    h += ln([10, C[1]], [W - 10, C[1]], COL.axis, 1.6) + ln([C[0], H - 8], [C[0], 8], COL.axis, 1.6);
    h += txt(W - 12, C[1] - 12, "‹x›", { fs:14, c:COL.axis, a:"end" }) + txt(C[0] + 8, 14, "‹y›", { fs:14, c:COL.axis, a:"start" });
    /* the line, long enough to leave the picture */
    const L = Math.hypot(W, H), p1 = [C[0] + L * cs(th), C[1] - L * sn(th)], p2 = [C[0] - L * cs(th), C[1] + L * sn(th)];
    h += `<clipPath id="pdIc"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath><g clip-path="url(#pdIc)">` + ln(p2, p1, COL.tan, 3) + `</g>`;
    /* the angle from the positive x-axis, anticlockwise */
    const r = s * .55;
    h += `<polyline points="${arcPath(C, r, 0, th)}" fill="none" stroke="${COL.ang}" stroke-width="2.2"/>`;
    const lp = PA(C, r + 16, th / 2);
    h += txt(lp[0], lp[1], o.lab || "θ", { fs:15, c:COL.ang });
    if(o.mLab){ const mp = PA(C, Math.min(W, H) * .42, th); h += txt(mp[0] + (cs(th) >= 0 ? 10 : -10), mp[1] - 8, o.mLab, { fs:14, c:COL.tanD, a:cs(th) >= 0 ? "start" : "end" }); }
    return h + `</svg>`;
  }
  /* ---------------- the special triangles ----------------
     o: { tri:"45" | "30", W, H, sides:{ a (bottom), b (upright), h (hypotenuse) } as printed ("?" for asked, "" for none),
          ang:{ bl, top } (angle labels at the bottom left and the top), aria } */
  function half(o){
    const s = o.sides || {}, an = o.ang || {};
    const base = 1, up = o.tri === "45" ? 1 : Math.sqrt(3), wide = o.whole && o.tri !== "45" ? 2 : 1;
    /* the picture is as big as the triangle (and its whole, when drawn) needs, plus room for the labels */
    const k = o.tri === "45" ? 150 : 110, H = up * k + 58 + (o.whole && o.tri === "45" ? 0 : 0), W = wide * base * k + 120;
    const x0 = 66, y0 = H - 30;
    const A = [x0, y0], Bp = [x0 + base * k, y0], T = [x0 + base * k, y0 - up * k];
    let h = `<svg class="pdPic pdHalf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A right triangle")}">`;
    if(o.whole){
      /* the whole square or equilateral triangle, faint, behind the half */
      const other = o.tri === "45" ? [x0, y0 - up * k] : [x0 + 2 * base * k, y0];
      h += `<polygon points="${[A, other, T].map(p => p.map(f1).join(",")).join(" ")}" fill="#f8fafc" stroke="${COL.faint}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      if(o.tri === "45") h += `<polygon points="${[A, Bp, T, other].map(p => p.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.faint}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    }
    h += `<polygon points="${[A, Bp, T].map(p => p.map(f1).join(",")).join(" ")}" fill="rgba(148,163,184,.12)" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    h += `<polyline points="${[[Bp[0] - 13, Bp[1]], [Bp[0] - 13, Bp[1] - 13], [Bp[0], Bp[1] - 13]].map(p => p.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.6"/>`;
    const sl = (p, q, t, nx, ny, c) => { if(!t) return ""; const m = [(p[0] + q[0]) / 2 + nx, (p[1] + q[1]) / 2 + ny]; return txt(m[0], m[1], t, { fs:16, c:t === "?" ? COL.unk : (c || COL.ink), a:nx > 3 ? "start" : nx < -3 ? "end" : "middle" }); };
    h += sl(A, Bp, s.a, 0, 18) + sl(Bp, T, s.b, 10, 0) + sl(A, T, s.h, -12, -10);
    if(an.bl){ h += `<polyline points="${arcPath(A, 30, 0, o.tri === "45" ? 45 : 60)}" fill="none" stroke="${COL.ang}" stroke-width="2"/>`; const lp = PA(A, 46, o.tri === "45" ? 22 : 30); h += txt(lp[0], lp[1], an.bl, { fs:14, c:COL.ang }); }
    if(an.top){ const a0 = 270, a1 = o.tri === "45" ? 225 : 240; h += `<polyline points="${arcPath(T, 26, a1, a0)}" fill="none" stroke="${COL.ang}" stroke-width="2"/>`; const lp = PA(T, 42, (a0 + a1) / 2); h += txt(lp[0], lp[1], an.top, { fs:14, c:COL.ang }); }
    return h + `</svg>`;
  }
  /* ---------------- click every solution ----------------
     o: { W, f, k (the value; drawn as a line when line is true), kLab, line, sel:[angles] (chosen), marks:{ angle:"ok"|"bad"|"miss" }, labels ("all" | "sel"),
          locked } */
  const PICK = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  function pick(o){
    const W = o.W || 340, F = frame(W, { rf:.35, ticks:true }), C = F.C, r = F.r, sel = new Set(o.sel || []), marks = o.marks || {};
    let h = `<svg class="pdPic pdPick" viewBox="0 0 ${W} ${W}" role="group" aria-label="${esc(o.aria || "The unit circle: click every solution")}">` + F.h;
    if(o.line){
      const ext = 1.3, c = COL.unk;
      if(o.f === "sin"){ const y = C[1] - o.k * r; h += ln([C[0] - r * ext, y], [C[0] + r * ext, y], c, 2.2, "8 5") + txt(C[0] + r * ext, y + (o.k > .8 ? 14 : -11), o.kLab || `‹y› = ${o.k}`, { fs:13, c, a:"end" }); }
      else if(o.f === "cos"){ const x = C[0] + o.k * r; h += ln([x, C[1] + r * ext], [x, C[1] - r * ext], c, 2.2, "8 5") + txt(x + 6, C[1] - r * ext + 4, o.kLab || `‹x› = ${o.k}`, { fs:13, c, a:"start" }); }
      else { const t = Math.atan(o.k) / R2, p1 = PA(C, r * ext, t), p2 = PA(C, r * ext, t + 180); h += ln(p2, p1, c, 2.2, "8 5") + txt(p1[0] - 6, p1[1] + (t > 0 ? -8 : 14), o.kLab || `slope ${o.k}`, { fs:13, c, a:"end" }); }
    }
    PICK.forEach(a => {
      const P = PA(C, r, a), on = sel.has(a), m = marks[a];
      const fill = m === "ok" ? COL.ok : m === "bad" ? COL.bad : on ? COL.ang : "#fff", stroke = m === "miss" ? COL.ok : m === "bad" ? COL.bad : on ? COL.ang : COL.soft;
      const showLab = o.labels === "all" || on || m;
      const lp = PA(C, r + 20, a);
      h += `<g class="pkA${o.locked ? " locked" : ""}" data-a="${a}" role="button" tabindex="${o.locked ? -1 : 0}" aria-pressed="${on}" aria-label="${a} degrees">`
        + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="16" fill="transparent"/>`
        + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${on || m ? 7.5 : 6}" fill="${fill}" stroke="${stroke}" stroke-width="${m === "miss" ? 2.6 : 2}"${m === "miss" ? ` stroke-dasharray="3 2.4"` : ""}/>`
        + (showLab ? txt(lp[0], lp[1], a + "°", { fs:12.5, c:m === "bad" ? COL.bad : m === "ok" || m === "miss" ? COL.tanD : on ? COL.ang : COL.muted, ui:true, w:on || m ? 850 : 700 }) : "")
        + `</g>`;
    });
    return h + `</svg>`;
  }
  return { circle, graph, incl, half, pick, PICK, COL };
})();
