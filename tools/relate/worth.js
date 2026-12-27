  /* ================= relate/worth.js: what is one box worth? An amount that goes with some of the boxes (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js, pct.js and stack.js. A place is "all" (every bar), "p0", "p1", "p2" (one bar) or "g0", "g1", "g2" (the gap at the end of that bar, up to the longest one).
       aT, aH     an amount on the board and as HTML (amT, but degrees have no space) · aX is it written exactly? · nP(V, place) how many boxes that is · plL(V) the places there are
       worthS(sp, b, M)  the whole picture. M = { V boxes in each bar, n names, C colours, u unit, text what is on the card, pl where it belongs, at where it is now: a place, "tray" or [x, y], mv:[from, to, t] on its way
                           zones: show every place it could go · hot the one it is over · z one box, t 0 to 1: the amount is shared out to its boxes, t2: every other box gets the same · amt:[how much of each bar’s amount is shown] · tot, gapv the same for the total and the gap · ghost: always show the gap
                           uncut: 1 for bars that aren't cut into boxes yet · join:{ h, t } boxes that are joined h at a time (V is the ratio after that)
                           card: on the opening card · foot: words in the row at the bottom }  → { F the bars, dock(place) where the card sits, zone(place) its box on the screen, tray }
       the parts  chipS a card that can be dragged · braceS a bracket down the right side · overS brackets over a bar with words, kept apart
     ================= */
  const aT = (v, u) => u === "°" ? `${vs(v, 2)}°` : amT(v, u), aH = (v, u) => `<span class="nw">${aT(v, u)}</span>`, aX = (v, u) => u === "°" ? isInt(r6(v * 100)) : amX(v, u), aA = (v, u) => `${aX(v, u) ? "" : "≈ "}${aT(v, u)}`, aAH = (v, u) => `<span class="nw">${aA(v, u)}</span>`;
  const hiV = V => V.indexOf(Math.max(...V)), nP = (V, p) => p === "all" ? sumL(V) : p[0] === "p" ? V[+p[1]] : Math.max(...V) - V[+p[1]], sumL = V => V.reduce((a, v) => a + v, 0);
  const plL = V => ["all"].concat(V.map((v, i) => "p" + i), V.map((v, i) => v < Math.max(...V) ? "g" + i : "").filter(Boolean));
  function chipS(sp, key, x, y, t, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.18, w = txW(t, fs, "ui") + u * (o.grip ? 1.7 : .95), h = fs * 1.55, c = o.c || COL.step, op = o.o == null ? 1 : o.o; if(op < .01) return { w, h };
    let s = ""; if(o.lift) s += `<rect x="${f1(x - w / 2 + 2)}" y="${f1(y - h / 2 + 5)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .32)}" fill="#0f172a" opacity=".16"/>`;
    s += `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .32)}" fill="${o.f || "#fff7ed"}" stroke="${c}" stroke-width="${o.lift || o.grip ? 2.8 : 2.2}"${o.dash ? ` stroke-dasharray="5 4"` : ""}/>`;
    if(o.grip) for(let i = 0; i < 6; i++) s += `<circle cx="${f1(x - w / 2 + u * (.45 + .32 * (i % 2)))}" cy="${f1(y + (Math.floor(i / 2) - 1) * u * .34)}" r="${f1(Math.max(1.2, u * .085))}" fill="${c}"/>`;
    sp.push(rawS(key, s, { z:4, o:op })); sp.push(txS(key + "t", x + (o.grip ? u * .36 : 0), y + fs * .36, t, { fs, c, cls:"ui", fix:true, own:true, halo:false, z:4, o:op })); return { w, h };
  }
  const braceS = (sp, key, x, y0, y1, c, o) => { if(o != null && o < .01) return; const w = G.u * .5; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}H${f1(x + w)}V${f1(y1)}H${f1(x)}M${f1(x + w)} ${f1((y0 + y1) / 2)}h${f1(w * .7)}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`, { z:2, o:o == null ? 1 : o })); };
  /* L = [[from, to, words, colour, how much of it, no words]] */
  function overS(sp, key, F, L, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.12, y = F.y - u * .22, A = L.map((z, i) => ({ z, i })).filter(a => (a.z[4] == null ? 1 : a.z[4]) > .01).sort((a, b) => a.z[0] - b.z[0]), rc = G.rc, x1 = o.x1 || (rc ? rc.x1 : G.W) - 2, c = spreadX(A.map(a => [F.X((a.z[0] + a.z[1]) / 2), a.z[5] || txW(a.z[2], fs, "ui")]), (rc ? rc.x0 : 0) + 2, x1, u * .5);
    A.forEach((a, j) => { const [p, q, t, col, op, chip] = a.z, oo = op == null ? 1 : op, X0 = F.X(p) + 1.5, X1 = F.X(q) - 1.5, h = u * .42, m = (X0 + X1) / 2; sp.push(rawS(`${key}b${a.i}`, `<path d="M${f1(X0)} ${f1(y)}V${f1(y - h)}H${f1(X1)}V${f1(y)}${Math.abs(c[j] - m) > (X1 - X0) / 2 ? `M${f1(m)} ${f1(y - h)}L${f1(c[j])} ${f1(y - h - u * .22)}` : ""}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`, { z:2, o:oo })); if(!chip) capS(sp, `${key}t${a.i}`, c[j], y - h - u * .32, t, { c:col, fs, o:oo, z:3 }); }); return A.reduce((r, a, j) => { r[a.i] = c[j]; return r; }, {});
  }
  function worthS(sp, b, M){
    if(innerHeight < 500 && !M.card) b = Object.assign({}, b, { h:Math.min(b.h, Math.max(240, innerHeight - 30)) });   // a phone held sideways: the card and every place it could go fit on the screen together
    const u = G.u, V = M.V, n = V.length, un = M.u, mx = Math.max(...V), hi = hiV(V), three = n > 2, H = M.card ? [.35].concat(...V.map(() => [three ? 2.2 : 2.8, .7])) : [2.35].concat(...V.map((v, i) => [three ? 2.35 : 3, i < n - 1 ? three ? 2.3 : 2.35 : .55])).concat([2.7]), Y = rows(b, H, .3), z = Y[Y.length - 1], h = (M.card ? three ? 2.2 : 2.8 : three ? 2.35 : 3) * u * z;
    const T = M.text || "", tw = Math.max(txW(M.wide || T, u * 1.18, "ui") + u * 1.7, M.totT ? txW(M.totT, u * 1.18, "ui") + u : 0), room = M.card ? u * .4 : tw + u * 2.3, L = layB({ x:b.x, y:b.y, w:b.w - room, h:b.h }, M.n, [], mx, { cap:.3 }), s = Math.min(L.s, u * (M.card ? 5 : 6.4)), xo = Math.max(0, (L.s - s) * mx) * .36, F = V.map((v, i) => amtF(L.x + xo, s, Y[1 + 2 * i], h)), R = L.x + xo + mx * s, y0 = F[0].y, y1 = F[n - 1].y + h, LN = { x:L.x + xo, fs:L.fs }, bx = R + u * .55, chH = u * 1.18 * 1.55;
    const gapI = p => p[0] === "g" ? +p[1] : -1, zone = p => { if(p === "all") return { x0:R + u * .3, x1:R + room, y0:y0 - u * .4, y1:y1 + u * .4 }; const i = +p[1], g = p[0] === "g"; return { x0:F[i].X(g ? V[i] : 0), x1:F[i].X(g ? mx : V[i]), y0:F[i].y, y1:F[i].y + h }; };
    const dock = p => { if(p === "all") return [bx + u * 1.2 + tw / 2, (y0 + y1) / 2]; const q = zone(p), w = txW(T, u * 1.18, "ui") + u * .95; return [clamp((q.x0 + q.x1) / 2, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), q.y0 - u * .72 - chH / 2]; }, tray = [b.x + b.w / 2, Y[2 * n + 1] + u * 1.35 * z], put = a => a === "tray" ? tray : typeof a === "string" ? dock(a) : a;
    const pos = M.mv ? lerp2(put(M.mv[0]), put(M.mv[1]), M.mv[2]) : M.at ? put(M.at) : null, settled = M.mv ? M.mv[2] >= .98 && typeof M.mv[1] === "string" ? M.mv[1] : "" : typeof M.at === "string" ? M.at : "", on = settled && settled !== "tray" ? settled : "", ghost = M.zones || M.ghost || gapI(on) >= 0 || M.gapv > 0;
    /* the bars, and the gap at the end of a shorter one */
    V.forEach((v, i) => {
      if(M.join) boxJ(sp, "b" + i, F[i], v * M.join.h, 1 / M.join.h, M.join.h, M.join.t, M.C[i]); else { if(M.uncut > 0) boxS(sp, "uc" + i, F[i], 1, v, CB.n, { o:M.uncut }); boxS(sp, "b" + i, F[i], v, 1, M.C[i], { o:M.uncut ? 1 - M.uncut : 1 }); } nameS(sp, "n" + i, F[i], M.n[i], LN, M.C[i]);
      if(ghost && v < mx && (M.zones || M.ghost || gapI(on) === i || M.gapv > 0 && (M.gi == null || M.gi === i))) for(let j = v; j < mx; j++) ghoS(sp, `h${i}_${j}`, F[i], j, j + 1, COL.step, { f:"#fff7ed", o:M.zones || gapI(on) === i ? 1 : M.ghost ? .7 : M.gapv });
    });
    /* where the card could go */
    if(M.zones){ let q = ""; plL(V).forEach(p => { const Z = zone(p), hot = M.hot === p || M.bad === p, c = M.bad === p ? COL.unk : COL.times; if(p === "all"){ const d = dock("all"), w = tw - u * .4; q += `<path d="M${f1(bx)} ${f1(y0)}h${f1(u * .5)}V${f1(y1)}h${f1(-u * .5)}M${f1(bx + u * .5)} ${f1(d[1])}h${f1(u * .35)}" fill="none" stroke="${c}" stroke-width="${hot ? 3.4 : 2}" ${hot ? "" : `stroke-dasharray="6 5"`}/><rect x="${f1(d[0] - w / 2)}" y="${f1(d[1] - chH / 2)}" width="${f1(w)}" height="${f1(chH)}" rx="${f1(chH * .3)}" fill="${hot ? "#ede9fe" : "#fff"}" stroke="${c}" stroke-width="${hot ? 3 : 1.8}" ${hot ? "" : `stroke-dasharray="5 4"`}/>`; } else q += `<rect x="${f1(Z.x0 - 1)}" y="${f1(Z.y0 - 4)}" width="${f1(Z.x1 - Z.x0 + 2)}" height="${f1(Z.y1 - Z.y0 + 8)}" rx="8" fill="${hot ? c : "none"}" fill-opacity=".14" stroke="${c}" stroke-width="${hot ? 3.4 : 2}" ${hot ? "" : `stroke-dasharray="6 5"`}/>`; }); sp.push(rawS("zn", q, { z:2, o:M.zones })); }
    /* what one box is worth */
    const t = M.t || 0, t2 = M.t2 || 0, val = M.z == null ? "" : un === "$" ? aT(M.z, "$") : vs(M.z, 2), fv = Math.min(u * 1.15, s * .84 / Math.max(.01, txW(val, 1, "ui")), h * .46), fits = val && fv >= Math.max(9, u * .56); if(fits && !M.card){
      const P = M.pl, from = P ? dock(P) : tray, cv = []; V.forEach((v, i) => { for(let j = 0; j < (gapI(P || "") === i ? mx : v); j++) cv.push([i, j, P === "all" || P === "p" + i || gapI(P || "") === i && j >= v]); }); const N = cv.filter(q => q[2]).length; let c = 0;
      cv.forEach(([i, j, q]) => { const k = q ? c++ : 0, e = q ? ease(seg(t, k * .4 / N, .58 + k * .4 / N)) : t2, to = [F[i].X(j + .5), F[i].y + h / 2], a = q ? lerp2(from, to, e) : to, o = q ? seg(t, k * .4 / N, .12 + k * .4 / N) : t2; if(o > .01) sp.push(txS(`v${i}_${j}`, a[0], a[1] + fv * .35, val, { fs:fv, c:j >= V[i] ? COL.step : M.C[i].i, cls:"ui", fix:true, own:true, halo:e < .98, z:q && e < .98 ? 5 : 3, o })); });
    }
    /* amounts over the bars, the total at the side */
    if(!M.card){
      V.forEach((v, i) => { const Q = [], g = gapI(on) === i || M.gapv > 0 && v < mx && (M.gi == null || M.gi === i); if(on === "p" + i) Q.push([0, v, T, COL.step, 1, txW(T, u * 1.18, "ui") + u * .95]); else if(M.amt && M.amt[i] > .01) Q.push([0, v, M.at_ ? M.at_[i] : aA(v * M.z, un), M.C[i].c, M.amt[i]]); if(g) Q.push(gapI(on) === i ? [v, mx, T, COL.step, 1, txW(T, u * 1.18, "ui") + u * .95] : [v, mx, aA((mx - v) * M.z, un), COL.step, M.gapv]); if(Q.length){ const w = overS(sp, "o" + i, F[i], Q, { x1:R + room - u * .4 }); Q.forEach((q, j) => { if(q[5]) M.cx = [w[j], F[i].y - u * .72 - chH / 2]; }); } });
      if(on === "all") braceS(sp, "br", bx, y0, y1, COL.step); else if(M.tot > .01){ braceS(sp, "br", bx, y0, y1, COL.line, M.tot); capS(sp, "brt", bx + u * 1.1, (y0 + y1) / 2 + u * .42, M.totT, { a:"start", fs:u * 1.18, c:COL.line, o:M.tot, z:3 }); }
    }
    /* the card with the amount on it */
    let cp = null; if(pos && !M.card){ cp = on && on !== "all" && M.cx ? M.cx : pos; chipS(sp, "chip", cp[0], cp[1], T, { grip:M.grip, lift:M.lift, c:M.bad ? COL.unk : COL.step, f:M.bad ? "#fdf2f8" : "#fff7ed" }); }
    if(M.foot && M.foot.length) foot(sp, b, Y[2 * n + 1] + u * 1.2, M.foot, M.footO);
    return { F, dock, zone, tray, h, at:cp, s, places:plL(V), chW:tw, chH, fits, Y, R };
  }
  /* the place a card let go at p belongs to: the one it is over, or a very near one */
  function placeAt(W, p){ const d = W.places.map(q => { const Z = W.zone(q), dx = Math.max(Z.x0 - p[0], 0, p[0] - Z.x1), dy = Math.max(Z.y0 - p[1], 0, p[1] - Z.y1); return [q, Math.hypot(dx, dy)]; }).sort((a, b) => a[1] - b[1])[0]; return d && d[1] <= Math.max(14, G.u * 1.1) ? d[0] : ""; }
