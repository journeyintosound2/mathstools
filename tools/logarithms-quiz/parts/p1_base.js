/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: writing with logarithms, rulers where every
   step multiplies, graphs on a grid, small ones to choose from, and the
   lines of a form. A number here is a whole number, a fraction as text
   ("1/8") or one of the kit's own fractions { n, d }, or a letter.
   ===================================================================== */
const TQ0 = WP || AT;
const { Q:QF, toQ, qv, sameQ, mulQ, negQ, powQ, rootQ, exLog, logV, decOf, EQ0, tH, sfT, bigW } = TQ0;
const divQF = (a, b) => mulQ(a, QF(b.d, b.n)), addQF = (a, b) => QF(a.n * b.d + b.n * a.d, a.d * b.d);
const isLt = v => typeof v === "string" && /^[a-z]$/.test(v), zq = v => isLt(v) ? v : toQ(typeof v === "string" ? v : v), near0 = (a, b) => Math.abs(a - b) < 1e-7, isWh = v => Math.abs(v - Math.round(v)) < 1e-9;
/* a number written out: 32, a fraction, or a decimal when the base is 10 */
const nH = (v, dec) => tH(zq(v), dec), qH = nH, dcB = b => !isLt(b) && decOf(zq(b));
const lgp = b => `<span class="lg">log</span><sub>${nH(b)}</sub>\u202f`;                                        // log₂ with nothing after it
const lg0 = (b, n) => { const z = zq(n); return lgp(b) + (typeof z !== "string" && z.n < 0 ? `(${nH(z)})` : nH(z, dcB(b))); }, lgr = (b, h) => lgp(b) + h, lgE = (b, n) => EQ0(lg0(b, n)), lgR = (b, h) => EQ0(lgr(b, h));
const pwb = b => { const z = zq(b); return typeof z !== "string" && (z.d > 1 || z.n < 0) ? `(${nH(z)})` : nH(z); }, sup = h => `<sup>${h}</sup>`, pw0 = (b, e) => pwb(b) + sup(nH(e)), pwE = (b, e) => EQ0(pw0(b, e));
const lgS = (b, n, e) => EQ0(`${lg0(b, n)} = ${nH(e)}`), pwS = (b, e, n) => EQ0(`${pw0(b, e)} = ${nH(n, dcB(b))}`), xS = v => EQ0(`${X_} = ${nH(v)}`), apx = (l, r) => EQ0(`${l} ≈ ${r}`);
const signN = (v, first) => first ? (v < 0 ? MINUS : "") : v < 0 ? ` ${MINUS} ` : " + ", brk = h => h.replace(/ ([+\u2212]) /g, " <wbr>$1 ");
const stpW = n => `${wordN(Math.abs(n))} step${Math.abs(n) === 1 ? "" : "s"}`, timesW = (b, n) => Array(n).fill(nH(b)).join("\u00a0× ");
const wn = n => vs(n), fxN = (v, d) => (v < 0 ? MINUS : "") + Math.abs(v).toFixed(d);
/* 1, 2, 4, 8: the numbers on the way */
const walkW = (b, e) => Array.from({ length:Math.abs(e) + 1 }, (_, i) => nH(powQ(zq(b), e < 0 ? -i : i), dcB(b))).join(", ");
const LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" };

/* ---------- a ruler where every step multiplies ----------
   { b base (10 with num:1: every number from 1 to 10) · lo, hi in steps · hop: jumps from 0 to here, hopT what each one says · steps: the count under it (true, or a list) · hide(v) a number that is a ? · hot(v) ringed · pin [{ v, t, c, dn }] · lens [{ a, z, t, c }] lengths under it · W, un words at the right } */
const RCOL = { n:"#1d4ed8", s:"#c2410c", b:"#6d28d9", q:"#db2777", t:"#0f766e", ink:"#334155", fill:"#fefce8", line:"#e3d8a3" };
const f1q = v => v.toFixed(1);
const nSV = (v, x, y, f, c, dec, o) => { const z = zq(v), t = (s, dy, k) => `<text x="${f1q(x)}" y="${f1q(y + dy)}" font-size="${(f * (k || 1)).toFixed(1)}" text-anchor="middle" fill="${c}"${o || ""}>${s}</text>`; if(typeof z === "string") return `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${c}" font-style="italic"${o || ""}>${z}</text>`; if(z.d === 1 || dec || z.dc) return t(plainT(nH(z, dec)), 0); const w = .62 * f * String(Math.max(z.n < 0 ? -z.n : z.n, z.d)).length * .78; return t((z.n < 0 ? MINUS : "") + Math.abs(z.n), -f * .42, .78) + `<path d="M${f1q(x - w * .62)} ${f1q(y - f * .3)}h${f1q(w * 1.24)}" stroke="${c}" stroke-width="1.3"/>` + t(z.d, f * .46, .78); };
function rulQ(o){
  const B = zq(o.b), dec = dcB(o.b) || o.num, W = o.W || 520, f = o.fs || 17, lo = o.lo, hi = o.hi, pad = o.pad == null ? 26 : o.pad, X = v => pad + (v - lo) / (hi - lo) * (W - 2 * pad), sx = X(1) - X(0), hopH = o.hop ? Math.min(34, sx * .42) + 20 : 0, pinH = (o.pin || []).some(p => !p.dn) ? 32 : 0, y0 = o.top || 6 + Math.max(hopH, pinH), h = o.h || 40, st = o.steps ? 24 : 0, ln = (o.lens || []).length, dnP = (o.pin || []).some(p => p.dn) ? 34 : 0, H = y0 + h + st + dnP + (ln ? 6 + ln * 32 : 0) + 6; let g = "", t = "";
  g += `<rect x="${f1q(X(lo) - 14)}" y="${y0}" width="${f1q(X(hi) - X(lo) + 28)}" height="${h}" rx="6" fill="${o.fill || RCOL.fill}" stroke="${o.fillL || RCOL.line}" stroke-width="1.5"/><path d="M${f1q(X(lo) - 11)} ${y0}H${f1q(X(hi) + 11)}" stroke="${RCOL.ink}" stroke-width="2.2"/>`;
  const N = []; if(o.num){ for(let k = Math.floor(lo); k <= Math.ceil(hi); k++) for(let i = 10; i < 100; i++){ const v = k + Math.log10(i / 10); if(v < lo - 1e-9 || v > hi + 1e-9) continue; const w = i % 10 === 0; t += `M${f1q(X(v))} ${y0}v${w ? 11 : i % 5 === 0 ? 8 : 5}`; if(w) N.push([v, Math.pow(10, k) * i / 10]); } } else for(let i = Math.ceil(lo - 1e-9); i <= hi + 1e-9; i++){ t += `M${f1q(X(i))} ${y0}v11`; N.push([i, powQ(B, i)]); }
  g += `<path d="${t}" stroke="${RCOL.ink}" stroke-width="${o.num ? 1.3 : 2}"/>`; let last = -1e9;
  N.forEach(([v, n]) => { const q = o.hide && o.hide(v), T = q ? "?" : plainT(nH(n, dec)), w = T.length * f * .56, x = X(v); if(x - w / 2 < last + 3) return; last = x + w / 2; const y = y0 + h * .72; if(o.hot && o.hot(v)) g += `<rect x="${f1q(x - w / 2 - 6)}" y="${f1q(y - f * .95)}" width="${f1q(w + 12)}" height="${f1q(f * 1.3)}" rx="8" fill="#fff" stroke="${RCOL.n}" stroke-width="1.8"/>`; g += q ? `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${RCOL.q}" class="ui">?</text>` : nSV(n, x, y, f, RCOL.n, dec); });
  if(o.hop){ const d = Math.sign(o.hop), m = Math.abs(o.hop), hh = hopH - 20; for(let i = 0; i < m; i++){ const a = X(d * i), z = X(d * (i + 1)), y = y0 - 3; g += `<path d="M${f1q(a)} ${y}Q${f1q((a + z) / 2)} ${f1q(y - 2 * hh)} ${f1q(z)} ${y}" fill="none" stroke="${RCOL.s}" stroke-width="2.4"/><path d="M${f1q(z)} ${y}l${-d * 9} -4.500l${d * 3} -5z" fill="${RCOL.s}"/>`; if(o.hopT) g += `<text x="${f1q((a + z) / 2)}" y="${f1q(y - hh - 5)}" font-size="${f * .84}" text-anchor="middle" fill="${RCOL.s}">${o.hopT}</text>`; } }
  if(o.steps){ const L = Array.isArray(o.steps) ? o.steps : N.map(z => z[0]); L.forEach(v => { g += `<text x="${f1q(X(v))}" y="${y0 + h + 18}" font-size="${f}" text-anchor="middle" fill="${RCOL.s}">${o.stepQ && o.stepQ(v) ? "?" : vs(v)}</text>`; }); }
  (o.pin || []).forEach(p => { const x = X(p.v), w = plainT(p.t).length * f * .56 + 14, bx = clamp(x, w / 2 + 2, W - w / 2 - 2), c = p.c || RCOL.q, y = p.dn ? y0 + h + st + 8 : y0 - 30; g += p.dn ? `<path d="M${f1q(x)} ${y0 + h}l-5 9h10z" fill="${c}"/>` : `<path d="M${f1q(x)} ${y0 - 1}l-5 -8h10z" fill="${c}"/>`; g += `<rect x="${f1q(bx - w / 2)}" y="${y}" width="${f1q(w)}" height="22" rx="7" fill="${c}"/><text x="${f1q(bx)}" y="${y + 16.5}" font-size="${f * .94}" text-anchor="middle" fill="#fff">${p.t}</text>`; });
  (o.lens || []).forEach((z, i) => { const y = y0 + h + st + 16 + i * 32, a = X(z.a), b = X(z.z), d = b < a ? -1 : 1; g += `<path d="M${f1q(a)} ${y - 6}v12M${f1q(b)} ${y - 6}v12M${f1q(a)} ${y}H${f1q(b)}" stroke="${z.c}" stroke-width="2.3" fill="none"/><path d="M${f1q(b)} ${y}l${-d * 9} -4.500v9z" fill="${z.c}"/><text x="${f1q((a + b) / 2)}" y="${y + 16}" font-size="${f * .88}" text-anchor="middle" fill="${z.c}">${z.t}</text>`; });
  if(o.extra) g += o.extra({ X, y0, h, W, H });
  return `<svg class="pcPic rulP" viewBox="0 0 ${W} ${f1q(H)}" role="img" aria-label="${esc(o.aria || "A ruler where every step multiplies")}"${o.svgA || ""}>${g}</svg>`;
}
/* two rulers, the top one slid along by s steps. { b or num, s, up [a, z], lo [a, z], hideU(v), hideL(v), hotU, hotL, line: a step to read through both } */
function slideQ(o){
  const B = o.num ? QF(10) : zq(o.b), dec = o.num || dcB(o.b), W = o.W || 540, f = 17, h = 36, lo = Math.min(o.lo[0], o.s + o.up[0]), hi = Math.max(o.lo[1], o.s + o.up[1]), pad = 24, X = v => pad + (v - lo) / (hi - lo) * (W - 2 * pad), Y = 8 + h; let g = "";
  [[o.up, o.s, -1, "#eff6ff", "#bfd3f5", o.hideU, o.hotU], [o.lo, 0, 1, RCOL.fill, RCOL.line, o.hideL, o.hotL]].forEach(([R, s, d, fl, ln, hd, ht]) => { let t = "", last = -1e9; g += `<rect x="${f1q(X(R[0] + s) - 13)}" y="${d > 0 ? Y : Y - h}" width="${f1q(X(R[1]) - X(R[0]) + 26)}" height="${h}" rx="6" fill="${fl}" stroke="${ln}" stroke-width="1.5"/>`; const N = []; if(o.num){ for(let i = 10; i <= 100; i++){ const v = Math.log10(i / 10); if(v > R[1] + 1e-9) break; const w = i % 10 === 0; t += `M${f1q(X(v + s))} ${Y}v${d * (w ? 10 : i % 5 === 0 ? 7 : 4.5)}`; if(w) N.push([v, i / 10]); } } else for(let i = Math.ceil(R[0]); i <= R[1]; i++){ t += `M${f1q(X(i + s))} ${Y}v${d * 10}`; N.push([i, powQ(B, i)]); }
    g += `<path d="${t}" stroke="${RCOL.ink}" stroke-width="${o.num ? 1.2 : 2}"/>`; N.sort((a, b) => (hd && hd(b[0]) || ht && ht(b[0]) ? 1 : 0) - (hd && hd(a[0]) || ht && ht(a[0]) ? 1 : 0)); const used = []; N.forEach(([v, n]) => { const q = hd && hd(v), T = q ? "?" : plainT(nH(n, dec)), w = T.length * f * .56, x = X(v + s), y = d > 0 ? Y + h * .76 : Y - h * .34; if(used.some(u => Math.abs(u[0] - x) < (u[1] + w) / 2 + 3)) return; used.push([x, w]); if(ht && ht(v) || q) g += `<rect x="${f1q(x - w / 2 - 6)}" y="${f1q(y - f * .94)}" width="${f1q(w + 12)}" height="${f1q(f * 1.28)}" rx="8" fill="#fff" stroke="${q ? RCOL.q : RCOL.n}" stroke-width="1.8"/>`; g += q ? `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${RCOL.q}" class="ui">?</text>` : nSV(n, x, y, f, RCOL.n, dec); }); void last; });
  g += `<path d="M${f1q(X(lo) - 10)} ${Y}H${f1q(X(hi) + 10)}" stroke="${RCOL.ink}" stroke-width="2.2"/>`;
  return `<svg class="pcPic rulP" viewBox="0 0 ${W} ${Y + h + 8}" role="img" aria-label="Two rulers. The top one has been slid along.">${g}</svg>`;
}

/* ---------- graphs on a grid ----------
   a layer: { f, c, sw, dash, go:false no arrows } a graph · { dots:[[x, y]], c, names, off } · { raw:g => svg } */
const FCOL = { e:"#0f766e", l:"#6d28d9", ok:"#15803d", bad:"#dc2626", up:"#1d4ed8", dn:"#c2410c", pink:"#db2777", mir:"#94a3b8" };
function headQ(P, Q1, c, s){ const d = [Q1[0] - P[0], Q1[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q1[0])} ${f1q(Q1[1])}L${f1q(Q1[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q1[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q1[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q1[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
/* the runs of a graph that are inside the window, in pixels */
function runsG(X, Y, win, f, n){
  const [x0, x1, y0, y1] = win, R = [], inn = y => y >= y0 - 1e-9 && y <= y1 + 1e-9, edge = (a, b) => { for(let q = 0; q < 40; q++){ const m = (a + b) / 2; if(inn(f(m))) a = m; else b = m; } return a; }; let cur = null, px = null; n = n || 300;
  for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[] }; R.push(cur); if(px != null){ const e = edge(x, px); for(let k = 0; k < 6; k++){ const z = e + (x - e) * k / 6; cur.P.push([X(z), Y(f(z))]); } } } cur.P.push([X(x), Y(f(x))]); } else if(cur){ const e = edge(px, x); cur.P.push([X(e), Y(f(e))]); cur = null; } px = x; }
  return R.filter(r => r.P.length > 1);
}
const curveS = (X, Y, win, f, o) => { o = o || {}; const c = o.c || FCOL.l, sw = o.sw || 3; return runsG(X, Y, win, f).map(r => { const P = r.P, k = Math.min(3, P.length - 1); return `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.go === false ? "" : headQ(P[k], P[0], c, sw * 3.2) + headQ(P[P.length - 1 - k], P[P.length - 1], c, sw * 3.2)); }).join(""); };
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
const layS = (g, win, z) => z.f ? curveS(g.X, g.Y, win, z.f, z) : z.dots ? z.dots.map((p, i) => `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="${z.r || 5}" fill="${z.c || FCOL.l}" stroke="#fff" stroke-width="1.6"/>` + (z.names && z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "")).join("") : z.raw ? z.raw(g) : "";
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
const fExp = b => x => Math.pow(b, x), fLog = b => x => x > 0 ? Math.log(x) / Math.log(b) : NaN, fId = x => x;
const logT = b => `log<tspan dy="4" font-size="70%">${b}</tspan><tspan dy="-4"> </tspan>`;
/* a small graph to choose from: { f, c } on plain axes, with the points that matter */
function miniL(f, o){
  o = o || {}; const W = 168, H = 132, w = o.win || [-4.4, 8.4, -4.2, 5.2], X = x => (x - w[0]) / (w[1] - w[0]) * W, Y = y => H - (y - w[2]) / (w[3] - w[2]) * H; let g = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="8" fill="#fff"/><path d="M4 ${f1q(Y(0))}H${W - 4}M${f1q(X(0))} ${H - 4}V4" stroke="#334155" stroke-width="1.5"/><text x="${W - 11}" y="${f1q(Y(0) - 6)}" font-size="13" font-style="italic" fill="#334155">x</text><text x="${f1q(X(0) + 6)}" y="14" font-size="13" font-style="italic" fill="#334155">y</text>`;
  g += curveS(X, Y, [w[0] + .15, w[1] - .15, w[2] + .1, w[3] - .1], f, { c:o.c || FCOL.l, sw:2.8, go:false }); (o.dots || []).forEach(([x, y, t, dx, dy]) => { g += `<circle cx="${f1q(X(x))}" cy="${f1q(Y(y))}" r="4" fill="${o.c || FCOL.l}"/><text x="${f1q(X(x) + (dx == null ? 6 : dx))}" y="${f1q(Y(y) + (dy == null ? 14 : dy))}" font-size="13" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="#334155">${t}</text>`; });
  return `<svg class="miniS" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });

/* what stands between the boxes of an answer: each piece of maths stays in one piece, and words look like words */
function partsT(t){ return t.split("|").map(L => L.split(/(@\d@)/).map(z => /^@\d@$/.test(z) || !z.trim() ? z : z.split(/((?:^|\s)[A-Za-z]{2,}(?:[ ,]+[A-Za-z]{2,})*,?(?=\s|$))/).map(w => !w.trim() ? "" : /^\s*[A-Za-z]{2}/.test(w) ? `<span class="tw">${w.trim()}</span>` : `<span class="nw">${w.trim()}</span>`).join("")).join("")).join("|"); }

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const plainM = h => plainT(String(h).replace(/<sup>/g, "^").replace(/<sub>/g, "_").replace(/<span class="fd">/g, "/")).replace(/\s/g, "");
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const slQ = (ans, L) => slipL(ans, L.filter(Boolean).filter(z => z[0] != null && isFinite(z[0])));
/* the tools' boards */
const WPQ = (mq, o) => Object.assign({ eng:"wp", mq:ENG.wp.fullQ(Object.assign({ l:"sweet" }, mq)) }, o), ATQ = (mq, o) => Object.assign({ eng:"at", mq:ENG.at.fullQ(Object.assign({ l:"sweet" }, mq)) }, o);
/* somebody says something that isn’t right: which reason is the right one? */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](), who = pick(PEOPLE); return MC({ cat, key:"m" + k, q:`${SAYS(who, `${z.q}.`)}<br>That isn’t right. What went wrong?`, ...optsD(z.L), why:() => z.w }); };
const eOf = (b, n) => exLog(zq(b), zq(n));
/* why a logarithm is what it is, in one line */
const whyLg = (b, n) => { const e = eOf(b, n); if(e.d > 1) return `${EQ0(`${pw0(b, e)} = ${nH(n, dcB(b))}`)}, so ${lgS(b, n, e)}.`; if(e.n === 0) return `Any base to the power of 0 is 1: ${pwS(b, 0, 1)}. So ${lgS(b, n, 0)}.`; if(e.n === 1) return `One step from 1 lands on the base: ${pwS(b, 1, n)}. So ${lgS(b, n, 1)}.`; return `${pwS(b, e, n)}, so ${lgS(b, n, e)}.`; };
/* a power that can be a fraction, exactly */
const logPow = (b, E) => powQ(rootQ(zq(b), E.d), E.n);
/* two numbers as powers of the same small number: 8 and 4 are 2³ and 2² */
const rootOf = (b, n) => { for(const r of [2, 3, 5, 6, 7, 10]){ const B = exLog(QF(r), zq(b)), N = exLog(QF(r), zq(n)); if(B && N && B.d === 1 && N.d === 1) return [r, B.n, N.n]; } return null; };
