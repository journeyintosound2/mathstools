  /* ================= chance/venn.js: Venn diagrams that change to fit the truth (the Probability series) =================
     After relate/util, bits, stage, steps, parts and chance/chance.js. A region is a number: 1 inside the first circle, 2 the second, 4 the third, added up (0 is outside them all).
       fitV(box, kind, o) the diagram in the room it has, and the size of its cards → F. kind: "one", "x" overlapping, "apart", "ab" the first inside the second, "ba", "same", "tri" three circles.
            o = { need:{ region: how many cards }, size:{ w, h } of a card in units of the text, wd:{ region: the width of its own cards }, each: a size of its own for each region (F.ss), labs:[the words on each circle], title }
       mixF(F, F2, t) part of the way from one to another · slotV(F, region, i) where card i of a region sits (cards already there never move) · codeAt(F, p) the region under a point, or null outside the box
       vennS(sp, key, F, o) draws it: o = { shade:{ region: colour }, hid:[true…] “?” in place of the words, on: a region to ring, imp:{ region: true } hatched: it can’t be filled, o }
       cardS(sp, key, F, x, y, face, o) one card · regD(C, region, box) a region as a path · vennPic(kind, shade, o) a small one, for a choice
     ================= */
  const VC = { c:["#2563eb", "#ea580c", "#7c3aed"], d:["#1d4ed8", "#c2410c", "#6d28d9"], f:["#3b82f6", "#fb923c", "#a78bfa"], pale:["#eff6ff", "#fff7ed", "#f5f3ff"], hot:"#fde047" };
  const inC = (c, x, y) => (x - c.x) ** 2 + (y - c.y) ** 2 < c.r * c.r, codeXY = (C, x, y) => C.reduce((a, c, i) => a + (inC(c, x, y) ? 1 << i : 0), 0);
  function codeAt(F, p){ const b = F.box; return p[0] < b.x || p[0] > b.x + b.w || p[1] < b.y || p[1] > b.y + b.h ? null : codeXY(F.C, p[0], p[1]); }

  /* ---------------- a region, as a path: the pieces of each circle that border it, joined end to end ---------------- */
  function regD(C, code, box){
    const T = Math.PI * 2, A = [], at = (c, a) => [c.x + c.r * Math.cos(a), c.y + c.r * Math.sin(a)];
    C.forEach((c, i) => {
      const cut = []; C.forEach((d, j) => { if(j === i) return; const D = Math.hypot(d.x - c.x, d.y - c.y); if(D >= c.r + d.r || D <= Math.abs(c.r - d.r) || D < 1e-9) return; const a = Math.atan2(d.y - c.y, d.x - c.x), h = Math.acos(clamp((D * D + c.r * c.r - d.r * d.r) / (2 * D * c.r), -1, 1)); cut.push(a - h, a + h); });
      const K = cut.map(a => (a % T + T) % T).sort((x, y) => x - y), L = K.length ? K.map((a, n) => [a, n + 1 < K.length ? K[n + 1] : K[0] + T]) : [[0, T]];
      L.forEach(([a, b]) => { if(b - a < 1e-6) return; const m = at(c, (a + b) / 2); if(C.every((d, j) => j === i || inC(d, m[0], m[1]) === !!(code >> j & 1))) A.push({ c, a, b, p:at(c, a), q:at(c, b), full:!K.length }); });
    });
    const P = q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`, arc = (z, back) => { const r = z.c.r.toFixed(1), m = at(z.c, (z.a + z.b) / 2), s = back ? 0 : 1; return `A${r} ${r} 0 0 ${s} ${P(m)}A${r} ${r} 0 0 ${s} ${P(back ? z.p : z.q)}`; };
    const br = box && box.rx || 0, Q = (x, y) => br ? `A${f1(br)} ${f1(br)} 0 0 1 ${f1(x)} ${f1(y)}` : ""; let d = code === 0 && box ? `M${f1(box.x + br)} ${f1(box.y)}H${f1(box.x + box.w - br)}${Q(box.x + box.w, box.y + br)}V${f1(box.y + box.h - br)}${Q(box.x + box.w - br, box.y + box.h)}H${f1(box.x + br)}${Q(box.x, box.y + box.h - br)}V${f1(box.y + br)}${Q(box.x + br, box.y)}Z` : ""; const left = A.slice(), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5;
    while(left.length){ const z = left.shift(); d += `M${P(z.p)}${arc(z)}`; let e = z.q; if(!z.full) for(;;){ if(near(e, z.p) && e !== z.q) break; const i = left.findIndex(w => !w.full && (near(w.p, e) || near(w.q, e))); if(i < 0) break; const w = left.splice(i, 1)[0], back = !near(w.p, e); d += arc(w, back); e = back ? w.p : w.q; } d += "Z"; }
    return d;
  }

  /* ---------------- where everything goes ---------------- */
  function lineUp(t, w1, fs){ const all = txW(t, fs, "ui"); if(all <= w1) return [t]; const W = t.split(" "); let best = null; for(let i = 1; i < W.length; i++){ const a = W.slice(0, i).join(" "), b = W.slice(i).join(" "), m = Math.max(txW(a, fs, "ui"), txW(b, fs, "ui")); if((a.match(/~/g) || []).length % 2) continue; if(!best || m < best[0]) best = [m, [a, b]]; } return best ? best[1] : [t]; }
  function pillV(t, x, y, w1, b){ const u = G.u; let fs = ft(1.02), L = lineUp(t, w1, fs), w = Math.max(...L.map(z => txW(z, fs, "ui"))); if(w > w1){ fs = Math.max(fs * w1 / w, G.card ? 6 : 10); w = Math.max(...L.map(z => txW(z, fs, "ui"))); } const W = w + u * .95, H = L.length * fs * 1.2 + u * .42; return { x:clamp(x, b.x + W / 2 + 2, Math.max(b.x + W / 2 + 2, b.x + b.w - W / 2 - 2)), y, w:W, h:H, L, fs }; }
  function shapeV(b, kind, q, o){
    const u = G.u, n = kind === "tri" ? 3 : kind === "one" ? 1 : 2, labs = o.labs || [], P = labs.length ? labs.slice(0, n).map(t => pillV(t, 0, 0, 1e4, b)) : [], two = labs.length && Math.max(...labs.slice(0, n).map(t => t.length)) > 15, ph = labs.length ? (two ? 2.9 : 1.75) * u : 0, top = Math.max(ph / 2 + u * .5, u * .9), bot = kind === "tri" ? ph / 2 + u * .5 : u * .7, ih = b.h - top - bot, iw = b.w - u * 1.4, cx = b.x + b.w / 2, cy = b.y + top + ih / 2; let C = [], at = [], mw = [];
    if(kind === "one"){ const r = Math.min(ih, iw) / 2 * q; C = [{ x:cx, y:cy, r }]; at = [[cx, cy - r]]; mw = [r * 1.8]; }
    if(kind === "x"){ const r = Math.min(ih / 2, iw / 3.12) * q, d = r * .56; C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }]; at = [[cx - d - r * .3, cy - r * .955], [cx + d + r * .3, cy - r * .955]]; mw = [r * 1.42, r * 1.42]; }
    if(kind === "apart"){ const r = Math.min(ih / 2, iw / 4.4) * q, d = r * 1.18; C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }]; at = [[cx - d, cy - r], [cx + d, cy - r]]; mw = [r * 1.95, r * 1.95]; }
    if(kind === "ab" || kind === "ba"){ const R = Math.min(ih, iw) / 2 * q, r = R * .57, big = { x:cx, y:cy, r:R }, sm = { x:cx - R * .22, y:cy + R * .24, r }, a = kind === "ab"; C = a ? [sm, big] : [big, sm]; const p = [[sm.x, sm.y - r], [cx, cy - R]], m = [r * 1.75, R * 1.6]; at = a ? p : p.slice().reverse(); mw = a ? m : m.slice().reverse(); }
    if(kind === "same"){ const r = Math.min(ih, iw) / 2 * q; C = [{ x:cx, y:cy, r }, { x:cx, y:cy, r:r - Math.max(4, u * .32) }]; at = [[cx - r * .62, cy - r * .8], [cx + r * .62, cy - r * .8]]; mw = [r * 1.15, r * 1.15]; }
    if(kind === "tri"){ const r = Math.min(ih / 2.96, iw / 3.1) * q, d = r * .55, h = r * .48; C = [{ x:cx - d, y:cy - h, r }, { x:cx + d, y:cy - h, r }, { x:cx, y:cy + h, r }]; at = [[cx - d - r * .32, cy - h - r * .945], [cx + d + r * .32, cy - h - r * .945], [cx, cy + h + r]]; mw = [r * 1.4, r * 1.4, r * 1.8]; }
    const pills = labs.slice(0, n).map((t, i) => pillV(t, at[i][0], at[i][1], mw[i] - u * .95, b)); return { kind, box:b, C, pills, title:o.title || "", n };
  }
  /* how far a point is inside a region, and the point that is furthest in */
  const clrV = (F, code) => (x, y) => Math.min(...F.C.map((c, i) => { const d = Math.hypot(x - c.x, y - c.y); return code >> i & 1 ? c.r - d : d - c.r; }), 1e9);
  function midV(F, code){ const b = F.box, clr = clrV(F, code); let H = [b.x + b.w / 2, b.y + b.h / 2], best = -1e9; for(let i = 1; i < 40; i++) for(let j = 1; j < 40; j++){ const x = b.x + b.w * i / 40, y = b.y + b.h * j / 40, v = clr(x, y) - Math.abs(y - (b.y + b.h / 2)) * 1e-3; if(v > best){ best = v; H = [x, y]; } } return H; }
  /* rows of cards through a region, the middle of it first; the outside fills from its corners */
  function slotsOf(F, code, cw, ch){
    const u = G.u, b = F.box, m = u * .26, g = u * .3, hit = (x, y) => { const X0 = x - cw / 2, X1 = x + cw / 2, Y0 = y - ch / 2, Y1 = y + ch / 2; if(X0 < b.x + m || X1 > b.x + b.w - m || Y0 < b.y + m + (F.title && X0 < b.x + u + txW(F.title, ft(.86), "ui") ? u * .5 : 0) || Y1 > b.y + b.h - m) return false;
      for(let i = 0; i < F.C.length; i++){ const c = F.C[i]; if(code >> i & 1){ const dx = Math.max(Math.abs(X0 - c.x), Math.abs(X1 - c.x)), dy = Math.max(Math.abs(Y0 - c.y), Math.abs(Y1 - c.y)); if(dx * dx + dy * dy > (c.r - m) ** 2) return false; } else { const dx = c.x - clamp(c.x, X0, X1), dy = c.y - clamp(c.y, Y0, Y1); if(dx * dx + dy * dy < (c.r + m) ** 2) return false; } }
      return F.pills.every(p => X1 < p.x - p.w / 2 - 2 || X0 > p.x + p.w / 2 + 2 || Y1 < p.y - p.h / 2 - 2 || Y0 > p.y + p.h / 2 + 2); };
    const clr = clrV(F, code); let H; if(code){ H = midV(F, code); if(clr(...H) <= 0) return []; } else H = [b.x + b.w / 2, b.y + b.h - ch / 2 - m - 1];
    const out = [], px = cw + g, py = ch + g, row = y => { const I = []; let a = null; for(let x = b.x; x <= b.x + b.w + 3; x += 3){ const ok = x <= b.x + b.w && hit(x, y); if(ok && a == null) a = x; if(!ok && a != null){ I.push([a, x - 3]); a = null; } } I.forEach(([p, q]) => { const n = Math.floor((q - p) / px + 1e-6) + 1, c = code ? (p + q) / 2 : null; for(let i = 0; i < n; i++) out.push(code ? [c + (i - (n - 1) / 2) * px, y] : (p + q) / 2 < b.x + b.w / 2 ? [p + i * px, y] : [q - i * px, y]); }); };
    for(let j = 0; j < 40; j++){ const y1 = H[1] - j * py, y2 = H[1] + j * py; if(y1 > b.y) row(y1); if(j && y2 < b.y + b.h) row(y2); if(y1 < b.y && y2 > b.y + b.h) break; }
    return code ? out.sort((p, q) => Math.hypot((p[0] - H[0]) * .8, p[1] - H[1]) - Math.hypot((q[0] - H[0]) * .8, q[1] - H[1])) : out.sort((p, q) => clr(q[0], q[1]) - clr(p[0], p[1]));
  }
  const VFIT = new Map();
  function fitV(b, kind, o){
    o = o || {}; const u = G.u, need = o.need || {}, sz = o.size || { w:2, h:2 }, key = [b.x, b.y, b.w, b.h, u].map(v => v.toFixed(1)).join() + kind + JSON.stringify([need, sz, o.wd, o.each, o.labs, o.title, o.max]); let F = VFIT.get(key); if(F) return F;
    const wd = c => o.wd && o.wd[c] || sz.w, K = Object.keys(need).map(Number).filter(c => need[c] > 0); let top = null;
    if(o.each){ top = Object.assign(shapeV(b, kind, 1, o), { ss:{}, sl:{}, s:.44 }); K.forEach(c => { for(let s = 1; s > .4; s -= .04){ const L = slotsOf(top, c, wd(c) * u * s, sz.h * u * s); if(L.length >= need[c]){ top.ss[c] = s; top.sl[c] = L; break; } } if(!top.ss[c]) top.ss[c] = .44; top.s = Math.max(top.s, top.ss[c]); }); Object.assign(top, { cw:sz.w * u * top.s, ch:sz.h * u * top.s, wd:o.wd }); if(VFIT.size > 160) VFIT.clear(); VFIT.set(key, top); return top; } const Q = kind === "one" ? [1] : [1, .94, .88, .82, .76];
    for(const s of [1, .93, .86, .8, .74, .68, .62, .56, .5, .44, .38]){ for(const q of Q){ const T = shapeV(b, kind, q, o), v = s * 1.5 + q; if(top && v <= top.v) continue; T.sl = {}; if(K.every(c => (T.sl[c] = slotsOf(T, c, wd(c) * u * s, sz.h * u * s)).length >= need[c])){ top = Object.assign(T, { v, s, cw:sz.w * u * s, ch:sz.h * u * s }); break; } } if(top && top.v > (s - .06) * 1.5 + 1) break; }
    if(!top){ top = shapeV(b, kind, 1, o); Object.assign(top, { s:.44, cw:sz.w * u * .44, ch:sz.h * u * .44, sl:{}, tight:true }); } top.wd = o.wd; if(VFIT.size > 160) VFIT.clear(); VFIT.set(key, top); return top;
  }
  function slotV(F, code, i){ if(F.mix) return lerp2(slotV(F.mix[0], code, i), slotV(F.mix[1], code, i), F.mix[2]); if(!F.sl[code]) F.sl[code] = slotsOf(F, code, F.wd && F.wd[code] ? F.wd[code] * G.u * F.s : F.cw, F.ch); const L = F.sl[code]; if(!L.length){ const h = midV(F, code); return [h[0] + (i % 4) * G.u * .5, h[1] + (i % 4) * G.u * .5]; } const p = L[i % L.length], k = Math.floor(i / L.length); return [p[0] + k * G.u * .35, p[1] + k * G.u * .35]; }
  function mixF(A, B, t){ if(t <= 0) return A; if(t >= 1) return B; const M = (p, q) => { const o = Object.assign({}, q); ["x", "y", "r", "w", "h", "fs"].forEach(z => { if(typeof p[z] === "number" && typeof q[z] === "number") o[z] = lerp(p[z], q[z], t); }); return o; }; return Object.assign({}, B, { box:M(A.box, B.box), C:B.C.map((c, i) => A.C[i] ? M(A.C[i], c) : c), pills:B.pills.map((p, i) => A.pills[i] ? M(A.pills[i], Object.assign({}, p, { L:t < .5 ? A.pills[i].L : p.L })) : p), s:lerp(A.s, B.s, t), cw:lerp(A.cw, B.cw, t), ch:lerp(A.ch, B.ch, t), mix:[A, B, t] }); }

  /* ---------------- drawing it ---------------- */
  function vennS(sp, key, F, o){
    o = o || {}; const u = G.u, b = Object.assign({ rx:G.u * .7 }, F.box), op = o.o == null ? 1 : o.o, C = F.C, sw = Math.max(2.6, u * .19), id = "vh" + key;
    if(o.box !== false) sp.push(rawS(key + "b", `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" rx="${f1(u * .7)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>`, { z:0, o:op }));
    const sh = o.shade || {}, imp = o.imp || {}; let s = ""; Object.keys(sh).forEach(c => { if(sh[c]) s += `<path d="${regD(C, +c, b)}" fill="${sh[c]}" fill-rule="evenodd"/>`; });
    if(Object.values(imp).some(Boolean)){ s += `<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#94a3b8" stroke-width="3.4"/></pattern></defs>`; Object.keys(imp).forEach(c => { if(imp[c]) s += `<path d="${regD(C, +c, b)}" fill="url(#${id})" fill-rule="evenodd"/>`; }); }
    /* the tints, then what is shaded, then the edges on top */
    const ring = (f, e) => C.map((c, i) => `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(c.r)}" fill="${f ? VC.f[i] : "none"}"${f ? ` fill-opacity=".13"` : ""} stroke="${e ? VC.c[i] : "none"}" stroke-width="${f1(sw)}"/>`).join(""); sp.push(rawS(key + "f", ring(1, 0), { z:0, o:op }));
    if(s) sp.push(rawS(key + "s", s, { z:0, o:op })); sp.push(rawS(key + "c", ring(0, 1), { z:1, o:op }));
    if(o.on != null) sp.push(rawS(key + "o", `<path d="${regD(C, o.on, { x:b.x + 3, y:b.y + 3, w:b.w - 6, h:b.h - 6, rx:u * .6 })}" fill="${VC.hot}" fill-opacity=".34" stroke="#ca8a04" stroke-width="${f1(sw * 1.1)}" stroke-dasharray="9 6" stroke-linejoin="round" fill-rule="evenodd"/>`, { z:1, o:op }));
    F.pills.forEach((p, i) => { const h = o.hid && o.hid[i], L = h ? ["?"] : p.L, fs = h ? Math.max(p.fs, ft(1.25)) : p.fs, w = h ? u * 2.6 : p.w, hh = h ? u * 1.9 : p.h; sp.push(rawS(key + "p" + i, `<rect x="${f1(p.x - w / 2)}" y="${f1(p.y - hh / 2)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(Math.min(hh / 2, u * .85))}" fill="${VC.c[i]}"/>${L.map((t, j) => oneText(p.x, p.y + fs * .35 + (j - (L.length - 1) / 2) * fs * 1.18, t, fs, "middle", "ui", "#fff", 1, false)).join("")}`, { z:3, o:op })); });
    if(F.title){ const fs = ft(.86), w = txW(F.title, fs, "ui") + u * .8; sp.push(rawS(key + "t", `<rect x="${f1(b.x + u * .9)}" y="${f1(b.y - fs * .75)}" width="${f1(w)}" height="${f1(fs * 1.5)}" fill="#fff"/>${oneText(b.x + u * .9 + w / 2, b.y + fs * .34, F.title, fs, "middle", "ui", COL.muted, 1, false)}`, { z:1, o:op })); }
  }
  /* one card: its words or its picture (a function of the size of the text) on a white plate */
  function cardS(sp, key, F, x, y, face, o){
    o = o || {}; const w = o.w || F.cw, h = o.h || F.ch, s = o.s || F.s, u = G.u, r = Math.min(u * .5 * s + 1, h * .3); if(o.o === 0) return;
    sp.push(rawS(key, `<g transform="translate(${f1(x)} ${f1(y)})">${o.up ? `<rect x="${f1(-w / 2 + 2)}" y="${f1(-h / 2 + 5)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="#0f172a" opacity=".16"/>` : ""}<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${o.f || "#fff"}" stroke="${o.c || "#64748b"}" stroke-width="${o.sw || 1.7}"/>${typeof face === "function" ? face(u * s) : face}</g>`, { z:o.z == null ? 2 : o.z, o:o.o, fi:o.fi, fo:o.fo }));
  }

  /* ---------------- a small one, for a choice or a card ---------------- */
  function vennPic(kind, shade, o){
    o = o || {}; const W = o.W || 150, H = o.H || 92, cy = H / 2, cx = W / 2, S0 = { x:[[-19, 0, 34], [19, 0, 34]], apart:[[-35, 0, 29], [35, 0, 29]], ab:[[-9, 8, 19], [0, 0, 39]], ba:[[0, 0, 39], [-9, 8, 19]], same:[[0, 0, 37], [0, 0, 32]], one:[[0, 0, 37]] }[kind], C = S0.map(c => ({ x:cx + c[0], y:cy + c[1], r:c[2] })), b = { x:2, y:2, w:W - 4, h:H - 4, rx:8 }, D = VC.d;
    const s = (shade || []).map(c => `<path d="${regD(C, c, b)}" fill="${o.fill || "#fcd34d"}" fill-rule="evenodd"/>`).join(""), T = o.labs ? C.map((c, i) => { const p = { x:[[-34, -20], [34, -20]], apart:[[-35, -10], [35, -10]], ab:[[-9, 13], [19, -20]], ba:[[19, -20], [-9, 13]] }[kind][i]; return `<text x="${cx + p[0]}" y="${cy + p[1]}" font-size="15" text-anchor="middle" class="ui" font-weight="850" fill="${D[i]}">${o.labs[i]}</text>`; }).join("") : "";
    return `<svg viewBox="0 0 ${W} ${H}" class="vnp" aria-hidden="true"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>${s}${C.map((c, i) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${VC.f[i]}" fill-opacity="${shade ? 0 : .16}" stroke="${VC.c[i]}" stroke-width="3"/>`).join("")}${T}</svg>`;
  }
