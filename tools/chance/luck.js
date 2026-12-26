  /* ================= chance/luck.js: what many goes look like (the Probability series) =================
     After chance.js. One dot is one day, or one pretend class, so students see the spread as well as the average.
       dotsF(box, [lists of values], o) the scale for one or more dot plots: { lo, hi, bin, X(v), d, cols }. o = { h: room for the dots, step: the gap between two possible values, at: [where each list starts counting], lo, hi: always on the scale, fixed: exactly lo to hi }
       dotsS(sp, key, F, values, o) the dots, side by side when there are many of the same value; a row that isn’t full is centred on its value. o = { y the line they stand on, at, t how many have landed (0 to 1), c colour }
       axisS(sp, key, F, y, o) the line under them, o = { lab(v), tick } · niceT(span, n) a round number to count in
     ================= */
  function niceT(span, n){ const r = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 && p >= 10 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function dotsF(b, lists, o){
    const all = [].concat(...lists, o.lo == null ? [] : [o.lo], o.hi == null ? [] : [o.hi]), l0 = o.fixed ? o.lo : Math.min(...all), h0 = o.fixed ? o.hi : Math.max(...all), pad = o.fixed ? 0 : Math.max((h0 - l0) * .04, (o.step || 0) * .8, 1e-6), lo = l0 - pad, hi = h0 + pad, sc = b.w / (hi - lo), X = v => b.x + (v - lo) * sc, s0 = o.step || niceT(hi - lo, 50); let bin = s0; while(bin * sc < 6) bin += s0;
    const top = Math.max(1, ...lists.map((L, i) => { const m = new Map(); let t = 0; L.forEach(v => { const q = Math.round((v - (o.at ? o.at[i] : 0)) / bin), n = (m.get(q) || 0) + 1; m.set(q, n); t = Math.max(t, n); }); return t; })), w = bin * sc * .9; let d = Math.min(w, G.u * .95), cols = 1; for(let i = 0; i < 200 && d > 2; i++){ cols = Math.max(1, Math.floor(w / d + 1e-6)); if(Math.ceil(top / cols) * d <= o.h) break; d *= .97; }
    return { lo, hi, bin, X, d, cols };
  }
  function dotsS(sp, key, F, L, o){
    const n = L.length, t = o.t == null ? 1 : o.t, m = new Map(), all = new Map(), at = o.at || 0, B = L.map(v => Math.round((v - at) / F.bin)); B.forEach(q => all.set(q, (all.get(q) || 0) + 1)); let s = ""; for(let i = 0; i < n; i++){ const a = clamp(t * (n + 14) / 14 - i / 14, 0, 1); if(a <= 0) break; const q = B[i], h = m.get(q) || 0, c = Math.min(F.cols, all.get(q) - h + h % F.cols); m.set(q, h + 1); s += `<circle cx="${f1(clamp(F.X(at + q * F.bin), F.X(F.lo), F.X(F.hi)) + (h % F.cols - (c - 1) / 2) * F.d)}" cy="${f1(o.y - (Math.floor(h / F.cols) + .5) * F.d - (1 - a) * (1 - a) * G.u * 4)}" r="${f1(F.d * .45)}" opacity="${Math.min(1, a * 2).toFixed(2)}"/>`; }
    sp.push(rawS(key, `<g fill="${o.c}">${s}</g>`, { z:2, o:o.o }));
  }
  function axisS(sp, key, F, y, o){
    const u = G.u, tk = o.tick || niceT(F.hi - F.lo, Math.max(3, Math.floor((F.X(F.hi) - F.X(F.lo)) / (u * 4.4)))); let s = `<line x1="${f1(F.X(F.lo))}" y1="${f1(y)}" x2="${f1(F.X(F.hi))}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`; const L = [];
    for(let i = Math.ceil(F.lo / tk - 1e-9); i * tk <= F.hi + 1e-9; i++){ const v = r6(i * tk), x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y + u * .4)}" stroke="${COL.line}" stroke-width="2"/>`; L.push({ x, y:y + u * 1.35, h:o.lab ? o.lab(v) : vs(v), a:"middle" }); }
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:u * .8, o:o.o == null ? 1 : o.o, z:1 });
  }
