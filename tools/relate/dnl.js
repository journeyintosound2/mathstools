  /* ================= relate/dnl.js: a double number line (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js and pct.js. ONE line with two scales on it (Jeff, 28 Dec): one amount is written above the line and the other one below it, with their zeros together. A place on it is f, from 0 at the zeros to 1 at the last mark, and a pair of amounts is always at the same f, so a pair is one mark right across the line.
       dnlF(b, names, o)   where it goes: { x0, x1, y (the line), yT, yB (the same as y), fs, X(f), f(px) }, with room at the left for the names; o.top, o.bot how much room is kept above and below the line (in units of the text)
       dnlS(sp, key, D, o) the line: o = { t, b: the marks above and below, [[f, words, colour, how much of it, pill]] · names · tie:[[f, colour, how much]] a mark right across the line in that colour · o }. The zeros and the pills always show; other words are left out if they would run into something
       jmpS(sp, key, D, f0, f1, words, o)  the same jump above and below, as far as o.t; o.only "t" (above) or "b" (below); D.pt and D.pb push them further out when something else is written there
       lineS, sideS        the parts: the bare line with its arrow, and one side of it (half marks and words)
     ================= */
  const DLN = { a:1.42, b:2.1, k:.95, s:.42 };   // how far from the line: the words above it (their foot), the words below it, half a mark, half a small mark
  const lnU = () => G.lu || G.u;   // the size of the words on the line: dnlF makes them bigger when there is room
  function dnlF(b, names, o){
    o = o || {}; const tb = (o.top == null ? 4.4 : o.top) + (o.bot == null ? 4.6 : o.bot), u = G.lu = G.u * clamp(Math.min(b.w / (G.u * 31), b.h / (G.u * (tb + 1))), 1, 1.32); let fs = u * 1.02, lw = Math.max(...names.map(t => txW(t, fs, "ui"))); const c = b.w * .26; if(lw > c){ fs = Math.max(u * .68, fs * c / lw); lw = Math.max(...names.map(t => txW(t, fs, "ui"))); }
    const x0 = b.x + lw + u * 1.95, x1 = b.x + b.w - u * (o.r == null ? 2.2 : o.r), T = (o.top == null ? 4.4 : o.top) * u, B = (o.bot == null ? 4.6 : o.bot) * u, y = b.y + T + Math.max(0, b.h - T - B) * .42; return { x0, x1, y, yT:y, yB:y, fs, X:f => x0 + (x1 - x0) * f, f:px => (px - x0) / (x1 - x0) };
  }
  function lineS(sp, key, x0, x1, y, o){
    const u = lnU(), e = u * 1.35; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + e)}M${f1(x1 + e - u * .5)} ${f1(y - u * .36)}l${f1(u * .55)} ${f1(u * .36)}l${f1(-u * .55)} ${f1(u * .36)}" fill="none" stroke="${COL.line}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`, { z:1, o:o == null ? 1 : o }));
  }
  /* one side of a line: d −1 above it, 1 below it. M = [[px, words, colour, how much of it, key]]: a key (or 0 for the zero) makes it a big mark whose words always show, in a box if it has a name. o = { o, at how far from the line the words are, nk no marks } */
  function sideS(sp, key, y, d, M, o){
    o = o || {}; const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const L = M.filter(m => m[3] == null || m[3] > .01), rc = G.rc, fs = u * 1.08, ly = y + u * (o.at == null ? d < 0 ? -DLN.a : DLN.b : o.at);
    if(!o.nk){ let s = ""; L.forEach(m => { const big = m[4] || m[4] === 0; s += `<line x1="${f1(m[0])}" y1="${f1(y)}" x2="${f1(m[0])}" y2="${f1(y + d * u * (big ? DLN.k : DLN.s))}" stroke="${big ? COL.line : COL.muted}" stroke-width="${big ? 3.8 : 2.2}" stroke-linecap="round" opacity="${(m[3] == null ? 1 : m[3]).toFixed(2)}"/>`; }); sp.push(rawS(key, s, { z:1, o:op })); }
    const lo = (rc ? rc.x0 : 0) + 2, hi = (rc ? rc.x1 : G.W) - 2, A = L.map((m, i) => ({ m, i, w:txW(m[1] || "", fs * (m[4] ? 1.06 : 1), "ui") + u * (m[4] ? .75 : .4) })).filter(a => a.m[1]), K = A.filter(a => a.m[4] || a.m[4] === 0).sort((a, b) => a.m[0] - b.m[0]), z0 = K.length && K[0].m[4] === 0 ? Math.max(lo, K[0].m[0] - K[0].w / 2 - u * .1) : lo, kc = spreadX(K.map(a => [a.m[0], a.w]), z0, hi, u * .12), B = []; K.forEach((a, i) => { a.x = kc[i]; });
    /* the zero and the boxes always show: the zero stays where it is and a box that is too close moves along, with a little line back to its place */
    K.concat(A.filter(a => a.x == null).sort((a, b) => b.m[0] - a.m[0])).forEach(a => {
      const [px, t, c, q, pill] = a.m, x = a.x == null ? clamp(px, lo + a.w / 2, hi - a.w / 2) : a.x, bx = [x - a.w / 2, x + a.w / 2]; if(a.x == null && B.some(z => Math.min(z[1], bx[1]) - Math.max(z[0], bx[0]) > 0)) return; B.push(bx); const oo = op * (q == null ? 1 : q), z = fs * (pill ? 1.06 : 1), tag = pill && pill !== true ? pill : pill === 0 ? "z" : t + "@" + a.i, far = Math.abs(x - px) > 2;
      if(pill) sp.push(rawS(`${key}p${tag}`, `${far ? `<path d="M${f1(px)} ${f1(y + d * u * DLN.k * .9)}L${f1(clamp(px, x - a.w / 2 + u * .3, x + a.w / 2 - u * .3))} ${f1(y + d * u * (DLN.k + .12))}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>` : ""}<rect x="${f1(x - a.w / 2)}" y="${f1(ly - z * 1.02)}" width="${f1(a.w)}" height="${f1(z * 1.42)}" rx="${f1(z * .42)}" fill="#fff" stroke="${c || COL.line}" stroke-width="2.2"/>`, { z:2, o:oo }));
      sp.push(txS(`${key}t${tag}`, x, ly, t, { fs:z, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:!pill, z:3, o:oo }));
    });
  }
  const namL = (sp, key, D, x, y, d, t, c, o) => capS(sp, key, x, y + lnU() * (d < 0 ? -DLN.a : d > 0 ? DLN.b : .36) - (D.fs < lnU() * .95 ? (lnU() - D.fs) * .3 : 0), t, { a:"end", fs:D.fs, c, o });
  function dnlS(sp, key, D, o){
    const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const M = k => (o[k] || []).map(m => [D.X(m[0]), m[1], m[2], m[3], m[4] || (m[0] === 0 ? 0 : undefined)]);
    lineS(sp, key + "l", D.x0, D.x1, D.y, op); sideS(sp, key + "t", D.y, -1, M("t"), { o:op }); sideS(sp, key + "b", D.y, 1, M("b"), { o:op });
    (o.tie || []).forEach(([f, c, q], i) => { if((q == null || q > .01) && c && c !== COL.soft) sp.push(rawS(`${key}l${i}`, `<line x1="${f1(D.X(f))}" y1="${f1(D.y - u * DLN.k)}" x2="${f1(D.X(f))}" y2="${f1(D.y + u * DLN.k)}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`, { z:1, o:op * (q == null ? 1 : q) })); });
    (o.names || []).forEach((t, i) => namL(sp, `${key}n${i}`, D, D.x0 - u * 1.2, D.y, i ? 1 : -1, t, o.nc ? o.nc[i] : COL.ink, op));
  }
  function jmpS(sp, key, D, f0, f1_, words, o){
    o = o || {}; const u = lnU(), t = o.t == null ? 1 : o.t, c = o.c || COL.times, op = o.o == null ? 1 : o.o; if(t < .02 || op < .01) return; const x0 = D.X(f0), x1 = D.X(lerp(f0, f1_, t)), xm = D.X((f0 + f1_) / 2), lift = u * (o.lift || 2.1), fw = o.fit ? Math.min(1, (Math.abs(D.X(f1_) - x0) - u * .3) / Math.max(1, txW(words, u * 1.12, "ui"))) : 1;
    [["t", D.yT - u * (2.85 + (D.pt || 0)), -1], ["b", D.yB + u * (2.85 + (D.pb || 0)), 1]].forEach(([k, y, d]) => { if(o.only && o.only !== k) return; const hh = Math.min(lift, Math.abs(x1 - x0) * .5 + 2) * d, a = Math.atan2(-hh * 2, (x1 - x0) || 1), dir = x1 >= x0 ? 1 : -1, A = [x1 - dir * Math.abs(Math.cos(a)) * u * .5 - 0, y + Math.sin(Math.abs(a)) * d * u * .5]; sp.push(rawS(key + k, `<path d="M${f1(x0)} ${f1(y)}Q${f1((x0 + x1) / 2)} ${f1(y + 2 * hh)} ${f1(x1)} ${f1(y)}" fill="none" stroke="${c}" stroke-width="2.6"/>${t > .9 ? `<path d="M${f1(A[0] - u * .22)} ${f1(A[1] - d * u * .05)}L${f1(x1)} ${f1(y)}L${f1(A[0] + dir * u * .42)} ${f1(A[1] + d * u * .12)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:1, o:op })); if(t > .5) capS(sp, `${key}w${k}`, xm, y + d * lift + (d < 0 ? -u * .3 : u * 1.15), words, { c, fs:u * 1.12 * fw, o:op * seg(t, .5, 1), z:3 }); });
  }
