  /* ================= relate/roll.js: one turn of a wheel, a string round it, and a line that can be pulled wider and wider (How Big Is the Bit?, 2 January 2027) =================
     After stage.js, bits.js, steps.js, parts.js, heights.js and halves.js. One diameter is 1 on the line, so the picture is the same for every circle. Numbers near π are kept exactly, to 130 decimal places.
       exN(z)        "pi", [355, 113] or "3.14" as a whole number of 10^-130 · bgN(b) as an ordinary number · digB(b, k) its first k decimal places, cut off · misB(b) a small number in words: 0.0016
       ratB(z, c)    the sign of z − c, exactly · pinD(lo, hi) the digits that are certain when a number is between two others · nearP(q) the best top for the bottom q, close to π
     A picture is a state; roS(sp, b, A, B, t) draws it on its way from A to B.
       RO({ … })     a wheel on a line. ext [x0, x1, top, below] the window at zoom 0 · z zoom: 1 is ten times as big · v where the picture stays when it is zoomed (any exN) · q turns it has rolled · w string wound on it, in diameters · tl 1 the rest of the next piece hangs off · sl string that the wheel lays down
                     wh how clear the wheel is · dl its diameter · ln the line · bd [from 0 to this] a band on the line · bc its colour · pin, pw a pin at v, and its words · mk n the two marks that v is between, n decimal places · gp [[vote, which gap]] gaps that can be pressed · sy words over the wheel · kd, ks large words above the line · nm the name of the thing · hd ["wheel", "tail", "zoom"] what can be held
       FT({ … })     a string of a given length wound round a circle, close up at the start mark. n its length (any exN) · z zoom · tr 0 to 1 how much of it is on · gl words at the gap · hd ["end", "zoom"] · dp how many decimal places the end can be put to (left out: as many as the zoom can show) · hd ["end"]
       MS({ … })     the end of a string beside the end of once round, to scale. C once round in metres · g how far out the string is (− short), in metres · nm the thing and how wide · sw the string’s own words · gw what is written at the gap · rl 1 a ruler under it ================= */
  const PI = Math.PI, PI_D = "1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679821480865132823066470938446095", SCL = 130, P10 = n => 10n ** BigInt(n), PIB = BigInt("3" + PI_D), MAXDP = 100;
  const exN = z => { if(z === "pi") return PIB; if(Array.isArray(z)) return BigInt(z[0]) * P10(SCL) / BigInt(z[1]); const [a, b] = String(z).split("."); return BigInt((a || "0") + (b || "").slice(0, SCL).padEnd(SCL, "0")); };
  const bgN = b => { const n = b < 0n, s = (n ? -b : b).toString(); return b === 0n ? 0 : (n ? -1 : 1) * Number("0." + s.slice(0, 18)) * Math.pow(10, s.length - SCL); };
  const digB = (b, k) => { const s = (b / P10(SCL - k)).toString().padStart(k + 1, "0"); return k ? s.slice(0, -k) + "." + s.slice(-k) : s; }, ratB = (z, c) => { const d = exN(z) - exN(c == null ? "pi" : c); return d > 0n ? 1 : d < 0n ? -1 : 0; };
  /* what is left after k decimal places, 0 to 1 */
  const fracB = (b, k) => Number((b % P10(SCL - k)) / P10(Math.max(0, SCL - k - 18))) / Math.pow(10, Math.min(18, SCL - k));
  const misB = b => { const s = (b < 0n ? -b : b).toString().padStart(SCL + 1, "0"); const i = s.slice(0, -SCL), f = s.slice(-SCL); if(i !== "0") return `${i}.${f.slice(0, 2)}`; const z = f.search(/[1-9]/); if(z < 0) return "0"; let d = f.slice(z, z + 3); d = String(Math.round(+d / 10)); if(d.length > 2){ return misB(P10(SCL - z)); } return z > 9 ? `0.(${z} zeros)${d}` : `0.${"0".repeat(z)}${d}`; };
  const pinD = (lo, hi) => { const a = exN(lo), b = exN(hi); let best = ""; for(let k = 0; k <= MAXDP; k++){ const p = P10(SCL - k), f = a / p, c = (b + p - 1n) / p - 1n; if(f !== c) break; best = digB(f * p, k); } return best; };
  const nearP = q => { const n = PIB * BigInt(q), p = (n + P10(SCL) / 2n) / P10(SCL); return Number(p); };
  const STC = ["#93c5fd", "#60a5fa", "#2563eb", "#db2777", "#f59e0b", "#a855f7", "#14b8a6"], stc = i => STC[Math.min(i, STC.length - 1)], MKC = "#7c3aed", BITC = "#db2777";
  const RO = o => Object.assign({ md:"roll", ext:[-.64, 4.02, 1.16], z:0, v:"pi", q:0, w:0, tl:0, sl:null, wh:1, dl:1, ln:1, bd:0, bc:null, pin:0, pw:"", mk:0, gp:null, sy:"", kd:"", ks:"", nm:"", hd:null }, o || {});
  const FT = o => Object.assign({ md:"fit", n:"3", z:0, tr:1, gl:"", nm:"", dp:null, hd:null }, o || {}), MS = o => Object.assign({ md:"miss", C:1, g:-.01, nm:"", rl:1, sw:"", gw:"" }, o || {});
  const clipR = (b, id, s) => `<defs><clipPath id="${id}"><rect x="${f1(b.x - G.u * .4)}" y="${f1(b.y)}" width="${f1(b.w + G.u * .8)}" height="${f1(b.h)}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
  const plP = (P, c, sw, o) => P.length < 2 ? "" : `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="${f1(sw)}"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}/>`, lgX = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));

  function roS(sp, b, A, B, t){
    if(A.md !== B.md || A.md === "roll" && String(A.v) !== String(B.v) && Math.max(A.z, B.z) > .3){ const P = t < .5 ? A : B, n = sp.length; roS(sp, b, P, P, 1); const o = t < .5 ? 1 - 2 * t : 2 * t - 1; for(let i = n; i < sp.length; i++) sp[i] = Object.assign({}, sp[i], { o:(sp[i].o == null ? 1 : sp[i].o) * o }); G.kn = null; return; }
    (B.md === "fit" ? fitS : B.md === "miss" ? missS : rollS)(sp, b, A, B, t);
  }
  /* ---------------- a wheel on a line ---------------- */
  function roL(Z, b, u){
    const e = Z.ext, dn = e[3] || 0, pad = u * .5, S0 = Math.min((b.w - 2 * pad) / (e[1] - e[0]), (b.h - u * (dn ? 2.4 : 6.6)) / (e[2] + dn)), v = bgN(exN(Z.v)), free = b.w - 2 * pad - S0 * (e[1] - e[0]), k = clamp(Z.z, 0, 1), f0_ = b.x + pad + free / 2 + (v - e[0]) * S0;
    return { S:S0 * Math.pow(10, Z.z), S0, fx:lerp(f0_, b.x + b.w * .5, k), yb:dn ? b.y + u * 1.4 + e[2] * S0 : Math.min(b.y + u * 2.4 + e[2] * S0, b.y + b.h - u * 4.2) + (G.wide && !G.card ? Math.max(0, b.h - u * 6.6 - e[2] * S0) * .45 : 0) };
  }
  function rollS(sp, b, A, B, t){
    const still = A === B || t >= 1; if(still){ A = B; t = 1; } const u = Math.min(G.u, b.h / 11), e = ease(seg(t, 0, 1)), L = k => lerp(A[k], B[k], e), a = roL(A, b, u), c = still ? a : roL(B, b, u), S = lgX(a.S, c.S, e), fx = lerp(a.fx, c.fx, e), yb = lerp(a.yb, c.yb, e), vB = exN(B.v), v = bgN(vB), fs = u * 1.02, out = 1 - seg(t, 0, .35), inn = seg(t, .65, 1), q = L("q"), w = L("w"), z = L("z");
    const th = Math.max(6, u * .5), R = S / 2, X = x => fx + (x - v) * S, lo = b.x - u, hi = b.x + b.w + u, lines = []; let g = "", g2 = "";
    const wo = L("wh") * (1 - seg(z, .25, .8)), cx = X(q * PI), cy = yb - th - R, r1 = R + th / 2, pt = (s, r) => { const f = (s - q * PI) * 2; return [cx + r * Math.sin(f), cy + r * Math.cos(f)]; };
    /* the line, and what lies on it */
    const lo1 = L("ln"); if(lo1 > .02){
      const x0 = clamp(X(0), lo, hi), xE = clamp(X(Math.max(A.ext[1], B.ext[1]) - .12), lo, hi); g += `<line x1="${f1(x0)}" y1="${f1(yb)}" x2="${f1(xE)}" y2="${f1(yb)}" stroke="${COL.ink}" stroke-width="2.4" opacity="${lo1.toFixed(2)}"/>`; lines.push({ x1:x0, y1:yb, x2:xE, y2:yb });
      for(let j = 0; j <= 60; j++){
        const d = S * Math.pow(10, -j); if(d < 6) break; const F = fracB(vB, j), I = vB / P10(SCL - j), m0 = Math.ceil((lo - fx) / d + F), m1 = Math.floor((hi - fx) / d + F); if(m1 - m0 > 400) continue;
        const op = clamp((d - 6) / 6, 0, 1) * lo1, len = u * (.34 + .5 * clamp((d - 8) / 70, 0, 1));
        for(let m = m0; m <= m1; m++){
          const val = I + BigInt(m); if(val < 0n || j > 0 && val % 10n === 0n) continue; const x = fx + (m - F) * d; if(x > xE + 1) continue; const big = Math.max(A.mk, B.mk) === j && j > 0 && (m === 0 || m === 1), mo = big ? (A.mk === j ? 1 : 0) * (B.mk === j ? 1 : out) + (A.mk !== j && B.mk === j ? inn : 0) : 0, cl = mo > .5 ? MKC : COL.ink;
          g += `<line x1="${f1(x)}" y1="${f1(yb)}" x2="${f1(x)}" y2="${f1(yb + len * (1 + .5 * mo))}" stroke="${cl}" stroke-width="${f1(1.6 + 1.6 * mo)}" opacity="${op.toFixed(2)}"/>`;
          const s0 = digB(val * P10(SCL - j), j), f = fs * (big ? 1.08 : 1), s = txW(s0, f) * 1.12 < d ? s0 : j > 3 ? "…" + s0.slice(-2) : s0, W = txW(s, f) * 1.12; if((W < d || big && W < d * 1.15) && x - W / 2 > b.x - u * .3 && x + W / 2 < b.x + b.w + u * .3) sp.push(txS(`rt${j}_${val}`, x, yb + len + u * 1.25, s, { fs:f, c:cl, o:op * clamp((d - W) / (W * .25 + 1), big ? 1 : 0, 1), fix:true, own:true }));
        }
      }
    }
    if(lo1 > .02 && !G.card) sp.push(txS("rax", b.x + b.w - u * .2, yb + u * 3.5, "diameters", { fs:u * .88, cls:"ui", c:COL.muted, a:"end", o:lo1, fix:true, own:true }));
    /* string that has been laid down: 1, 2, 3 and a bit */
    const sl = (Z, qq) => Z.sl == null ? Z.bd : Math.min(Z.sl, qq * PI), laid = still ? sl(B, q) : A.sl != null && B.sl != null ? Math.min(Math.max(A.sl, B.sl), q * PI) : lerp(sl(A, A.q), sl(B, B.q), e), bc = B.bc || A.bc;
    if(laid > .002) for(let i = 0; i < laid; i++){ const x0 = clamp(X(i), lo, hi), x1 = clamp(X(Math.min(i + 1, laid)), lo, hi); if(x1 - x0 < .3) continue; g += `<rect x="${f1(x0)}" y="${f1(yb - th)}" width="${f1(x1 - x0)}" height="${f1(th)}" fill="${bc || stc(i)}" opacity="${Math.max(.02, lo1).toFixed(2)}"/>`; }
    /* the wheel */
    if(wo > .02){
      const n0 = `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>`, f = -q * PI * 2, dia = L("dl"); let h = n0; const sn = Math.sin(f), cs = Math.cos(f);
      if(dia > .02){ const p = [cx - R * cs, cy + R * sn], k = [cx + R * cs, cy - R * sn]; h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(k[0])}" y2="${f1(k[1])}" stroke="#2563eb" stroke-width="3" opacity="${dia.toFixed(2)}"/>`; }
      h += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.5" fill="#334155"/>`;
      const s0 = Math.max(0, B.sl == null && A.sl == null ? 0 : q * PI), W1 = B.sl == null && A.sl == null ? w : Math.min(w, s0 + PI); for(let i = Math.floor(s0); i < W1; i++){ const p = Math.max(i, s0), k = Math.min(i + 1, W1); if(k - p < .002) continue; const P = []; for(let j = 0; j <= 30; j++) P.push(pt(lerp(p, k, j / 30), r1)); h += plP(P, stc(i), th); }
      const tl = L("tl"); if(tl > .02){ const i = Math.floor(w + 1e-9), rest = i + 1 - w, P = pt(w, r1), fi = (w - q * PI) * 2, E = [P[0] + rest * S * Math.cos(fi), P[1] - rest * S * Math.sin(fi)]; h += `<line x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(E[0])}" y2="${f1(E[1])}" stroke="${stc(i)}" stroke-width="${f1(th)}" opacity="${tl.toFixed(2)}"/>`; lines.push({ x1:P[0], y1:P[1], x2:E[0], y2:E[1] }); G.tailE = E; }
      const m0 = pt(0, R - u * .55), m1 = pt(0, R + th + u * .25); h += `<line x1="${f1(m0[0])}" y1="${f1(m0[1])}" x2="${f1(m1[0])}" y2="${f1(m1[1])}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`;
      g2 += `<g opacity="${wo.toFixed(2)}">${h}</g>`; for(let i = 0; i < 16; i++){ const p = [cx + R * Math.cos(i * PI / 8), cy + R * Math.sin(i * PI / 8)], k = [cx + R * Math.cos((i + 1) * PI / 8), cy + R * Math.sin((i + 1) * PI / 8)]; lines.push({ x1:p[0], y1:p[1], x2:k[0], y2:k[1] }); }
      const nm = B.nm || A.nm; if(nm && R > u * 2.6) putL(sp, "rnm", A.nm, B.nm, t, cx, cy - R * .36, { fs:u * .94, cls:"ui", c:COL.muted, fix:true, own:true, o:wo });
    }
    const po = L("pin"); if(po > .02){ const y1 = yb - th - u * (z > .5 ? 2 : 1); g += `<line x1="${f1(fx)}" y1="${f1(yb + 2)}" x2="${f1(fx)}" y2="${f1(y1)}" stroke="${BITC}" stroke-width="3" opacity="${po.toFixed(2)}"/><circle cx="${f1(fx)}" cy="${f1(y1)}" r="${f1(u * .28)}" fill="${BITC}" opacity="${po.toFixed(2)}"/>`; if(B.pw || A.pw) putL(sp, "rpw", A.pw, B.pw, t, fx, y1 - u * .6, { fs:u * .96, cls:"ui", c:BITC, o:po, pri:2 }); }
    sp.push(rawS("ro", clipR(b, `rc${G.W | 0}x${G.card ? 1 : 0}`, g + g2), { z:1, lines }));
    if(A.sy || B.sy) putL(sp, "rsy", A.sy, B.sy, t, clamp(wo > .3 ? cx : b.x + b.w / 2, b.x + txW(B.sy || A.sy, u * 1.3) / 2 + 4, b.x + b.w - txW(B.sy || A.sy, u * 1.3) / 2 - 4), Math.max(b.y + u * 1.3, cy - R - u * 1.1), { fs:u * 1.3, c:BITC, fix:true, own:true });
    if(A.kd || B.kd){ const y = lerp(b.y, yb - th - u * 2.6, .5), f = Z => Math.min(u * 2.5, u * 2.5 * (b.w - u) / Math.max(1, txW(Z || " ", u * 2.5))); putL(sp, "rkd", A.kd, B.kd, t, b.x + b.w / 2, y, { fs:f(t < .5 ? A.kd : B.kd), c:HTC.edge, fix:true, own:true }); if(A.ks || B.ks) putL(sp, "rks", A.ks, B.ks, t, b.x + b.w / 2, y + u * 1.7, { fs:u * .96, cls:"ui", c:COL.muted, fix:true, own:true }); }
    if(G.card || !still) return; G.ro = { S, fx, yb, cx, cy, R, th, v, b }; G.kn = [];
    if(B.gp){ const j = B.mk || 1, d = S * Math.pow(10, -j), F = fracB(vB, j); G.hits = B.gp.map(([id, m]) => ({ v:id, pts:[[fx + (m - F + .12) * d, yb - th / 2], [fx + (m + 1 - F - .12) * d, yb - th / 2]] })); }
    (B.hd || []).forEach(h => {
      if(h === "tail"){ const E = G.tailE, rr = Math.max(28, u * 1.7); sp.push(hdlS("rhT", E, BITC, u * .62)); G.kn.push({ at:p => Math.hypot(p[0] - E[0], p[1] - E[1]) < rr ? { dx:E[0] - p[0], dy:E[1] - p[1] } : null, set:(p, o, K) => { K.w = tailW([p[0] + o.dx, p[1] + o.dy], K.w, K.top == null ? PI : K.top); } }); }
      if(h === "wheel"){ G.kn.push({ at:p => Math.hypot(p[0] - cx, p[1] - cy) < Math.max(R + th + 8, 40) ? { x:p[0], q:B.q } : null, set:(p, o, K) => { K.q = clamp(o.q + (p[0] - o.x) / (S * PI), 0, K.qx || 1); } }); if(B.q < .02){ const x = cx + R + u * .9, y = cy; sp.push(rawS("rhA", `<path d="M${f1(x)} ${f1(y)}h${f1(u * 3)}m${f1(-u * .8)} ${f1(-u * .7)}l${f1(u * .8)} ${f1(u * .7)}l${f1(-u * .8)} ${f1(u * .7)}" fill="none" stroke="${MKC}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2 })); } }
      if(h === "zoom"){ const dx = Math.min(b.w * .36, u * 9), rr = Math.max(26, u * 1.6), held = S_held(); [-1, 1].forEach(k => { if(!held){ const xh = clamp(fx + k * dx, b.x + u * 2.9, b.x + b.w - u * 2.9); sp.push(hdlS("rhZ" + k, [xh, yb - th / 2], MKC, u * .62)); const x = xh + k * u * 1.1, y = yb - th / 2; sp.push(rawS("rhY" + k, `<path d="M${f1(x)} ${f1(y)}h${f1(k * u * 1.5)}m${f1(-k * u * .6)} ${f1(-u * .55)}l${f1(k * u * .6)} ${f1(u * .55)}l${f1(-k * u * .6)} ${f1(u * .55)}" fill="none" stroke="${MKC}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2 })); } });
        G.kn.push({ at:p => Math.abs(p[1] - yb) < rr + th && Math.abs(p[0] - fx) > 24 ? { zm:1, d:Math.abs(p[0] - fx), z:B.z } : null, set:(p, o, K) => { K.z = clamp(o.z + Math.log10(Math.max(6, Math.abs(p[0] - fx)) / o.d), K.z0 || 0, K.zx || 12); } }); }
    });
  }
  /* the end of the loose string is under the finger: how much of it is on the wheel? */
  function tailW(p, w, top){
    const { cx, cy, R, th, S } = G.ro, r1 = R + th / 2; let best = w, d0 = 1e9;
    for(let k = -60; k <= 60; k++){ const s = clamp(w + k * .012, 0, top), i = Math.min(Math.floor(s + 1e-9), Math.ceil(top) - 1), rest = i + 1 - s, f = s * 2, E = [cx + r1 * Math.sin(f) + rest * S * Math.cos(f), cy + r1 * Math.cos(f) - rest * S * Math.sin(f)], d = Math.hypot(E[0] - p[0], E[1] - p[1]) + Math.abs(k) * .02; if(d < d0 - 1e-9){ d0 = d; best = s; } }
    return Math.abs(best - Math.round(best)) < .02 && best < 3.05 ? Math.round(best) : best > top - .03 ? top : best;
  }

  const S_held = () => !!(S.drag && S.drag.h && S.drag.h.zm);
  /* ---------------- a string round a circle, close up at the start mark ---------------- */
  function fitS(sp, b, A, B, t){
    const still = A === B || t >= 1; if(still){ A = B; t = 1; } const u = Math.min(G.u, b.h / 11), e = ease(seg(t, 0, 1)), dA = bgN(exN(A.n) - PIB), dB = bgN(exN(B.n) - PIB), D = still ? dB : lerp(dA, dB, e), z = lerp(A.z, B.z, e), S0 = Math.min(b.w * .74, b.h - u * 6.4), S = S0 * Math.pow(10, z), k = clamp(z, 0, 1), mx = b.x + b.w / 2, my = lerp(b.y + u * 4.2, b.y + b.h * .52, k), th = Math.max(8, u * .6) * (1 + .7 * k), n = PI + D, tr = lerp(A.tr, B.tr, e), lines = [];
    const at = (d, r) => { const s = Math.sin(d), nx = -Math.sin(2 * d), ny = -Math.cos(2 * d); return [mx - S / 2 * Math.sin(2 * d) + nx * r, my + S * s * s + ny * r]; }, lay = i => th * (i + .5) + 1;
    const arc = (d0, d1, i, c) => { if(d1 - d0 <= 0) return ""; const P = [], m = Math.max(2, Math.min(90, Math.ceil((d1 - d0) / .035))); for(let j = 0; j <= m; j++) P.push(at(lerp(d0, d1, j / m), lay(i))); return plP(P, c, th); };
    const vis = Math.min(PI / 2, 1.3 * Math.max(b.w, b.h) / S), full = S < 9 * Math.max(b.w, b.h); let g = "";
    { const P = [], m = 90; for(let j = 0; j <= m; j++) P.push(at(lerp(-vis, vis, j / m), 0)); g += full ? `<circle cx="${f1(mx)}" cy="${f1(my + S / 2)}" r="${f1(S / 2)}" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>` : `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}L${f1(P[P.length - 1][0])} ${f1(b.y + b.h + 20)}L${f1(P[0][0])} ${f1(b.y + b.h + 20)}Z" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>`; }
    const len = n * tr;
    if(full) for(let i = 0; i < len - 1e-9; i++){ let p = i; const q = Math.min(i + 1, len); while(p < q - 1e-9){ const l = Math.floor(p / PI + 1e-9), s1 = Math.min(q, (l + 1) * PI); g += arc(p - l * PI, s1 - l * PI, l, stc(i)); p = s1; } }
    else { g += arc(0, vis, 0, stc(0)); if(D < 0) g += arc(-vis, Math.max(-vis, D), 0, stc(Math.floor(n))); else { g += arc(-vis, 0, 0, stc(3)); g += arc(0, Math.min(vis, D), 1, stc(Math.floor(n))); } }
    const m0 = at(0, -u * .6), m1 = at(0, lay(1) + th * .5 + u * .5); g += `<line x1="${f1(m0[0])}" y1="${f1(m0[1])}" x2="${f1(m1[0])}" y2="${f1(m1[1])}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`;
    const endD = tr < .999 ? null : D, eL = D > 0 ? 1 : 0, E = endD == null || Math.abs(D) > vis ? null : at(D - (D > PI ? PI : 0), lay(eL));
    /* the gap, or the part that is left over */
    const wpx = Math.abs(D) * S; if(endD != null && (A.gl || B.gl) && Math.abs(D) < vis && (still || t > .6)){ const r = lay(1) + th * .5 + u * .55, c = D < 0 ? "#c2410c" : "#7c3aed", P = []; for(let j = 0; j <= 20; j++) P.push(at(lerp(0, D, j / 20), r)); if(wpx > 3) g += plP(P, c, 3); const md = at(D / 2, r + u * .75), W = txW(B.gl, u * 1.15); sp.push(txS("fgl", clamp(md[0], b.x + W / 2, b.x + b.w - W / 2), md[1], B.gl, { fs:u * 1.15, c, pri:2, o:still ? 1 : seg(t, .6, 1), alts:[{ x:clamp(md[0], b.x + W / 2, b.x + b.w - W / 2), y:my + u * 2.6, pen:3 }] })); }
    for(let j = -8; j < 8; j++){ const p = at(j * vis / 8, lay(0)), q = at((j + 1) * vis / 8, lay(0)); lines.push({ x1:p[0], y1:p[1], x2:q[0], y2:q[1] }); } lines.push({ x1:m0[0], y1:m0[1], x2:m1[0], y2:m1[1] });
    sp.push(rawS("ft", clipR(b, `fc${G.W | 0}x${G.card ? 1 : 0}`, g), { z:1, lines })); if(A.nm || B.nm) putL(sp, "fnm", A.nm, B.nm, t, mx, full ? Math.min(my + S * .55, b.y + b.h - u * .8) : b.y + b.h - u * .8, { fs:u * 1, cls:"ui", c:COL.muted, fix:true, own:true });
    if(G.card || !still) return; G.ro = { S, mx, my }; G.kn = [];
    if((B.hd || []).includes("zoom")){ const dx = Math.min(b.w * .2, u * 5, Math.max(u * 1.6, S0 * .24)), y = my + Math.min(S * .3, u * 4.6), rr = Math.max(26, u * 1.6), held = S_held(); [-1, 1].forEach(k => { const x = mx + k * dx, x2 = x + k * u * 1.1; if(!held){ sp.push(hdlS("fhZ" + k, [x, y], MKC, u * .62)); sp.push(rawS("fhY" + k, `<path d="M${f1(x2)} ${f1(y)}h${f1(k * u * 1.5)}m${f1(-k * u * .6)} ${f1(-u * .55)}l${f1(k * u * .6)} ${f1(u * .55)}l${f1(-k * u * .6)} ${f1(u * .55)}" fill="none" stroke="${MKC}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2 })); } }); G.kn.push({ id:"zoom", at:p => Math.abs(p[1] - y) < rr && Math.abs(p[0] - mx) > 20 && Math.abs(p[0] - mx) < dx + rr * 1.6 ? { zm:1, d:Math.abs(p[0] - mx), z:B.z } : null, set:(p, o, K) => { K.z = clamp(o.z + Math.log10(Math.max(6, Math.abs(p[0] - mx)) / o.d), K.z0 || 0, K.zx || 12); } }); }
    if((B.hd || []).includes("end") && E){ const rr = Math.max(28, u * 1.7); sp.push(hdlS("fhE", E, D < 0 ? "#c2410c" : "#7c3aed", u * .6)); G.kn.push({ at:p => Math.hypot(p[0] - E[0], p[1] - E[1]) < rr ? { dx:E[0] - p[0], dy:E[1] - p[1] } : null, set:(p, o, K) => { K.n = endN([p[0] + o.dx, p[1] + o.dy], K.n, B.z, B.dp); } }); }
  }
  /* where the end of the string has been put, as a length with as many decimal places as the zoom can show */
  function endN(p, was, z, dp){
    const { S, mx, my } = G.ro, j = dp == null ? clamp(Math.floor(Math.log10(S / 7)), 0, MAXDP) : dp, w = bgN(exN(was) - PIB); let d;
    if(z < .5){ d = Math.atan2(mx - p[0], my + S / 2 - p[1]) / 2; while(d - w > PI / 2) d -= PI; while(w - d > PI / 2) d += PI; } else d = (mx - p[0]) / S;
    const I = PIB / P10(SCL - j), m = BigInt(Math.round(fracB(PIB, j) + d * Math.pow(10, j))), v = I + m, lo = 2n * P10(j), hi = 5n * P10(j); return digB((v < lo ? lo : v > hi ? hi : v) * P10(SCL - j), j);
  }

  /* ---------------- how far out? the two ends, to scale ---------------- */
  function missS(sp, b, A, B, t){
    const still = A === B || t >= 1; if(still){ A = B; t = 1; } const u = Math.min(G.u, b.h / 11), e = ease(seg(t, 0, 1)), span = Z => Math.abs(Z.g) || 1, K = lgX(b.w * .34 / span(A), b.w * .34 / span(B), e), sgn = B.g < 0 ? -1 : 1, g = still ? Math.abs(B.g) : lgX(Math.max(1e-30, Math.abs(A.g)), Math.max(1e-30, Math.abs(B.g)), e), out = 1 - seg(t, 0, .35), inn = seg(t, .65, 1);
    const hh = Math.min(b.h, u * 19), y0 = b.y + (b.h - hh) * (G.wide && !G.card ? .35 : 0) + u * 2, h = u * 1.25, x1 = b.x + b.w * .5 + (sgn < 0 ? 1 : -1) * Math.min(b.w * .21, g * K / 2), xU = x1 + sgn * g * K, xT = x1, zz = (y, c) => { const P = [], n = 6; for(let i = 0; i <= n; i++) P.push([b.x + u * 1.6 + (i % 2 ? u * .35 : -u * .35), y + h * i / n]); return `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}" stroke="#fff" stroke-width="5" fill="none"/>`; };
    const y1 = y0 + u * 2.4, y2 = y1 + u * 3.5, bar = (x, y, c) => `<rect x="${f1(b.x)}" y="${f1(y)}" width="${f1(Math.max(2, x - b.x))}" height="${f1(h)}" fill="${c}"/>` + zz(y); let s = bar(xT, y1, "#60a5fa") + bar(xU, y2, "#f9a8d4");
    const a = Math.min(xT, xU), c = Math.max(xT, xU); s += `<line x1="${f1(a)}" y1="${f1(y1 - u * .5)}" x2="${f1(a)}" y2="${f1(y2 + h + u * 1.5)}" stroke="${COL.ink}" stroke-width="1.6" stroke-dasharray="5 4"/><line x1="${f1(c)}" y1="${f1(y1 - u * .5)}" x2="${f1(c)}" y2="${f1(y2 + h + u * 1.5)}" stroke="${COL.ink}" stroke-width="1.6" stroke-dasharray="5 4"/>` + `<line x1="${f1(a)}" y1="${f1(y2 + h + u * .9)}" x2="${f1(c)}" y2="${f1(y2 + h + u * .9)}" stroke="${BITC}" stroke-width="4"/>`;
    const lines = [{ x1:a, y1:y1, x2:a, y2:y2 + h + u * 1.5 }, { x1:c, y1:y1, x2:c, y2:y2 + h + u * 1.5 }];
    /* a ruler from the shorter end: its marks spread apart as the picture is pulled in */
    const yC = y2 + h + u * 4, rul = Z => Z.rl ? 1 : 0, ro = lerp(rul(A), rul(B), e), R1 = b.x + b.w; if(ro > .02){ s += `<path d="M${f1(a)} ${f1(yC)}H${f1(R1)}V${f1(yC + u * 2.6)}H${f1(a)}Z" fill="#fef9c3" stroke="#a16207" stroke-width="1.6" opacity="${ro.toFixed(2)}"/>`;
      const jt = Math.floor(Math.log10((R1 - a) / K)), ut = (j, m) => { const v = m * Math.pow(10, j), U = v < .00995 ? [1000, "mm"] : v < .995 ? [100, "cm"] : v < 995 ? [1, "m"] : [.001, "km"]; return `${+(v * U[0]).toPrecision(4)} ${U[1]}`; };
      for(let j = jt; j > jt - 5; j--){ const d = K * Math.pow(10, j); if(d < 5) break; const op = clamp((d - 5) / 5, 0, 1) * ro, L1 = u * (.35 + .5 * clamp((d - 5) / 70, 0, 1)), W = Math.max(txW(ut(j, 1), u * .95, "ui"), txW(ut(j, 4), u * .95, "ui")) * 1.25, ev = j === jt || (jt - j) === 1 && K * Math.pow(10, jt) > (R1 - a) * .7 ? d > W ? 1 : d * 2 > W ? 2 : d * 5 > W ? 5 : 0 : 0; for(let m = 1; m * d < R1 - a; m++){ if(j < jt && m % 10 === 0) continue; const x = a + m * d; s += `<line x1="${f1(x)}" y1="${f1(yC)}" x2="${f1(x)}" y2="${f1(yC + L1)}" stroke="#713f12" stroke-width="1.6" opacity="${op.toFixed(2)}"/>`; if(ev && m % ev === 0){ const w = ut(j, m), q = txW(w, u * .95, "ui") / 2; if(x + q < R1 - 3) sp.push(txS(`mr${j}_${m}`, x, yC + u * 1.95, w, { fs:u * .95, cls:"ui", c:"#713f12", o:ro * op, fix:true, own:true })); } } }
    }
    sp.push(rawS("ms", clipR(b, `mc${G.W | 0}x${G.card ? 1 : 0}`, s), { z:1, lines })); putL(sp, "mnm", A.nm, B.nm, t, b.x + b.w / 2, y0 + u * .2, { fs:u * 1.08, cls:"ui", c:COL.ink, fix:true, own:true });
    const tl = (k, x, y, w) => sp.push(txS(k, Math.max(b.x + u * 2.6, b.x + u * 2.6), y + h * .72, w, { fs:u * .96, cls:"ui", c:"#0f172a", a:"start", fix:true, own:true })); tl("mt1", xT, y1, "once round"); tl("mt2", xU, y2, B.sw);
    const W = txW(B.gw, u * 1.2), xm = clamp((a + c) / 2, b.x + W / 2, b.x + b.w - W / 2); putL(sp, "mgw", A.gw, B.gw, t, xm, y2 + h + u * 2.4, { fs:u * 1.2, c:BITC, fix:true, own:true });
  }
