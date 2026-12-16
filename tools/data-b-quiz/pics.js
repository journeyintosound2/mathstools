  /* =====================================================================
     THE PICTURES (tools/data-b-quiz/pics.js) — shared by the four Data
     Analysis B quizzes (on the question card, sized by CSS) and the Two
     Variables worksheet creator (printed in mm: o.mm = the width in
     millimetres). A scatter plot on a grid (its scales, a zigzag when a
     scale doesn't start at 0, the axis names with units), with lines,
     guides, bands and marks drawn on it; a small scatter plot (for a
     choice of pictures); and the table of pairs. Colours by role, as the
     teaching tool: dots blue, the line of best fit orange, a line of the
     student's own pink, inside the data green, outside it amber, red when
     it is impossible. The same geometry (PX.geom) places the inputs that
     are drawn on a scatter plot: plotting, a line by two handles, a point
     to pick.
     ===================================================================== */
  const PX = (() => {
    const MIN = "−";
    const r10 = x => Math.round(x * 1e9) / 1e9;
    const nf = x => { const r = Math.round(x * 100) / 100; let t = Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2);
      if(Math.abs(r) >= 10000) t = t.replace(/\B(?=(\d{3})+(?!\d))/g, ","); return t.replace("-", MIN); };
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const tw = (s, fs) => String(s).length * fs * .58;
    let uid = 0;
    /* the smallest steps that fit: the grid's small squares (a whole number of them in each labelled step) */
    /* small squares are 1, 2 or 5 (or 2.5 for a grid only to look at) of something: never 1.25 */
    const mant = v => r10(v / Math.pow(10, Math.floor(Math.log10(v) + 1e-9)));
    function minorOf(st, span, max, o){
      o = o || {};
      for(const k of o.ks || [10, 5, 4, 2, 1]){
        const v = r10(st / k); if(v < 1e-9) continue;
        if(![1, 2, 5].concat(o.strict ? [] : [2.5]).includes(mant(v))) continue;
        if(span / v <= (max || 40)) return v;
      }
      return st;
    }
    /* where everything goes: the box of the plot, and data to pixels and back */
    function geom(o){
      const fr = o.fr, W = o.W || 440, H = o.H || 320, fs = o.fs || 12.5;
      let wy = 0;
      for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) wy = Math.max(wy, tw(nf(v), fs));
      const nameF = fs * 1.02, L = Math.max(34, wy + 10 + (o.yn ? nameF + 8 : 0)), Rr = 16, T = o.top != null ? o.top : 12, B = 22 + (o.xn ? nameF + 10 : 0);
      const bx = L, by = T, bw = W - L - Rr, bh = H - T - B;
      const X = x => bx + (x - fr.x0) / (fr.x1 - fr.x0) * bw, Y = y => by + bh - (y - fr.y0) / (fr.y1 - fr.y0) * bh;
      const ix = px => fr.x0 + (px - bx) / bw * (fr.x1 - fr.x0), iy = py => fr.y0 + (by + bh - py) / bh * (fr.y1 - fr.y0);
      const mx = o.mx || minorOf(fr.xs, fr.x1 - fr.x0, o.fine ? 40 : 30), my = o.my || minorOf(fr.ys, fr.y1 - fr.y0, o.fine ? 30 : 24);
      return { W, H, fs, nameF, bx, by, bw, bh, X, Y, ix, iy, mx, my, fr };
    }
    /* a line y = mx + b cut to the box (and to [xa, xb]) */
    function clipLine(G, m, b, xa, xb){
      const fr = G.fr; let a = Math.max(fr.x0, xa != null ? xa : fr.x0), z = Math.min(fr.x1, xb != null ? xb : fr.x1);
      if(Math.abs(m) > 1e-12){
        const xA = (fr.y0 - b) / m, xB = (fr.y1 - b) / m, lo = Math.min(xA, xB), hi = Math.max(xA, xB);
        a = Math.max(a, lo); z = Math.min(z, hi);
      } else if(b < fr.y0 || b > fr.y1) return null;
      if(z - a <= 1e-9) return null;
      return [a, m * a + b, z, m * z + b];
    }
    const zig = (x, y, horiz) => horiz ? `<path class="sxZig" d="M${x - 7} ${y} l3 -5 l4 10 l4 -10 l3 5"/>` : `<path class="sxZig" d="M${x} ${y + 7} l-5 -3 l10 -4 l-10 -4 l5 -3"/>`;
    /* the plane: the grid, the axes with their scales and names */
    function plane(G, o){
      const fr = G.fr, { bx, by, bw, bh, X, Y, fs } = G;
      let s = "";
      if(o.grid !== false){
        if(o.minor !== false){
          for(let v = Math.ceil(fr.x0 / G.mx - 1e-9) * G.mx; v <= fr.x1 + 1e-9; v = r10(v + G.mx)) s += `<line class="sxG2" x1="${X(v).toFixed(1)}" y1="${by}" x2="${X(v).toFixed(1)}" y2="${by + bh}"/>`;
          for(let v = Math.ceil(fr.y0 / G.my - 1e-9) * G.my; v <= fr.y1 + 1e-9; v = r10(v + G.my)) s += `<line class="sxG2" x1="${bx}" y1="${Y(v).toFixed(1)}" x2="${bx + bw}" y2="${Y(v).toFixed(1)}"/>`;
        }
        for(let v = Math.ceil(fr.x0 / fr.xs - 1e-9) * fr.xs; v <= fr.x1 + 1e-9; v = r10(v + fr.xs)) s += `<line class="sxG" x1="${X(v).toFixed(1)}" y1="${by}" x2="${X(v).toFixed(1)}" y2="${by + bh}"/>`;
        for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) s += `<line class="sxG" x1="${bx}" y1="${Y(v).toFixed(1)}" x2="${bx + bw}" y2="${Y(v).toFixed(1)}"/>`;
      }
      if(o.axes === false) return s;   /* a blank grid: the student draws the axes and chooses the scales */
      s += `<line class="sxAx" x1="${bx}" y1="${by + bh}" x2="${bx + bw + 6}" y2="${by + bh}"/><line class="sxAx" x1="${bx}" y1="${by + bh}" x2="${bx}" y2="${by - 6}"/>`;
      if(fr.x0 > 0 && o.zig !== false) s += zig(bx + 12, by + bh, true);
      if(fr.y0 > 0 && o.zig !== false) s += zig(bx, by + bh - 18, false);
      if(o.scales !== false){
        for(let v = Math.ceil(fr.x0 / fr.xs - 1e-9) * fr.xs; v <= fr.x1 + 1e-9; v = r10(v + fr.xs)) s += `<line class="sxTk" x1="${X(v).toFixed(1)}" y1="${by + bh}" x2="${X(v).toFixed(1)}" y2="${by + bh + 5}"/><text class="sxN" x="${X(v).toFixed(1)}" y="${by + bh + fs + 6}" text-anchor="middle" font-size="${fs}">${nf(v)}</text>`;
        for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) s += `<line class="sxTk" x1="${bx - 5}" y1="${Y(v).toFixed(1)}" x2="${bx}" y2="${Y(v).toFixed(1)}"/><text class="sxN" x="${bx - 8}" y="${(Y(v) + fs * .36).toFixed(1)}" text-anchor="end" font-size="${fs}">${nf(v)}</text>`;
      }
      if(o.xn) s += `<text class="sxName" x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh + fs + 6 + G.nameF + 8).toFixed(1)}" text-anchor="middle" font-size="${G.nameF.toFixed(1)}">${esc(o.xn)}</text>`;
      if(o.yn){ const yx = G.nameF * .85, yy = by + bh / 2; s += `<text class="sxName" x="${yx.toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="middle" font-size="${G.nameF.toFixed(1)}" transform="rotate(-90 ${yx.toFixed(1)} ${yy.toFixed(1)})">${esc(o.yn)}</text>`; }
      return s;
    }
    /* a small label in a white pill, placed where it covers nothing */
    function pill(x, y, h, c, fs){ const w = tw(h, fs) + 10; return { svg:`<g class="sxPill"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - fs * .82).toFixed(1)}" width="${w.toFixed(1)}" height="${(fs * 1.5).toFixed(1)}" rx="${(fs * .7).toFixed(1)}" stroke="${c}"/><text x="${x.toFixed(1)}" y="${(y + fs * .35).toFixed(1)}" text-anchor="middle" font-size="${fs}" fill="${c}">${esc(h)}</text></g>`, box:[x - w / 2, y - fs * .82, x + w / 2, y + fs * .68] }; }
    const hit = (a, b) => !(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]);
    /* o: { P, fr, xn, yn, W, H, mm, lines:[{ m, b, xa, xb, c, w, dash, lab, k }], paths:[{ pts, c, dash, lab }], vbands:[{ xa, xb, fill, lab, lc }],
            guides:[{ x, y, c, back }], marks:[{ x, y, c, lab }], ring:{ i, c }, cols:[per point], hollow:[{ x, y, c }], big (bigger dots), aria } */
    function scatter(o){
      const G = geom(o), fr = G.fr, { bx, by, bw, bh, X, Y } = G, id = "sxc" + (++uid);
      const P = o.P || [], n = P.length, r = o.r || Math.max(3.4, Math.min(6, Math.sqrt(bw * bh / Math.max(1, n)) * .1)) * (o.big ? 1.15 : 1);
      let s = `<svg class="pxPic sxPic${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${G.W} ${G.H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * G.H / G.W).toFixed(1)}mm"` : ""} role="img" aria-label="${esc(o.aria || "a scatter plot")}">`;
      s += `<defs><clipPath id="${id}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}"/></clipPath></defs>`;
      (o.vbands || []).forEach(v => { const a = Math.max(fr.x0, v.xa), z = Math.min(fr.x1, v.xb); if(z > a) s += `<rect x="${X(a).toFixed(1)}" y="${by}" width="${(X(z) - X(a)).toFixed(1)}" height="${bh}" fill="${v.fill}"/>`; });
      (o.hbands || []).forEach(v => { const a = Math.max(fr.y0, v.ya), z = Math.min(fr.y1, v.yb); if(z > a) s += `<rect x="${bx}" y="${Y(z).toFixed(1)}" width="${bw}" height="${(Y(a) - Y(z)).toFixed(1)}" fill="${v.fill}"/>`; });
      s += plane(G, o);
      const boxes = [], labs = [];
      P.forEach(p => boxes.push([X(p[0]) - r, Y(p[1]) - r, X(p[0]) + r, Y(p[1]) + r]));
      let lines = "";
      (o.paths || []).forEach(pa => { const d = pa.pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(" ");
        lines += `<path d="${d}" fill="none" stroke="${pa.c}" stroke-width="${pa.w || 2.4}" stroke-linejoin="round"${pa.dash ? ` stroke-dasharray="${pa.dash}"` : ""} clip-path="url(#${id})"/>`;
        if(pa.lab) labs.push({ h:pa.lab, c:pa.c, cand:pa.pts.slice(1, -1).concat(pa.pts).map(p => [X(p[0]), Y(p[1]) - 13]) }); });
      (o.lines || []).forEach(L => {
        const cl = clipLine(G, L.m, L.b, L.xa, L.xb); if(!cl) return;
        lines += `<line x1="${X(cl[0]).toFixed(1)}" y1="${Y(cl[1]).toFixed(1)}" x2="${X(cl[2]).toFixed(1)}" y2="${Y(cl[3]).toFixed(1)}" stroke="${L.c}" stroke-width="${L.w || 2.6}" stroke-linecap="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""} clip-path="url(#${id})"${L.k ? ` data-k="${L.k}"` : ""}/>`;
        if(L.lab){ const cand = []; [.88, .74, .6, .26, .12, .46, .95, .05].forEach(t => { const x = cl[0] + (cl[2] - cl[0]) * t, y = L.m * x + L.b; cand.push([X(x), Y(y) - 13], [X(x), Y(y) + 15]); }); labs.push({ h:L.lab, c:L.c, cand }); }
      });
      (o.guides || []).forEach(g => {
        const x = X(g.x), y = Y(g.y), c = g.c || "#15803d";
        lines += `<path d="M${x.toFixed(1)} ${(by + bh).toFixed(1)} V${y.toFixed(1)} H${bx}" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
        if(g.lab !== false) lines += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}"/>`;
      });
      s += lines;
      (o.vbands || []).forEach(v => { if(v.lab){ const a = Math.max(fr.x0, v.xa), z = Math.min(fr.x1, v.xb); if(z > a) labs.push({ h:v.lab, c:v.lc || "#334155", cand:[[ (X(a) + X(z)) / 2, by + 13 ], [ (X(a) + X(z)) / 2, by + 32 ]], small:true }); } });
      P.forEach((p, i) => {
        const c = o.cols ? o.cols[i] : "#2563eb", ring = o.ring && o.ring.i === i;
        s += `<circle class="sxDot" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${r.toFixed(1)}" fill="${c}"${o.dotK ? ` data-i="${i}"` : ""}/>`;
        if(ring) s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${(r + 4.5).toFixed(1)}" fill="none" stroke="${o.ring.c || "#db2777"}" stroke-width="2.6"/>`;
      });
      (o.hollow || []).forEach(h => { s += `<circle cx="${X(h.x).toFixed(1)}" cy="${Y(h.y).toFixed(1)}" r="${(r + 1).toFixed(1)}" fill="none" stroke="${h.c || "#15803d"}" stroke-width="2.4"${h.dash ? ` stroke-dasharray="3 2"` : ""}/>`; });
      (o.marks || []).forEach(m => { const x = X(m.x), y = Y(m.y), c = m.c || "#c2410c";
        s += `<path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x - 7} ${y + 7} L${x + 7} ${y - 7}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
        if(m.lab) labs.push({ h:m.lab, c, cand:[[x, y - 17], [x, y + 21], [x + tw(m.lab, 12) / 2 + 12, y], [x - tw(m.lab, 12) / 2 - 12, y]] }); });
      /* labels: the first spot that covers no dot and no other label, inside the box */
      labs.forEach(L => {
        const fs = L.small ? 11 : 12.5;
        let best = null;
        for(const [x, y] of L.cand){ const pl = pill(x, y, L.h, L.c, fs), b = pl.box;
          if(b[0] < bx + 2 || b[2] > bx + bw - 2 || b[1] < by - 2 || b[3] > by + bh + 2) continue;
          if(boxes.some(q => hit(q, b))) continue; best = pl; break; }
        if(!best){ const [x, y] = L.cand[0]; best = pill(Math.max(bx + tw(L.h, fs) / 2 + 8, Math.min(bx + bw - tw(L.h, fs) / 2 - 8, x)), Math.max(by + 10, Math.min(by + bh - 8, y)), L.h, L.c, fs); }
        boxes.push(best.box); s += best.svg;
      });
      return s + `</svg>`;
    }
    /* a small scatter plot in a 0 to 10 square: for a choice of pictures */
    function mini(P, o){
      o = o || {};
      const W = o.W || 150, H = o.H || 112, l = 10, b = H - 10, t = 8, rr = W - 8, X = x => l + x / 10 * (rr - l), Y = y => b - y / 10 * (b - t);
      let s = `<svg class="pxPic sxMini" viewBox="0 0 ${W} ${H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : ""} role="img" aria-label="${esc(o.aria || "a small scatter plot")}"><path d="M${l} ${t - 2} V${b} H${rr + 2}" fill="none" class="sxAx"/>`;
      if(o.line){ const L = o.line, x0 = .2, x1 = 9.8; s += `<line x1="${X(x0)}" y1="${Y(L.m * x0 + L.b)}" x2="${X(x1)}" y2="${Y(L.m * x1 + L.b)}" stroke="${o.lc || "#c2410c"}" stroke-width="2.2"/>`; }
      P.forEach(p => { s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(Math.max(-.3, Math.min(10.3, p[1]))).toFixed(1)}" r="${o.r || 3.4}" fill="#2563eb"/>`; });
      return s + `</svg>`;
    }
    /* the pairs in a table: across (x) on top, up (y) underneath; two tables when there are many */
    function table(c, P, o){
      o = o || {};
      const nm = (n, u) => u ? `${n} (${u})` : n;
      const row = (Q, lab, k) => `<tr><th>${esc(lab)}</th>${Q.map((p, i) => `<td${o.hi != null && o.hi === p ? ` class="hi"` : ""}>${nf(p[k])}</td>`).join("")}</tr>`;
      const one = Q => `<table class="sxT">${row(Q, nm(c.xn, c.xu), 0)}${row(Q, nm(c.yn, c.yu), 1)}</table>`;
      if(P.length > (o.max || 8)){ const h = Math.ceil(P.length / 2); return `<div class="sxTs">${one(P.slice(0, h))}${one(P.slice(h))}</div>`; }
      return `<div class="sxTs">${one(P)}</div>`;
    }
    return { geom, scatter, mini, table, nf, clipLine, minorOf };
  })();
