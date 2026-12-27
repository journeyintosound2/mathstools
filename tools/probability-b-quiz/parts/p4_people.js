/* =====================================================================
   TWO QUESTIONS, ONE CROWD: what the papers of Probability B share. The
   first question is blue, the second orange, and what is asked for is
   green. A group is a number, as in the tools: 1 yes to the first only,
   2 yes to the second only, 3 both, 0 neither.
   ===================================================================== */
const { PR, FAIR, HANDS_UP, isF, sayG, crowdR, mkC, ASK, GRP } = CHX, AOX = TO || WI || SW;
Object.assign(VIEW, { vd:"Venn Diagrams", sp:"Same People, Two Pictures", to:"This, That or Both?", wi:"Who Is It?", sw:"Says Who?" });
const KA = ["#1d4ed8", "#dbeafe"], KB = ["#c2410c", "#ffedd5"], KC = ["#6d28d9", "#ede9fe"], KHOT = "#bbf7d0", KIN = "#fde68a", wdN = n => n <= 10 ? wordN(n) : String(n);
/* ---------- circles. C = [[x, y, r], …] → the path of any region, and the region a point is in ---------- */
function circG(C){
  const T2 = Math.PI * 2, A = [], ins = (p, j) => Math.hypot(p[0] - C[j][0], p[1] - C[j][1]) < C[j][2]; C.forEach(([x, y, r], i) => { const P = []; C.forEach(([u, v, q], j) => { if(i === j) return; const dx = u - x, dy = v - y, D = Math.hypot(dx, dy); if(D >= r + q || D <= Math.abs(r - q)) return; const a = Math.atan2(dy, dx), t = Math.acos((D * D + r * r - q * q) / (2 * D * r)); P.push(a - t, a + t); });
    const at = a => [x + r * Math.cos(a), y + r * Math.sin(a)], S = P.map(a => (a % T2 + T2) % T2).sort((a, b) => a - b), oth = p => C.reduce((s, c, j) => s | (j !== i && ins(p, j) ? 1 << j : 0), 0); if(!S.length){ A.push({ i, full:true, oth:oth(at(0)) }); return; } S.forEach((a, k) => { let b = S[(k + 1) % S.length]; if(b <= a) b += T2; A.push({ i, a, b, r, p:at(a), q:at(b), oth:oth(at((a + b) / 2)) }); }); });
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .01, f = v => v.toFixed(2);
  return { at:p => C.reduce((s, c, j) => s | (ins(p, j) ? 1 << j : 0), 0), path(code){
    let L = A.filter(z => z.oth === (code & ~(1 << z.i))), d = ""; L.filter(z => z.full).forEach(z => { const [x, y, r] = C[z.i]; d += `M${f(x - r)} ${f(y)}A${r} ${r} 0 1 0 ${f(x + r)} ${f(y)}A${r} ${r} 0 1 0 ${f(x - r)} ${f(y)}Z`; }); L = L.filter(z => !z.full);
    while(L.length){ let z = L.shift(), end = z.q; const st = z.p; d += `M${f(st[0])} ${f(st[1])}`; const go = (z, back) => { const e = back ? z.p : z.q; d += `A${z.r} ${z.r} 0 ${z.b - z.a > Math.PI ? 1 : 0} ${back ? 0 : 1} ${f(e[0])} ${f(e[1])}`; return e; }; end = go(z, false); for(let g = 0; g < 9 && !near(end, st); g++){ const k = L.findIndex(w => near(w.p, end) || near(w.q, end)); if(k < 0) break; const w = L.splice(k, 1)[0]; end = go(w, !near(w.p, end)); } d += "Z"; }
    return d; } };
}
/* ---------- a Venn diagram. z = { labs:[names], C, val:{ region: a number, words, { box:1 } }, els:{ region:[words] }, shade:[regions], sc (a colour), n: the words on the box, lt: light circles } ---------- */
const vnSize = z => { const three = z.labs.length > 2, sm = z.sm, r = z.r || (three ? sm ? 78 : 84 : sm ? 82 : 90), W = z.W || (three ? sm ? 330 : 390 : sm ? 344 : 440), top = 38, ex = z.els && z.els[0] && z.els[0].length > 3 ? 26 : 0; if(three){ const d = r * .58, y = top + r + 4; return { W, H:y + d * 1.62 + r + 16 + ex, r, C:[[W / 2 - d, y, r], [W / 2 + d, y, r], [W / 2, y + d * 1.62, r]] }; } const d = r * (z.apart ? 1.1 : sm ? .52 : .56), y = top + r + 6; return { W, H:y + r + 18 + ex, r, C:[[W / 2 - d, y, r], [W / 2 + d, y, r]] }; };
function vennF(z){
  const g = Object.assign(vnSize(z), z.C ? { C:z.C } : {}), G = circG(g.C), m = g.C.length, box = [3, 3, g.W - 6, g.H - 6], three = m > 2, [c0, c1, c2] = g.C, r = g.r, cx = g.W / 2;
  const mid = three ? { 1:[c0[0] - r * .42, c0[1] - r * .2], 2:[c1[0] + r * .42, c1[1] - r * .2], 4:[c2[0], c2[1] + r * .44], 3:[cx, c0[1] - r * .42], 5:[cx - r * .56, c0[1] + r * .56], 6:[cx + r * .56, c0[1] + r * .56], 7:[cx, c0[1] + r * .32], 0:[g.W - 32, c2[1] + 18] } : { 1:[c0[0] - r * (z.apart ? 0 : .42), c0[1]], 2:[c1[0] + r * (z.apart ? 0 : .42), c1[1]], 3:[cx, c0[1]], 0:[g.W - 34, g.H - 24] };
  const K = [KA, KB, KC], lab = three ? [[c0[0] - r * .5, 27], [c1[0] + r * .5, 27], [c2[0] + r * .74, g.H - 14 - (z.els && z.els[0] && z.els[0].length > 3 ? 22 : 0), "start"]] : [[c0[0] - r * .22, 27], [c1[0] + r * .22, 27]];
  return { g, G, mid, box, lab, K, m };
}
const plS = t => String(t).replace(/<[^>]+>/g, "");
const fitT = (t, fs, w) => Math.min(fs, fs * w / Math.max(1, chW(plS(t), fs)));
/* how many in all, in the bottom corner: on two lines if one line would touch a circle */
const nLn = (z, g) => { const w = chW(z.n, 14), m = /^(\S+) (\S+)$/.exec(z.n), near = (x, y) => Math.min(...g.C.map(([u, v, r]) => Math.hypot(x - u, y - v) - r)); return m && near(14 + w, g.H - 25) < 6 ? [m[1], m[2]] : [z.n]; };
function vennS(z){
  const F0 = vennF(z), { g, G, mid, box, lab, K, m } = F0, all = 1 << m, fr = `<rect x="${box[0]}" y="${box[1]}" width="${f1n(box[2])}" height="${f1n(box[3])}" rx="10"`; let s = "", t = "";
  const sh = z.shade || [], sc = z.sc || KHOT; s += `${fr} fill="${sh.includes(0) ? sc : "#fff"}" stroke="none"/>`;
  g.C.forEach(([x, y, r]) => { s += `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r}" fill="#fff"/>`; }); for(let c = 1; c < all; c++) if(sh.includes(c)) s += `<path d="${G.path(c)}" fill="${sc}"/>`;
  g.C.forEach(([x, y, r], i) => { s += `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r}" fill="${K[i][0]}" fill-opacity="${sh.length ? .04 : .1}" stroke="${K[i][0]}" stroke-width="2.8"/>`; }); s += `${fr} fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`;
  z.labs.forEach((a, i) => { const w = m > 2 ? i === 2 ? g.W - lab[i][0] - 10 : g.W / 2 - 14 : g.W / 2 - 12, fs = fitT(a, z.big ? 24 : 16.500, w), hw = chW(plS(a), fs) / 2, x = lab[i][2] ? lab[i][0] : i ? clamp(Math.max(lab[i][0], g.W / 2 + 7 + hw), hw + 10, g.W - hw - 10) : clamp(Math.min(lab[i][0], g.W / 2 - 7 - hw), hw + 10, g.W - hw - 10); t += txG(x, lab[i][1], a, fs, K[i][0], lab[i][2] || "middle", z.big ? "" : "ui"); });
  if(z.n) nLn(z, g).forEach((w, i, L) => { t += txG(14, g.H - 14 - 16 * (L.length - 1 - i), w, 14, COLF.mut, "start", "ui"); });
  Object.keys(z.val || {}).forEach(c => { const v = z.val[c], [x, y] = mid[c]; if(v == null || v.box) return; if(typeof v === "object") t += numG(x, y, v, 21, COLF.ink); else if(v === "?") t += `<rect x="${f1n(x - 16)}" y="${f1n(y - 17)}" width="32" height="34" rx="8" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(x, y + 8, "?", 22, "#db2777")}`; else t += /[a-zA-Z<]/.test(v) ? txG(x, y + 7, v, fitT(v, 21, 74), COLF.ink) : txG(x, y + 7.500, v, fitT(v, 23, 62), COLF.ink); });
  if(z.els) t += elsS(z, F0);
  return { g, F:F0, s:s + t };
}
/* things written inside their region: each one goes to the free place nearest the middle */
function elsS(z, F0){
  const { g, G, mid, lab, m } = F0, fs = z.fs || 18; let s = ""; const used = z.labs.map((a, i) => { const w = chW(plS(a), 16.500) / 2 + 6; return lab[i][2] ? [lab[i][0] - 4, lab[i][1] - 16, 2 * w, 24] : [lab[i][0] - w, lab[i][1] - 16, 2 * w, 24]; }); if(z.n){ const L = nLn(z, g); used.push([8, g.H - 14 - 16 * L.length, Math.max(...L.map(w => chW(w, 14))) + 12, 8 + 16 * L.length]); }
  const put = {}; Object.keys(z.els).map(Number).sort((a, b) => b - a).forEach(c => { put[c] = []; z.els[c].forEach(e => { const w = chW(plS(e), fs) + 9, h = fs * 1.18; let best = null; for(let y = 14; y < g.H - 12; y += 4) for(let x = 12; x < g.W - 10; x += 4){ const b = [x - w / 2, y - h / 2, w, h]; if(b[0] < 9 || b[1] < 9 || b[0] + w > g.W - 9 || b[1] + h > g.H - 9) continue; const P = [[b[0], b[1]], [b[0] + w, b[1]], [b[0], b[1] + h], [b[0] + w, b[1] + h], [x, b[1]], [x, b[1] + h], [b[0], y], [b[0] + w, y]]; if(!P.every(p => G.at(p) === c)) continue; if(!g.C.every(([u, v, r]) => { const D = P.map(p => Math.abs(Math.hypot(p[0] - u, p[1] - v) - r)); return Math.min(...D) > 3; })) continue; if(used.some(q => b[0] < q[0] + q[2] && b[0] + w > q[0] && b[1] < q[1] + q[3] && b[1] + h > q[1])) continue; const [mx, my] = mid[c], d = c ? Math.hypot(x - mx, (y - my) * 1.15) : Math.min(Math.hypot(x - mx, y - my), Math.hypot(x - 34, y - my) + 40); if(!best || d < best[0]) best = [d, x, y, b]; } if(!best){ z.tight = true; return; } used.push([best[3][0] - 1, best[3][1] - 1, w + 2, h + 2]); put[c].push(e); s += txG(best[1], best[2] + fs * .35, e, fs, COLF.ink); }); }); z.put = put; return s;
}
const vennQ = (z, aria, cls) => { const r = vennS(z); return svgQ(r.g.W, r.g.H, r.s, `vennP${z.labs.length > 2 ? " v3" : ""} ${cls || ""}`, aria || `A Venn diagram: ${z.labs.join(" and ")}`); };
/* a small one with no words, for a choice */
const vennM = (shade, o) => { o = o || {}; const z = Object.assign({ labs:o.labs || ["A", "B"], shade, big:true, r:62, W:o.three ? 270 : 262 }, o); const r = vennS(z); return svgQ(r.g.W, r.g.H, r.s, "vennP mini", "A Venn diagram"); };
/* the regions to tap */
const REGW = R => c => ({ 1:`${R[0]} only`, 2:`${R[1]} only`, 3:"both", 0:"neither" })[c], REG3 = R => c => c ? `${listAnd(R.filter((a, i) => c >> i & 1))}${c === 7 ? "" : " only"}` : "outside every circle";
function vennPk(z){
  const F0 = vennF(z), { g, G, mid, box, m } = F0, n = 1 << m, nm = m > 2 ? REG3(z.labs) : REGW(z.labs), C = upTo(n).map(c => ({ x:mid[c][0] - 21, y:mid[c][1] - 17, w:42, h:34, al:nm(c), d:c ? G.path(c) : ((x, y, X, Y) => `M${x + 10} ${y}H${X - 10}a10 10 0 0 1 10 10V${f1n(Y - 10)}a10 10 0 0 1 -10 10H${x + 10}a10 10 0 0 1 -10 -10V${y + 10}a10 10 0 0 1 10 -10Z`)(box[0], box[1], box[0] + box[2], box[1] + box[3]), hit:(x, y) => x > 0 && y > 0 && x < g.W && y < g.H && G.at([x, y]) === c }));
  const T = vennS(Object.assign({}, z, { shade:[] })), over = T.s.replace(/<rect [^>]*stroke="none"\/>/, "").replace(/<circle [^>]*fill="#fff"\/>/g, "").replace(/fill-opacity="[^"]*"/g, 'fill-opacity="0"');
  return { W:g.W, H:g.H, bg:"", C, top:i => i === n - 1 ? over : "" };
}
/* ---------- a two-way table. z = { R:[rows], C:[columns], v(i, j) → a number, words, { box:1 } or null, noTot, hot:[[i, j]], sc, tint } · row R.length and column C.length are the totals ---------- */
const lines2 = (t, fs, w) => { if(chW(t, fs) <= w) return [t]; const W = t.split(" "); let best = [t]; for(let k = 1; k < W.length; k++){ const L = [W.slice(0, k).join(" "), W.slice(k).join(" ")], v = Math.max(...L.map(x => chW(x, fs))); if(!best.v || v < best.v){ best = L; best.v = v; } } return best; };
function tabF2(z){
  const sm = z.sm, fs = z.fs || (sm ? 13 : 15), nr = z.R.length, nc = z.C.length, k = z.noTot ? 0 : 1, lw = Math.max(...z.R.concat(k ? ["Total"] : []).map(t => Math.max(...lines2(t, fs, sm ? 84 : 118).map(x => chW(x, fs))))) + 16, cw = z.cw || (sm ? 66 : 86), hh = z.C.some(t => lines2(t, fs, cw - 10).length > 1) ? 44 : 32, wide = Math.max(cw, ...z.C.map(t => Math.max(...lines2(t, fs, cw - 10).map(x => chW(x, fs))) + 12)), ch = z.ch || (sm ? 44 : 42), W = 6 + lw + wide * nc + (k ? cw : 0), H = 6 + hh + ch * (nr + k);
  return { fs, nr, nc, k, lw, cw:wide, tw:cw, hh, ch, W, H, X:j => 3 + lw + (j < nc ? (j + .5) * wide : nc * wide + cw / 2), Y:i => 3 + hh + (i + .5) * ch, wd:j => j < nc ? wide : cw };
}
function tabS2(z){
  const g = tabF2(z), x0 = 3, y0 = 3, X1 = g.W - 3, Y1 = g.H - 3, hot = z.hot || [], tint = z.tint !== false && g.nr === 2 && g.nc === 2; let s = `<rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${f1n(Y1 - y0)}" fill="#fff"/><rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${g.hh}" fill="#f1f5f9"/><rect x="${x0}" y="${y0}" width="${f1n(g.lw)}" height="${f1n(Y1 - y0)}" fill="#f1f5f9"/>`, t = "";
  const cell = (i, j) => [g.X(j) - g.wd(j) / 2, g.Y(i) - g.ch / 2, g.wd(j), g.ch]; if(tint){ const a = cell(-0, 0); s += `<rect x="${f1n(a[0])}" y="${y0}" width="${f1n(a[2])}" height="${g.hh}" fill="${KA[1]}"/><rect x="${x0}" y="${f1n(a[1])}" width="${f1n(g.lw)}" height="${g.ch}" fill="${KB[1]}"/>`; }
  hot.forEach(([i, j]) => { const [x, y, w, h] = cell(i, j); s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${h}" fill="${z.sc || KHOT}"/>`; });
  let l = ""; for(let i = 0; i <= g.nr + g.k; i++) l += `M${x0} ${f1n(3 + g.hh + i * g.ch)}H${f1n(X1)}`; for(let j = 0; j <= g.nc + g.k; j++) l += `M${f1n(3 + g.lw + (j <= g.nc ? j * g.cw : g.nc * g.cw + g.tw))} ${y0}V${f1n(Y1)}`; s += `<path d="${l}" stroke="#94a3b8" stroke-width="1.5" fill="none"/><rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${f1n(Y1 - y0)}" fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`; if(g.k) s += `<path d="M${x0} ${f1n(3 + g.hh + g.nr * g.ch)}H${f1n(X1)}M${f1n(3 + g.lw + g.nc * g.cw)} ${y0}V${f1n(Y1)}" stroke="${COLF.line}" stroke-width="2.2"/>`;
  const wr = (x, y, w, txt, c) => { const L = lines2(txt, g.fs, w - 8), f = Math.min(g.fs, ...L.map(q => fitT(q, g.fs, w - 8))); L.forEach((q, i) => { t += txG(x, y + f * .36 + (i - (L.length - 1) / 2) * f * 1.14, q, f, c, "middle", "ui"); }); };
  z.C.concat(g.k ? ["Total"] : []).forEach((a, j) => wr(g.X(j), 3 + g.hh / 2, g.wd(j), a, tint && !j ? KA[0] : COLF.line)); z.R.concat(g.k ? ["Total"] : []).forEach((a, i) => wr(3 + g.lw / 2, g.Y(i), g.lw, a, tint && !i ? KB[0] : COLF.line));
  for(let i = 0; i < g.nr + g.k; i++) for(let j = 0; j < g.nc + g.k; j++){ const v = z.v ? z.v(i, j) : null; if(v == null || v.box) continue; const x = g.X(j), y = g.Y(i); if(v === "?") t += `<rect x="${f1n(x - 15)}" y="${f1n(y - 16)}" width="30" height="32" rx="8" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(x, y + 7.500, "?", 21, "#db2777")}`; else t += typeof v === "object" ? numG(x, y, v, 20, COLF.ink) : txG(x, y + 7, v, fitT(v, 21, g.wd(j) - 12), i === g.nr || j === g.nc ? COLF.mut : COLF.ink); }
  return { g, s:s + t, cell };
}
const tabQ = (z, aria) => { const r = tabS2(z); return svgQ(r.g.W, r.g.H, r.s, "tabP", aria || `A two-way table: ${z.R.join(", ")} by ${z.C.join(", ")}`); };
const tabPk = z => { const r = tabS2(Object.assign({}, z, { v:null })), g = r.g, C = []; for(let i = 0; i < g.nr + (z.tapTot ? g.k : 0); i++) for(let j = 0; j < g.nc + (z.tapTot ? g.k : 0); j++){ const [x, y, w, h] = r.cell(i, j); C.push({ x, y, w, h, al:`${i < g.nr ? z.R[i] : "Total"}, ${j < g.nc ? z.C[j] : "Total"}`, i, j }); } return { W:g.W, H:g.H, bg:r.s, C, top:k => { const c = C[k], v = z.v(c.i, c.j); return v == null ? "" : typeof v === "object" ? numG(c.x + c.w / 2, c.y + c.h / 2, v, 20, COLF.ink) : txG(c.x + c.w / 2, c.y + c.h / 2 + 7, v, 21, COLF.ink); } }; };
/* what is typed on: narrower on a small screen, so the boxes keep their size and still clear each other */
const isPh = () => typeof OPTS === "undefined" && window.innerWidth < 700, vnOv = (z, aria) => { const r = vennS(Object.assign({ sm:isPh() }, z)); return { W:r.g.W, H:r.g.H, s:r.s, aria, F:r.F }; }, tbOv = (z, aria) => { const r = tabS2(Object.assign({ sm:isPh() }, z)); return { W:r.g.W, H:r.g.H, s:r.s, aria, g:r.g }; };

/* =====================================================================
   A CROWD, AND ITS WORDS. R = crowdR(...) of the kit: R.n people in each
   group, R.V how many for each name (A, B, a, b, or, x, N), R.say its words
   ===================================================================== */
const THS = level => pick((level === "sweet" ? FAIR.concat(HANDS_UP.slice(0, 6)) : FAIR.concat(HANDS_UP)).map(th => half() || th.includes("hat") || th.includes("bal") ? th : th.slice().reverse()));
const SZ = { sweet:[20, 34, 1, {}], mild:[36, 64, 1, { min:3 }], medium:[60, 100, 1, { min:4 }], spicy:[120, 360, 2, { min:3 }] };
const crw = (level, o) => { const [lo, hi, st, z] = SZ[level], c = mkC(lo, hi, st, Object.assign({}, z, o && o.k)); return crowdR(Object.assign({ th:o && o.th || THS(level) }, c)); };
const crwP = o => crowdR(Object.assign({ th:THS("medium"), pct:1 }, mkC(100, 100, 5, Object.assign({ min:1 }, o || {}))));
/* the four groups in a table: “yes” to the first is the first column, “yes” to the second the top row */
const RCI = { 3:[0, 0], 2:[0, 1], B:[0, 2], 1:[1, 0], 0:[1, 1], b:[1, 2], A:[2, 0], a:[2, 1], N:[2, 2] };                  /* where each group stands in a table: row, column */
const cOf = (i, j) => (i === 0 ? 2 : 0) + (j === 0 ? 1 : 0), idAt = (i, j) => i < 2 && j < 2 ? String(cOf(i, j)) : i < 2 ? (i ? "b" : "B") : j < 2 ? (j ? "a" : "A") : "N", VA = (R, id) => R.V[id], PCF = R => v => R.P ? `${v}%` : String(v);
const tabR = (R, f, o) => Object.assign({ R:[R.B.lab, R.B.no], C:[R.A.lab, R.A.no], v:(i, j) => { const id = idAt(i, j), v = f ? f(id, i, j) : undefined; return v === undefined ? PCF(R)(R.V[id]) : v; } }, o), vnR = (R, val, o) => Object.assign({ labs:[R.A.lab, R.B.lab], val:val || Object.fromEntries([0, 1, 2, 3].map(c => [c, PCF(R)(R.n[c])])), n:R.P ? "100%" : `${R.N} ${R.ppl}` }, o);
const pplR = R => R.ppl, whoR = R => R.fair ? `${R.N} people at the fair` : `${R.N} students`, cs = R => R.fair ? "person" : "student", mqR = (R, x) => Object.assign({ th:[Object.keys(PR).find(k => PR[k] === R.A), Object.keys(PR).find(k => PR[k] === R.B)], N:R.N, a:R.a, b:R.b, m:R.m }, R.P ? { pct:1 } : {}, x);
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const alsoS = w => /^can /.test(w) ? "can also " + w.slice(4) : "also " + w;
const says = (R, n, id) => `${n} ${n === 1 ? R.say1[id] : R.say[id]}`, sumL = L => L.join(" + "), MC4 = 4;
/* the clues that settle a crowd, as sentences */
const clue = (R, ids) => listAnd(ids.map(id => says(R, R.V[id], id)));
const rowS = (L, n) => L.slice(0, n || 9);
/* the tools' own boards */
const vdQ = (mq, o) => mqOf("vd", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.vd }, o)), spQ = (mq, o) => mqOf("sp", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sp }, o)), toQ = (mq, o) => mqOf("to", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.to }, o)), wiQ = (mq, o) => mqOf("wi", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.wi }, o)), swQ = (mq, o) => mqOf("sw", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sw }, o));
/* sets, written as in the tool: ~ goes before what is left out, n is ∩ and u is ∪ */
const setW = s => `<span class="setS">${s.replace(/~(\([^)]*\)|[ABC])/g, "$1′").replace(/n(?=[ABC(])/g, " ∩ ").replace(/u(?=[ABC(])/g, " ∪ ")}</span>`, setB = L => `<span class="setS">{${L.join(", ")}}</span>`, PRB = s => `<span class="nw">P(${s})</span>`;
const SETR = { A:[1, 3], B:[2, 3], AnB:[3], AuB:[1, 2, 3], "~A":[0, 2], "~B":[0, 1], "An~B":[1], "~AnB":[2], "~(AuB)":[0], "~(AnB)":[0, 1, 2], "~An~B":[0], "~Au~B":[0, 1, 2] }, SETT = { A:"in A", B:"in B", AnB:"in A and in B", AuB:"in A or in B, or in both", "~A":"not in A", "~B":"not in B", "An~B":"in A, but not in B", "~AnB":"in B, but not in A", "~(AuB)":"in neither A nor B", "~(AnB)":"not in both of them", "~An~B":"not in A, and not in B", "~Au~B":"not in A, or not in B" };
const sameL = (a, b) => a.length === b.length && a.every(x => b.includes(x)), cntL = (R, L) => L.reduce((a, c) => a + R.n[c], 0), partS = (R, L) => L.length > 1 ? `${sumL(L.map(c => R.n[c]))} = ${cntL(R, L)}` : String(cntL(R, L));
/* which statements about the four groups are right: tapped on a Venn diagram or a table */
const tapSay = (w, x) => onlyC(w, ["part", "parts"], x);
