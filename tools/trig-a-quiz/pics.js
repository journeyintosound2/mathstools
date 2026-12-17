/* =====================================================================
   PICTURES ON THE CARD (tools/trig-a-quiz/pics.js; shared with the
   worksheet). A right-angled triangle drawn to scale from the tool's own
   corners() (the right angle at C, θ at A, so from A the hypotenuse is
   AB, the opposite side BC and the adjacent side AC), in any of the
   tool's eight orientations, with:
     the angle marked at A or B (an arc and its label: θ, 35°, 38°41′),
     the corners' letters, a label on any side (a length, x, ?),
     the sides clickable and named (the "label the sides" answer), or one
     side to pick, or boxes on paper to write the names in.
   Every label is a box placed outside its side by the side's outward
   normal, so the words never touch the lines. The drawing is laid out
   at a trial size, its labels and all, and the size is searched for so
   the whole picture (labels included) fills the frame.
   ===================================================================== */
const PC = (() => {
  const COL = { hyp:"#0f172a", opp:"#c2410c", adj:"#1d4ed8", unk:"#db2777", ang:"#7c3aed", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", ans:"#15803d", bad:"#dc2626" };
  const NM = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  const NM1 = { hyp:"H", opp:"O", adj:"A" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const len = v => Math.hypot(v[0], v[1]);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* rough width of a label at size fs */
  const tw = (s, fs, ui) => { const t = String(s); const marks = (t.match(/[′″°]/g) || []).length; return (t.length - marks) * fs * (ui ? .58 : .55) + marks * fs * .3; };
  function outN(p1, p2, cen){
    const d = nrm(sub(p2, p1)); let n = [-d[1], d[0]];
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* where a w × h box goes so its nearest edge is gap outside the side */
  function boxOut(p1, p2, cen, w, h, gap){
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], n = outN(p1, p2, cen);
    const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + gap;
    return [m[0] + n[0] * d, m[1] + n[1] * d];
  }
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zθα]$/.test(s) || o.it;
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}>${escT(s)}</text>`;
  };
  /* the layout at scale s (origin anywhere): the corners and every label's box */
  function layout(o, s){
    const P0 = corners(o.opp, o.adj, o.ori || { r:0, m:false }), fs = o.fs || 17, lab = o.labs || {};
    const T = p => [p[0] * s, -p[1] * s];
    const A = T(P0.A), B = T(P0.B), C = T(P0.C), cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const geo = { AB:[A, B], BC:[B, C], AC:[A, C] }, boxes = [], L = { A, B, C, cen, geo, fs, items:[] };
    const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
    /* an angle and its label: inside the corner when it fits, else just outside the corner's other side */
    const angle = (V, P, Q, txt, col) => {
      const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]), a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
      let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
      const short = Math.min(len(sub(P, V)), len(sub(Q, V)));
      const r = Math.min(28, short * .28), bi = a1 + d / 2, item = { t:"ang", V, a1, a2, d, r, col, txt };
      if(txt != null && txt !== ""){
        const lw = tw(txt, fs), lh = fs, half = Math.abs(d) / 2;
        const need = Math.max(r + lh * .75, (Math.max(lw, lh) / 2 + 3) / Math.max(.08, Math.sin(half)));
        if(need <= short * .62){ const dd = Math.max(r + 6 + lh * .5, need); item.at = [V[0] + Math.cos(bi) * dd, V[1] + Math.sin(bi) * dd]; }
        else {
          /* a narrow corner: past the arc, just outside the side from V to the right angle */
          const ua = nrm(sub(C, V)), n = outN(V, C, cen), dd = r + lw / 2 + 8, off = lh * .7 + 6;
          item.at = [V[0] + ua[0] * dd + n[0] * off, V[1] + ua[1] * dd + n[1] * off];
        }
        box(item.at, lw, lh);
      }
      L.items.push(item);
    };
    if(o.mark === "A") angle(A, C, B, o.angLab, o.angCol || COL.ang);
    if(o.mark === "B") angle(B, C, A, o.angLab, o.angCol || COL.ang);
    if(o.mark2) o.mark2.at === "A" ? angle(A, C, B, o.mark2.lab, o.mark2.col || COL.muted) : angle(B, C, A, o.mark2.lab, o.mark2.col || COL.muted);
    if(o.L) [["A", A], ["B", B], ["C", C]].forEach(([k, p]) => { const d = nrm(sub(p, cen)), c = [p[0] + d[0] * fs * .95, p[1] + d[1] * fs * .95]; L.items.push({ t:"let", at:c, s:o.L[k] }); box(c, fs, fs); });
    Object.keys(geo).forEach(g => {
      const v = lab[g]; if(!v || v.t == null || v.t === "") return;
      const [p, q] = geo[g], w = tw(v.t, fs), c = boxOut(p, q, cen, w, fs, 6);
      L.items.push({ t:"lab", at:c, s:v.t, c:v.c, w:v.w }); box(c, w, fs);
    });
    if(o.click) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], pf = fs * .86, ph = fs * 1.45;
      /* the pills are laid out at their widest ("hypotenuse ✗") so the picture doesn't move as names change */
      const pw = tw("hypotenuse ✗", pf, true) + 18, c = boxOut(p, q, cen, pw, ph, 7);
      L.items.push({ t:"pill", g, at:c, pf, ph }); box(c, pw, ph);
      if(o.right){ const c2 = boxOut(p, q, cen, pw, ph, 7 + ph + 4); box(c2, tw(NM[o.right[g]], pf, true), ph); }
    });
    if(o.slots) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], bw = fs * 3.3, bh = fs * 1.5, c = boxOut(p, q, cen, bw, bh, 6);
      L.items.push({ t:"slot", g, at:c, bw, bh }); box(c, bw, bh);
    });
    const xs = [A[0], B[0], C[0]].concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = [A[1], B[1], C[1]].concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    L.bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    return L;
  }
  const move = (L, dx, dy) => {
    const m = p => [p[0] + dx, p[1] + dy];
    ["A", "B", "C", "cen"].forEach(k => { L[k] = m(L[k]); });
    Object.keys(L.geo).forEach(g => { L.geo[g] = L.geo[g].map(m); });
    L.items.forEach(it => { if(it.at) it.at = m(it.at); if(it.V) it.V = m(it.V); });
  };
  /* o: { opp, adj, ori, mark ("A" | "B" | null), angLab, angCol, mark2:{ at, lab, col }, L:{ A, B, C }, labs:{ AB:{ t, c }, … },
          click, tags:{ AB:role|null }, marks:{ AB:true|false } (after a check), right:{ AB:role } (the answer, once settled),
          sel (a picked side), bad (a wrong pick), pick (clickable for one pick),
          slots (paper boxes), key (paper key: the names in the boxes), W, H, fs, cls } */
  function tri(o){
    o = o || {};
    const W = o.W || 440, H = o.H || 270, pad = 6, P0 = corners(o.opp, o.adj, o.ori || { r:0, m:false }), lab = o.labs || {}, clickable = !!(o.click || o.pick);
    /* search the scale: the largest that keeps the whole picture, labels and all, inside the frame */
    const ext = Math.max(...[P0.A, P0.B, P0.C].map(p => Math.abs(p[0]))) + Math.max(...[P0.A, P0.B, P0.C].map(p => Math.abs(p[1])));
    let lo = 1e-3, hi = Math.max(W, H) * 2 / Math.max(1e-6, ext), Lb = null;
    for(let k = 0; k < 28; k++){
      const s = (lo + hi) / 2, L = layout(o, s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; Lb = L; } else hi = s;
    }
    const L = Lb || layout(o, lo);
    move(L, (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0], (H - (L.bb[3] - L.bb[1])) / 2 - L.bb[1]);
    const { A, B, C, geo, fs } = L;
    let h = `<svg class="pcPic pcTri${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A right-angled triangle")}">`;
    h += `<polygon points="${[A, B, C].map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${o.fill || "#f8fafc"}" stroke="none"/>`;
    const sideCol = g => {
      if(o.click && o.tags){ const t = o.tags[g]; if(o.right){ return t === o.right[g] ? COL.ans : COL.bad; } if(o.marks && t) return o.marks[g] ? COL.ans : COL.bad; return t ? COL[t] : COL.soft; }
      if(o.pick){ if(o.right) return g === o.right.g ? COL.ans : g === o.sel ? COL.bad : COL.soft; if(o.bad && g === o.sel && g === o.bad) return COL.bad; return g === o.sel ? COL.ang : COL.ink; }
      return lab[g] && lab[g].line ? lab[g].line : COL.ink;
    };
    const sideW = g => (o.click && o.tags && o.tags[g]) || (o.pick && (g === o.sel || (o.right && g === o.right.g))) ? 4.6 : (lab[g] && lab[g].bold ? 3.6 : 2.6);
    Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], dash = lab[g] && lab[g].dash ? ' stroke-dasharray="9 6"' : "";
      h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${sideCol(g)}" stroke-width="${sideW(g)}" stroke-linecap="round"${dash}/>`;
    });
    const u1 = nrm(sub(A, C)), v1 = nrm(sub(B, C)), qq = Math.min(15, len(sub(A, C)) * .18, len(sub(B, C)) * .18);
    h += `<path d="M${f1(C[0] + u1[0] * qq)} ${f1(C[1] + u1[1] * qq)} L${f1(C[0] + u1[0] * qq + v1[0] * qq)} ${f1(C[1] + u1[1] * qq + v1[1] * qq)} L${f1(C[0] + v1[0] * qq)} ${f1(C[1] + v1[1] * qq)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
    L.items.forEach(it => {
      if(it.t === "ang"){
        const { V, a1, a2, d, r } = it, e1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], e2 = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${it.col}" stroke-width="2.2"/>`;
        if(it.at) h += tx(it.at[0], it.at[1], it.txt, fs, it.col);
      } else if(it.t === "let") h += tx(it.at[0], it.at[1], it.s, fs * 1.02, COL.muted, { it:true });
      else if(it.t === "lab") h += tx(it.at[0], it.at[1], it.s, fs, it.c || COL.ink, { w:it.w });
    });
    /* clickable sides: a wide invisible line and, to name them, a pill */
    if(clickable) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g];
      let pill = "";
      if(o.click){
        const it = L.items.find(x => x.t === "pill" && x.g === g), role = (o.tags || {})[g];
        const lockedOk = o.right ? role === o.right[g] : null, nm = (role ? NM[role] : "?") + (o.right && !lockedOk ? " ✗" : "");
        const pf = it.pf, ph = it.ph, pw = tw(nm, pf, true) + 18, c = boxOut(p, q, L.cen, pw, ph, 7);
        const mk = !o.right && o.marks && role ? o.marks[g] : null;
        const bc = o.right ? (lockedOk ? COL.ans : COL.bad) : mk != null ? (mk ? COL.ans : COL.bad) : role ? COL[role] : "#a78bfa", bg = o.right ? (lockedOk ? "#dcfce7" : "#fef2f2") : mk != null ? (mk ? "#dcfce7" : "#fef2f2") : role ? "#fff" : "#f5f3ff";
        pill = `<rect x="${f1(c[0] - pw / 2)}" y="${f1(c[1] - ph / 2)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(ph / 2)}" fill="${bg}" stroke="${bc}" stroke-width="1.8"${role || o.right ? "" : ' stroke-dasharray="4 3"'}/>`
          + `<text x="${f1(c[0])}" y="${f1(c[1] + pf * .34)}" text-anchor="middle" font-size="${f1(pf)}" font-weight="850" class="ui" fill="${o.right ? (lockedOk ? "#166534" : "#991b1b") : mk != null ? (mk ? "#166534" : "#991b1b") : role ? COL[role] : "#6d28d9"}">${escT(nm)}</text>`;
        if(o.right && !lockedOk){ const c2 = boxOut(p, q, L.cen, pw, ph, 7 + ph + 4); pill += `<text x="${f1(c2[0])}" y="${f1(c2[1] + pf * .34)}" text-anchor="middle" font-size="${f1(pf)}" font-weight="850" class="ui" fill="#166534">${escT(NM[o.right[g]])}</text>`; }
      }
      const role = o.click ? (o.tags || {})[g] : null;
      const lockAttr = o.right ? "" : ` tabindex="0" role="button" aria-label="Side ${o.L ? o.L[g[0]] + o.L[g[1]] : g}${o.click ? ": " + (role ? NM[role] : "not named yet") : ""}"`;
      h += `<g class="tSide${o.right ? " done" : ""}" data-g="${g}"${lockAttr}><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="transparent" stroke-width="30" stroke-linecap="round"/>${pill}</g>`;
    });
    /* paper: a box on each side to write the name in (the key writes it) */
    L.items.filter(x => x.t === "slot").forEach(it => {
      const c = it.at;
      h += `<rect x="${f1(c[0] - it.bw / 2)}" y="${f1(c[1] - it.bh / 2)}" width="${f1(it.bw)}" height="${f1(it.bh)}" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>`;
      if(o.key && o.key[it.g]) h += `<text x="${f1(c[0])}" y="${f1(c[1] + fs * .3)}" text-anchor="middle" font-size="${f1(fs * .86)}" font-weight="850" class="ui" fill="${COL.ans}">${o.key[it.g]}</text>`;
    });
    return h + `</svg>`;
  }
  return { tri, COL, NM, NM1 };
})();
