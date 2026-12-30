  /* =====================================================================
     THE PAPER, LENGTH (tools/length-quiz/ws/lnw.js): what the new sections
     of the Perimeter of Plane Shapes creator and of the Circumference and
     Sectors creator share: the words for a pencil, shapes drawn at their
     true size, centimetre squares, and circles with lines to go over.
     ===================================================================== */
  PWORDS.push([/Tap <b>one<\/b> square to take away/, "Shade <b>one</b> square to take away"], [/Tap every shape/, "Ring every shape"], [/Tap every <b>chord<\/b>/, "Go over every <b>chord</b>"], [/Tap every <b>radius<\/b>/, "Go over every <b>radius</b>"], [/Tap the <b>diameter<\/b>/, "Go over the <b>diameter</b>"],
    [/Tap every line that it walks along\./, "Go over every line that it walks along."], [/Tap every one that/, "Ring every one that"], [/along the blue line/, "along the inside line"], [/Drag the marker onto the line\./, "Mark it on the line."], [/ Work it out without a calculator\./, ""], [/1 decimal place/g, "1\u00a0decimal place"], [/What do you say\?$/, "What do you say?"]);
  const PQ1 = (used, L, ...r) => qzQ(used, [].concat(L).length < 2 ? [].concat(L, L) : L, ...r), PQR = (used, L, ...r) => qzR(used, L, ...r), PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different. ${t}</b>`), nmTR = z => z.k === "t" ? z.t : nmT(z);
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  /* at 100% a centimetre is a centimetre: 40 units */
  const CM = 40, trueS = svg => mmW(svg, 10 / CM, 176), TRU = (Z, o) => trueS(LQ.fig(Z, Object.assign({ W:9999, H:9999, max:CM, fs:21 }, o)));
  /* centimetre squares to draw on */
  function gridC(nx, ny, inner){ const W = nx * CM + 6, H = ny * CM + 6, P = p => [3 + p[0] * CM, H - 3 - p[1] * CM]; let h = `<rect x="3" y="3" width="${nx * CM}" height="${ny * CM}" fill="#fff"/>`; for(let i = 0; i <= nx; i++) h += `<path d="M${3 + i * CM} 3V${H - 3}" stroke="#94a3b8" stroke-width="1.1"/>`; for(let j = 0; j <= ny; j++) h += `<path d="M3 ${3 + j * CM}H${W - 3}" stroke="#94a3b8" stroke-width="1.1"/>`; return trueS(svgQ(W, H, h + (inner ? inner(P) : ""), "grdC", `Centimetre squares, ${nx} across and ${ny} up`)); }
  const plyG = (P, L) => `<polygon points="${L.map(p => P(p).map(f1n).join(",")).join(" ")}" fill="#dcfce7" stroke="${COLF.ok}" stroke-width="4" stroke-linejoin="round"/>`;
  /* lines to go over keep their own two colours: as drawn, and as they are in the key */
  const pkP0 = pkP; function pkL(s, key){ const G = s.G, on = new Set(key ? s.sol : []); let h = G.bg; G.C.forEach((c, i) => { const K = on.has(i) ? c.K[2] : c.K[0]; h += `<path d="${c.d}" fill="${K[1]}" stroke="${K[0]}" stroke-width="${on.has(i) ? 6 : 1}" stroke-linejoin="round"/>`; }); G.C.forEach((c, i) => { h += G.top ? G.top(i) : ""; }); return `<div class="figRow ind">${picS(svgQ(G.W, G.H, h, "pkP", "Lines to go over"), .19)}</div>`; }
  const LINES = f => (used, level, sig, o) => { let it = null; const q = qzQ(used, l => it = f(l), level, sig, Object.assign({ fig:() => "" }, o)), s = it.steps[0]; q.steps = (L, key) => pkL(s, key); return q; };
  /* words in order: letters, then boxes to write the letters in */
  const LETW = L => `<div class="ind letW">${L.map((z, i) => `<div><b>${LTR[i]}</b> ${cap(z.t)}</div>`).join("")}</div>`;
  const ORDW = (s, key) => LETW(s.L) + `<div class="stp ind ordP"><span class="wd">${s.ends[0]}</span>${s.L.map((z, i) => [z.q.v, LTR[i]]).sort((a, b) => a[0] - b[0]).map(z => key ? gK(z[1]) : BX("n1")).join(`<span class="lt">&lt;</span>`)}<span class="wd">${s.ends[1]}</span></div>`;
  /* somebody's work: choices at Sweet and Mild, a line at Medium and Spicy */
  const WMIS = f => (level, i, o, used) => { let it = null; const g = l => it = f(l), q = qzQ(used, [g, g], level, "Z", { full:true }); if(li_(level) < 2) return q; const s = it.steps[0], ok = s.opts.find(z => z.ok).h; q.steps = (L, key) => key ? row(`<b class="gK wdK">${ok}</b>`) : wls(1) + HD("Put it right.") + wls(1); return q; };
  const fitL = () => document.querySelectorAll("#out .qCard.lnw").forEach(cardEl => { const lim = cardEl.getBoundingClientRect().right - 4; cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .tblP, .fQ, .fGrid, .lets, .letW, .tkR").forEach(el => { let g = 0; const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1; while(g++ < 14 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .93) + "px"; }); });
