/* =====================================================================
   WHAT THE RATES PAPERS SHARE — amounts and rates as they are written, a
   line with amounts above and below it, two packets with their prices, a
   distance–time graph, a graph to draw by dragging its points, and a form
   that asks for something else when its first choice changes. The amounts
   and the stories are the teaching tools': Can You Stack Them? (CY) and Is
   It Worth It? (IW).
   ===================================================================== */
/* Is It Worth It? knows a few more things that are counted (pizzas, turns, yen) */
const RX = IW || CY, { A_, AH, rS, unW, sgU, cntR, okA } = RX;
const cyQ = (q, o) => mqR("cy", q, Object.assign({ same:false }, o)), iwQ = (q, o) => mqR("iw", q, Object.assign({ same:false }, o));
/* the rate that is typed: 80 km/h, $3.50/kg */
const rF = (ans, a, b, L, o) => { const w = cntR(b) ? `per\u00a0${sgU(b)}` : null; return a === "$" ? Fr_(ans, L, Object.assign({ unit:w || `/${b}`, pre:"$" }, o || {})) : Fr_(ans, L, Object.assign({ unit:w ? `${a} ${w}` : `${a}/${b}` }, o || {})); };
const rRow = (lab, ans, a, b, L) => rowF(lab, rF(ans, a, b, L), a === "$" ? { pre:() => "$" } : {});
/* an amount that is typed after its $ */
const nA = (o, ans, u, L) => NUMQ(o, [Fa(ans, u, L)], u === "$" ? "$@0@" : "@0@"), nR = (o, ans, a, b, L) => NUMQ(o, [rF(ans, a, b, L)], a === "$" ? "$@0@" : "@0@");
const goR = (v, u) => cntR(u) && v !== 1 ? "go with" : "goes with", eqD = (t, v, dp) => near(v, r6(Math.round(v * 10 ** (dp || 2)) / 10 ** (dp || 2))) ? "=" : "≈", isC = v => isInt(r6(v * 100)), lowT = z => z.charAt(0).toLowerCase() + z.slice(1), pick2 = L => shuffle(L).slice(0, 2);
/* 135 min → 2 h 15 min */
const hmA = m => { const h = Math.floor(r6(m / 60)), r = r6(m - 60 * h); return nbH(h && r ? `${h}\u00a0h ${vs(r)}\u00a0min` : h ? `${h}\u00a0h` : `${vs(r)}\u00a0min`); };
/* times such as 1.5 h, said the way people say them */
const hW = h => isInt(h) ? AH(h, "h") : hmA(r6(h * 60)), kmHr = v => rS(v, "km", "h");
/* a line with its numbers above and below: M = [[where, above, below]…], names as short as they can be */
const lineR = (M, n, u) => dlineQ(M, { n:[u ? `${n[0]} (${u[0]})` : n[0], u ? `${n[1]} (${u[1]})` : n[1]], x0:u ? 128 : 0, aria:`A double number line: ${n[0]} above, ${n[1]} below` });
/* a ratio table with two rows: names and cells. A letter in a cell is something to find */
/* the row says what is counted (Tickets), so a cell says 3, not 3 tickets; a measurement keeps its unit */
const tabU = t => String(t).replace(/^(<span class="n[bw]">)?([\d.\u202f]+)[\s\u00a0]+[a-z]{4,}(<\/span>)?$/, "$2");
const tab2 = (n, C) => tabH(null, [0, 1].map(i => [n[i]].concat(C.map(c => /^[A-C]$/.test(c[i]) ? `<b class="qmL">${c[i]}</b>` : tabU(c[i])))), "rtT r2");

/* ---------- two packets with their prices ----------
   P = [{ n name, pk "bag" | "box" | "bottle" | "jar", s size, c price, x a line under the price }…] */
function packsQ(P, row){
  /* in a row: a small packet, with its size and its price beside it */
  if(row){ const C_ = [CB.b, CB.d], W1 = 208; let s = ""; P.forEach((p, i) => { const C = C_[i], x = 8 + i * (W1 + 14), S = `fill="${C.f}" stroke="${C.c}" stroke-width="2.4" stroke-linejoin="round"`, cx = x + 28, L = String(p.s).split("|"), z = Math.min(20, ...L.map(t => 132 / chW(t, 1)));
      s += p.pk === "bottle" ? `<path d="M${cx - 7} 8h14v11q0 5 9 9q5 3 5 9v33q0 5 -5 5h-32q-5 0 -5 -5v-33q0 -6 5 -9q9 -4 9 -9z" ${S}/>` : p.pk === "jar" ? `<rect x="${cx - 20}" y="10" width="40" height="10" rx="3" ${S}/><rect x="${cx - 24}" y="20" width="48" height="55" rx="8" ${S}/>` : p.pk === "bag" ? `<path d="M${cx - 25} 10l5 5l5 -5l5 5l5 -5l5 5l5 -5l5 5l5 -5l5 5l5 -5l3 60q0 5 -5 5h-46q-5 0 -5 -5z" ${S}/>` : `<rect x="${cx - 25}" y="10" width="50" height="65" rx="5" ${S}/><path d="M${cx - 25} 24h50" stroke="${C.c}" stroke-width="1.8" fill="none"/>`;
      s += txG(cx, 56, p.n.slice(-1), 22, C.i, "middle", "ui") + L.map((t, k) => txG(x + 66, 27 + k * 17, t, k ? Math.min(z, 15) : z, C.i, "start")).join(""); const pw = Math.max(66, chW(p.c, 19) + 18), y = L.length > 1 ? 52 : 40; s += `<rect x="${x + 64}" y="${y}" width="${f1n(pw)}" height="29" rx="7" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.6"/>` + txG(x + 64 + pw / 2, y + 21, p.c, 19, "#0f172a"); if(p.x) s += txG(x + 64, y + 45, p.x, 14, COLR.mut, "start", "ui"); });
    return svgQ(2 * W1 + 30, P.some(p => p.x) ? 94 : 84, s, "pkR", P.map(p => `${p.n}: ${String(p.s).replace("|", " ")} for ${p.c}${p.x ? `, ${p.x.toLowerCase()}` : ""}`).join(". ")); }
  const w = 150, g = 26, H0 = 118; let s = "", x = 8; const C_ = [CB.b, CB.d]; const sub = P.some(p => p.x);
  P.forEach((p, i) => { const C = C_[i], cx = x + w / 2, y = 34, S = `fill="${C.f}" stroke="${C.c}" stroke-width="2.6" stroke-linejoin="round"`;
    s += txG(cx, 20, p.n, 18, C.i, "middle", "ui");
    s += p.pk === "bottle" ? `<path d="M${cx - 12} ${y}h24v18q0 8 16 14q8 4 8 14v${H0 - 56}q0 8 -8 8h-56q-8 0 -8 -8v-${H0 - 56}q0 -10 8 -14q16 -6 16 -14z" ${S}/>` : p.pk === "jar" ? `<rect x="${cx - 34}" y="${y + 4}" width="68" height="16" rx="5" ${S}/><path d="M${cx - 38} ${y + 20}h76q8 4 8 12v${H0 - 42}q0 10 -10 10h-72q-10 0 -10 -10v-${H0 - 42}q0 -8 8 -12z" ${S}/>` : p.pk === "bag" ? `<path d="M${cx - 44} ${y + 4}l8 8l8 -8l9 8l9 -8l10 8l10 -8l9 8l9 -8l8 8l8 -8l6 ${H0 - 8}q0 6 -6 6h-88q-6 0 -6 -6z" ${S}/>` : `<rect x="${cx - 48}" y="${y + 4}" width="96" height="${H0 - 4}" rx="7" ${S}/><path d="M${cx - 48} ${y + 24}h96" stroke="${C.c}" stroke-width="1.8" fill="none"/>`;
    const L = String(p.s).split("|"), wid = { bottle:62, jar:82, bag:84, box:86 }[p.pk], z = Math.min(L.length > 1 ? 16 : 20, ...L.map(t => wid / chW(t, 1))), y0 = y + H0 * .62; L.forEach((t, k) => { s += txG(cx, y0 + (k - (L.length - 1) / 2) * 19 + 6, t, z, C.i, "middle"); });
    const pt = y + H0 + 12, pw = Math.max(74, chW(p.c, 21) + 22); s += `<rect x="${f1n(cx - pw / 2)}" y="${pt}" width="${f1n(pw)}" height="34" rx="8" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.8"/>` + txG(cx, pt + 24, p.c, 21, "#0f172a"); if(p.x) s += txG(cx, pt + 54, p.x, 14.5, COLR.mut, "middle", "ui"); x += w + g; });
  return svgQ(x - g + 8, 34 + H0 + 12 + 34 + (sub ? 26 : 8), s, "pkP", P.map(p => `${p.n}: ${String(p.s).replace("|", " ")} for ${p.c}`).join(". "));
}

/* ---------- distance–time graphs ----------
   P = [[speed, hours]…] (a speed of 0 is a stop, less than 0 is coming back) → D = [[time, distance]…]
   o: { d0 where it starts, lab letters on the parts, X, Y where the scales end, xg, yg one square, xe, ye how often a number is written, c colour, more:[{ D, c, h }] other people, bare no numbers } */
const dPts = (P, d0, t0) => { const D = [[t0 || 0, d0 || 0]]; P.forEach(([v, h]) => { const z = D[D.length - 1]; D.push([r6(z[0] + h), r6(z[1] + v * h)]); }); return D; };
PARSE_MSG.pad = "Drag the points first.";
const DTC = { a:"#0d9488", b:"#6d28d9" };
function dtScale(Ds, o){
  o = o || {}; const T = Math.max(...Ds.flat().map(z => z[0])), Y = Math.max(...Ds.flat().map(z => z[1])), flat = o.lab && Ds[0].some((p, i) => i && p[1] === Y && Ds[0][i - 1][1] === Y), xg = o.xg || (Ds.flat().some(z => !isInt(z[0])) || T <= 4 ? .5 : 1), X = o.X || Math.max(Math.ceil(T - 1e-9), 2), all = Ds.flat().map(z => z[1]), st = o.yg || [1, 2, 5, 10, 20, 25, 50].find(s => Y / s <= 10 && all.every(v => isInt(r6(v / s)))) || [1, 2, 5, 10, 20, 25, 50].find(s => Y / s <= 10) || 50;
  return { X, xg, xe:o.xe || Math.round(1 / xg), yg:st, ye:o.ye || (Y / st > 6 ? 2 : 1), Y:o.Y || (Math.ceil(Y / st - 1e-9) + (flat ? 1 : 0)) * st };
}
function dtPlane(Ds, o){
  o = o || {}; const z = dtScale(Ds, o), nx = z.X / z.xg, ny = z.Y / z.yg, W = o.W || 360, H = o.H || 220, sq = W / nx, sqy = H / ny;
  return Object.assign({ win:[0, z.X, 0, z.Y], xg:z.xg, yg:z.yg, xe:z.xe, ye:z.ye, sq, sqy, fs:14, xt:o.bare ? "Time" : "Time (h)", yt:o.bare ? "Distance from home" : o.yt || "Distance (km)", cls:"dtS" }, o.bare ? { xf:() => "", yf:() => "" } : {}, { aria:o.aria || "A distance–time graph" });
}
const plG2 = (g, D, c, o) => { o = o || {}; return `<polyline points="${D.map(p => f1n(g.X(p[0])) + "," + f1n(g.Y(p[1]))).join(" ")}" fill="none" stroke="${c}" stroke-width="${o.sw || 3.6}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.dots === false ? "" : D.map(p => `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="${o.r || 5}" fill="${c}" stroke="#fff" stroke-width="1.6"/>`).join("")); };
function dtG(P, o){       // a letter for each part: o.lab
  o = o || {}; const D = Array.isArray(P[0]) && o.pts ? P : dPts(P, o.d0), Ds = [D].concat((o.more || []).map(z => z.D)), pl = dtPlane(Ds, o), g = planeGeo(pl); let h = "";
  (o.more || []).forEach(z => { h += plG2(g, z.D, z.c, { dots:o.dots !== false, dash:z.dash }); }); h += plG2(g, D, o.c || DTC.a, { dots:o.dots !== false });
  /* the letter of a part stands over its middle, on the side with more room */
  if(o.lab) D.slice(1).forEach((b, i) => { const a = D[i], up = b[1] >= a[1], flat = b[1] === a[1], x = g.X((a[0] + b[0]) / 2), y = g.Y((a[1] + b[1]) / 2); const rt = !flat && (!up || x - 30 < g.X(0)); h += txG(x + (flat ? 0 : rt ? 15 : -15), flat ? y - 12 : up && rt ? Math.min(y + 16, g.Y(0) - 7) : y - 6, "ABCDE"[i], 19, COLR.p, "middle", "halo ui"); });
  [{ D, c:o.c || DTC.a, h:o.h, at:o.at, a:o.a, dx:o.dx, dy:o.dy }].concat(o.more || []).forEach(z => { if(z.h){ const e = z.at || z.D[z.D.length - 1]; h += txG(clamp(g.X(e[0]) + (z.dx == null ? -8 : z.dx), 20, g.W - 6), clamp(g.Y(e[1]) + (z.dy == null ? -10 : z.dy), 16, g.H), z.h, 17, z.c, z.a || "end", "halo ui"); } });
  return planeSVG(pl, h);
}
/* a small one with no numbers, for a choice: P in a frame of 10 by 10 */
function miniG(P){
  const X = x => 26 + x * 17.6, Y = y => 122 - y * 9.4; let h = ""; for(let i = 1; i <= 5; i++) h += lnG(X(i * 2), Y(0), X(i * 2), Y(10), "#dbe3ee", 1); for(let i = 1; i <= 4; i++) h += lnG(X(0), Y(i * 2.5), X(10), Y(i * 2.5), "#dbe3ee", 1);
  h += `<path d="M26 14V122H212" fill="none" stroke="${COLR.line}" stroke-width="2"/><path d="M26 8l-4.5 9h9zM218 122l-9 -4.5v9z" fill="${COLR.line}"/>` + txG(44, 20, "Distance", 15.5, COLR.line, "start", "halo ui") + txG(114, 144, "Time", 15.5, COLR.line, "middle", "ui");
  return svgQ(222, 150, h + `<polyline points="${P.map(p => f1n(X(p[0])) + "," + f1n(Y(p[1]))).join(" ")}" fill="none" stroke="${DTC.a}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`, "dtS miG", "A small distance–time graph");
}
/* the words for a trip, a part at a time: [[words, speed, hours]…] → “rides 40 km in 2 h, stops for 1 h, and then rides 30 km in 1 h 30 min” */
const listTh = L => L.length < 2 ? L.join("") : L.length === 2 ? `${L[0]}, and then ${L[1]}` : `${L.slice(0, -1).join(", ")}, and then ${L[L.length - 1]}`;

/* ---------- a graph to draw: drag each point across to its time and up to its distance ----------
   o the question · D the right points (the first one stays) · z: { chk(points) → true or a message (when more than one graph is right), sx, sy the snaps, dt: { X, Y, xg, yg, … }, back:[{ D, c, h }] graphs that are there already, tell(points) } */
function DRAWQ(o, D, z){
  z = z || {}; const n = D.length - 1, pl = dtPlane([D].concat((z.back || []).map(b => b.D)), Object.assign({ W:372, H:232 }, z.dt || {})), [, X, , Y] = pl.win, sx = z.sx || pl.xg, sy = z.sy || pl.yg, st = { P:[D[0].slice()].concat(upTo(n).map(i => [r6(Math.round(X * (i + 1) / (n + 1) / sx) * sx), 0])) };
  for(let i = 1; i <= n; i++) if(st.P[i][0] <= st.P[i - 1][0]) st.P[i][0] = r6(st.P[i - 1][0] + sx);
  const nm = i => n === 1 ? "The end of the trip" : `Point ${i}`, hs = upTo(n).map(j => { const i = j + 1; return { name:nm(i), at:s => s.P[i], put:(s, x, y) => { const lo = s.P[i - 1][0] + sx, hi = i < n ? s.P[i + 1][0] - sx : X; if(lo > hi + 1e-9) return null; s.P[i] = [r6(clamp(Math.round(x / sx) * sx, lo, hi)), r6(clamp(Math.round(y / sy) * sy, 0, Y))]; return s; }, dir:"xy", c:DTC.b, step:[sx, sy], say:s => `${plainT(hW(s.P[i][0]))}, ${vs(s.P[i][1])} km` }; });
  const same = (a, b) => a.length === b.length && a.every((p, i) => near(p[0], b[i][0]) && near(p[1], b[i][1]));
  const it = PADQ(o, { plane:pl, lay:(z.back || []).map(b => g => plG2(g, b.D, b.c || COLR.soft, { dash:"8 6", dots:false, sw:3 }) + (b.h ? txG(g.X(b.D[b.D.length - 1][0]) - 8, g.Y(b.D[b.D.length - 1][1]) - 10, b.h, 16, COLR.mut, "end", "halo ui") : "")), st, hs, ans:{ P:D },
    draw:(s, g, how) => plG2(g, s.P, how === "ok" || how === "ans" ? COLR.ok : how === "bad" ? "#64748b" : DTC.a, { dash:how === "ans" ? null : how === "bad" ? "7 6" : null, dots:how === "ans" || how === "ok" }) + (how ? "" : `<circle cx="${f1n(g.X(s.P[0][0]))}" cy="${f1n(g.Y(s.P[0][1]))}" r="5.4" fill="${DTC.a}" stroke="#fff" stroke-width="1.6"/>`),
    tell:s => z.tell ? z.tell(s.P) : s.P.slice(1).map((p, i) => `<span class="nb">${n === 1 ? "" : `<i class="ptI">${i + 1}</i>`}${plainT(hW(p[0]))}, ${vs(p[1])} km</span>`).join(" &nbsp; "),
    chk:s => z.chk ? z.chk(s.P) : same(s.P, D) ? true : wrongD(s.P, D, z) }); it.sig = o.sig || JSON.stringify(D); it.steps[0].back1 = z.back ? z.back.map(b => ({ D:b.D, h:b.h, c:COLR.soft, dash:"8 6" })) : null; return it;
}
/* what is wrong with a drawing: the first part that isn't right */
function wrongD(P, D, z){
  const n = D.length - 1, nth = i => n === 1 ? "the trip" : `the ${["first", "second", "third", "fourth"][i - 1]} part`; if(P.slice(1).every(p => p[1] === 0)) return "Drag the points up to their distances as well as across.";
  for(let i = 1; i <= n; i++){ const p = P[i], d = D[i], a = P[i - 1], b = D[i - 1]; if(near(p[0], d[0]) && near(p[1], d[1])) continue; const mine = [r6(p[0] - a[0]), r6(p[1] - a[1])], want = [r6(d[0] - b[0]), r6(d[1] - b[1])];
    if(want[1] === 0 && mine[1] !== 0) return `In ${nth(i)} nobody moves, so the distance stays the same. Make it flat.`; if(want[1] < 0 && mine[1] >= 0) return `In ${nth(i)} the distance from the start gets smaller, so the line goes down.`;
    if(!near(mine[0], want[0])) return near(p[0], want[0]) && i > 1 ? `Point ${i} is at ${hW(p[0])}. But ${nth(i)} takes ${hW(want[0])} <b>more</b>, so it ends later.` : `Look at the time: ${nth(i)} should take ${hW(want[0])}, and yours takes ${hW(mine[0])}.`;
    return i > 1 && near(p[1], want[1]) && want[1] > 0 ? `Point ${i} is at ${AH(p[1], "km")}. But ${nth(i)} is ${AH(want[1], "km")} <b>more</b>.` : `Look at the distance at ${hW(d[0])}: yours is ${AH(p[1], "km")}.`; }
  return "";
}

/* ---------- a form whose other lines depend on its first choice ----------
   R0 the first row: every one of its choices is right. alt = { choice: rows } */
function ALTQ(o, R0, alt, def){ const it = FORMQ(o, [Object.assign({}, R0, { ans:null })]), s = it.steps[0]; s.alt = alt; s.def = def; it.calc = !!o.calc; return it; }
function swapAlt(it, s, v){ s.rows = [Object.assign({}, s.rows[0], { ans:v })].concat(s.alt[v]); s.fields = s.rows.map(r => r.field || null); s.vals = s.rows.map(() => ""); s.picks = { 0:v }; s.marks = null; if(it.mq){ it.mq = Object.assign({}, it.mq, { way:v }); picDirty = true; } }
