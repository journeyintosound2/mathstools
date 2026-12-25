  /* ================= relate/slide.js: two rulers that slide, and lengths laid end to end (25 Dec 2026, the Logarithms series) =================
     After logs.js. On these rulers equal steps multiply, so sliding one along by the length of 8 multiplies everything on it by 8.
     The first length is orange, the second is teal, and a number is blue.
       slrS   one ruler: its numbers are the powers of a base, or (num) 1, 2, 3 … 10, 20 … as on a slide rule · d 1 below the shared edge, −1 above it · s how far it has slid
       ordS   an ordinary ruler, where every step adds 1
       lenS   a length, from step a to step b, with its name
       hairS  the line that is read through both rulers
       barsS  lengths laid end to end on a ruler: forwards, and back again underneath for one that is taken away
       dpFor  how many decimal places to print, so that the rounded lengths add up as printed ================= */
  const C1L = COL.step, C2L = COL.tealD;
  /* o = { b, num, dec, s, a, z its two ends in steps, must: steps that are always numbered, hot(v), fill, o, lab(v) its own numbers, z0 the layer, cut: where it stops being drawn } */
  function slrS(sp, key, F, Y, h, d, o){
    const u = G.u, s = o.s || 0, op = o.o == null ? 1 : o.o, z = o.z0 || 1, X = v => F.X(v + s), pad = o.pad == null ? u * .5 : o.pad, x0 = X(o.a) - pad, xe = X(o.z) + pad, cut = o.cut != null && xe > o.cut, x1 = cut ? o.cut : xe, y0 = d > 0 ? Y : Y - h, T = (v, l) => X(v) > x1 ? "" : `M${f1(X(v))} ${f1(Y)}v${f1(d * l)}`; let t = "", m = "";
    const N = [];   // { v, T, r rank }
    if(o.num){
      for(let k = Math.floor(o.a + 1e-9); k <= Math.ceil(o.z - 1e-9); k++) for(let i = 10; i < 100; i++){ const v = k + Math.log10(i / 10); if(v < o.a - 1e-9 || v > o.z + 1e-9) continue; const w = i % 10 === 0, half = i % 5 === 0, gap = F.s * (Math.log10(i + 1) - Math.log10(i)); if(w){ t += T(v, h * .26); N.push({ v, T:vs(r6(Math.pow(10, k) * i / 10)), r:i === 10 ? 1 : 2 }); } else if(half && gap * 5 > 5 || gap > 4.2) m += T(v, half ? h * .19 : h * .12); }
    }
    else for(let i = Math.ceil(o.a - 1e-6); i <= Math.floor(o.z + 1e-6); i++){ t += T(i, h * .26); N.push({ v:i, T:tT(powQ(o.b, i), o.dec), r:i === 0 ? 1 : 3 + Math.abs(i) * .01 }); }
    (o.must || []).forEach(([v, T1]) => { const f = N.find(q => Math.abs(q.v - v) < 1e-6); if(f) f.r = 0; else if(v >= o.a - 1e-6 && v <= o.z + 1e-6) N.push({ v, T:T1, r:0, x:1 }); });
    sp.push(rawS(key, `${rect(x0, y0, x1 - x0, h, u * .32, o.fill || "#fefce8", o.line || "#e3d8a3", 1.6)}<path d="M${f1(x0 + u * .15)} ${f1(Y)}H${f1(x1 - u * .15)}" stroke="${COL.line}" stroke-width="2"/><path d="${m}" stroke="${COL.soft}" stroke-width="1.3"/><path d="${t}" stroke="${COL.line}" stroke-width="2"/>`, { z, o:op, fi:[0, .01] }));
    const fN = o.fs || clamp(h * .46, u * .98, u * 1.2), L = [], ym = Y + d * h * .62; N.sort((p, q) => p.r - q.r);
    N.forEach(n => {
      const fr = /^\^\{(\d+)\}\u2044_\{(\d+)\}$/.exec(n.T), f = fr ? fN * .84 : fN, w = fr ? Math.max(txW(fr[1], f), txW(fr[2], f)) : txW(n.T, f), x = X(n.v); if(cut && x + w / 2 + u * .35 > x1) return; if(L.some(q => Math.abs(q.x - x) < (q.w + w) / 2 + u * .22)) return; L.push({ x, w }); const id = key + "n" + Math.round(n.v * 1e4), hot = o.hot && o.hot(n.v), c = n.x ? COL.unk : COL.start;
      if(fr){ const g = h * .2; txc(sp, id + "a", x, ym - g, fr[1], f, { c, o:op, z:z + 1 }); txc(sp, id + "b", x, ym + g, fr[2], f, { c, o:op, z:z + 1 }); sp.push(rawS(id + "f", `<path d="M${f1(x - w * .56)} ${f1(ym)}h${f1(w * 1.12)}" stroke="${c}" stroke-width="1.5"/>`, { z:z + 1, o:op })); } else txc(sp, id, x, ym, n.T, f, { c, o:op, z:z + 1 });
      if(hot) ringB(sp, id + "r", x - w / 2 - u * .3, ym - h * (fr ? .4 : .31), w + u * .6, h * (fr ? .8 : .6), COL.start, { o:op });
    });
    return { x0, x1, y0, y1:y0 + h };
  }
  function ordS(sp, key, F, Y, h, d, o){
    const u = G.u, s = o.s || 0, op = o.o == null ? 1 : o.o, x0 = F.X(o.a + s) - u * .8, x1 = F.X(o.z + s) + u * .8, y0 = d > 0 ? Y : Y - h; let t = ""; for(let i = o.a; i <= o.z; i++) t += `M${f1(F.X(i + s))} ${f1(Y)}v${f1(d * h * .26)}`;
    sp.push(rawS(key, `${rect(x0, y0, x1 - x0, h, u * .32, "#f1f5f9", "#cbd5e1", 1.6)}<path d="M${f1(x0 + u * .15)} ${f1(Y)}H${f1(x1 - u * .15)}${t}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op, fi:[0, .01] }));
    for(let i = o.a; i <= o.z; i++){ const T = vs(i), x = F.X(i + s), ym = Y + d * h * .62; txc(sp, key + "n" + i, x, ym, T, u * 1.02, { c:COL.line, o:op, z:2 }); if(o.hot && o.hot(i)) ringB(sp, key + "r" + i, x - u * .62, ym - h * .31, u * 1.24, h * .6, COL.start, { o:op }); }
  }
  /* o = { t how much of it is drawn, o, up the name above it, fs, w a white band behind the name } */
  function lenS(sp, key, F, y, a, b, lab, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o; if(t <= .01 || op <= .01) return; const u = G.u, xa = F.X(a), xb = lerp(xa, F.X(b), t), d = Math.sign(xb - xa) || 1, z = Math.min(u * .55, Math.abs(xb - xa) * .45), e = u * .42;
    sp.push(rawS(key, `<path d="M${f1(xa)} ${f1(y - e)}v${f1(e * 2)}M${f1(xb)} ${f1(y - e)}v${f1(e * 2)}M${f1(xa)} ${f1(y)}H${f1(xb - d * z * .7)}" stroke="${c}" stroke-width="${Math.max(2.4, u * .16).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="M${f1(xb - d * 1)} ${f1(y)}l${f1(-d * z)} ${f1(-z * .5)}v${f1(z)}z" fill="${c}"/>`, { z:2, o:op, fi:[0, .01] }));
    if(lab && t > .45){ const w0 = Math.abs(F.X(b) - xa), f = o.fs || u * .96, w = txW(lab, f, o.cls), xm = clamp((xa + F.X(b)) / 2, (o.x0 == null ? 0 : o.x0) + w / 2, (o.x1 == null ? G.W : o.x1) - w / 2); txc(sp, key + "t", xm, y + (o.up ? -1 : 1) * u * 1.02, lab, f, { c, o:op * seg(t, .45, .85), cls:o.cls || "mt" }); return { w, w0 }; }
  }
  /* o = { y0, y1 its ends, t } */
  function hairS(sp, key, x, y0, y1, o){ o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${o.c || COL.unk}" stroke-width="${Math.max(2.4, G.u * .15).toFixed(1)}" stroke-linecap="round" opacity=".85"/>`, { z:4, o:op })); }
  /* L = [{ v a length (less than 0: taken away), T its name, c, t how much of it is drawn, dash }] laid from step 0. Bars that go back are drawn on a row of their own above → where it ends */
  function barsS(sp, key, F, y, h, L, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, gap = u * .4; let at = 0, row = 0, up = null;   // up: the last name that is above its bar
    L.forEach((z, i) => { const t = z.t == null ? 1 : z.t, a = at, b = at + z.v; at = b; if(z.v < 0 !== (i ? L[i - 1].v < 0 : false) || i && z.v < 0 !== L[i - 1].v < 0) row = z.v < 0 ? row + 1 : i ? row + 1 : 0; if(t <= .01) return; const xa = F.X(a), xb = lerp(xa, F.X(b), t), x = Math.min(xa, xb), w = Math.abs(xb - xa), yy = y - h - row * (h + gap), d = z.v < 0 ? -1 : 1, c = z.c || C1L, hd = Math.min(u * .7, w * .4);
      const P = d > 0 ? `M${f1(x)} ${f1(yy)}H${f1(x + w - hd)}L${f1(x + w)} ${f1(yy + h / 2)}L${f1(x + w - hd)} ${f1(yy + h)}H${f1(x)}Z` : `M${f1(x + w)} ${f1(yy)}H${f1(x + hd)}L${f1(x)} ${f1(yy + h / 2)}L${f1(x + hd)} ${f1(yy + h)}H${f1(x + w)}Z`;
      sp.push(rawS(key + i, `<path d="${P}" fill="${z.fill || (c === C2L ? "#ccfbf1" : c === COL.times ? "#ede9fe" : "#ffedd5")}" stroke="${c}" stroke-width="2"${z.dash ? ' stroke-dasharray="6 5"' : ""} stroke-linejoin="round"/>`, { z:2, o:op, fi:[0, .01] }));
      if(z.T && t > .5){ const W0 = Math.abs(F.X(b) - F.X(a)), f0 = u * 1.12, inn = txW(z.T, f0) < W0 - u * 1.1, f = inn ? f0 : u * 1.02, xm = (F.X(a) + F.X(b)) / 2 - (inn ? d * hd * .3 : 0), hw = txW(z.T, f) / 2, hit = !inn && up && up.row === row && xm - hw < up.r + u * .2; if(hit && up.T === z.T) return; const ty = inn ? yy + h / 2 : yy - f * .62 - (hit ? u * 1.1 : 0); if(!inn) up = { row, T:z.T, r:xm + hw }; txc(sp, key + "t" + i, xm, ty, z.T, f, { c, o:op * seg(t, .5, .9), z:3 }); }
    }); return { v:at, rows:row };
  }
  /* rounded lengths that add up as they are printed: 2 places, or 3, or 4 */
  function dpFor(A, tot, from){ const rd = (v, d) => Math.round(v * Math.pow(10, d)); for(const d of [from || 2, 3, 4, 2]) if(A.reduce((s, v) => s + rd(v, d), 0) === rd(tot, d)) return d; return 3; }
  const fx = (v, d) => (v < 0 ? MINUS : "") + Math.abs(v).toFixed(d);
