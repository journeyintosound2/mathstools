/* =====================================================================
   LQ: THE PICTURES (tools/length-quiz/pics.js), as strings, for a card and
   for paper. A shape is its edge, in order round it: ENG.lk (tools/relate/
   edge.js, disc.js, joins.js) has the shapes and their exact lengths.
     poly   a shape with straight sides as an edge · cutE a card with bits
            cut out of it, as an edge
     fig    any edge, to scale, with its lengths written outside it
     figG   the same as parts: { W, H, s, P(point), E(edge) → its path }
     disc   a circle and lines drawn in it
     cells  squares on a grid, with the edge drawn round them
     line   the edge laid out as one line, in its parts
     tube   something round that is taller than it is wide
     race   two lanes of a track
   Colours are the tools’ own: a radius is blue, any other straight edge
   amber, an arc purple, a join grey and dotted, and what is asked pink.
   ===================================================================== */
const LQ = (() => {
  const K = ENG.lk, B = ENG.bits, vs = B.vs, r6 = B.r6, f1 = v => (Math.round(v * 10) / 10).toString(), C = { rad:"#1d4ed8", st:"#b45309", arc:"#6d28d9", ink:"#0f172a", line:"#334155", mut:"#475569", ask:"#db2777", ok:"#15803d", fill:"#fff7ed", f2:"#eff6ff", join:"#94a3b8" }, DG = Math.PI / 180;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const tw = (t, fs) => [...String(t)].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " ? .28 : /[−+=<>×÷≈]/.test(c) ? .62 : /[iljtf]/.test(c) ? .33 : /[mwMW]/.test(c) ? .86 : .56), 0) * fs;
  /* ---------- edges ---------- */
  const poly = (P, L, names) => P.map((p, i) => K.LNv(p, P[(i + 1) % P.length], names ? names[i] : "straight", L ? L[i] : null));
  const shape = (k, A, ang) => { const Z = K.SHP(k, A, ang); return Object.assign(Z, { E:poly(Z.P, Z.L) }); };
  const cutE = q => { const Z = K.cutZ(q); return Object.assign(Z, { E:Z.S.map(z => K.LNv(z.p, z.q, "straight", z.len)) }); };
  const turn = (E, a) => { const c = Math.cos(a * DG), s = Math.sin(a * DG), R = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; return E.map(e => e.t === "l" ? Object.assign({}, e, { p:R(e.p), q:R(e.q) }) : Object.assign({}, e, { c:R(e.c), a0:e.a0 + a, a1:e.a1 + a })); };
  const roleC = e => e.t === "a" ? C.arc : /^radius/.test(e.n) ? C.rad : C.st;
  const mid = e => { if(e.t === "l"){ const d = [e.q[0] - e.p[0], e.q[1] - e.p[1]], L = Math.hypot(d[0], d[1]) || 1; return { m:[(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2], n:[d[1] / L, -d[0] / L] }; } const a = (e.a0 + e.a1) / 2, s = e.a1 >= e.a0 ? 1 : -1; return { m:K.onC(a, e.r, e.c), n:[Math.cos(a * DG) * s, Math.sin(a * DG) * s] }; };
  /* ---------- a figure. Z: { E, J, F, C } or a list of edges.
     o.lab[i] words for edge i (null: none) · o.lc[i] their colour · o.in[i] written inside · o.tk[i] how many marks · o.ask an edge with a ? · o.W, o.H the room · o.max the biggest a unit may be
     o.col the edge in the tools’ colours (after an answer) · o.J the joins drawn · o.jl words on the first join · o.more lines inside: [{ p, q, t, c, dash, s (which side its words go), off }] · o.ra corners: [[p, a, b]] · o.dots [p] · o.pts [[p, letter, dx, dy]] · o.fs · o.hatch what is cut out ---------- */
  function figG(Z, o){
    o = o || {}; const E = Array.isArray(Z) ? Z : Z.E, J = Array.isArray(Z) ? [] : Z.J || [], bw = !!o.bw, fs = o.fs || 19, W = o.W || 330, H = o.H || 210, T = E.concat(J).concat((o.more || []).map(m => ({ t:"l", p:m.p, q:m.q }))).concat(o.box ? poly(o.box) : []);
    const A = [].concat(...T.map(K.ptsE)), x0 = Math.min(...A.map(p => p[0])), x1 = Math.max(...A.map(p => p[0])), y0 = Math.min(...A.map(p => p[1])), y1 = Math.max(...A.map(p => p[1])), s = Math.min(W / (x1 - x0 || 1), H / (y1 - y0 || 1), o.max || 60), P0 = p => [(p[0] - x0) * s, (y1 - p[1]) * s], R = [[0, 0, (x1 - x0) * s, (y1 - y0) * s]], TX = [];
    const say = (x, y, t, c, k) => { const w = tw(t, fs) / 2, h = fs * .5; R.push([x - w, y - h, x + w, y + h]); TX.push([x, y, t, c, k]); };
    const beside = (m, n, t, c, off) => { const [x, y] = P0(m), w = tw(t, fs) / 2, h = fs * .5, d = (off == null ? 8 : off) + Math.abs(n[0]) * w + Math.abs(n[1]) * h; say(x + n[0] * d, y - n[1] * d, t, c); };
    E.forEach((e, i) => { const t = o.ask === i ? "?" : o.lab && o.lab[i]; if(!t) return; const g = mid(e), k = o.in && o.in[i] ? -1 : 1; beside(g.m, [g.n[0] * k, g.n[1] * k], t, o.ask === i ? C.ask : bw ? C.ink : o.lc && o.lc[i] || roleC(e), e.t === "a" ? 9 : 8); });
    if(o.jl && J[0]){ const g = mid(J[0]); beside(g.m, o.jn || [0, -1], o.jl, bw ? C.ink : C.mut, 6); }
    (o.more || []).forEach(m => { if(m.t){ const d = [m.q[0] - m.p[0], m.q[1] - m.p[1]], L = Math.hypot(d[0], d[1]) || 1, k = m.s || 1; beside([(m.p[0] + m.q[0]) / 2, (m.p[1] + m.q[1]) / 2], [d[1] / L * k, -d[0] / L * k], m.t, bw ? C.ink : m.c || C.mut, m.off == null ? 6 : m.off); } });
    (o.pts || []).forEach(([p, t, dx, dy]) => { const [x, y] = P0(p); say(x + (dx || 0), y + (dy == null ? -14 : dy), t, C.ink); });
    const pad = 7, bx = [Math.min(...R.map(r => r[0])) - pad, Math.min(...R.map(r => r[1])) - pad, Math.max(...R.map(r => r[2])) + pad, Math.max(...R.map(r => r[3])) + pad], P = p => { const q = P0(p); return [q[0] - bx[0], q[1] - bx[1]]; };
    const path = e => { if(e.t === "l"){ const a = P(e.p), b = P(e.q); return `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } const a = P(K.onC(e.a0, e.r, e.c)), b = P(K.onC(e.a1, e.r, e.c)), sw = Math.abs(e.a1 - e.a0); if(sw >= 359.9){ const c = P(e.c), r = f1(e.r * s); return `M${f1(c[0] - e.r * s)} ${f1(c[1])}a${r} ${r} 0 1 0 ${f1(2 * e.r * s)} 0a${r} ${r} 0 1 0 ${f1(-2 * e.r * s)} 0`; } return `M${f1(a[0])} ${f1(a[1])}A${f1(e.r * s)} ${f1(e.r * s)} 0 ${sw > 180 ? 1 : 0} ${e.a1 > e.a0 ? 0 : 1} ${f1(b[0])} ${f1(b[1])}`; };
    const area = L => "M" + L.map(p => { const q = P(p); return `${f1(q[0])} ${f1(q[1])}`; }).join("L") + "Z"; let h = "";
    if(!o.open){ if(!Array.isArray(Z) && Z.F && Z.F.length > 1 && !bw) Z.F.forEach((F, i) => { h += `<path d="${area(F)}" fill="${i ? (o.f2 || C.f2) : (o.f || C.fill)}"/>`; }); else h += `<path d="${area(K.outE(E))}" fill="${bw ? "#fff" : o.f || C.fill}"/>`; }
    J.forEach(e => { if(o.J !== 0) h += `<path d="${path(e)}" fill="none" stroke="${bw ? "#4b5563" : C.join}" stroke-width="${o.J === 2 ? 2.6 : 2.2}"${o.J === 2 ? "" : ' stroke-dasharray="3 5"'} stroke-linecap="round"/>`; });
    if(!o.noE) E.forEach(e => { h += `<path d="${path(e)}" fill="none" stroke="${o.col && !bw ? roleC(e) : o.ec || C.ink}" stroke-width="${o.col ? 4 : o.ew || 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`; });
    (o.more || []).forEach(m => { const a = P(m.p), b = P(m.q); h += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${bw ? C.line : m.c || C.mut}" stroke-width="${m.w || 2}" fill="none"${m.dash ? ' stroke-dasharray="6 5"' : ""} stroke-linecap="round"/>`; });
    (o.ra || []).forEach(([p, a, b]) => { const u = q => { const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]); return [d[0] / L * 11 / s, d[1] / L * 11 / s]; }, x = u(a), y = u(b), g = [[p[0] + x[0], p[1] + x[1]], [p[0] + x[0] + y[0], p[1] + x[1] + y[1]], [p[0] + y[0], p[1] + y[1]]].map(P); h += `<path d="M${g.map(q => `${f1(q[0])} ${f1(q[1])}`).join("L")}" fill="none" stroke="${C.mut}" stroke-width="1.6"/>`; });
    if(o.tk) E.forEach((e, i) => { const n = o.tk[i]; if(!n) return; const g = mid(e), m = P(g.m), d = [-g.n[1], g.n[0]], l = 7; for(let j = 0; j < n; j++){ const k = (j - (n - 1) / 2) * 5.5, x = m[0] + d[0] * k, y = m[1] - d[1] * k; h += `<path d="M${f1(x + g.n[0] * l)} ${f1(y - g.n[1] * l)}L${f1(x - g.n[0] * l)} ${f1(y + g.n[1] * l)}" stroke="${C.line}" stroke-width="2.2"/>`; } });
    (o.dots || []).forEach(p => { const q = P(p); h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.6" fill="${C.ink}"/>`; });
    TX.forEach(([x, y, t, c]) => { h += `<text x="${f1(x - bx[0])}" y="${f1(y - bx[1] + fs * .35)}" font-size="${fs}" text-anchor="middle" class="halo" fill="${c}">${t}</text>`; });
    return { W:bx[2] - bx[0], H:bx[3] - bx[1], s:h, P, k:s, path, TX:TX.map(([x, y, t]) => [x - bx[0], y - bx[1], t]), E, J };
  }
  const svg = (g, cls, aria) => `<svg class="pcPic lnP ${cls || ""}" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}" style="--fw:${Math.round(g.W * 1.06)}px" role="img" aria-label="${esc(aria || "A shape and its lengths")}">${g.s}</svg>`;
  const fig = (Z, o) => svg(figG(Z, o), o && o.cls, o && o.aria);
  /* ---------- a circle, and what is drawn in it. L: [["rad", a], ["dia", a], ["cho", a, b], ["arc", a, b], ["sec", a, b], ["seg", a, b]] · o.r on the screen · o.lab [[words, x, y, colour]] in radii from the centre · o.c the colours, one for each ---------- */
  const DC = { rad:C.rad, dia:C.st, cho:"#0f766e", arc:C.arc, sec:"#2563eb", seg:"#0f766e", qua:"#2563eb", sem:C.st };
  function discG(L, o){
    o = o || {}; const r = o.r || 92, m = o.m == null ? 16 : o.m, fs = o.fs || 18, X = a => m + r + r * Math.cos(a * DG), Y = a => m + r - r * Math.sin(a * DG), c = m + r; let h = `<circle cx="${c}" cy="${c}" r="${r}" fill="${o.f || "#fff"}" stroke="${o.arcOnly ? "#94a3b8" : C.ink}" stroke-width="${o.arcOnly ? 2 : 2.6}"/>`, t = "";
    const arc = (a, b) => { const w = ((b - a) % 360 + 360) % 360 || 360; return `A${r} ${r} 0 ${w > 180 ? 1 : 0} 0 ${f1(X(b))} ${f1(Y(b))}`; };
    L.forEach(([k, a, b], i) => { const cl = o.bw ? C.ink : o.c && o.c[i] || DC[k], ln = `fill="none" stroke="${cl}" stroke-width="4" stroke-linecap="round"`;
      if(k === "rad") h += `<path d="M${c} ${c}L${f1(X(a))} ${f1(Y(a))}" ${ln}/>`; else if(k === "dia") h += `<path d="M${f1(X(a))} ${f1(Y(a))}L${f1(X(a + 180))} ${f1(Y(a + 180))}" ${ln}/>`; else if(k === "cho") h += `<path d="M${f1(X(a))} ${f1(Y(a))}L${f1(X(b))} ${f1(Y(b))}" ${ln}/>`; else if(k === "arc") h += `<path d="M${f1(X(a))} ${f1(Y(a))}${arc(a, b)}" ${ln.replace('"4"', '"5.5"')}/>`;
      else { const sg = k === "seg" || k === "sem", f = o.bw ? "#d1d5db" : { sec:"#bfdbfe", qua:"#bfdbfe", seg:"#99f6e4", sem:"#fed7aa" }[k]; h += `<path d="M${sg ? `${f1(X(a))} ${f1(Y(a))}` : `${c} ${c}L${f1(X(a))} ${f1(Y(a))}`}${arc(a, b)}Z" fill="${f}" stroke="${cl}" stroke-width="3" stroke-linejoin="round"/>`; } });
    if(o.dot !== false) t += `<circle cx="${c}" cy="${c}" r="4" fill="${C.ink}"/>`;
    (o.lab || []).forEach(([w, x, y, cl]) => { t += `<text x="${f1(c + x * r)}" y="${f1(c - y * r + fs * .35)}" font-size="${fs}" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : cl || C.ink}">${w}</text>`; });
    return { W:2 * c, H:2 * c, s:h + t, c, r, X, Y };
  }
  const disc = (L, o) => svg(discG(L, o), "dcP " + (o && o.cls || ""), o && o.aria || "A circle and one of its parts");
  /* ---------- squares: T a set of "x,y" · o.pk squares in pink · o.nm letters on them ---------- */
  function cellsG(T, o){
    o = o || {}; const A = [...T].map(K.cXY).concat((o.also || []).map(K.cXY)), x1 = o.w || Math.max(...A.map(p => p[0])) + 1, y1 = o.h || Math.max(...A.map(p => p[1])) + 1, u = o.u || Math.min(46, 330 / x1, 230 / y1), m = 8, X = x => m + x * u, Y = y => m + (y1 - y) * u; let h = `<rect x="${m}" y="${m}" width="${f1(x1 * u)}" height="${f1(y1 * u)}" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 4"/>`;
    T.forEach(k => { const [x, y] = K.cXY(k), P = o.pk && o.pk.includes(k); h += `<rect x="${f1(X(x))}" y="${f1(Y(y + 1))}" width="${f1(u)}" height="${f1(u)}" fill="${P ? o.bw ? "#d1d5db" : "#fbcfe8" : o.bw ? "#fff" : C.fill}" stroke="${o.bw ? "#9ca3af" : "#e2c9a4"}" stroke-width="1"/>`; if(o.nm && o.nm[k]) h += `<text x="${f1(X(x + .5))}" y="${f1(Y(y + .5) + 7)}" font-size="20" text-anchor="middle" fill="${C.ink}">${o.nm[k]}</text>`; });
    let e = ""; K.edgesC(T).forEach(([p, q]) => { e += `M${f1(X(p[0]))} ${f1(Y(p[1]))}L${f1(X(q[0]))} ${f1(Y(q[1]))}`; }); h += `<path d="${e}" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
    return { W:x1 * u + 2 * m, H:y1 * u + 2 * m, s:h, u, X, Y, x1, y1 };
  }
  const cells = (T, o) => svg(cellsG(T, o), "clP", o && o.aria || "Squares, with the edge drawn round them");
  /* ---------- the edge as one line. L: [{ n how long to draw it, t words, c colour }] ---------- */
  function line(L, o){ o = o || {}; const W = o.W || 400, T = L.reduce((a, z) => a + z.n, 0), k = (W - 16) / T, fs = o.fs || 17; let x = 8, h = ""; L.forEach((z, i) => { const w = z.n * k; h += `<rect x="${f1(x + 1)}" y="8" width="${f1(w - 2)}" height="12" rx="2" fill="${o.bw ? (i % 2 ? "#6b7280" : "#111827") : z.c || C.st}"/>`; if(z.t) h += `<text x="${f1(x + w / 2)}" y="${22 + fs}" font-size="${fs}" text-anchor="middle" fill="${o.bw ? C.ink : z.c || C.st}">${z.t}</text>`; x += w; }); return `<svg class="pcPic lnP liP" viewBox="0 0 ${W} ${30 + fs}" style="--fw:${W}px" role="img" aria-label="The edge, laid out as one line">${h}</svg>`; }
  /* ---------- a tall round thing, true to scale. d across, h tall · o.b how many balls are in it ---------- */
  function tube(d, h, o){ o = o || {}; const s = Math.min(210 / h, 150 / d), w = d * s, H = h * s, e = w * .13, x = 60, y = 14 + e, c = x + w / 2; let g = `<path d="M${f1(x)} ${f1(y)}V${f1(y + H)}A${f1(w / 2)} ${f1(e)} 0 0 0 ${f1(x + w)} ${f1(y + H)}V${f1(y)}" fill="${o.bw ? "#fff" : "#eff6ff"}" stroke="${C.ink}" stroke-width="2.4"/>`; for(let i = 0; i < (o.b || 0); i++) g += `<circle cx="${f1(c)}" cy="${f1(y + H - w / 2 - i * w)}" r="${f1(w / 2 - 1.5)}" fill="${o.bw ? "#e5e7eb" : "#d9f99d"}" stroke="#4d7c0f" stroke-width="1.6"/>`;
    g += `<ellipse cx="${f1(c)}" cy="${f1(y)}" rx="${f1(w / 2)}" ry="${f1(e)}" fill="${o.b ? "none" : "#fff"}" stroke="${C.ink}" stroke-width="2.4"/>`; const fs = 18; let W = x + w + 16; if(o.hl){ const X = x + w + 18; g += `<path d="M${f1(X - 5)} ${f1(y)}h10M${f1(X - 5)} ${f1(y + H)}h10M${f1(X)} ${f1(y)}v${f1(H)}" stroke="${C.st}" stroke-width="2" fill="none"/><text x="${f1(X + 11)}" y="${f1(y + H / 2 + 6)}" font-size="${fs}" fill="${o.bw ? C.ink : C.st}">${o.hl}</text>`; W = X + 18 + tw(o.hl, fs); }
    let Ht = y + H + e + 10; if(o.dl){ const Y = y + H + e + 14; g += `<path d="M${f1(x)} ${f1(Y - 5)}v10M${f1(x + w)} ${f1(Y - 5)}v10M${f1(x)} ${f1(Y)}h${f1(w)}" stroke="${C.rad}" stroke-width="2" fill="none"/><text x="${f1(c)}" y="${f1(Y + 23)}" font-size="${fs}" text-anchor="middle" fill="${o.bw ? C.ink : C.rad}">${o.dl}</text>`; Ht = Y + 32; } const x0 = Math.min(x, c - tw(o.dl || "", fs) / 2) - 10;
    return `<svg class="pcPic lnP tbP" viewBox="${f1(x0)} 0 ${f1(W - x0)} ${f1(Ht)}" style="--fw:${Math.round(W - x0)}px" role="img" aria-label="${esc(o.aria || "Something round, seen from the side")}">${g}</svg>`; }
  /* ---------- two lanes of a track: w the straights, d across the bends, g the gap. o.t words: { w, d, g } ---------- */
  function race(w, d, g, o){ o = o || {}; const A = K.JN({ k:"trk", w, d }), O = K.JN({ k:"trk", w, d:d + 2 * g }), G = figG(O, { W:o.W || 390, H:200, open:1, J:0, box:[[-w / 2 - d / 2 - g, -d / 2 - g], [w / 2 + d / 2 + g, d / 2 + g]], more:[], noE:1 }); let h = ""; const ring = (Z, c, sw) => Z.E.map(e => `<path d="${G.path(e)}" fill="none" stroke="${o.bw ? C.ink : c}" stroke-width="${sw}"${o.bw && Z === O ? ' stroke-dasharray="7 5"' : ""} stroke-linecap="round"/>`).join("");
    h += ring(O, "#c2410c", 3.4) + ring(A, C.rad, 3.4); const T = (p, t, c, dy) => { const q = G.P(p); return `<text x="${f1(q[0])}" y="${f1(q[1] + (dy || 0) + 6)}" font-size="18" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : c}">${t}</text>`; }, t = o.t || {}; if(t.w) h += T([0, -d / 2], t.w, C.st, -14); if(t.d){ const a = G.P([w / 2, -d / 2]), b = G.P([w / 2, d / 2]); h += `<path d="M${f1(a[0])} ${f1(a[1])}V${f1(b[1])}" stroke="${C.join}" stroke-width="2" stroke-dasharray="3 5"/>`; h += T([w / 2, 0], t.d, C.mut, 0); }
    if(t.g){ const a = G.P([0, d / 2]), b = G.P([0, d / 2 + g]); h += `<path d="M${f1(a[0])} ${f1(a[1])}V${f1(b[1])}" stroke="${C.ask}" stroke-width="3"/><text x="${f1(a[0])}" y="${f1(a[1] + 20)}" font-size="17" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : C.ask}">${t.g}</text>`; } (o.key || []).forEach(([w, c], i, L) => { h += T([0, 0], w, c, (i - (L.length - 1) / 2) * 26); }); return svg({ W:G.W, H:G.H, s:h }, "rcP", o.aria || "Two lanes of a track"); }
  return { K, C, poly, shape, cutE, turn, roleC, mid, figG, fig, svg, discG, disc, cellsG, cells, line, tube, race, tw, f1 };
})();
