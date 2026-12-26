/* =====================================================================
   THE PICTURES. Each returns a list for draw(). V is what the screen is doing right now (it is never saved).
   ===================================================================== */
const V = { hits:[], sel:0 };
const AWN = ["#0d9488", "#db2777", "#d97706"];
const GRN = "#22c55e", GRD = "#15803d", ORG = "#fb923c", ORD = "#c2410c";
/* the fair behind everything: sky, hills, tents and bunting, pale so the stall stands out */
function fairS(gy, d){
  const W = G.W, H = G.H, c = AWN[d], n = Math.max(6, Math.round(W / 62)), w = W / n, y0 = Math.max(4, H * .015); let f = "";
  const Y = x => y0 + Math.sin(x / W * Math.PI) * H * .055; const F = ["#fca5a5", "#fcd34d", "#86efac", "#93c5fd", "#d8b4fe"];
  for(let i = 0; i < n; i++){ const a = i * w + w * .14, b = (i + 1) * w - w * .14, m = (a + b) / 2, s = Math.min(w * .62, H * .06); f += `<path d="M${f1(a)} ${f1(Y(a))}L${f1(b)} ${f1(Y(b))}L${f1(m)} ${f1(Y(m) + s)}Z" fill="${F[i % 5]}"/>`; }
  const tent = (x, s, k) => `<path d="M${f1(x - s)} ${f1(gy)}V${f1(gy - s * .75)}L${f1(x)} ${f1(gy - s * 1.5)}L${f1(x + s)} ${f1(gy - s * .75)}V${f1(gy)}Z" fill="${k}" opacity=".5"/><path d="M${f1(x - s * .34)} ${f1(gy)}V${f1(gy - s * .75)}L${f1(x)} ${f1(gy - s * 1.5)}L${f1(x + s * .34)} ${f1(gy - s * .75)}V${f1(gy)}Z" fill="#fff" opacity=".45"/>`;
  return [rawS("bg", `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#f8fafc"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/><path d="M0 ${f1(gy - H * .1)}Q${f1(W * .22)} ${f1(gy - H * .24)} ${f1(W * .5)} ${f1(gy - H * .1)}T${W} ${f1(gy - H * .13)}V${H}H0Z" fill="#ecfdf5"/>${tent(W * .1, H * .1, "#bae6fd")}${tent(W * .9, H * .085, "#fbcfe8")}<rect y="${f1(gy)}" width="${W}" height="${f1(H - gy)}" fill="#dcfce7"/><path d="M0 ${f1(gy)}H${W}" stroke="#86efac" stroke-width="2"/><path d="M0 ${f1(y0)}Q${f1(W / 2)} ${f1(y0 + H * .085)} ${W} ${f1(y0)}" fill="none" stroke="#94a3b8" stroke-width="1.6"/>${f}<rect y="${f1(H - 5)}" width="${W}" height="5" fill="${c}" opacity=".5"/>`, { z:-9 })];
}
const giftH = (x, y, s, c, o) => { c = c || "#a855f7"; const h = s / 2; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}><path d="M-6 -30C-38 -62 -46 -22 -4 -26M6 -30C38 -62 46 -22 4 -26" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/><rect x="-40" y="-6" width="80" height="50" rx="5" fill="${c}" stroke="#581c87" stroke-width="4"/><rect x="-46" y="-26" width="92" height="22" rx="5" fill="${mixC(c, "#ffffff", .25)}" stroke="#581c87" stroke-width="4"/><path d="M0 -26V44" stroke="#fcd34d" stroke-width="13"/></g>`; };
const coinH2 = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fcd34d" stroke="#b45309" stroke-width="${f1(Math.max(1.2, r * .14))}"/><text x="${f1(x)}" y="${f1(y + r * .42)}" font-size="${f1(r * 1.25)}" text-anchor="middle" font-weight="900" fill="#92400e">$</text>`;
const plainP = (x, y, h, c, e) => figH(x, y, h, [[c, e || mixC(c, "#000000", .25)]]);
const PALE = ["#ccfbf1", "#fce7f3", "#fef3c7"];
/* how one go looks on a person: throws are blue then orange, counters and spinners green or white */
const lookGo = (s, r) => r.map((v, j) => s.kind === "throw" ? look(v ? 1 : 2, j) : lookC(v ? "W" : "L"));
const lookE = (s, e) => lookGo(s, [e[0] === "Y", e[1] === "Y"]);

/* ---------------- the three stalls ---------------- */
function throwG(){
  const W = G.W, H = G.H, u = G.u, gy = H * .84, hh = Math.min(H * .6, W * .5), T = standT("hoop", 0, gy, hh), hx = W - T.w / 2 - u * .8, sc = (hx - u * 2.1) / 6.25, ph = Math.min(H * .27, sc * 1.45); return { gy, hh, hx, T:standT("hoop", hx, gy, hh), sc, X:m => hx - m * sc, ph, py:gy - ph * .5 };
}
const lineOf = p => LINES.find(l => l.p === p);
function throwS(D, o){
  o = o || {}; const g = throwG(), s = D.s, u = G.u, sp = fairS(g.gy, D.d), two = D.P.two || (o.free && s.p[0] !== s.p[1]), same = s.p[0] === s.p[1]; let t = "";
  LINES.forEach(l => { const x = g.X(l.m), on = s.p.indexOf(l.p), k = on < 0 ? "#94a3b8" : same || on === 0 ? COL.start : ORD; t += `<path d="M${f1(x - u * .5)} ${f1(g.gy + u * .85)}L${f1(x + u * .5)} ${f1(g.gy + u * .1)}" stroke="${k}" stroke-width="${on < 0 ? 4 : 7}" stroke-linecap="round"/>` + words(x, g.gy + u * 2.15, l.m + " m", { fs:ft(.86), c:on < 0 ? COL.muted : k }); });
  sp.push(rawS("lines", t, { z:0 }), rawS("hoop", hoopH(g.hx, g.T.y, g.T.s), { z:1 }));
  if(o.build){
    s.p.forEach((p, j) => { if(j && (same || !two)) return; const x = g.X(lineOf(p).m), y0 = g.py - g.ph * .4, x1 = g.hx, y1 = g.T.y + g.T.s * .11, mx = (x + x1) / 2, k = j ? ORG : "#60a5fa"; sp.push(rawS("arc" + j, `<path d="M${f1(x)} ${f1(y0)}Q${f1(mx)} ${f1(Math.min(y0, y1) - g.hh * .5)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${k}" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/>`, { z:0 })); });
    const lab = j => (D.L === "sweet" ? `${s.p[j]} in every 10 go in` : `${s.p[j] * 10}% go in`);
    (two && !same ? [0, 1] : [0]).forEach(j => { const x = g.X(lineOf(s.p[j]).m); sp.push(rawS("th" + j, plainP(x, g.py, g.ph, j ? "#fb923c" : "#3b82f6"), { z:2 })); const t = (two ? (same ? "Both throws: " : j ? "2nd throw: " : "1st throw: ") : "") + lab(j), fs = ft(.92), w = txW(t, fs, "ui") + fs, cx = clamp(x, w / 2 + 4, G.W - w / 2 - 4), near = two && !same && Math.abs(g.X(lineOf(s.p[0]).m) - g.X(lineOf(s.p[1]).m)) < w + 6; sp.push(rawS("lb" + j, words(cx, g.py - g.ph * .66 - (near && j ? fs * 1.7 : 0), t, { fs, c:j ? ORD : COL.start, plate:true, edge:j ? "#fdba74" : "#93c5fd" }), { z:4 })); });
  }
  return { sp, g };
}
/* a ball in the air: t from 0 to 1. In: down through the ring. Out: off the ring and away */
function ballAt(g, x0, t, inn){
  const X0 = x0 + g.ph * .3, Y0 = g.py - g.ph * .45, Y1 = g.T.y + g.T.s * .11, top = Math.min(Y0, Y1) - g.hh * .42; const x1 = inn ? g.hx : g.hx - g.T.s * .16;
  if(t < .72){ const k = t / .72, q = 1 - k, cy = 2 * top - (Y0 + Y1) / 2; return [q * q * X0 + 2 * q * k * (X0 + x1) / 2 + k * k * x1, q * q * Y0 + 2 * q * k * cy + k * k * Y1]; }
  const k = (t - .72) / .28; return inn ? [g.hx, Y1 + k * g.T.s * .4 + k * k * g.T.s * .12] : [x1 - k * g.T.s * .55, Y1 - Math.sin(k * Math.PI) * g.T.s * .16 + k * k * (g.gy - Y1 - g.u0)];
}
function bagG2(){ const W = G.W, H = G.H, u = G.u, gy = H * .86, bh = H * .74, bw = Math.min(W * (G.wide ? .42 : .46), bh * .95); return { gy, b:{ x:W * (G.wide ? .08 : .03), y:gy + u * .4 - bh, w:bw, h:bh }, sx:W * (G.wide ? .56 : .53) }; }
const bagItems = s => [...Array(s.g + s.w).keys()].map(i => ({ c:i < s.g ? "W" : "L", t:null }));
/* the ways to win, drawn */
function waysS(sp, D, x, y, w){
  const s = D.s, u = G.u, h = u * 2.1, A = [], c = (j, v) => s.kind === "throw" ? "" : counterH(0, 0, h, v ? "W" : "L"); if(s.kind === "spin3") A.push(null);
  const L = s.win === "both" ? ["YY"] : s.win === "match" ? ["YY", "NN"] : []; let t = L.length ? "" : words(x + w / 2, y + u * 1.4, "At least one green wins", { fs:ft(1.02), w, c:COL.line });
  if(L.length){ t += words(x + w / 2, y, s.win === "match" ? "Two the same win" : "Two greens win", { fs:ft(1.02), w, c:COL.line }); L.forEach((e, i) => { const cx = x + w / 2 + (i - (L.length - 1) / 2) * h * 2.9; t += counterH(cx - h * .52, y + u * 1.9, h, e[0] === "Y" ? "W" : "L") + counterH(cx + h * .52, y + u * 1.9, h, e[1] === "Y" ? "W" : "L"); }); }
  sp.push(rawS("ways", t, { z:2 }));
}
function bagS2(D, o){
  o = o || {}; const s = D.s, g = bagG2(), u = G.u, sp = fairS(g.gy, D.d), out = o.out || [], it = bagItems(s).map((x, i) => out.includes(i) ? Object.assign(x, { out:true }) : x), F = bagS(sp, "bag", g.b, it, "bag", { z:1 });
  if(o.build){ V.hits = it.map((x, i) => { const p = F.at(i); return { cx:p.x, cy:p.y, r:p.s * .55, id:"flip:" + i }; }); const x = g.sx, w = G.W - x - u; waysS(sp, D, x, G.H * .3, w); sp.push(rawS("keep", words(x + w / 2, G.H * .3 + u * 5.4, s.keep ? "The first one stays out." : "The first one goes back.", { fs:ft(.94), c:COL.times, w }), { z:2 })); sp.push(rawS("gift", giftH(x + w / 2, G.H * .3 + u * 9.2, u * 4) + words(x + w / 2, G.H * .3 + u * 12.6, M(s.prize) + " prize", { fs:ft(1), c:"#6b21a8", w }), { z:2 })); }
  return { sp, g, F };
}
function spinG(s){ const W = G.W, H = G.H, u = G.u, n = s.kind === "spin3" ? 1 : 2, gy = H * .9, r = Math.min(H * .3, W / (n * 2) - u * 1.6, H * .5 - u * 3), cy = H * .53; return { n, gy, r, cy, X:j => n === 1 ? W * .5 : W * (j ? .74 : .26) }; }
const spinFill = a => [...Array(a.n).keys()].map(i => i < a.g ? GRN : "#e2e8f0"), spinLab = a => Array(a.n).fill(""), starS = (a, x, y, r) => [...Array(a.g).keys()].map(i => { const t = ((i + .5) / a.n * 2 - .5) * Math.PI, z = Math.min(r * .36, r * 2.6 / a.n), q = r * (a.n > 7 ? .7 : .62); return words(x + q * Math.cos(t), y + q * Math.sin(t) + z * .36, "★", { fs:z }); }).join("");
function spinS(D, o){
  o = o || {}; const s = D.s, g = spinG(s), u = G.u, sp = fairS(g.gy, D.d), A = s.kind === "spin3" ? [s.a] : [s.a, s.b]; if(o.build) V.hits = [];
  A.forEach((a, j) => { const x = g.X(j), t = o.turn ? o.turn[j] : o.build ? null : 0; sp.push(rawS("post" + j, `<rect x="${f1(x - u * .45)}" y="${f1(g.cy)}" width="${f1(u * .9)}" height="${f1(g.gy - g.cy)}" fill="#a16207"/><circle cx="${f1(x)}" cy="${f1(g.cy)}" r="${f1(g.r + 5)}" fill="#fff" stroke="${COL.line}" stroke-width="3"/>`, { z:0 }), rawS("sp" + j, spinH(x, g.cy, g.r, spinLab(a), spinFill(a), null) + starS(a, x, g.cy, g.r) + (t == null ? "" : handH(x, g.cy, g.r, t)), { z:1 }), rawS("sl" + j, words(x, g.cy - g.r - u * 1.05, s.kind === "spin3" ? "One spinner, three spins" : "Spinner " + (j + 1), { fs:ft(1), c:COL.line, plate:true }), { z:3 })); if(o.build) V.hits.push({ cx:x, cy:g.cy, r:g.r, id:"paint:" + j, n:a.n }); });
  if(o.build && !o.facts) sp.push(rawS("sw", words(G.W / 2, G.H - u * .8, s.win === "both" ? "Green on both wins" : "At least one green wins", { fs:ft(1), c:GRD, plate:true, edge:"#86efac" }), { z:4 }));
  return { sp, g };
}
/* the arrow of a spinner, pointing at turn degrees from the top */
function handH(x, y, r, turn){ const q = (turn - 90) * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return `<path d="M${f1(x + r * .92 * c)} ${f1(y + r * .92 * s)}L${f1(x - s * r * .07)} ${f1(y + c * r * .07)}L${f1(x + s * r * .07)} ${f1(y - c * r * .07)}Z" fill="#0f172a"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .1)}" fill="#0f172a"/>`; }
const stallS = (D, o) => D.s.kind === "throw" ? throwS(D, o) : D.s.kind === "bag" ? bagS2(D, o) : spinS(D, o);
function buildPic(D){ V.hits = []; const R = stallS(D, { build:true, free:D.free }), sp = R.sp; if(D.s.kind === "throw"){ const g = R.g; V.hits = LINES.map(l => ({ x:g.X(l.m) - g.sc / 2, y:g.py - g.ph, w:g.sc, h:G.H - g.py + g.ph, id:"line:" + l.p })); const u = G.u; sp.push(rawS("gift", giftH(g.hx - g.T.w * .1, G.H - u * 1.3, u * 2) + "", { z:3 })); } return sp; }

/* ---------------- one go ----------------  go = { r:[…], pick:[…], turn } and e from 0 to 1 */
function goPic(D, go, e){
  const s = D.s, u = G.u, n = go ? go.r.length : 0; let sp;
  const step = go ? Math.min(n - 1, Math.floor(e * n)) : 0, k = go ? clamp(e * n - step, 0, 1) : 0;
  if(s.kind === "throw"){
    const R = throwS(D, { free:D.free }), g = R.g; g.u0 = u; sp = R.sp; const j = go ? step : 0, x = g.X(lineOf(s.p[j]).m); sp.push(rawS("me", plainP(x, g.py, g.ph, j ? "#fb923c" : "#3b82f6"), { z:2 }));
    if(go) [0, 1].forEach(i => { const t = i < step ? 1 : i === step ? k : -1; if(t < 0) return; const p = ballAt(g, g.X(lineOf(s.p[i]).m), t, go.r[i]); const q = i < step ? [g.hx + (go.r[i] ? -g.T.s * .02 : -g.T.s * .7), g.gy - u * .5] : p; sp.push(rawS("ball" + i, ballH("hoop", q[0], q[1], u * .72, t * 400), { z:i === step && k < .72 ? 5 : 1 })); }); else sp.push(rawS("ball", ballH("hoop", x + g.ph * .3, g.py - g.ph * .1, u * .72, 0), { z:5 }));
  } else if(s.kind === "bag"){
    const out = []; if(go){ if(step > 0 && s.keep) out.push(go.pick[0]); if(step === 0 && k > .25) out.push(go.pick[0]); if(step === 1 && k > .25) out.push(go.pick[1]); }
    const R = bagS2(D, { out }), g = R.g; sp = R.sp; const sy = G.H * .42, sz = Math.min(u * 4.2, (G.W - g.sx) * .34), SX = i => g.sx + (G.W - g.sx) * (i ? .7 : .28); let t = "";
    [0, 1].forEach(i => { t += `<circle cx="${f1(SX(i))}" cy="${f1(sy)}" r="${f1(sz * .56)}" fill="#fff" fill-opacity=".7" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>` + words(SX(i), sy + sz * .56 + u * 1.5, i ? "second" : "first", { fs:ft(.9), c:COL.muted }); });
    if(go) [0, 1].forEach(i => { const q = i < step ? 1 : i === step ? ease(seg(k, .2, .85)) : -1; if(q < 0 || i === step && k <= .2) return; const a = R.F.at(go.pick[i]), x = lerp(a.x, SX(i), q), y = lerp(a.y, sy, q) - Math.sin(q * Math.PI) * G.H * .2; t += counterH(x, y, lerp(a.s, sz, q), go.r[i] ? "W" : "L"); }); sp.push(rawS("slots", t, { z:4 }));
  } else {
    const turn = [0, 0]; const three = s.kind === "spin3"; if(go){ const f = q => 1 - Math.pow(1 - q, 3); if(three) turn[0] = step > 0 && k < .02 ? go.turn[step - 1] : go.turn[step] * f(seg(k, 0, .86)); else [0, 1].forEach(i => { turn[i] = i < step ? go.turn[i] : i === step ? go.turn[i] * f(seg(k, 0, .86)) : 0; }); }
    const R = spinS(D, { turn }); sp = R.sp;
  }
  /* what this go gave so far */
  if(go && s.kind !== "bag"){ const W2 = YN(s), done = i => i < step || e >= 1 || i === step && k > .9, bx = G.W / 2, fs = ft(1.05), ty = s.kind === "throw" ? G.H * .11 : G.H - u * 2.7; let t = "", x = bx - (n * 5.4 * u) / 2; for(let i = 0; i < n; i++){ const on = done(i), v = go.r[i]; t += `<rect x="${f1(x + i * 5.4 * u + u * .2)}" y="${f1(ty)}" width="${f1(u * 5)}" height="${f1(u * 2)}" rx="${f1(u * .6)}" fill="${on ? v ? "#dcfce7" : "#f1f5f9" : "#ffffff"}" stroke="${on ? v ? "#22c55e" : "#94a3b8" : "#cbd5e1"}" stroke-width="2"/>` + (on ? words(x + i * 5.4 * u + u * 2.7, ty + u * 1.38, (v ? "✓ " : "✗ ") + W2[v ? 0 : 1], { fs, c:v ? GRD : COL.muted, w:u * 4.6 }) : ""); } sp.push(rawS("tok", t, { z:6 })); }
  return sp;
}
/* the test: 100 goes, one person each, in the order they came */
function testPic(D, log, n){
  const u = G.u, W = G.W, H = G.H, sp = [rawS("w", `<rect width="${W}" height="${H}" fill="#fff"/>`, { z:-9 })], b = { x:u, y:u * 2.4, w:W - 2 * u, h:H - u * 5.2 }, F = [10, 20, 25].map(cols => blockIn(b, 100, { cols, max:u * 3.6 })).reduce((a, x) => x.p > a.p ? x : a), s = D.s; let t = "", k = 0;
  for(let i = 0; i < 100; i++){ const p = seat(F, i); if(i < n){ const g = log[i]; if(g.win){ k++; t += `<rect x="${f1(p.x - F.p * .47)}" y="${f1(p.y - F.p * .5)}" width="${f1(F.p * .94)}" height="${f1(F.p)}" rx="${f1(F.p * .2)}" fill="#fef9c3" stroke="#eab308" stroke-width="1.6"/>`; } t += figH(p.x, p.y, p.h * .9, lookGo(s, g.r)); } else t += figH(p.x, p.y, p.h * .9, s.kind === "spin3" ? [LK0, LK0, LK0] : [LK0, LK0], .45); }
  sp.push(rawS("p", t), rawS("h", words(W / 2, u * 1.6, n >= 100 ? "Your 100 test goes" : `Go ${n}`, { fs:ft(1.1), c:COL.line }), { z:3 }), rawS("k", words(W / 2, H - u * 1, `${k} won ${n >= 100 ? "in 100 goes" : "so far"}`, { fs:ft(1.25), c:"#854d0e", plate:"#fef9c3", edge:"#eab308" }), { z:3 })); return sp;
}

/* ---------------- the tree ----------------
   ph: 0 asking a, 1 asking b, 2 both answered · people: the crowd stands on it · e: where the people are (0 all together, 1 after the first go, 2 at the ends) */
function treeVis(D, ph){
  const s = D.s, L = D.L, v = { n0:1, n1:1, br:1, br2:1, YY:0, YN:0, NY:0, NN:0, win:0 }, all = o => Object.assign(v, { YY:1, YN:1, NY:1, NN:1 }, o || {});
  if(ph >= 2) return all({ win:1 });
  if(L === "sweet"){
    if(s.kind === "spin") return ph ? Object.assign(v, { NN:1, win:"?" }) : Object.assign(v, { NN:"?" });
    return ph ? Object.assign(v, { YY:"?" }) : Object.assign(v, { n1:"?" });
  }
  if(s.kind === "throw"){ const a = L === "mild" ? ["YN"] : L === "medium" ? ["YN", "NY"] : ["YY"], b = L === "spicy" ? ["YN", "NY"] : ["YY"]; (ph ? b : a).forEach(k => { v[k] = "?"; }); if(ph) a.forEach(k => { v[k] = 1; }); return v; }
  if(s.kind === "bag"){ if(L === "spicy"){ return Object.assign(v, { YY:ph ? 1 : "?" }); } if(!ph) return Object.assign(v, { br2:"?" }); (s.win === "match" ? ["YY", "NN"] : ["YY"]).forEach(k => { v[k] = "?"; }); return v; }
  return ph ? Object.assign(v, { NN:1, win:"?" }) : Object.assign(v, { NN:"?" });
}
const LEAF = ["YY", "YN", "NY", "NN"];
function treePic(D, ph, o){
  o = o || {}; const s = D.s, W = G.W, H = G.H, u = G.u, sp = [rawS("w", `<rect width="${W}" height="${H}" fill="#fff"/>`, { z:-9 })]; if(s.kind === "spin3") return leftPic(D, ph, sp);
  const C = crowdOf(s) || 100, E = ends(s), r = rawOf(s), L = D.L, vis = o.vis || treeVis(D, ph), z = stagesOf(s), cnt = q => Math.round(q.v * C), N = LEAF.map(k => cnt(E[k])), n1 = cnt(z.p1), people = !!o.people, e = o.e == null ? 2 : o.e, sizes = [[C], [n1, C - n1], people ? N : [4, 4, 4, 4]];
  const W2 = YN(s), wY = W2[0], wN = W2[1], fs = ft(1), lab = G.wide ? s.kind === "throw" ? 9.4 : 10.6 : s.kind === "throw" ? 7.6 : 9.8, T = treeG({ x:u * .4, y:u * 2.2, w:W - u * .8, h:H - u * 2.8 }, sizes, { lab, pw:G.wide ? 3.3 : 2.9, gap:people ? G.wide ? 5.2 : 3.5 : G.wide ? 7.4 : 4.4, minH:people ? 2.5 : clamp((H / u - 5) / 4, 3.4, 6.6), max:people ? 1.6 : .01, g1:people ? .6 : .2, g2:people ? 1.5 : .8 });
  /* before the first go the whole crowd waits on the left, and the tree starts beside it; it slides into place as they walk */
  const lead = people && e < 1 ? 1 - ease(clamp(e, 0, 1)) : 0, b0 = people && e < 1 ? blockIn({ x:u * .6, y:u * 2.4, w:W * .42, h:H - u * 4 }, C, { cols:10, max:u * 2.6 }) : null, dx = lead ? lead * (b0.x + b0.w + u * 1.1 - T.node[0][0].x) : 0; if(lead) sp.push(rawS("cw", words(b0.x + b0.w / 2, b0.y - u * .7, `${C} people`, { fs:ft(1.05), c:COL.line }), { z:3, o:lead }));
  const xl = people ? T.xLab : T.node[1][0].x + T.node[1][0].w + T.gp + u * .4, root = T.node[0][0], nd = T.node[1], cY = s.kind === "throw" ? PC[0] : GRN, cY2 = s.kind === "throw" ? PC[1] : GRN, dk = c => mixC(c, "#000000", .32);
  /* branches and what they say */
  const bl = (key, a, b, raw, yes, q, c, at) => { branchS(sp, key, a, b, 1, { c:yes ? c : COL.soft, sw:yes ? 4 : 2.6, short:.1 }); const m = midB(a, b, at || (G.wide ? .48 : .5)), t = brT(s, raw, L), k = yes ? dk(c) : COL.muted; if(q === "?") sp.push(rawS(key + "q", askH(m[0], m[1], fs * 1.1), { z:4 })); else if(q) sp.push(rawS(key + "t", Array.isArray(t) ? fracH(m[0], m[1], t[0], t[1], fs * .92, k) : words(m[0], m[1] + fs * .36, t, { fs:fs * .92, c:k, plate:true }), { z:4 })); };
  bl("b1", root, nd[0], r.p1, true, 1, cY); bl("b2", root, nd[1], noOf(r.p1), false, 1);
  const nA = sp.length; const lf = T.leaf.map((F, i) => ({ x:people ? F.x : xl, cy:F.cy }));
  /* two branches close together: their labels step apart along the branch */
  const apart = i => { const d = Math.abs(lf[i].cy - lf[i + 1].cy) * .48, need = fs * (Array.isArray(brT(s, r.y, L)) ? 2.25 : 1.35); return d < need ? [.36, .74] : [0, 0]; }, A0 = apart(0), A2 = apart(2);
  bl("b3", nd[0], lf[0], r.y, true, vis.br2, cY2, A0[0]); bl("b4", nd[0], lf[1], noOf(r.y), false, vis.br2 === "?" ? 0 : 1, 0, A0[1]); bl("b5", nd[1], lf[2], r.n, true, 1, cY2, A2[0]); bl("b6", nd[1], lf[3], noOf(r.n), false, 1, 0, A2[1]);
  if(lead) for(let i = nA; i < sp.length; i++) sp[i].o *= 1 - lead;
  /* the numbers on the way */
  const pill = (key, n, t, c, f) => { if(t === "?") sp.push(rawS(key, `<rect x="${f1(n.x)}" y="${f1(n.cy - n.h / 2)}" width="${f1(n.w)}" height="${f1(n.h)}" rx="${f1(n.h * .34)}" fill="#fdf2f8" stroke="${COL.unk}" stroke-width="2.6"/>` + words(n.x + n.w / 2, n.cy + fs * .38, "?", { fs:fs * 1.15, c:COL.unk }), { z:4 })); else pillS(sp, key, n, String(t), { c, f, fs:Math.min(fs * 1.02, n.w * .92 / Math.max(.6, txW(String(t), 1, "ui"))) }); };
  const showN = people || L === "sweet"; pill("p0", root, showN ? C : "start", COL.line, "#fff"); pill("p1", nd[0], showN ? (vis.n1 === "?" ? "?" : n1) : wY, dk(cY), mixC(cY, "#ffffff", .86)); if(!(showN && vis.n1 === "?")) pill("p2", nd[1], showN ? C - n1 : wN, COL.muted, "#f8fafc"); else pill("p2", nd[1], "", COL.soft, "#f8fafc");
  if(showN) sp.push(rawS("hd", words(G.wide ? nd[0].x + nd[0].w / 2 : nd[0].x + nd[0].w, nd[0].cy - nd[0].h * .5 - u * .45, wY + (s.kind === "throw" ? "" : " first"), { fs:ft(.8), c:dk(cY), a:G.wide ? "middle" : "end" }) + words(G.wide ? nd[1].x + nd[1].w / 2 : nd[1].x + nd[1].w, nd[1].cy + nd[1].h * .5 + u * 1.05, wN + (s.kind === "throw" ? "" : " first"), { fs:ft(.8), c:COL.muted, a:G.wide ? "middle" : "end" }), { z:4, o:vis.n1 === "?" && e < .05 ? 1 : 1 }));
  /* the people */
  if(people){
    if(lead) for(let i = 1; i < sp.length; i++) if(sp[i].z !== -9 && !/people</.test(sp[i].svg)) sp[i].svg = `<g transform="translate(${f1(dx)} 0)">${sp[i].svg}</g>`;
    const ord = b0 ? kept(s, C) : null, who = []; let a = 0; LEAF.forEach((k, i) => { for(let j = 0; j < N[i]; j++) who.push({ l:i, j }); }); let ya = 0, na = 0;
    const B1 = nd.map((n, i) => { const k = i ? C - n1 : n1, r = Math.ceil(k / T.cols); return { cols:T.cols, p:T.p, x:lf[0].x, y:n.cy - r * T.p / 2 }; }), P = [];
    who.forEach((w, i) => { const f = w.l < 2 ? 0 : 1, q0 = b0 ? seat(b0, ord[i]) : null, q1 = seat(B1[f], f ? na++ : ya++), F = T.leaf[w.l], q2 = seat(F, w.j), t1 = ease(clamp(e, 0, 1)), t2 = ease(clamp(e - 1, 0, 1)), k = LEAF[w.l], full = lookE(s, k); const p = e >= 1 ? walk(q1, q2, t2) : walk(q0, q1, t1); P.push({ x:p.x, y:p.y, h:p.h, L:[e > .5 ? full[0] : LK0, e > 1.5 ? full[1] : LK0], win:isWin(s, k) && e >= 2 && vis.win === 1 }); });
    const hide = o.hideLeaf; sp.push(rawS("ppl", P.map(p => figH(p.x, p.y, p.h, p.L)).join(""), { z:2, o:hide ? .999 : 1 }));
  }
  /* the ends */
  const right = W - u * .4; LEAF.forEach((k, i) => { const F = T.leaf[i], win = isWin(s, k) && vis.win === 1, nm = endName(s, k), q = vis[k], x = people ? T.xLab : xl + u * .5, y = F.cy, room = right - x, val = q === 1 ? (showN && L === "sweet" ? `${N[i]}` : pctOf(E[k].v)) : ""; const fN = ft(.92), vF = fs * 1.12, gap = u * .5, stk = q && !G.wide && (q === "?" ? fs * 1.7 : txW(val, vF, "ui")) + gap + txW(nm, fN, "ui") > room, vw = stk ? 0 : q ? (q === "?" ? vF * 1.5 : txW(val, vF, "ui")) + gap : 0; let t = win ? `<rect x="${f1(x - u * .35)}" y="${f1(stk ? y - vF * 1.12 : y - fs * 1)}" width="${f1(Math.min(room + u * .3, vw + txW(nm, fN, "ui") + u * .9))}" height="${f1(stk ? vF * 1.12 + fN * 1.3 : fs * 2)}" rx="${f1(fs * .5)}" fill="#fef9c3" stroke="#eab308" stroke-width="2"/>` : ""; if(q === "?") t += askH(x + vF * .7, stk ? y - vF * .7 : y, vF); else if(q) t += words(x, stk ? y - vF * .12 : y + vF * .36, val, { fs:vF, a:"start", c:win ? "#854d0e" : COL.ink }); t += words(x + vw, stk ? y + fN * .98 : y + fN * .36, nm, { fs:fN, a:"start", c:win ? "#854d0e" : COL.muted, w:room - vw }); sp.push(rawS("lf" + k, t, { z:4, o:1 - lead })); });
  /* the total at the top, once it is known or being asked */
  const c = chance(s), tot = L === "sweet" ? `${Math.round(c.v * C)} of the ${C} win` : `${pctOf(c.v)} win${s.small ? " the big prize" : ""}`; if(vis.win === 1) sp.push(rawS("tot", words(W / 2, u * 1.5, o.what ? `If the first one goes back: ${pctOf(c.v)} win` : tot, { fs:ft(1.2), c:"#854d0e", plate:"#fef9c3", edge:"#eab308" }), { z:5 })); else if(vis.win === "?") sp.push(rawS("tot", words(W / 2, u * 1.5, L === "sweet" ? "How many win?" : "At least one green: ?", { fs:ft(1.12), c:COL.unk, plate:"#fdf2f8", edge:"#f9a8d4" }), { z:5 }));
  return sp;
}
const askH = (x, y, fs) => `<rect x="${f1(x - fs * .7)}" y="${f1(y - fs * .78)}" width="${f1(fs * 1.4)}" height="${f1(fs * 1.56)}" rx="${f1(fs * .4)}" fill="#fdf2f8" stroke="${COL.unk}" stroke-width="2.4"/>` + words(x, y + fs * .37, "?", { fs:fs * 1.1, c:COL.unk });
const KEPT = new Map(); function kept(s, n){ const key = JSON.stringify([s.kind, s.p, s.g, s.w, s.a, s.b]) + n; let a = KEPT.get(key); if(!a){ a = shuffle([...Array(n).keys()]); KEPT.clear(); KEPT.set(key, a); } return a; }
/* three spins: only the people with no win yet go on */
function leftPic(D, ph, sp){
  const s = D.s, W = G.W, H = G.H, u = G.u, E = ends(s), r = rawOf(s).p1, q = noOf(r), fs = ft(1), n = 3, x0 = u * 1, y0 = H * .72, w = (W - u * (G.wide ? 13 : 9.5)) / n, pw = u * 3, P = [...Array(n + 1).keys()].map(i => ({ x:x0 + i * w + (i ? 0 : 0), cy:y0, w:pw, h:u * 1.9 }));
  for(let i = 0; i < n; i++){ const a = P[i], b = P[i + 1], up = { x:b.x + u * .2, cy:H * .3 }; branchS(sp, "m" + i, a, b, 1, { c:COL.soft, sw:3 }); branchS(sp, "g" + i, a, up, 1, { c:GRN, sw:4 }); const m = midB(a, b), g = midB(a, up, .52); sp.push(rawS("mt" + i, fracH(m[0], m[1], q[0], q[1], fs * .92, COL.muted), { z:4 }), rawS("gt" + i, fracH(g[0], g[1], r[0], r[1], fs * .92, GRD), { z:4 })); const last = i === n - 1; sp.push(rawS("u" + i, words(up.x + (last ? 0 : 0), up.cy - u * .5, ph >= 2 ? pctOf(r[0] / r[1] * Math.pow(q[0] / q[1], i)) + " win" : "win", { fs:ft(1), c:"#854d0e", plate:"#fef9c3", edge:"#eab308", a:"middle" }), { z:4 })); }
  P.forEach((p, i) => { if(i < n) sp.push(rawS("nd" + i, `<rect x="${f1(p.x)}" y="${f1(p.cy - p.h / 2)}" width="${f1(p.w)}" height="${f1(p.h)}" rx="${f1(p.h * .34)}" fill="#f8fafc" stroke="${COL.muted}" stroke-width="2"/>` + words(p.x + p.w / 2, p.cy + fs * .34, i ? "white" : "start", { fs:fs * .86, c:COL.muted, w:p.w * .86 }), { z:3 })); else sp.push(rawS("end", (ph ? words(p.x, p.cy + fs * .4, pctOf(E.none.v), { fs:fs * 1.15, a:"start" }) : askH(p.x + fs * .7, p.cy, fs * 1.15)) + words(p.x, p.cy + fs * 2.1, "no green", { fs:ft(.92), a:"start", c:COL.muted }), { z:3 })); });
  sp.push(rawS("hd", [1, 2, 3].map(i => words(x0 + pw + (i - .5) * w - pw * .3, H - u * 1.2, "spin " + i, { fs:ft(.9), c:COL.muted })).join(""), { z:3 }));
  sp.push(rawS("tot", ph >= 2 ? words(W / 2, u * 1.7, `At least one green: ${pctOf(E.any.v)} win`, { fs:ft(1.2), c:"#854d0e", plate:"#fef9c3", edge:"#eab308" }) : ph === 1 ? words(W / 2, u * 1.7, "At least one green: ?", { fs:ft(1.15), c:COL.unk, plate:"#fdf2f8", edge:"#f9a8d4" }) : words(W / 2, u * 1.7, "Who is left?", { fs:ft(1.15), c:COL.line }), { z:5 })); return sp;
}
/* before the picture is asked for (Spicy): the facts only */
function factsPic(D){ V.hits = []; return stallS(D, { build:true, facts:true, free:D.free }).sp; }

/* ---------------- what a go costs ----------------
   100 goes along the bottom, dollars up the side: the prizes stand on the goes that won. t from 0 to 1 levels them out over every go. */
function costPic(D, t, o){
  o = o || {}; const s = D.s, W = G.W, H = G.H, u = G.u, c = chance(s).v, k = s.small ? chanceOne(s).v : 0, w = goCost(s), sp = [rawS("w", `<rect width="${W}" height="${H}" fill="#fff"/>`, { z:-9 })], hidden = o.hide;
  const x0 = u * (G.wide ? 5.4 : 4.4), x1 = W - u * 1.4, y0 = H - u * 3.6, top = u * 3.4, mx = s.prize * 1.06, Y = v => y0 - v / mx * (y0 - top), X = p => lerp(x0, x1, p), f = ease(t) * w, sm = Math.max(s.small || 0, f), h = Math.max(w, (w - k * sm - (1 - c - k) * f) / c);
  let g = `<rect x="${f1(x0)}" y="${f1(Y(h))}" width="${f1(X(c) - x0)}" height="${f1(y0 - Y(h))}" fill="#fdba74" stroke="${ORD}" stroke-width="2"/>`; if(k) g += `<rect x="${f1(X(c))}" y="${f1(Y(sm))}" width="${f1(X(c + k) - X(c))}" height="${f1(y0 - Y(sm))}" fill="#fed7aa" stroke="${ORD}" stroke-width="2"/>`; if(f > 0) g += `<rect x="${f1(X(c + k))}" y="${f1(Y(f))}" width="${f1(x1 - X(c + k))}" height="${f1(y0 - Y(f))}" fill="#fdba74"/>`;
  g += `<path d="M${f1(x0)} ${f1(top - u * .6)}V${f1(y0)}H${f1(x1)}" fill="none" stroke="${COL.line}" stroke-width="2.6"/>`; if(t >= 1) g += `<rect x="${f1(x0)}" y="${f1(Y(w))}" width="${f1(x1 - x0)}" height="${f1(y0 - Y(w))}" fill="#fdba74" stroke="${ORD}" stroke-width="2"/>`;
  sp.push(rawS("g", g)); const fs = ft(1), cw = X(c) - x0, big = isWhole(c * 100) ? vs(c * 100) : "about " + Math.round(c * 100);
  sp.push(rawS("ax", words((x0 + x1) / 2, H - u * .8, "100 goes", { fs, c:COL.line }) + `<path d="M${f1(x0)} ${f1(y0 + u * .55)}v${f1(u * .5)}H${f1(x1)}v${f1(-u * .5)}" fill="none" stroke="${COL.soft}" stroke-width="2"/>` + words(x0 - u * .5, Y(s.prize) + fs * .35, o.ask ? "?" : M(s.prize), { fs, a:"end", c:o.ask ? COL.unk : ORD }) + `<path d="M${f1(x0 - u * .3)} ${f1(Y(s.prize))}H${f1(x0)}" stroke="${ORD}" stroke-width="2"/>`, { z:3 }));
  if(t < .02){ const lb = `${big} ${s.small ? "big " : ""}prizes`; sp.push(rawS("l1", words(cw > txW(lb, fs, "ui") + u ? x0 + cw / 2 : X(c) + u * .6, Y(s.prize) + u * 1.6, lb, { fs, a:cw > txW(lb, fs, "ui") + u ? "middle" : "start", c:ORD }), { z:3 })); if(k) sp.push(rawS("l2", words(X(c + k / 2), Y(s.small) - u * .5, `${vs(k * 100, 1)} small prizes, ${M(s.small)} each`, { fs:ft(.95), c:ORD, w:x1 - X(c) }), { z:3 })); }
  if(!hidden && t > .5) sp.push(rawS("lv", `<path d="M${f1(x0)} ${f1(Y(w))}H${f1(x1)}" stroke="${ORD}" stroke-width="4"/>` + words((x0 + x1) / 2, Y(w) - u * .7, `Shared over all the goes: ${M(w)} each`, { fs:ft(1.12), c:ORD, w:x1 - x0, plate:"#fff7ed", edge:"#fdba74" }), { z:4, o:seg(t, .5, 1) }));
  sp.push(rawS("tt", words(W / 2, u * 1.5, t < .02 ? "Where the prize money goes" : "The same money, shared evenly", { fs:ft(1.05), c:COL.line }), { z:3 })); return sp;
}

/* ---------------- the price: one go, cut into prizes and what is left ---------------- */
function pricePic(D, price, o){
  o = o || {}; const s = D.s, W = G.W, H = G.H, u = G.u, gy = H * .88, sp = fairS(gy, D.d), w = goCost(s), sw = Math.min(W * (G.wide ? .4 : .44), H * .78), sh = Math.min(H * .7, sw * .95), sx = W * (G.wide ? .06 : .02), sy = gy - sh;
  sp.push(rawS("st", stallH(sx, sy, sw, sh, AWN[D.d], PALE[D.d]), { z:1 })); const bx = sx + sw * .24, bw = sw * .52, by = sy + sh * .38, bh = sh * .28; sp.push(rawS("sg", `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" rx="8" fill="#fff" stroke="${COL.line}" stroke-width="3"/>` + words(bx + bw / 2, by + bh * .63, M(price), { fs:bh * .62, w:bw * .86 }) + words(bx + bw / 2, by + bh * .9, "a go", { fs:Math.max(10.5, bh * .19), c:COL.muted }) + giftH(sx + sw * .5, sy + sh * .84, sh * .17) + "", { z:2 }));
  const x = W * (G.wide ? .62 : .58), cw = Math.min(W * .16, u * 6), y1 = gy - u * .2, topY = u * 4.2, mx = Math.max(topPrice(s) > 14 ? Math.min(topPrice(s), Math.max(w + 7, price)) : topPrice(s), price), k = (y1 - topY) / mx, Yv = v => y1 - v * k, fs = ft(1); let g = "", cover = price >= w;
  g += `<rect x="${f1(x)}" y="${f1(Yv(Math.min(price, w)))}" width="${f1(cw)}" height="${f1(Math.min(price, w) * k)}" fill="#fdba74" stroke="${ORD}" stroke-width="2.4"/>`; if(cover && price - w > .004) g += `<rect x="${f1(x)}" y="${f1(Yv(price))}" width="${f1(cw)}" height="${f1((price - w) * k)}" fill="#86efac" stroke="${GRD}" stroke-width="2.4"/>`; if(!cover) g += `<rect x="${f1(x)}" y="${f1(Yv(w))}" width="${f1(cw)}" height="${f1((w - price) * k)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
  g += `<path d="M${f1(x - u * .7)} ${f1(y1)}H${f1(x + cw + u * .7)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const lx = x + cw + u * .6, rm = W - lx - u * .3;
  g += words(lx, clamp(Yv(Math.min(price, w) / 2) + fs * .35, topY, y1 - fs * .2), M(w) + " prizes", { fs, a:"start", c:ORD, w:rm }); const yl = cover ? (Yv(price) + Yv(w)) / 2 : (Yv(w) + Yv(price)) / 2; g += words(lx, Math.min(yl + fs * .35, Yv(Math.min(price, w) / 2) - fs * 1), o.hide && cover ? "? left" : cover ? M(price - w) + " left" : M(w - price) + " short", { fs, a:"start", c:o.hide && cover ? COL.unk : cover ? GRD : COL.red, w:rm });
  g += words(x + cw / 2, Yv(Math.max(price, w)) - u * .6, "One go: " + M(price), { fs:ft(1.05), plate:true }); sp.push(rawS("bar", g, { z:3 })); return sp;
}

/* ---------------- the day ----------------  i: how many people have come so far (a decimal while one is walking) */
function dayPic(D, i){
  const s = D.s, day = D.today, L = V.log || [], W = G.W, H = G.H, u = G.u, gH = H * .44, gy = H * .9, sp = fairS(gy, D.d); const price = D.price, n = Math.min(PASS, Math.floor(i));
  /* the graph of the money so far */
  const run = [0]; L.forEach(g => run.push(run[run.length - 1] + (g ? price - (g.win ? s.prize : g.small ? s.small : 0) : 0))); const lo = Math.min(0, ...run), hi = Math.max(price * 4, ...run) * 1.14, x0 = Math.max(u * 4.2, txW(M(hi / 1.14), ft(.86), "ui") * 1.06 + u * 1.2), x1 = W - u * 1, yT = u * 1.5, yB = gH - u * 1.2, Y = v => yB - (v - lo) / (hi - lo) * (yB - yT), X = k => lerp(x0, x1, k / PASS);
  let g = `<rect x="${f1(u * .4)}" y="${f1(u * .4)}" width="${f1(W - u * .8)}" height="${f1(gH - u * .1)}" rx="12" fill="#fff" fill-opacity=".94" stroke="#e2e8f0"/><path d="M${f1(x0)} ${f1(yT)}V${f1(yB)}" stroke="${COL.soft}" stroke-width="2"/><path d="M${f1(x0)} ${f1(Y(0))}H${f1(x1)}" stroke="${COL.line}" stroke-width="2.2"/>`, d = `M${f1(X(0))} ${f1(Y(0))}`; for(let k = 1; k <= n; k++) d += `H${f1(X(k))}V${f1(Y(run[k]))}`; const v = run[n]; g += `<path d="${d}" fill="none" stroke="${v < 0 ? COL.red : GRD}" stroke-width="3" stroke-linejoin="round"/><circle cx="${f1(X(n))}" cy="${f1(Y(v))}" r="${f1(u * .32)}" fill="${v < 0 ? COL.red : GRD}"/>`;
  g += words(x0 - u * .4, Y(0) + ft(.86) * .35, "$0", { fs:ft(.86), a:"end", c:COL.muted }) + words(x0 - u * .4, Y(hi / 1.14) + ft(.86) * .35, M(hi / 1.14), { fs:ft(.86), a:"end", c:COL.muted }) + words(x1, yB + u * .2 + (lo < 0 ? -u * .2 : u * .75), "", {}) + words(clamp(X(n), x0 + txW(M(v), ft(1.1), "ui") + 3, x1), Math.max(u * 1.6, Y(Math.max(...run.slice(Math.max(0, n - 9), n + 1))) - u * .6), M(v), { fs:ft(1.1), a:"end", c:v < 0 ? COL.red : GRD }) + words((x0 + x1) / 2, gH - u * .15, "money left after prizes, person by person", { fs:ft(.8), c:COL.muted, w:x1 - x0 }); sp.push(rawS("gr", g, { z:0 }));
  /* the stall and the people */
  const sh = (gy - gH) * .96, sw = Math.min(sh * 1.35, W * .36), sx = W * .6 - sw / 2, sy = gy - sh; sp.push(rawS("st", stallH(sx, sy, sw, sh, AWN[D.d], PALE[D.d]) + `<rect x="${f1(sx + sw * .3)}" y="${f1(sy + sh * .4)}" width="${f1(sw * .4)}" height="${f1(sh * .22)}" rx="5" fill="#fff" stroke="${COL.line}" stroke-width="2"/>` + words(sx + sw / 2, sy + sh * .57, M(price), { fs:sh * .15, w:sw * .34 }), { z:1 }));
  const ph = Math.min((gy - gH) * .42, u * 5.2), py = gy + u * .3 - ph * .5; let P = "", T = "";
  for(let k = Math.max(0, n - 7); k < Math.min(PASS, n + 7); k++){ const a = i - k, go = L[k]; const X2 = q => q < 0 ? sx - u * 1.2 + q * ph * .8 : sx - u * 1.2 + (go ? 0 : q) * (W - sx + ph * 2); if(a > 5) continue; let x, y = py, lk = [["#94a3b8", "#475569"], ["#94a3b8", "#475569"]]; if(a < 0){ x = sx - u * 1.4 + a * ph * .72; } else if(!go){ x = sx - u * 1.4 + a * W * .32; y = py + ph * .16; if(a < 1.1) T += words(x, y - ph * .68, "Too dear", { fs:ft(.86), c:COL.red, plate:true, edge:"#fecaca" }); } else { x = sx - u * 1.4 + Math.min(1, a) * (sw * .5) + Math.max(0, a - 1) * W * .3; if(a > .5) lk = lookGo(s, go.r).slice(0, 2); if(a > .5 && go.win){ y -= Math.abs(Math.sin(a * 5)) * ph * .16; T += giftH(x + ph * .3, y - ph * .55, ph * .34); } else if(a > .5 && go.small) T += giftH(x + ph * .3, y - ph * .5, ph * .22, "#38bdf8"); } if(x > W + ph) continue; P += figH(x, y, ph, lk); }
  sp.push(rawS("pp", P, { z:4 }), rawS("tt", T, { z:5 })); return sp;
}

/* ---------------- 1,000 days like this ---------------- */
function daysPic(D, o){
  o = o || {}; const W = G.W, H = G.H, u = G.u, m = D.many, today = D.today.profit, t = o.t == null ? 1 : o.t, sp = [rawS("w", `<rect width="${W}" height="${H}" fill="#fff"/>`, { z:-9 })], P = m.P, a = Math.min(today, ...P), b = Math.max(today, ...P), bin = niceB((b - a) / (G.wide ? 20 : 15)), lo = Math.floor(a / bin) * bin, n = Math.max(1, Math.floor((b - lo) / bin) + 1), K = Array(n).fill(0), N = Math.round(P.length * t); for(let i = 0; i < N; i++) K[Math.floor((P[i] - lo) / bin + 1e-9)]++; const all = Array(n).fill(0); P.forEach(x => all[Math.floor((x - lo) / bin + 1e-9)]++);
  const x0 = u * 1.2, x1 = W - u * 1.2, y0 = H - u * 3.6, top = u * 7.2, X = v => lerp(x0, x1, (v - lo) / (n * bin)), k = (y0 - top) / Math.max(...all); let g = "";
  if(o.band !== false) g += `<rect x="${f1(X(m.lo))}" y="${f1(top - u * .4)}" width="${f1(X(m.hi) - X(m.lo))}" height="${f1(y0 - top + u * .4)}" fill="#eff6ff"/><path d="M${f1(X(m.lo))} ${f1(top - u * .4)}V${f1(y0)}M${f1(X(m.hi))} ${f1(top - u * .4)}V${f1(y0)}" stroke="#93c5fd" stroke-width="2" stroke-dasharray="6 5"/>` + (() => { const h = "8 days in 10 land here", w = txW(h, ft(.92), "ui") / 2 + u * .8; return words(clamp((X(m.lo) + X(m.hi)) / 2, w, W - w), top - u * .9, h, { fs:ft(.92), c:COL.start, plate:true }); })();
  K.forEach((c, i) => { if(!c) return; const v = lo + i * bin, neg = v + bin <= 1e-9; g += `<rect x="${f1(X(v) + 1)}" y="${f1(y0 - c * k)}" width="${f1(Math.max(1.5, X(v + bin) - X(v) - 2))}" height="${f1(c * k)}" fill="${neg ? "#f87171" : "#60a5fa"}"/>`; });
  g += `<path d="M${f1(x0)} ${f1(y0)}H${f1(x1)}" stroke="${COL.line}" stroke-width="2.4"/>`; const tk = niceB((n * bin) / (G.wide ? 7 : 4)); for(let v = Math.ceil(lo / tk) * tk; v <= lo + n * bin + 1e-9; v += tk) g += `<path d="M${f1(X(v))} ${f1(y0)}v${f1(u * .4)}" stroke="${COL.line}" stroke-width="2"/>` + words(clamp(X(v), txW(M(v), ft(.86), "ui") / 2 + 3, W - txW(M(v), ft(.86), "ui") / 2 - 3), y0 + u * 1.5, M(v), { fs:ft(.86), c:COL.line });
  g += words(W / 2, H - u * .6, "left for the school in one day", { fs:ft(.88), c:COL.muted }); sp.push(rawS("g", g));
  if(t >= 1){ const xa = X(m.avg), xt = X(today), fs = ft(1), la = "Average " + M(Math.round(m.avg)), lt = "Today " + M(today); sp.push(rawS("av", `<path d="M${f1(xa)} ${f1(top - u * .3)}V${f1(y0)}" stroke="${GRD}" stroke-width="3"/>` + words(clamp(xa, txW(la, fs, "ui") / 2 + u, W - txW(la, fs, "ui") / 2 - u), u * 3.5, la, { fs, c:GRD, plate:"#f0fdf4", edge:"#86efac" }), { z:3 })); if(o.today !== false) sp.push(rawS("td", `<path d="M${f1(xt)} ${f1(top - u * .3)}V${f1(y0)}" stroke="${COL.unk}" stroke-width="3" stroke-dasharray="7 4"/><path d="M${f1(xt - u * .5)} ${f1(y0 + u * .05)}h${f1(u)}l${f1(-u * .5)} ${f1(-u * .8)}z" fill="${COL.unk}"/>` + words(clamp(xt, txW(lt, fs, "ui") / 2 + u, W - txW(lt, fs, "ui") / 2 - u), u * 1.6, lt, { fs, c:COL.unk, plate:"#fdf2f8", edge:"#f9a8d4" }), { z:3 })); } else sp.push(rawS("c", words(W / 2, u * 2, `Day ${N.toLocaleString("en-AU")}`, { fs:ft(1.15), c:COL.line }), { z:3 }));
  return sp;
}
const niceB = x => { const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return Math.max(1, (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p); };
/* ---------------- prices compared: people who play across, what each go leaves up, so the area is the money ---------------- */
function triesPic(D, L, o){
  o = o || {}; const W = G.W, H = G.H, u = G.u, sp = [rawS("w", `<rect width="${W}" height="${H}" fill="#fff"/>`, { z:-9 })], A = L.slice().sort((a, b) => a.price - b.price), n = Math.max(3, A.length), gap = u * (n > 3 ? .8 : 1.4), x0 = u * .8, top = u * 5.2, y0 = H - u * 4.4, cw = (W - 2 * x0 - gap * (n - 1)) / n, mx = Math.max(...A.map(t => t.left), 1), k = (y0 - top) / mx, off = (W - (A.length * cw + (A.length - 1) * gap)) / 2, best = Math.max(...A.map(t => t.avg)); let g = "";
  A.forEach((t, i) => { const x = off + i * (cw + gap), w = t.play / 100 * cw, h = Math.max(0, t.left) * k, on = o.pick === t.price, big = t.avg >= best - 1e-9, fs = ft(1), m = x + cw / 2, tg = t.best ? "best price" : on ? "your price" : "";
    g += `<rect x="${f1(x)}" y="${f1(top)}" width="${f1(cw)}" height="${f1(y0 - top)}" fill="${on ? "#f0fdf4" : "#f8fafc"}" stroke="${on ? GRD : t.best ? "#ca8a04" : "#e2e8f0"}" stroke-width="${on || t.best ? 3 : 1.6}"${t.best && !on ? ` stroke-dasharray="8 5"` : ""}/><rect x="${f1(x)}" y="${f1(y0 - h)}" width="${f1(w)}" height="${f1(h)}" fill="${big && A.length > 1 ? "#86efac" : "#bbf7d0"}" stroke="${GRD}" stroke-width="2.4"/>`;
    g += words(m, u * 1.5, tg, { fs:ft(.85), w:cw, c:t.best ? "#a16207" : GRD }) + words(m, u * 2.95, M(t.price) + " a go", { fs:ft(1.12), w:cw }) + words(m, u * 4.45, M(Math.round(t.avg)) + " a day", { fs, c:GRD, w:cw }) + words(m, y0 + u * 1.5, `${Math.round(t.play)} people play`, { fs:ft(.92), c:COL.line, w:cw }) + words(m, y0 + u * 3, `${M(t.left)} left from each`, { fs:ft(.92), c:COL.line, w:cw }); });
  sp.push(rawS("g", g)); return sp;
}
