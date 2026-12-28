  /* ================= chance/onebar.js: one bar from 0 to 1, shared by all the outcomes (the Stage 4 Probability series) =================
     After chance.js and say.js. Every outcome has a part of the bar, and all the parts together make 1. Slide the parts that are in to the front, and where they end is the chance.
       barF(box, n, o) a bar cut into n equal parts, at the bottom of its box: o = { top: room above it for the chance, h: how thick, bot: room for 0 and 1 under it } (all in units of the text) → F, with X(v) where a chance is
       barS(sp, key, F, P, o) the parts: P = [{ at: place 0 to n − 1 (between two places while it moves), f: colour, c: edge, v: what it says, up: how far it is lifted, z }] · endsB the 0 and 1 under it, impossible and certain
       packB(L) the places when those that are in go first (L = [true, false, …]); the order stays the same otherwise
       markB(sp, key, F, n, d, o) the chance n out of d, above the end of the parts that are in · tgtB a dashed line at a chance to aim for
       ropeF(box) a rope from 0 to 1 to peg cards on · ropeS draws it · pegsS(sp, key, F, C, o) the cards: C = [{ v: where on the rope, w: words, sub: words under them, c: colour, on: picked up }] → the box of each card
     ================= */
  const PBC = { o:["#fef9c3", "#ca8a04"], g:["#4ade80", "#166534"], p:["#c4b5fd", "#6d28d9"], t:["#5eead4", "#0f766e"], d:["#f9a8d4", "#be185d"], w:["#ffffff", "#94a3b8"] };
  function barF(b, n, o){ o = o || {}; const u = G.u, pad = u * .7, h = u * (o.h || 2), y = b.y + b.h - u * (o.bot == null ? 1.7 : o.bot) - h, x = b.x + pad, w = b.w - 2 * pad; return { x, y, w, h, n, pw:w / n, X:v => x + v * w, b }; }
  const barR = o => (o && o.top != null ? o.top : 3) + (o && o.h || 2) + (o && o.bot != null ? o.bot : 1.7);   /* the room a bar needs, in units of the text */
  function packB(L){ const a = []; let i = 0; L.forEach((v, j) => { if(v) a[j] = i++; }); L.forEach((v, j) => { if(!v) a[j] = i++; }); return a; }
  function barS(sp, key, F, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const fs = Math.min(F.h * .62, F.pw * .62), tx = !G.card && fs >= 8.6 && o.tx !== false, r = Math.min(4, F.pw * .2), one = (p, i) => { const x = F.x + p.at * F.pw, y = F.y - (p.up || 0) * F.h; void i; return `<rect x="${f1(x + .6)}" y="${f1(y)}" width="${f1(Math.max(1, F.pw - 1.2))}" height="${f1(F.h)}" rx="${f1(r)}" fill="${p.f || PBC.o[0]}" stroke="${p.c || PBC.o[1]}" stroke-width="1.3"/>${tx && p.v != null ? `<text x="${f1(x + F.pw / 2)}" y="${f1(y + F.h / 2 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(String(p.v))}</text>` : ""}`; };
    sp.push(rawS(key, P.slice().sort((a, z) => (a.z || 0) - (z.z || 0)).map(one).join(""), { z:1, o:op }));
  }
  /* 0 and 1 are always written as numbers, whatever the other chances are written as */
  function endsB(sp, key, F, o){
    o = o || {}; const u = G.u, y = F.y + F.h + u * 1.35, fs = ft(1.02), op = o.o == null ? 1 : o.o, f2 = ft(.88), T = { fix:true, own:true, halo:false, o:op }, H = S.set.form === "p" ? ["0%", "100%"] : ["0", "1"], w0 = txW(H[0], fs), w1 = txW(H[1], fs);
    sp.push(rawS(key + "l", `<path d="M${f1(F.x)} ${f1(F.y + F.h)}v${f1(u * .42)}M${f1(F.x + F.w)} ${f1(F.y + F.h)}v${f1(u * .42)}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op }));
    sp.push(txS(key + "0", F.x - u * .3, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .3, y, H[1], Object.assign({ a:"end", fs, c:COL.line }, T)));
    if(o.words !== false) sp.push(txS(key + "a", F.x + w0 + u * .15, y, "impossible", Object.assign({ cls:"ui", a:"start", fs:f2, c:COL.muted }, T)), txS(key + "b", F.x + F.w - w1 - u * .15, y, "certain", Object.assign({ cls:"ui", a:"end", fs:f2, c:COL.muted }, T)));
  }
  /* n out of d as it is counted, and its shorter name: 7/28 = 1/4, or 7/28 = 25%. Its middle at (x, y), kept between lo and hi */
  function chancS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || ft(1.12), c = o.c || COL.ink, op = o.o == null ? 1 : o.o, q = rat(n, d), e = S.set.form !== "f" && ends10(q) ? cT(q) : q.d === 1 || q.d === d ? (q.d === 1 ? String(q.n) : null) : q, W1 = fracW(n, d, fs), we = e == null ? 0 : txW(" = ", fs) + (typeof e === "string" ? txW(e, fs * 1.08) : fracW(e.n, e.d, fs)), W = W1 + (o.short ? 0 : we), X0 = clamp(x - W / 2, o.lo == null ? -1e9 : o.lo, (o.hi == null ? 1e9 : o.hi) - W); if(op <= .003) return { x0:X0, x1:X0 + W, w:W };
    sp.push(rawS(key + "bg", `<rect x="${f1(X0 - fs * .25)}" y="${f1(y - fs * 1.12)}" width="${f1(W + fs * .5)}" height="${f1(fs * 2.24)}" rx="${f1(fs * .35)}" fill="#fff" opacity=".9"/>`, { z:2, o:op })); fracS(sp, `${key}f${n}_${d}`, X0 + W1 / 2, y, n, d, { fs, c, o:op, halo:false });
    if(e != null && !o.short){ const xe = X0 + W1 + txW(" = ", fs) / 2; sp.push(txS(key + "e", xe, y + fs * .35, "=", { fs, c, fix:true, own:true, halo:false, o:op })); if(typeof e === "string") sp.push(txS(key + "s" + e, X0 + W, y + fs * .37, e, { a:"end", fs:fs * 1.08, c, fix:true, own:true, halo:false, o:op })); else fracS(sp, `${key}g${e.n}_${e.d}`, X0 + W - fracW(e.n, e.d, fs) / 2, y, e.n, e.d, { fs, c, o:op, halo:false }); }
    return { x0:X0, x1:X0 + W, w:W };
  }
  function markB(sp, key, F, n, d, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003) return; const c = o.c || "#166534", x = F.X(o.v == null ? n / d : o.v), y0 = F.y - u * .15, y1 = F.y - u * .75;
    sp.push(rawS(key + "p", `<path d="M${f1(x)} ${f1(F.y + F.h)}V${f1(y1)}" stroke="${c}" stroke-width="3"/><path d="M${f1(x - u * .42)} ${f1(y1 - u * .1)}H${f1(x + u * .42)}L${f1(x)} ${f1(y0)}Z" fill="${c}"/>`, { z:2, o:op })); if(o.num !== false) chancS(sp, key, x, F.y - u * 2, n, d, { c, o:op * (o.no == null ? 1 : o.no), lo:F.x - u * .3, hi:F.x + F.w + u * .3, fs:o.fs });
  }
  function tgtB(sp, key, x, y0, y1, o){ o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${o.c || "#db2777"}" stroke-width="3.4" stroke-dasharray="7 5"/>`, { z:3, o:o.o })); }

  /* ---------------- a rope, and cards pegged to it ---------------- */
  function ropeF(b, o){ o = o || {}; const u = G.u, pad = u * 1.2, x = b.x + pad, w = b.w - 2 * pad, y = b.y + u * (o.top == null ? 1 : o.top); return { x, w, y, b, X:v => x + v * w, V:px => clamp((px - x) / w, 0, 1), sag:u * .5 }; }
  const ropeY = (F, v) => F.y + F.sag * 4 * v * (1 - v);
  function ropeS(sp, key, F, o){
    o = o || {}; const u = G.u, x0 = F.x - u * .9, x1 = F.x + F.w + u * .9, P = []; for(let i = 0; i <= 24; i++) P.push(`${f1(F.X(i / 24))} ${f1(ropeY(F, i / 24))}`); let t = ""; if(o.n) for(let i = 0; i <= o.n; i++){ const v = i / o.n; t += `M${f1(F.X(v))} ${f1(ropeY(F, v) - u * .28)}v${f1(u * .56)}`; }
    sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(F.y - u * .35)}L${P.join("L")}L${f1(x1)} ${f1(F.y - u * .35)}" fill="none" stroke="#b45309" stroke-width="${f1(Math.max(3, u * .24))}" stroke-linecap="round" stroke-linejoin="round"/>${t ? `<path d="${t}" stroke="#92400e" stroke-width="1.8" opacity="${(o.no == null ? 1 : o.no).toFixed(2)}"/>` : ""}<circle cx="${f1(x0)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/><circle cx="${f1(x1)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/>`, { z:1 }));
  }
  /* the ends and the middle of the rope, written above it */
  function ropeE(sp, key, F){ const u = G.u, fs = ft(1.05), f2 = ft(.88), y = F.y - u * .95, T = { fix:true, own:true, halo:false }, H = S.set.form === "p" ? ["0%", "50%", "100%"] : S.set.form === "d" ? ["0", "0.5", "1"] : ["0", "½", "1"]; sp.push(txS(key + "0", F.x - u * .5, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "a", F.x - u * .5 + txW(H[0], fs) + u * .4, y, "impossible", Object.assign({ a:"start", cls:"ui", fs:f2, c:COL.muted }, T)), txS(key + "h", F.X(.5), y + F.sag * .6, H[1], Object.assign({ fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .5, y, H[2], Object.assign({ a:"end", fs, c:COL.line }, T)), txS(key + "b", F.x + F.w + u * .5 - txW(H[2], fs) - u * .4, y, "certain", Object.assign({ a:"end", cls:"ui", fs:f2, c:COL.muted }, T))); }
  /* how big a card is: all of them the same height. o = { w: the widest it may be, sub: is there a line under the words? } */
  function cardZ(C, o){ const u = G.u, fs = ft(.98), mw = o.w, W = C.map(c => fitW(c.w, mw - u * .8, fs)), f = Math.min(...W.map(z => z.fs)); W.forEach(z => { z.fs = f; z.w = Math.max(...z.L.map(t => txW(t, f, "ui"))); }); const n = Math.max(...W.map(z => z.L.length)); return { W, h:n * f * 1.18 + u * .7 + (o.sub ? ft(.95) * 1.3 : 0), ws:W.map((z, i) => Math.max(z.w, C[i].sub ? txW(C[i].sub, ft(.95), "ui") : 0) + u * .95), fs:f }; }
  function cardH2(x, y, w, h, W, o){ const u = G.u, c = PBC[o.c || "w"], sb = o.sub ? ft(.95) * 1.3 : 0, cy = y + (h - sb) / 2; return `<g${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}><rect x="${f1(x - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .4)}" fill="${c[0]}" stroke="${o.on ? "#db2777" : c[1]}" stroke-width="${o.on ? 4 : 2}"/>${linesS(W, x, cy, COL.ink)}${o.sub ? oneText(x, y + h - u * .42, o.sub, ft(.95), "middle", "ui", o.sc || COL.muted, 1, false) : ""}</g>`; }
  /* cards on the rope: one that would cover another hangs lower. C: { v, w, sub, c, on, o, free: [x, y] while it is being carried } */
  function pegsS(sp, key, F, C, o){
    o = o || {}; const u = G.u, Z = cardZ(C, { w:o.w || Math.min(u * 8.4, F.b.w * .3), sub:o.sub }), lo = F.b.x + 2, hi = F.b.x + F.b.w - 2, B = [], ord = C.map((c, i) => i).filter(i => C[i].v != null && !C[i].free).sort((a, z) => C[a].v - C[z].v), lv = [], done = [];
    ord.forEach(i => { const w = Z.ws[i], x = clamp(F.X(C[i].v), lo + w / 2, hi - w / 2); let l = 0; while(done.some(d => d.l === l && Math.abs(d.x - x) < (d.w + w) / 2 + u * .25) && l < 5) l++; done.push({ x, w, l }); lv[i] = l; const y = F.y + F.sag + u * .85 + l * (Z.h + u * .35); B[i] = { x:x - w / 2, y, w, h:Z.h }; });
    let s = ""; ord.slice().sort((a, z) => lv[z] - lv[a]).forEach(i => { const c = C[i], x = F.X(c.v), yr = ropeY(F, c.v), b = B[i], xc = b.x + b.w / 2, e = PBC[c.c || "w"][1]; s += `<path d="M${f1(x)} ${f1(yr)}L${f1(clamp(x, b.x + u * .4, b.x + b.w - u * .4))} ${f1(b.y + 2)}" stroke="${e}" stroke-width="1.8" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; void xc; });
    ord.forEach(i => { const c = C[i], b = B[i]; s += cardH2(b.x + b.w / 2, b.y, b.w, b.h, Z.W[i], { c:c.c, sub:c.sub, on:c.on, o:c.o, sc:c.sc }) + `<rect x="${f1(F.X(c.v) - u * .2)}" y="${f1(ropeY(F, c.v) - u * .5)}" width="${f1(u * .4)}" height="${f1(u * 1.05)}" rx="${f1(u * .12)}" fill="#fcd34d" stroke="#92400e" stroke-width="1.6" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; });
    C.forEach((c, i) => { if(c.free){ const w = Z.ws[i]; B[i] = { x:c.free[0] - w / 2, y:c.free[1], w, h:Z.h }; s += cardH2(c.free[0], c.free[1], w, Z.h, Z.W[i], { c:c.c, on:c.on }); } }); sp.push(rawS(key, s, { z:2 })); return { B, Z };
  }
