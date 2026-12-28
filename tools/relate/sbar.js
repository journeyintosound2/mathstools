  /* ================= relate/sbar.js: bar models for a story and its equation (Stage 4 Equations, 28 December 2026) =================
     After solve.js. Two rows of the same length: two ways to say one amount. Boxes of x are purple, numbers blue, the other amount grey. Lengths are to scale, with the number that works in the boxes of x.
       rowsL(L, o)       the two rows for a line of solve.js, { T, B, v }, or null when it can’t be drawn. Something taken away goes to the other row, and a part (x/3) is drawn three times, so every box is a whole one
       BR(L, o)          the state of a picture: { m:"bar", T, B, len, rt, rb, eq }. o.u writes a number ($6), rt and rb the words over and under the rows, len the length that fills the board
       rawR(L, m, L2, o) the same rows with a move made but not tidied up: what goes is faded and dashed, or the rows are cut into equal groups and one group is kept
       barX(sp, b, A, B, t, o)  draws it on its way from one state to another · miniB(state, w, h) a small one to choose from
       a piece: { t:"x" | "n" | "q" | "o", v its length, lab, c:"x" "b" "c" "k", g:group, gone, id } */
  const SBC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], b:["#dbeafe", "#2563eb", "#1e3a8a"], c:["#e2e8f0", "#64748b", "#0f172a"], k:["#dcfce7", "#16a34a", "#14532d"], o:["#f8fafc", "#94a3b8", "#94a3b8"], r:["#fee2e2", "#dc2626", "#991b1b"] };
  function rowsL(L, o){
    o = o || {}; const v = o.v == null ? solX(L) : o.v, u = o.u || nB; if(v == null || v < -1e-9) return null;
    const den = S1 => S1.a && !isInt(S1.a) && !(S1.k > 1) ? frV(S1.a).d : 1, q = Math.max(L.l.q || 1, L.r.q || 1, den(L.l), den(L.r)); if(q > 6) return null;
    const R = { l:[], r:[] }, ot = { l:"r", r:"l" }; let ok = true, bn = 0;
    const X = (s, n, g) => { for(let i = 0; i < n; i++) R[s].push({ t:"x", v, lab:"~x~", c:"x", g:g == null ? i : g }); }, N = (s, n, g, c) => { if(n > 0) R[s].push({ t:"n", n, v:n, lab:u(n), c, g }); };
    ["l", "r"].forEach(s => {
      const S1 = L[s], a = S1.a, b = S1.b, k = S1.k || 1, c = a ? "b" : "c", tot = !a; if(S1.k > 1 && !isInt(a) || a < 0){ ok = false; return; }
      if(S1.q > 1){ if(S1.q !== q || !isInt(a)) { ok = false; return; } X(s, a, a > 1 ? null : 0); if(b > 0) N(s, b, "e", c); else if(b < 0) N(ot[s], -b, "o", "b"); return; }
      const xa = nrm(a * q); if(!isInt(xa)){ ok = false; return; }
      if(k > 1){ for(let i = 0; i < k; i++){ X(s, a, "g" + i); if(b > 0) N(s, b, "g" + i, c); } if(b < 0) for(let i = 0; i < k; i++) N(ot[s], -b, "o" + i, "b"); return; }
      X(s, xa); if(b > 0) for(let i = 0; i < q; i++) N(s, b, "n" + i, c); else if(b < 0) for(let i = 0; i < q; i++) N(ot[s], -b, "o" + i, "b");
    });
    if(!ok || !R.l.length || !R.r.length || R.l.length > 13 || R.r.length > 13) return null; const len = z => z.reduce((a, p) => a + p.v, 0); if(!eq0(len(R.l), len(R.r))) return null;
    /* what is taken away stands after the amount that is left */
    ["l", "r"].forEach(s => { R[s] = R[s].filter(p => !/^o/.test(p.g)).concat(R[s].filter(p => /^o/.test(p.g))); });
    const up = L.l.a ? "l" : "r"; return Object.assign({ T:nmP(R[up], "T"), B:nmP(R[ot[up]], "B"), v }, { len:len(R.l) });
  }
  /* names, so that a piece keeps its place from one picture to the next */
  function nmP(P, r){ const N = {}; return P.map(p => { const k = p.t + (p.gone ? "g" : "") + (p.c === "b" ? "b" : ""); N[k] = (N[k] || 0) + 1; return Object.assign({}, p, { id:p.id || r + k + N[k] }); }); }
  const BR = (L, o) => { o = o || {}; const R = rowsL(L, o); return R ? Object.assign({ m:"bar" }, R, { full:o.len || R.len, rt:o.rt || "", rb:o.rb || "", eq:o.eq || "" }) : null; };
  function rawR(L, m, L2, o){
    const A = rowsL(L, o), Z = rowsL(L2, o), u = (o && o.u) || nB, base = (T, B) => Object.assign({ m:"bar", T:nmP(T, "T"), B:nmP(B, "B"), v:A.v, full:o.len || A.len, rt:o.rt || "", rb:o.rb || "" }), [op, n] = m; if(!A) return null;
    if(op === "-" && A.T.some(p => p.t === "n" && !p.gone)){ const go = (P, n0) => { let d = n0; const q = A.T.filter(p => p.t === "n").length; return P.flatMap(p => { if(p.t !== "n" || d <= 1e-9) return [p]; const w = Math.min(d, p.v); d = nrm(d - w); const l = nrm(p.v - w); return (l > 1e-9 ? [Object.assign({}, p, { n:l, v:l, lab:u(l), id:null })] : []).concat([{ t:"n", n:w, v:w, lab:u(w), c:"b", gone:true, g:"z" + p.g }]); }); }, tot = A.T.filter(p => p.t === "n").reduce((a, p) => a + p.v, 0), T = A.T.map(p => p.t === "n" ? Object.assign({}, p, { gone:true, id:null }) : p); return base(T, A.B.length > 1 ? A.B.flatMap(p => go([p], n)) : go(A.B, tot)); }
    if(op === "x" && n < 0){ const c = -n, cut = P => { const xs = P.filter(p => p.t === "x").length; let i = 0; return P.map(p => p.t === "x" ? (i++, i > xs - c ? Object.assign({}, p, { gone:true, id:null }) : p) : p); }; return base(cut(A.T), cut(A.B)); }
    if(op === "/" && Z){ const cut = (P, S1) => P.length > 1 && P.length % n === 0 ? P.map((p, i) => Object.assign({}, p, { gone:i >= P.length / n, g:"h" + Math.floor(i / (P.length / n)), id:null })) : null, one = (R1, r) => { const G2 = []; for(let i = 0; i < n; i++) R1.forEach((p, j) => G2.push(Object.assign({}, p, { gone:i > 0, g:"h" + i, id:`${r}d${i}_${j}` }))); return G2; }; return base(cut(A.T) || one(Z.T, "T"), one(Z.B, "B")); }
    return null;
  }

  /* ---------------- drawing ---------------- */
  /* where every piece goes: x from 0 to full */
  function sbPos(M){ const O = {}; ["T", "B"].forEach(r => { let x = 0; M[r].forEach((p, i, P) => { O[p.id] = { p, r, x, w:p.v, first:!i || P[i - 1].g !== p.g, last:i === P.length - 1 || P[i + 1].g !== p.g }; x += p.v; }); }); return O; }
  const sbH = b => clamp(b.h * .19, G.u * 2, G.u * 3.5);
  function sbGeo(b, M, o){ const u = G.u, eq = M.eq || o && o.eqR, tg = o && o.tight, tp = M.rt || M.nx ? 1.9 : 1.2, bt = M.rb ? 1.9 : 1.2, eh = eq ? tg ? 2.4 : 3.2 : 0, fx = (tp + bt + .55 + eh) * u, H = clamp((b.h - fx) / 2, u * 1.25, sbH(b)), pad = Math.min(u * .8, b.w * .03), w = Math.min(b.w - 2 * pad, u * 46), x0 = b.x + (b.w - w) / 2, y0 = b.y + Math.max(0, (b.h - fx - 2 * H) * .42) + u * tp; return { x0, w, H, yT:y0, yB:y0 + H + u * .55, yE:y0 + 2 * H + u * .55 + u * (bt + (tg ? 1.9 : 2.7)) }; }
  function sbPc(sp, key, x, y, w, H, p, op, lt, first, last){
    if(op < .01 || w < .5) return; const C = SBC[p.c] || SBC.b, u = G.u, l = first ? 1.5 : .5, r = last ? 1.5 : .5, gone = p.gone; sp.push(rawS(key, `<rect x="${f1(x + l)}" y="${f1(y)}" width="${f1(Math.max(1, w - l - r))}" height="${f1(H)}" rx="${f1(Math.min(6, w * .2))}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${G.u > 13 ? 2.2 : 1.7}"${gone ? ` stroke-dasharray="5 4" fill-opacity=".35"` : ""}/>${gone ? `<path d="M${f1(x + 4)} ${f1(y + H - 4)}L${f1(x + w - 4)} ${f1(y + 4)}" stroke="${C[1]}" stroke-width="1.6" opacity=".55"/>` : ""}`, { z:lt ? 4 : 1, o:op }));
    if(!p.lab) return; const fm = p.t === "x" ? H * .56 : H * .46, k = txW(p.lab, 1), fs = Math.min(fm, (w - 5) / Math.max(.1, k)), mn = Math.max(10, u * .72);
    if(fs >= mn || p.t === "x" && fs >= 9.5) sp.push(txS(key + "t", x + w / 2, y + H / 2 + fs * .35, p.lab, { fs, c:gone ? COL.muted : C[2], fix:true, own:true, halo:false, z:lt ? 4 : 2, o:op }));
    else { const f2 = Math.max(10.2, Math.min(u * .86, (w + 1) / Math.max(.1, k))), up = /^T/.test(p.id || "T"), yy = up ? y - f2 * .3 : y + H + f2 * .95; sp.push(txS(key + "t", x + w / 2, yy, p.lab, { fs:f2, c:C[2], fix:true, own:true, z:lt ? 4 : 3, o:op })); }
  }
  const sbSm = (p, H, w) => { const k = txW(p.lab || "", 1), fs = Math.min(p.t === "x" ? H * .56 : H * .46, (w - 5) / Math.max(.1, k)); return p.lab && !(fs >= Math.max(10, G.u * .72) || p.t === "x" && fs >= 9.5); };
  function barX(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, ky = o.key || "sb"; if(op < .01) return; const gA = sbGeo(b, A, o), gB = sbGeo(b, B, o), F = {}; ["x0", "w", "H", "yT", "yB", "yE"].forEach(k => { F[k] = lerp(gA[k], gB[k], t); });
    const full = lerp(A.full, B.full, t), s = F.w / full, PA = sbPos(A), PB = sbPos(B), ids = new Set([...Object.keys(PA), ...Object.keys(PB)]), len = M => M.T.reduce((a, p) => a + p.v, 0), Y = r => r === "T" ? F.yT : F.yB;
    /* the two ends, so that the rows can be seen to be the same length */
    const lA = len(A), lB = len(B), Ln = lerp(lA, lB, t) * s; if(!(B.blank && A.blank)) sp.push(rawS(ky + "e", `<path d="M${f1(F.x0)} ${f1(F.yT - u * .5)}V${f1(F.yB + F.H + u * .5)}M${f1(F.x0 + Ln)} ${f1(F.yT - u * .5)}V${f1(F.yB + F.H + u * .5)}" stroke="${COL.soft}" stroke-width="1.6" stroke-dasharray="3 4"/>`, { z:0, o:op }));
    let sT0 = false, sB0 = false; ids.forEach(id => { const a = PA[id], c = PB[id], z = t < .5 ? a || c : c || a, q = a && c ? 1 : a ? 1 - seg(t, 0, .55) : seg(t, .35, 1), x = a && c ? lerp(a.x, c.x, t) : z.x, w = a && c ? lerp(a.w, c.w, t) : z.w; if(sbSm(z.p, F.H, w * s) && q > .4){ if(z.r === "T") sT0 = true; else sB0 = true; } sbPc(sp, ky + id, F.x0 + x * s, Y(z.r), w * s, F.H, z.p, op * q, 0, z.first, z.last); });
    const cp = (k, w, y, up) => { if(w) capS(sp, ky + k, F.x0 + 1, y, w, { a:"start", fs:Math.min(u * .92, F.w / Math.max(1, txW(w, 1, "ui"))), o:op }); };
    const mv1 = sT0 ? u * 1.05 : 0, mv2 = sB0 ? u * 1.05 : 0; cp("rt", B.rt || A.rt, F.yT - u * .62 - mv1); cp("rb", B.rb || A.rb, F.yB + F.H + u * 1.25 + mv2);
    const e = B.eq || "", e0 = A.eq || ""; if(e || e0){ const one = (E, q, k) => { if(!E || q < .01) return; const K = exK(E.split(" = ")[0]).concat([["t", " = "]], exK(E.split(" = ")[1])), fs = Math.min(u * (o.tight ? 1.7 : 2.1), (F.w - u) / Math.max(1, rowW(K, 1))); rowE(sp, ky + k, F.x0 + F.w / 2, F.yE, K, fs, { o:op * q, c:B.eqC || COL.ink }); }; if(e === e0) one(e, 1, "q"); else { one(e0, 1 - seg(t, 0, .4), "q0"); one(e, seg(t, .4, 1), "q"); } }
    if(B.nx) sp.push(txS(ky + "nx", F.x0 + F.w, F.yT - u * .62 - mv1, B.nx, { a:"end", fs:u * 1.02, c:COL.times, fix:true, own:true, o:op * (A.nx === B.nx ? 1 : seg(t, .5, 1)) }));
  }
  /* a small one, for a choice on a card */
  function miniB(M, W, H){
    const s = (W - 8) / M.T.reduce((a, p) => a + p.v, 0), h = (H - 13) / 2; let out = ""; ["T", "B"].forEach((r, j) => { let x = 4; const y = 4 + j * (h + 5); M[r].forEach(p => { const w = p.v * s, C = SBC[p.c] || SBC.b, lab = String(p.lab).replace(/~/g, ""), fs = Math.min(h * .56, (w - 3) / Math.max(.4, lab.length * .56)); out += `<rect x="${f1(x + .8)}" y="${f1(y)}" width="${f1(Math.max(1, w - 1.6))}" height="${f1(h)}" rx="3" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.5"/>`; if(fs >= 7) out += `<text x="${f1(x + w / 2)}" y="${f1(y + h / 2 + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" font-weight="700" fill="${C[2]}" font-family="Cambria Math, STIX Two Math, Cambria, serif"${p.t === "x" ? ` font-style="italic"` : ""}>${esc(lab)}</text>`; x += w; }); });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${["T", "B"].map(r => M[r].map(p => String(p.lab).replace(/~/g, "")).join(", ")).join(" over ")}">${out}</svg>`;
  }
