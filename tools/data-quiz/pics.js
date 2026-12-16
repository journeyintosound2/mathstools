  /* =====================================================================
     THE PICTURES (tools/data-quiz/pics.js) — shared by the four quizzes
     (on the question card, sized by CSS) and the three worksheet creators
     (printed in mm: pass o.mm = the width in millimetres). Dot plots, box
     plots (one or several on one scale, or a blank scale to draw on),
     column graphs, grouped histograms, stem-and-leaf plots, frequency
     tables and data cards. Colours by role, as the teaching tools: dots
     blue, mean orange, median green, the box purple.
     ===================================================================== */
  const PX = (() => {
    const MIN = "−";
    const nf = x => { const r = Math.round(x * 100) / 100; return (Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2)).replace("-", MIN); };
    const sortN = a => a.slice().sort((x, y) => x - y);
    const med = a => { const s = sortN(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
    /* the five numbers, the median left out of both halves when n is odd */
    function five(a){ const s = sortN(a), n = s.length, h = Math.floor(n / 2); return { min:s[0], q1:med(s.slice(0, h)), med:med(s), q3:med(s.slice(n % 2 ? h + 1 : h)), max:s[n - 1] }; }
    /* a step that gives about `want` ticks: 1, 2, 5 × 10^k */
    function tickStep(span, want){ const raw = span / Math.max(1, want), p = Math.pow(10, Math.floor(Math.log10(raw))); for(const m of [1, 2, 5, 10]) if(m * p >= raw) return m * p; return 10 * p; }
    /* the scale: from a little below the smallest to a little above the largest, on whole ticks */
    function scale(lo, hi, want){
      if(hi - lo < 1e-9){ lo -= 1; hi += 1; }
      const st = tickStep(hi - lo, want || 8);
      const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st;
      return { a:a === lo ? a - (st >= 2 ? st / 2 : 0) : a, b:b === hi ? b + (st >= 2 ? st / 2 : 0) : b, st };
    }
    const unitOf = o => o.unit ? `<text class="pxU" x="${o.W - o.pr + 2}" y="${o.yAx + 31}" text-anchor="end">${o.unit}</text>` : "";
    function axis(S, o, x0, x1, y){
      let s = `<line class="pxAx" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
      const X = v => x0 + (v - S.a) / (S.b - S.a) * (x1 - x0);
      let minor = o.minor !== false && S.st >= 2 && S.st <= 10 && (S.b - S.a) / (S.st / (S.st === 5 ? 5 : 2)) <= 60 ? (S.st === 5 ? 1 : S.st / 2) : 0;
      if(o.fine && S.st >= 2 && S.b - S.a <= 80) minor = 1;          /* every whole number marked, to read or draw a value exactly */
      if(minor) for(let v = Math.ceil(S.a / minor - 1e-9) * minor; v <= S.b + 1e-9; v += minor){ if(Math.abs(v / S.st - Math.round(v / S.st)) < 1e-9) continue; s += `<line class="pxTk m" x1="${X(v)}" y1="${y}" x2="${X(v)}" y2="${y + 3.5}"/>`; }
      for(let v = Math.ceil(S.a / S.st - 1e-9) * S.st; v <= S.b + 1e-9; v += S.st){
        s += `<line class="pxTk" x1="${X(v)}" y1="${y}" x2="${X(v)}" y2="${y + 6}"/><text class="pxN tk" x="${X(v)}" y="${y + 18}" text-anchor="middle">${nf(v)}</text>`;
      }
      return { s, X };
    }
    const svgOpen = (o, W, H, cls) => `<svg class="pxPic ${cls || ""}" viewBox="0 0 ${W} ${H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : ""} role="img" aria-label="${o.aria || "a graph"}">`;
    /* ---------- dot plots: groups = [{ name, data }], one row each, one scale; o.mean, o.med, o.band (key marks) ---------- */
    function dots(groups, o){
      o = Object.assign({ W:360 }, o || {});
      const all = groups.flatMap(g => g.data), lo = o.lo != null ? o.lo : Math.min(...all), hi = o.hi != null ? o.hi : Math.max(...all);
      const S = o.S || scale(lo, hi, o.ticks || 9), W = o.W, pl = groups.some(g => g.name) ? 8 : 10, pr = 12, x0 = pl + 6, x1 = W - pr - 6;
      const span = (S.b - S.a), unitW = (x1 - x0) / span, r = Math.max(2.6, Math.min(5.4, unitW * .42));
      const step = r * 2.15;
      const Xs = v => x0 + (v - S.a) / span * (x1 - x0);
      /* each dot goes in the lowest row where it doesn't touch another dot (equal values stack; close values stack too) */
      const place = g => { const rowsX = []; return sortN(g.data).map(v => { const x = Xs(v); let k = 0; while(rowsX[k] && rowsX[k].some(x2 => Math.abs(x2 - x) < r * 1.9)) k++; (rowsX[k] = rowsX[k] || []).push(x); return { x, k }; }); };
      const P = groups.map(place);
      const rows = P.map(pp => Math.max(1, ...pp.map(d => d.k + 1)));
      const nameH = groups.some(g => g.name) ? 15 : 0, gap = 10;
      let y = 6, out = "";
      const X = v => x0 + (v - S.a) / span * (x1 - x0);
      groups.forEach((g, gi) => {
        const top = y + nameH, h = rows[gi] * step + 6, base = top + h;
        if(g.name) out += `<text class="pxName" x="${pl}" y="${y + 11}">${g.name}</text>`;
        out += `<line class="pxRow" x1="${x0 - 4}" y1="${base}" x2="${x1 + 4}" y2="${base}"/>`;
        P[gi].forEach(d => { out += `<circle class="pxDot" cx="${d.x.toFixed(2)}" cy="${(base - r - 1.2 - d.k * step).toFixed(2)}" r="${r.toFixed(2)}"/>`; });
        if(o.band && o.band[gi]){ const b = o.band[gi]; out += `<rect class="pxBand" x="${X(b.m - b.sd)}" y="${top}" width="${(2 * b.sd) / span * (x1 - x0)}" height="${h - .5}"/>`; }
        if(o.mean && o.mean[gi] != null){ const mx = X(o.mean[gi]); out += `<path class="pxMean" d="M${mx} ${base + 1} l-5.5 9 h11 z"/>`; }
        if(o.med && o.med[gi] != null){ const mx = X(o.med[gi]); out += `<line class="pxMed" x1="${mx}" y1="${top - 2}" x2="${mx}" y2="${base}"/>`; }
        y = base + (o.mean ? 12 : 0) + gap;
      });
      const yAx = y + 2, A = axis(S, o, x0, x1, yAx), H = yAx + (o.unit ? 35 : 26);
      return svgOpen(o, W, H, "dots") + out + A.s + unitOf({ unit:o.unit, W, pr, yAx }) + `</svg>`;
    }
    /* ---------- box plots: list = [{ name, F:{min,q1,med,q3,max}, data? }] on one scale; o.blank = rows to draw on; o.key ---------- */
    function boxes(list, o){
      o = Object.assign({ W:360 }, o || {});
      const all = list.flatMap(b => b.F ? [b.F.min, b.F.max] : []).concat(o.extra || []);
      const S = o.S || scale(o.lo != null ? o.lo : Math.min(...all), o.hi != null ? o.hi : Math.max(...all), o.ticks || 9);
      const W = o.W, named = list.some(b => b.name), pl = 8, pr = 12, x0 = pl + 6, x1 = W - pr - 6, span = S.b - S.a;
      const X = v => x0 + (v - S.a) / span * (x1 - x0);
      const bh = o.bh || (list.some(b => b.blank) ? 34 : 22), nameH = named ? (o.labels ? 30 : 15) : 0, gap = o.dotsUnder ? 30 : 12 + (o.labels && !named ? 14 : 0);
      let y = o.labels && !named ? 20 : 6, out = "";
      list.forEach((b, bi) => {
        const top = y + nameH, cy = top + bh / 2;
        if(b.name) out += `<text class="pxName" x="${pl}" y="${y + 11}">${b.name}</text>`;
        if(o.grid){ for(let v = Math.ceil(S.a / S.st) * S.st; v <= S.b + 1e-9; v += S.st) out += `<line class="pxGrid" x1="${X(v)}" y1="${top - 3}" x2="${X(v)}" y2="${top + bh + 3}"/>`; }
        if(b.F && !b.blank){
          const F = b.F;
          out += `<line class="pxWh" x1="${X(F.min)}" y1="${cy}" x2="${X(F.q1)}" y2="${cy}"/><line class="pxWh" x1="${X(F.q3)}" y1="${cy}" x2="${X(F.max)}" y2="${cy}"/>`
            + `<line class="pxWh" x1="${X(F.min)}" y1="${cy - bh * .32}" x2="${X(F.min)}" y2="${cy + bh * .32}"/><line class="pxWh" x1="${X(F.max)}" y1="${cy - bh * .32}" x2="${X(F.max)}" y2="${cy + bh * .32}"/>`
            + `<rect class="pxBox" x="${X(F.q1)}" y="${top}" width="${Math.max(.8, X(F.q3) - X(F.q1))}" height="${bh}"/>`
            + `<line class="pxMedL" x1="${X(F.med)}" y1="${top}" x2="${X(F.med)}" y2="${top + bh}"/>`;
          if(o.labels){ ["min", "q1", "med", "q3", "max"].forEach((k, j) => { out += `<text class="pxN sm" x="${X(F[k])}" y="${top - 3 - (j % 2) * 9}" text-anchor="middle">${nf(F[k])}</text>`; }); }
        }
        if(o.dotsUnder && b.data){ const seen = {}; sortN(b.data).forEach(v => { const k = seen[v] = (seen[v] || 0) + 1; out += `<circle class="pxDot f" cx="${X(v)}" cy="${top + bh + 6 + (k - 1) * 5}" r="2.2"/>`; }); }
        y = top + bh + gap;
      });
      const yAx = y + 2 - (o.dotsUnder ? 14 : 4), A = axis(S, o, x0, x1, yAx), H = yAx + (o.unit ? 35 : 26);
      return svgOpen(o, W, H, "boxes") + out + A.s + unitOf({ unit:o.unit, W, pr, yAx }) + `</svg>`;
    }
    /* ---------- a column graph: one column per value (the height is how many) ---------- */
    function cols(data, o){
      o = Object.assign({ W:360 }, o || {});
      const c = {}; data.forEach(x => { c[x] = (c[x] || 0) + 1; });
      const lo = Math.min(...data), hi = Math.max(...data), fmax = Math.max(...Object.values(c));
      const W = o.W, pl = 30, pr = 12, x0 = pl + 4, x1 = W - pr, n = hi - lo + 1, cw = (x1 - x0) / n, ch = Math.max(10, Math.min(20, 150 / fmax)), H0 = 10, base = H0 + fmax * ch;
      let s = `<line class="pxAx" x1="${x0}" y1="${base}" x2="${x1}" y2="${base}"/><line class="pxAx" x1="${x0}" y1="${H0 - 4}" x2="${x0}" y2="${base}"/>`;
      const fst = fmax > 8 ? 2 : 1;
      for(let f = 0; f <= fmax; f += fst) s += `<line class="pxGrid" x1="${x0}" y1="${base - f * ch}" x2="${x1}" y2="${base - f * ch}"/><text class="pxN sm" x="${x0 - 5}" y="${base - f * ch + 4}" text-anchor="end">${f}</text>`;
      const every = n > 22 ? 5 : n > 12 ? 2 : 1;
      for(let v = lo; v <= hi; v++){
        const i = v - lo, x = x0 + i * cw, f = c[v] || 0;
        if(f) s += `<rect class="pxCol" x="${x + cw * .12}" y="${base - f * ch}" width="${cw * .76}" height="${f * ch}"/>`;
        if((v - lo) % every === 0 || v === hi) s += `<text class="pxN sm" x="${x + cw / 2}" y="${base + 14}" text-anchor="middle">${nf(v)}</text>`;
      }
      const H = base + 34;
      s += `<text class="pxU" x="${(x0 + x1) / 2}" y="${base + 29}" text-anchor="middle">${o.unit || "value"}</text><text class="pxU" x="9" y="${(H0 + base) / 2}" text-anchor="middle" transform="rotate(-90 9 ${(H0 + base) / 2})">frequency</text>`;
      return svgOpen(o, W, H, "cols") + s + `</svg>`;
    }
    /* ---------- a grouped histogram: cls = [{ a, b, f }] ---------- */
    function hist(cls, o){
      o = Object.assign({ W:360 }, o || {});
      const fmax = Math.max(...cls.map(c => c.f)), W = o.W, pl = 30, pr = 12, x0 = pl + 4, x1 = W - pr, n = cls.length, cw = (x1 - x0) / n;
      const ch = Math.max(8, Math.min(18, 150 / fmax)), H0 = 10, base = H0 + fmax * ch;
      let s = `<line class="pxAx" x1="${x0}" y1="${base}" x2="${x1}" y2="${base}"/><line class="pxAx" x1="${x0}" y1="${H0 - 4}" x2="${x0}" y2="${base}"/>`;
      const fst = fmax > 12 ? 4 : fmax > 6 ? 2 : 1;
      for(let f = 0; f <= fmax; f += fst) s += `<line class="pxGrid" x1="${x0}" y1="${base - f * ch}" x2="${x1}" y2="${base - f * ch}"/><text class="pxN sm" x="${x0 - 5}" y="${base - f * ch + 4}" text-anchor="end">${f}</text>`;
      cls.forEach((c, i) => {
        const x = x0 + i * cw;
        s += `<rect class="pxCol" x="${x}" y="${base - c.f * ch}" width="${cw}" height="${c.f * ch}"/>`;
        s += `<text class="pxN sm" x="${x}" y="${base + 14}" text-anchor="middle">${nf(c.a)}</text>`;
        if(i === n - 1) s += `<text class="pxN sm" x="${x + cw}" y="${base + 14}" text-anchor="middle">${nf(c.b)}</text>`;
      });
      const H = base + 34;
      s += `<text class="pxU" x="${(x0 + x1) / 2}" y="${base + 29}" text-anchor="middle">${o.unit || "value"}</text><text class="pxU" x="9" y="${(H0 + base) / 2}" text-anchor="middle" transform="rotate(-90 9 ${(H0 + base) / 2})">frequency</text>`;
      return svgOpen(o, W, H, "hist") + s + `</svg>`;
    }
    /* ---------- a stem-and-leaf plot, as a table (stems are tens) ---------- */
    function stem(data, o){
      o = o || {};
      const s = sortN(data), lo = Math.floor(s[0] / 10), hi = Math.floor(s[s.length - 1] / 10);
      let h = `<table class="pxStem"><tbody>`;
      for(let t = lo; t <= hi; t++){ const leaves = s.filter(x => Math.floor(x / 10) === t).map(x => x % 10); h += `<tr><td class="st">${t}</td><td class="lv">${leaves.join(" ")}</td></tr>`; }
      return h + `</tbody></table><div class="pxKey">Key: ${lo} | ${s[0] % 10} means ${nf(lo * 10 + s[0] % 10)}${o.unit ? " " + o.unit : ""}</div>`;
    }
    /* ---------- a frequency table ---------- */
    function freq(data, o){
      o = o || {};
      const c = {}; data.forEach(x => { c[x] = (c[x] || 0) + 1; });
      const vals = Object.keys(c).map(Number).sort((x, y) => x - y);
      return `<table class="pxFreq"><tbody><tr><th>${o.label || "Value"}</th>${vals.map(v => `<td>${nf(v)}</td>`).join("")}</tr><tr><th>Frequency</th>${vals.map(v => `<td>${c[v]}</td>`).join("")}</tr></tbody></table>`;
    }
    /* ---------- the data as cards (to put in order on paper) or a list ---------- */
    const cards = (data, o) => `<div class="pxCards">${data.map(v => `<span class="pxCard">${nf(v)}</span>`).join("")}</div>`;
    const list = data => data.map(nf).join(", ");
    return { nf, five, scale, tickStep, dots, boxes, cols, hist, stem, freq, cards, list, med, sortN };
  })();
