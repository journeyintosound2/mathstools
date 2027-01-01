/* Pictures for big numbers: squares and strips on millimetre paper, to scale inside each picture. Ten of each makes the next:
   1 (square), 10 (strip), 100, 1000, 10 000, 100 000, 1 000 000 (1 square metre) … 1 000 000 000 (100 m by 10 m).
   Colour = the family a number is read in: ones teal, thousands blue, millions purple, billions orange (the houses use the same). */
var UN = (function(){
const f = PK.fmt, FAM = [["#8fdcc8", "#0f766e", "#073b36"], ["#a9c8ff", "#1d4ed8", "#12296b"], ["#d3bdfb", "#6d28d9", "#3b1178"], ["#fdcf97", "#c2410c", "#6b2405"]], fam = e => FAM[Math.floor(e / 3)];
const W = e => Math.pow(10, Math.ceil(e / 2)), H = e => Math.pow(10, Math.floor(e / 2)), LEN = ["1 mm", "1 cm", "1 cm", "10 cm", "10 cm", "1 metre", "1 metre", "10 metres", "10 metres", "100 metres"];
const svg = (inner, label, vb) => `<svg viewBox="${vb || "0 0 600 480"}" role="img" aria-label="${label}">${inner}</svg>`;
/* the lines inside a unit: its ten parts strong, and the next size down faint when there is room */
function unit(e, x, y, w, h, o){
  o = o || {}; const c = fam(e), on = o.on !== false; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${on ? c[0] : "#f4f7fc"}"/>`, d = "", g = "";
  if(e % 2){ const k = w / 10; for(let i = 1; i < 10; i++) d += `M${x + i * k} ${y}V${y + h}`; if(k >= 30 && e > 1) for(let i = 0; i < 10; i++) for(let j = 1; j < 10; j++) g += `M${x + i * k + j * k / 10} ${y}V${y + h}`; if(h >= 30 && e > 1) for(let j = 1; j < 10; j++) g += `M${x} ${y + j * h / 10}H${x + w}`; }
  else if(e){ const k = h / 10; if(k >= 3.5) for(let i = 1; i < 10; i++){ d += `M${x} ${y + i * k}H${x + w}`; g += `M${x + i * w / 10} ${y}V${y + h}`; } if(e === 2){ d += g; g = ""; } }
  if(g) s += `<path d="${g}" stroke="${on ? c[1] : "#b9c7dc"}" stroke-opacity="${on ? .28 : .5}" stroke-width=".8" fill="none"/>`;
  if(d) s += `<path d="${d}" stroke="${on ? c[1] : "#b9c7dc"}" stroke-opacity="${on ? .8 : 1}" stroke-width="${Math.min(w, h) < 60 ? 1 : 1.4}" fill="none"/>`;
  return `<g${o.cls ? ` class="${o.cls}"` : ""}>` + s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${on ? c[1] : "#9fb0c9"}" stroke-width="${Math.min(w, h) < 20 ? 1.2 : 2.4}"/></g>`;
}
const plate = (t, x, y, size, e) => { const c = fam(Math.min(9, e)), w = t.length * size * .56 + size * .7; return `<g><rect x="${x - w / 2}" y="${y - size * .78}" width="${w}" height="${size * 1.56}" rx="${size * .36}" fill="#fff" stroke="${c[1]}" stroke-width="3"/><text x="${x}" y="${y + size * .35}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${c[2]}">${t}</text></g>`; };
/* a plate's middle, kept inside the picture */
const keepIn = (t, size, x) => { const w = (t.length * size * .56 + size * .7) / 2 + 6; return Math.max(w, Math.min(600 - w, x)); };
const long = (x1, x2, y, t) => `<g stroke="#4a5c78" stroke-width="2.4" fill="none"><path d="M${x1} ${y}H${x2}M${x1} ${y - 8}v16M${x2} ${y - 8}v16"/></g><text x="${(x1 + x2) / 2}" y="${y + 31}" text-anchor="middle" font-size="25" font-weight="700" fill="#33456a">${t}</text>`;
const exp = n => Math.floor(Math.log10(n) + 1e-9);
/* n little squares in a row */
function cells(x, y, n, a){ const c = fam(0); let s = ""; for(let j = 0; j < n; j++) s += `<rect x="${x + j * a}" y="${y}" width="${a}" height="${a}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.5"/>`; return s; }
/* ten of these makes one of those: k of the ten are there, e is the small one */
function ten(e, k, move){
  k = Math.max(1, Math.min(10, k || 1)); const tot = k * Math.pow(10, e), big = e + 1; let s = "";
  /* on arrival the one that was big a moment ago shrinks into its place */
  const first = (u, sc, fx, fy, tx, ty) => move === "in" ? `<g class="zin" style="--sc:${sc.toFixed(4)};--tx:${(fx - tx * sc).toFixed(2)}px;--ty:${(fy - ty * sc).toFixed(2)}px">${u}</g>` : u, L = h => move === "in" ? `<g class="zlate">${h}</g>` : h;
  if(big % 2){ const x = 20, w = 560, h = 56, y = 250; s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4f7fc" stroke="#9fb0c9" stroke-width="2" stroke-dasharray="7 6"/>`;
    if(k === 10) s += unit(big, x, y, w, h); else for(let i = 0; i < k; i++) s += first(unit(e, x + i * 56, y, 56, h, { cls:move === true && i === k - 1 ? "un" : "" }), 390 / 56, 105, 14, x, y);
    if(big === 9 && k === 10) s += lanes(x, y, w, h);
    s += L(`<path d="M${x + (k === 10 ? 280 : k * 28)} ${y - 8}v-26" stroke="#4a5c78" stroke-width="2.4"/>` + plate(f(tot), keepIn(f(tot), k === 10 ? 58 : 44, x + (k === 10 ? 280 : k * 28)), y - 78, k === 10 ? 58 : 44, k === 10 ? big : e)) + long(x, x + w, y + h + 24, LEN[big]); }
  else{ const a = 390, x = 105, y = 14; s += `<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="#f4f7fc" stroke="#9fb0c9" stroke-width="2" stroke-dasharray="7 6"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x} ${y + i * a / 10}h${a}" stroke="#cbd7e8" stroke-width="1.4"/>`;
    if(k === 10) s += unit(big, x, y, a, a); else for(let i = 0; i < k; i++) s += first(unit(e, x, y + a - (i + 1) * a / 10, a, a / 10, { cls:move === true && i === k - 1 ? "un" : "" }), 560 / 390, 20, 250, x, y + a - a / 10);
    s += L(k === 10 ? plate(f(tot), x + a / 2, y + a / 2, 62, big) : k === 1 ? `<rect x="${x + a / 2 - 84}" y="${y + a - a / 10 + 3}" width="168" height="${a / 10 - 6}" rx="6" fill="#fff"/><text x="${x + a / 2}" y="${y + a - a / 20 + 10}" text-anchor="middle" font-size="29" font-weight="800" fill="${fam(e)[2]}">${f(tot)}</text>` : plate(f(tot), x + a / 2, y + a / 2, 50, e)) + long(x, x + a, y + a + 22, LEN[big]); }
  return svg(s, `${k} of ten: ${f(tot)} little squares`);
}
const lanes = (x, y, w, h) => { let d = ""; for(let i = 1; i < 8; i++) d += `M${x} ${y + i * h / 8}H${x + w}`; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f0935c"/><path d="${d}" stroke="#fff" stroke-width="1.8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#c2410c" stroke-width="2.4"/>`; };
/* a small one inside a big one: E is the whole, k the size that is coloured in (the same corner every time).
   When the small one is too thin to see, a lens shows that corner ten times as big. */
function inside(E, k, move){
  const sq = E % 2 === 0, lens = E - k >= 3, a = sq ? 390 : 560, h = sq ? 390 : 56, x = sq ? (lens || E - k < 1 ? 14 : 105) : 20, xx = k === E && sq ? 105 : x, y = sq ? 14 : 290, c = fam(k), cw = a * W(k) / W(E), ch = h * H(k) / H(E), t = f(Math.pow(10, k)); let s = "";
  const gx = sq ? 10 : 100, grid = (col, op) => { let d = ""; for(let i = 1; i < gx; i++) d += `M${xx + i * a / gx} ${y}v${h}`; for(let i = 1; i < 10; i++) d += `M${xx} ${y + i * h / 10}h${a}`; return `<path d="${d}" stroke="${col}" stroke-opacity="${op}" stroke-width="${sq ? 1.3 : .9}"/>`; };
  s += `<rect x="${xx}" y="${y}" width="${a}" height="${h}" fill="#f4f7fc"/>` + grid("#b9c7dc", 1) + `<rect class="${move === true ? "un" : ""}" x="${xx}" y="${y + h - ch}" width="${cw}" height="${ch}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${Math.min(cw, ch) < 8 ? 2 : 2.4}"/>` + (k === E ? grid(c[1], .55) : "") + `<rect x="${xx}" y="${y}" width="${a}" height="${h}" fill="none" stroke="#7387a6" stroke-width="2.4"/>`;
  if(k === E) s += plate(t, xx + a / 2, sq ? y + h / 2 : y - 78, 56, k);
  else if(lens){ const z = 8.6, cx = sq ? 505 : 98, cy = sq ? 300 : 120, r = 82, bx = xx + cw / 2, by = y + h - ch / 2, cell = sq ? a / 10 : h / 10, id = "ln" + E + k, m = sq ? 3.1 : 10, L = cx - r * .62, bt = cy + r * .5; let g = ""; for(let i = -2; i < 6; i++) g += `M${L + i * cell * m} ${cy - r}v${2 * r}M${cx - r} ${bt - i * cell * m}h${2 * r}`;
    s += `<path d="M${bx} ${by}L${cx - (sq ? r * .8 : 0)} ${sq ? cy + r * .6 : cy + r}" stroke="#4a5c78" stroke-width="2.4"/><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><g clip-path="url(#${id})"><rect x="${L}" y="${cy - 2 * r}" width="${3 * r}" height="${bt - cy + 2 * r}" fill="#f4f7fc"/><path d="${g}" stroke="#b9c7dc" stroke-width="1.6"/><rect x="${L - 200}" y="${cy - r}" width="200" height="${2 * r}" fill="#fff"/><rect x="${cx - r}" y="${bt}" width="${2 * r}" height="${r}" fill="#fff"/><path d="M${L} ${cy - r}V${bt}H${cx + r}" stroke="#7387a6" stroke-width="3" fill="none"/><rect x="${L}" y="${bt - ch * m}" width="${cw * m}" height="${ch * m}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#33456a" stroke-width="5"/>` + plate(t, sq ? keepIn(t, 40, cx) : cx + r + 24 + t.length * 13, sq ? cy - r - 44 : cy, 40, k); }
  else{ const py = sq ? y + h - ch - 62 : y - 62, px = keepIn(t, 38, xx + cw / 2 + 8); s += `<path d="M${xx + cw / 2} ${y + h - ch - 3}L${Math.max(xx + cw / 2, px - 40)} ${py + 32}" stroke="${c[1]}" stroke-width="2.6"/>` + plate(t, px, py, 38, k); }
  s += long(xx, xx + a, y + h + 22, LEN[E]);
  return svg(s, `${t} little squares, coloured inside ${f(Math.pow(10, E))}`);
}
/* three sizes to the same scale: each is ten times the one above */
function ladder(e){
  const a = 300, c = [e, e + 1, e + 2]; let s = "", y = 12; const sq = e % 2 === 0;
  if(sq){ s += unit(e, 20, y, 30, 30) + tag(c[0], y + 15) + unit(e + 1, 20, y + 56, a, 30) + tag(c[1], y + 71) + unit(e + 2, 20, y + 112, a, a) + tag(c[2], y + 262); }
  else{ s += unit(e, 20, y, 56, 5.6) + tag(c[0], y + 15) + unit(e + 1, 20, y + 50, 56, 56) + tag(c[1], y + 78) + unit(e + 2, 20, y + 200, 560, 56) + `<text x="300" y="${y + 306}" text-anchor="middle" font-size="42" font-weight="800" fill="${fam(e + 2)[2]}">${f(Math.pow(10, e + 2))}</text>`; }
  function tag(k, yy){ return `<text x="345" y="${yy + 14}" font-size="42" font-weight="800" fill="${fam(k)[2]}">${f(Math.pow(10, k))}</text>`; }
  return svg(s, c.map(k => f(Math.pow(10, k))).join(", ") + " drawn to the same scale", sq ? "0 0 600 436" : "0 0 600 340");
}
/* an amount shown as whole squares of 10^B, filled row by row */
function amount(V, B){
  const one = Math.pow(10, B), n = Math.max(1, Math.ceil(V / one - 1e-9)), a = Math.min(n === 1 ? 380 : 272, (580 - (n - 1) * 14) / n), x0 = 300 - (n * a + (n - 1) * 14) / 2, y = 240 - a / 2; let s = "";
  for(let i = 0; i < n; i++){ const x = x0 + i * (a + 14), r = Math.min(10, Math.round((V - i * one) / one * 10)); s += `<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="#f4f7fc" stroke="#9fb0c9" stroke-width="2"/>`; if(r === 10) s += unit(B, x, y, a, a); else for(let j = 0; j < r; j++) s += unit(B - 1, x, y + a - (j + 1) * a / 10, a, a / 10); }
  return svg(s + plate(f(V), 300, n === 1 ? y + a / 2 : y - 50, 46, exp(V)), `${f(V)} little squares`);
}
/* 0 to 1 billion, with 1 million where it belongs */
function line(done){ return svg(`<path d="M30 250H570" stroke="#33456a" stroke-width="4"/><path d="M30 234v32M570 234v32" stroke="#33456a" stroke-width="4"/><g font-size="30" font-weight="800" fill="#10233f"><text x="30" y="306" text-anchor="middle">0</text><text x="582" y="306" text-anchor="end">1 billion</text></g>` + (done ? `<path d="M30.5 224V168" stroke="#6d28d9" stroke-width="3"/><circle cx="30.5" cy="250" r="7" fill="#6d28d9"/><text x="22" y="150" font-size="34" font-weight="800" fill="#3b1178">1 million</text>` : ""), "A line from 0 to 1 billion"); }
/* the opening: 1 square metre beside a 10-year-old (about 1 m 40), to the same scale */
function hero(top){
  const a = 290, x = top === 6 ? 34 : 155, y = 168, h = a * 1.4, cx = 462, b = y + a, hd = h * .088; const k = (u) => b - h * u;
  const kid = `<g><path d="M${cx - 44} ${b - 4}V${k(.46)}M${cx + 44 - 62} ${b - 4}" stroke="none"/><path d="M${cx - 21} ${b - 9}V${k(.46)}M${cx + 21} ${b - 9}V${k(.46)}" stroke="#274690" stroke-width="31" stroke-linecap="round"/><path d="M${cx - 29} ${b - 5}h15M${cx + 14} ${b - 5}h15" stroke="#10233f" stroke-width="13" stroke-linecap="round"/><path d="M${cx - 30} ${k(.76)}L${cx - 70} ${k(.62)}M${cx + 30} ${k(.76)}L${cx + 60} ${k(.5)}" stroke="#c98a5e" stroke-width="18" stroke-linecap="round"/><rect x="${cx - 42}" y="${k(.805)}" width="84" height="${h * .37}" rx="26" fill="#f59e0b"/><path d="M${cx} ${k(.82)}v-14" stroke="#c98a5e" stroke-width="20"/><circle cx="${cx}" cy="${k(.908)}" r="${hd}" fill="#d99a6c"/><path d="M${cx - hd - 2} ${k(.915)}a${hd + 2} ${hd + 4} 0 0 1 ${2 * hd + 4} 0q-10 -14 -28 -14t-${2 * hd - 24} 14z" fill="#3b2417"/><circle cx="${cx - 12}" cy="${k(.9)}" r="3.4" fill="#10233f"/><circle cx="${cx + 12}" cy="${k(.9)}" r="3.4" fill="#10233f"/><path d="M${cx - 10} ${k(.874)}q10 9 20 0" stroke="#10233f" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  return svg(unit(top, x, y, a, a) + plate(f(Math.pow(10, top)), x + a / 2, y + a / 2, 44, top) + (top === 6 ? kid : "") + `<path d="M10 ${b + 2}H590" stroke="#b9c7dc" stroke-width="4" stroke-linecap="round"/>`, top === 6 ? "One million little squares cover one square metre, beside a 10-year-old" : f(Math.pow(10, top)), "0 30 600 440");
}
const icon = `<svg viewBox="0 0 78 66" aria-hidden="true"><g stroke="#1d4ed8" stroke-width="2"><rect x="6" y="6" width="54" height="54" fill="#e6edf9"/><rect x="6" y="33" width="54" height="27" fill="#a9c8ff"/><path d="M6 15h54M6 24h54M6 33h54M6 42h54M6 51h54" stroke-opacity=".7"/></g></svg>`;
return { cells, long, ten, inside, ladder, amount, line, hero, icon, unit, fam, svg, plate, W, H, LEN };
})();
