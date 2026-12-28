  /* =====================================================================
     THE PAPER, PYTHAGORAS (tools/pythagoras-quiz/ws/pyw.js): what Squares
     and Square Roots on Dot Paper and Pythagoras' Theorem share on paper:
     the words for a pencil, dot paper at its true size, squares with boxes
     to write in, and a place to draw. Colour is never the only clue: every
     square has its area, its side or a box.
     ===================================================================== */
  PWORDS.push([/How big is the purple square now\?/, "How big is the square on the third side now?"], [/How big is the purple square\?/, "How big is the shaded square?"], [/The blue square is (.*?), and the orange one is (.*?)\. The corner between them/, "The squares on two sides of a triangle are $1 and $2. The corner between those sides"],
    [/Tap two that join/, "Ring two that join"], [/Tap the first line that is wrong/, "Put a cross beside the first line that is wrong"], [/ Close is good enough\./, ""], [/1 decimal place/, "1\u00a0decimal place"]);
  const SYW = (f, t) => level => { const it = f(level); if(it && it.steps && it.steps[0].t === "mc" && li_(level) >= 2) it.sy = t; return it; };
  const PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different. ${t}</b>`), p2L = L => `<div class="p2L">${L.map(t => PLINE(t)).join("")}</div>`;
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  const PQ1 = (used, L, ...r) => qzQ(used, L, ...r), PQR = (used, L, ...r) => qzR(used, L, ...r);
  /* ---------- dots, 1 cm apart at 100%: 40 units to a centimetre ---------- */
  const CM = 40, trueS = svg => mmW(svg, 10 / CM, 176);
  const top_ = s => { const T = []; return s.replace(/\u0001([^\u0002]*)\u0002/g, (m, x) => { T.push(x); return ""; }) + T.join(""); };      /* an area's label goes over the dots */
  function dotG(nx, ny, inner, cls){ const W = nx * CM + 28, H = ny * CM + 28, P = p => [14 + p[0] * CM, H - 14 - p[1] * CM]; let s = inner ? inner(P) : ""; for(let i = 0; i <= nx; i++) for(let j = 0; j <= ny; j++){ const [x, y] = P([i, j]); s += `<ellipse cx="${f1n(x)}" cy="${f1n(y)}" rx="3.2" ry="3.2" fill="#475569"/>`; } s = top_(s); return svgQ(W, H, s, "dotP" + (cls ? " " + cls : ""), `Dots 1 cm apart, ${nx} cm by ${ny} cm`); }
  const plyS = (P, L, st, fl, w) => `<polygon points="${L.map(p => P(p).map(f1n).join(",")).join(" ")}" fill="${fl || "none"}" stroke="${st}" stroke-width="${w || 3}" stroke-linejoin="round"/>`, okA = (P, L, t, fs) => { const c = [L.reduce((a, p) => a + p[0], 0) / L.length, L.reduce((a, p) => a + p[1], 0) / L.length], [x, y] = P(c); return "\u0001" + `<rect x="${f1n(x - t.length * 6.2)}" y="${f1n(y - 15)}" width="${f1n(t.length * 12.4)}" height="28" rx="5" fill="#fff"/>` + okT(x, y + 7, t, fs || 21) + "\u0002"; };
  /* a square on the line p → q, on the side away from r */
  const sqOn = (p, q, r) => { const d = [q[0] - p[0], q[1] - p[1]]; let n = [-d[1], d[0]]; if((r[0] - p[0]) * n[0] + (r[1] - p[1]) * n[1] > 0) n = [d[1], -d[0]]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
  /* ---------- a triangle with its squares, and boxes to write the areas in · B = the areas (null: nothing to write) ---------- */
  function sqB(z, B, key){
    const out = {}, svg = triP(Object.assign({ W:440, H:330, far:true, fs:19 }, z, { al:["", "", ""], out })), inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""); let s = inner;
    EK.forEach((e, i) => { if(B[i] == null) return; const [x, y] = out.at[e], w = out.w[e], bw = Math.min(62, Math.max(34, w * .7)), given = B[i] && B[i].t; s += given ? `<rect x="${f1n(x - 6 - given.length * 4.6)}" y="${f1n(y - 14)}" width="${f1n(12 + given.length * 9.2)}" height="27" rx="5" fill="#fff"/>` + txG(x, y + 6, given, 18, COLF.ink) : nbS(x, y, nP(B[i]), key, { w:bw, h:30, fs:20 }); });
    return svgQ(out.W, out.H, s, "sqB", "A right-angled triangle with a square on each side");
  }
  /* a place for a picture of your own */
  const DRW = mm => `<div class="figRow ind"><div class="drawBox sk" style="--drawH:${mm || 34}mm"></div></div>`;
  const nmTR = z => z.k === "t" ? z.t : z.k === "r" ? "√" + z.t : nmT(z);
  const nw_ = h => `<span class="nw">${h}</span>`;
