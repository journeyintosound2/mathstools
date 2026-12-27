/* =====================================================================
   WHAT THE FIVE PAPERS SHARE: rows of integers worked out exactly
   (ENG.bk: tools/relate/brk.js), the pictures on a card (a number line,
   an upright line, tiles, tables), and the words.
   ===================================================================== */
const { BK, bkDo, bkNum, bkEq, bkTree, bkJoins, bkV, bkRows, bkSame, bkNeed, bkOn, bkX, bkPlaces, bkVT, bkVH, bkTok, bkT, bkH, bkTuck, bkRead } = ENG.bk;
const FX = HF || WM || WP || WD;
const COLI = { pos:"#1d4ed8", posF:"#dbeafe", neg:"#c2410c", negF:"#ffedd5", t:"#0f766e", tF:"#ccfbf1", p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
const absI = Math.abs, sgI = v => v < 0 ? -1 : v > 0 ? 1 : 0, opI = v => v ? -v : 0, sgW = v => v < 0 ? "negative" : v > 0 ? "positive" : "zero", nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; };
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
/* n different whole numbers from a to b, by size when sz */
const some = (n, a, b, ok) => until(() => { const L = []; for(let i = 0; i < 90 && L.length < n; i++){ const v = rnd(a, b); if(!L.includes(v)) L.push(v); } return L.length === n ? L : null; }, ok);

/* ---------- writing it ---------- */
const IN = v => `<span class="nw">${vs(v)}</span>`, nB = v => v < 0 ? `(${vs(v)})` : vs(v), sayN = v => v < 0 ? `negative ${vs(-v)}` : vs(v);
const EX = (N, O, B) => ({ N, O:Array.isArray(O) ? O : [O], B:B || [] }), RH = (E, r) => bkH(E, r), sH = (a, op, b, r) => `<span class="nw">${bkH(EX([a, b], op), r)}</span>`;
/* the whole working on one line: = 5 × (−3) = −15 */
const workH = (E, z) => { const L = bkRows(E); return (z === 0 ? L : L.slice(1)).map((x, i) => i || z !== 0 ? bkH(x, undefined, { eq:true }) : bkH(x)).join(" "); };
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\u2063/g, "").replace(/\s/g, "");
/* a fraction with a row on the top and a row on the bottom; pre = [c, op] in front of it */
const frcH = (T, D, pre) => { const f = `<span class="fr"><span class="fn">\u2063${bkH(T)}</span><span class="fd">${bkH(D)}\u2063</span></span>`; return `<span class="nw eqn">${pre ? `${vs(pre[0])} ${BK[pre[1]]} ` : ""}${f}</span>`; };
/* the same fraction on one line, with the brackets that the bar stands for */
const lineE = (T, D, pre) => { const p = pre ? 1 : 0, t = T.N.length, d = D.N.length, B = []; if(t > 1) B.push([p, p + t - 1]); if(d > 1) B.push([p + t, p + t + d - 1]); return EX([...(p ? [pre[0]] : []), ...T.N, ...D.N], [...(p ? [pre[1]] : []), ...T.O, "/", ...D.O], B); };
const BOXI = `<span class="bxI">?</span>`;
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], isA = n => n === 1 ? "is" : "are", pl_ = (n, a, b) => `<span class="nb">${vs(n)} ${n === 1 || n === -1 ? a : b || a + "s"}</span>`;
const degI = n => pl_(n, "degree"), tmpI = v => `<span class="nb">${vs(v)}°C</span>`, dolI = n => `<span class="nb">$${vs(n)}</span>`, balI = v => `<span class="nb">${v < 0 ? MINUS : ""}$${vs(absI(v))}</span>`, mI = n => `<span class="nb">${vs(n)}\u00a0m</span>`, flI = v => `<span class="nb">floor ${vs(v)}</span>`;
const LT_ = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=";
/* a minus sign stays with its number */
const nbI = t => String(t).replace(/−\$?\d+(?:°C)?(?![^<]*<\/span>)/g, m => `<span class="nb">${m}</span>`);

/* ---------- fields and choices ---------- */
/* an integer; slips as [[value, message], …]. The keyboard with letters is asked for every time, so it never says that the answer is negative */
const Fi = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", neg:true, slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const rowSg = (lab, v, why) => rowOrd(lab, [["positive", why], ["negative", why]], v < 0 ? 1 : 0);
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<b>${i + 1}.</b> ${z[2]}`).join(" "), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), AS_N); };
/* numbers that a student finds: they are tested together. chk([{ x, … }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); if(r.err) return { invalid:"Type a number in every box." }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  if(one.some(r => !isInt(r.x))) return { nudge:"Use integers: whole numbers, positive, negative or 0." };
  const c = s.chk(one.map(r => r.x)); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the four tools’ own questions ---------- */
const TABI = { hf:{ read:1, word:1, zero:1, scale:1, six:1, apart:1, gap:1, half:1, cmp:2, owe:2, chain:2, pq:2, ord:3, fix:3, clue:4, asn:4 }, wm:{ sgn:1, hear:1, opp:1, both:1, cnt:1, lett:1, add:2, addm:2, sub:3, patt:3, subm:3, sto:4, wri:4, pair:5 }, wp:{ grp:1, arr:1, neg:2, pat:2, zer:2, div:3, dvm:3, chn:4, srt:4, asn:4 }, wd:{ two:1, tar:1, row:1, bar:2, rev:2, sty:3, fit:3, cal:4, slp:4 } };
const VIEW = { hf:"How Far, Which Way?", wm:"What Is the Minus Doing?", wp:"Why Is It Positive?", wd:"Where Do the Brackets Go?" };
const mqI = (eng, q, o) => Object.assign({ eng, view:VIEW[eng], mq:Object.assign({ l:"sweet", tab:q.kind === "rat" ? q.t < 0 ? 2 : 1 : q.kind === "mis" ? q.m < 0 ? 2 : 1 : TABI[eng][q.kind] }, q) }, o || {});
const hfQ = (q, o) => mqI("hf", q, o), wmQ = (q, o) => mqI("wm", q, o), wpQ = (q, o) => mqI("wp", q, o), wdQ = (q, o) => mqI("wd", q, o);
/* one of the tool’s own questions at this level that suits this question */
const levI = (E0, tab, level, ok) => tryQ(() => { const q = E0.atLev(tab, LVE[level] || level, 1); return q; }, q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);
/* what isn’t right about a sum: the usual slips, each with its reason */
const slipAS = (a, op, b) => { const v = op === "+" ? a + b : a - b; return [[-v, "The size is right. Check which side of zero it is."], [op === "+" ? a - b : a + b, op === "+" ? `That takes ${IN(b)} out. The sign in the middle says put it in.` : `That puts ${IN(b)} in. The sign in the middle says take it out.`], [absI(a) + absI(b), "That adds the two sizes. Look at the signs again."], [-(absI(a) + absI(b)), "That adds the two sizes. Look at the signs again."]]; };
const slipMD = (a, op, b) => { const v = op === "*" ? a * b : a / b; return [[-v, "The size is right. Check the sign."], [a + b, op === "*" ? "That adds them." : "That adds them. The sign says divide."], [op === "*" ? null : a * b, "That multiplies them. The sign says divide."]]; };

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[ilj()]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .84 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLI.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
const lnG = (x1, y1, x2, y2, c, w, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(plainT(aria || "A picture for this question"))}"${a || ""}>${h}</svg>`;
/* a label in a pill, its middle at (x, y) */
const pillI = (x, y, t, c, fs, f) => { const z = fs || 18, w = chW(t, z) + z * .9; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - z * .82)}" width="${f1n(w)}" height="${f1n(z * 1.64)}" rx="${f1n(z * .46)}" fill="${f || "#fff"}" stroke="${c}" stroke-width="2"/>` + txG(x, y + z * .35, t, z, c); };
/* a number line. o: { a, b, st a mark every so often, nb a number every so often (or lab: [the numbers written]), at:[[value, words, colour, colour inside]], pin:[value] arrows that point at the line, hops:[[from, to, words, colour, row]] } */
function lineGI(o, W, y){
  const x0 = 28, x1 = W - 28, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a), st = o.st || 1, nb = o.nb || 1; let s = lnG(x0 - 18, y, x1 + 18, y, COLI.line, 2.8) + `<path d="M${x0 - 24} ${y}l9 -5.500v11zM${x1 + 24} ${y}l-9 -5.500v11z" fill="${COLI.line}"/>`;
  for(let i = Math.ceil(o.a / st - 1e-6); i * st <= o.b + 1e-6; i++){ const v = i * st, big = o.lab ? o.lab.includes(v) : v % nb === 0; s += lnG(X(v), y - (v === 0 ? 14 : big ? 9 : 6), X(v), y + (v === 0 ? 14 : big ? 9 : 6), v === 0 ? COLI.ink : COLI.line, v === 0 ? 3.6 : big ? 2.4 : 1.5); if(big) s += txG(X(v), y + 34, vs(v), 17, v === 0 ? COLI.ink : COLI.mut); }
  return { X, V, s };
}
function lineI_(o){
  const W = o.W || 480, hp = o.hops || [], rows = hp.length ? 1 + Math.max(...hp.map(h => h[4] || 0)) : 0, up = Math.max(rows ? 24 + rows * 30 : 0, (o.at || []).length ? 60 : 0, o.pin ? 50 : 0, 20), y = up, g = lineGI(o, W, y); let s = g.s;
  s += '<g class="hopG">'; hp.forEach(([a, b, t, c, r]) => { const Y = y - 22 - (r || 0) * 30, x1 = g.X(a), x2 = g.X(b), d = x2 > x1 ? 1 : -1; s += lnG(x1, Y, x2 - d * 7, Y, c, 4.4) + `<path d="M${f1n(x2)} ${f1n(Y)}l${-d * 11} -6.500v13z" fill="${c}"/><circle cx="${f1n(x1)}" cy="${f1n(Y)}" r="3.6" fill="${c}"/>`; if(t) s += txG((x1 + x2) / 2, Y - 8, t, 15, c, "middle", "halo"); }); s += "</g>";
  (o.pin || []).forEach((v, i) => { const x = g.X(v), c = i ? COLI.neg : COLI.p; s += `<path d="M${f1n(x)} ${y - 12}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c, f]) => { const x = g.X(v); s += lnG(x, y, x, y - 24, c || COLI.pos, 2.2) + `<circle cx="${f1n(x)}" cy="${y}" r="5.6" fill="${c || COLI.pos}" stroke="#fff" stroke-width="1.6"/>` + pillI(clamp(x, chW(t, 18) / 2 + 12, W - chW(t, 18) / 2 - 12), y - 40, t, c || COLI.pos, 18, f); });
  return svgQ(W, y + 46, s, "lineP" + (o.cls ? " " + o.cls : ""), o.aria || "A number line");
}
/* an upright line, with where it is. o: { c "temp" | "sea" | "lift" | "bank", a, b, st, nb, at:[[value, words, colour, colour inside]] } */
function upQ(o){
  const W = 330, H = o.H || 290, y0 = 16, y1 = H - 16, xL = 150, Y = v => y1 - (v - o.a) / (o.b - o.a) * (y1 - y0), st = o.st || 1, nb = o.nb || 1; let s = "";
  if(o.c === "sea"){ const z = Y(0); s += `<rect x="6" y="6" width="${W - 12}" height="${f1n(z - 6)}" rx="10" fill="#f0f9ff"/><rect x="6" y="${f1n(z)}" width="${W - 12}" height="${f1n(H - 6 - z)}" rx="10" fill="#bfe3f7"/>`; let d = `M6 ${f1n(z)}`; for(let i = 0; i < 10; i++) d += `q${f1n((W - 12) / 40)} -4 ${f1n((W - 12) / 20)} 0t${f1n((W - 12) / 20)} 0`; s += `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="2.4"/>` + txG(20, z - 9, "sea level", 14, "#0369a1", "start", "ui"); }
  if(o.c === "temp"){ const m = o.at && o.at[0] ? Y(o.at[0][0]) : Y(0), cold = o.at && o.at[0] && o.at[0][0] < 0; s += `<rect x="${xL - 38}" y="6" width="20" height="${H - 12}" rx="10" fill="#fff" stroke="${COLI.soft}" stroke-width="2"/><rect x="${xL - 33}" y="${f1n(m)}" width="10" height="${f1n(H - 12 - m)}" rx="5" fill="${cold ? "#2563eb" : "#dc2626"}"/>`; }
  if(o.c === "lift"){ for(let v = o.a; v < o.b; v++){ const a = Y(v + .5), z = Y(v - .5); s += `<rect x="12" y="${f1n(Math.max(a, 4))}" width="${xL - 46}" height="${f1n(Math.min(z, H - 4) - Math.max(a, 4))}" fill="${v < 0 ? "#e7d9c9" : v ? "#eef2ff" : "#fef9c3"}" stroke="#cbd5e1" stroke-width="1.2"/>`; } s += lnG(4, Y(-.5), xL - 26, Y(-.5), "#92400e", 3); }
  s += lnG(xL, y0 - 8, xL, y1 + 8, COLI.line, 2.8); for(let i = Math.ceil(o.a / st); i * st <= o.b; i++){ const v = i * st, big = v % nb === 0; s += lnG(xL - (v ? 6 : 12), Y(v), xL + (v ? 6 : 12), Y(v), v ? COLI.line : COLI.ink, v ? big ? 2.4 : 1.5 : 3.6); if(big && !(o.at || []).some(z => absI(Y(z[0]) - Y(v)) < 15)) s += txG(xL + 18, Y(v) + 5.5, vs(v), 16.5, v ? COLI.mut : COLI.ink, "start"); }
  (o.at || []).forEach(([v, t, c, f], i) => { const w = chW(t, 19) + 18, nr = i && o.at.some((z, j) => j < i && absI(Y(z[0]) - Y(v)) < 34) ? 62 : 0; s += `<circle cx="${xL}" cy="${f1n(Y(v))}" r="6.500" fill="${c || COLI.p}" stroke="#fff" stroke-width="1.8"/>` + lnG(xL + 8, Y(v), xL + 34 + nr, Y(v), c || COLI.p, 2.2) + pillI(xL + 36 + nr + w / 2, Y(v), t, c || COLI.p, 19, f); });
  return svgQ(W, H, s, "upP", o.aria || "An upright number line");
}
/* tiles: p ones and n negative ones, in pairs as far as they go. o.per how many in a row; o.x how many of the negative ones (or ones, when o.xp) have a line through them */
function tilesQ(p, n, o){
  o = o || {}; const u = 38, per = o.per || 10, R = [], put = (k, sg) => { for(let i = 0; i < k; i += per) R.push([sg, Math.min(per, k - i), i]); }; put(p, 1); put(n, -1); let s = ""; const W = Math.max(...R.map(r => r[1]), 4) * u + 10;
  R.forEach(([sg, k, i0], j) => { for(let i = 0; i < k; i++){ const x = 5 + i * u, y = 5 + j * u, c = sg < 0 ? COLI.neg : COLI.pos, cut = (o.xp ? sg > 0 : sg < 0) && i0 + i < (o.x || 0); s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 17, c) + (cut ? lnG(x + 5, y + u - 5, x + u - 5, y + 5, COLI.bad, 3) : ""); } });
  return svgQ(W, R.length * u + 10, s, "tileP", o.aria || `${pl_(p, "tile")} worth 1 and ${pl_(n, "tile")} worth ${vs(-1)}`);
}
/* m rows of n tiles worth −1 (or 1) */
const arrayQ = (m, n, o) => { const u = 36, sg = o && o.pos ? 1 : -1, c = sg < 0 ? COLI.neg : COLI.pos; let s = ""; upTo(m).forEach(i => upTo(n).forEach(j => { const x = 5 + j * u, y = 5 + i * u; s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 16, c); })); return svgQ(n * u + 10, m * u + 10, s, "tileP", `${m} rows of ${n} tiles, each worth ${vs(sg)}`); };
/* bricks: each one is made from the two under it. rows from the top; null an empty brick, "?" or a letter the ones to find */
function pyrQ(R, op){ const bw = 88, bh = 46, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = typeof z === "string"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? COLI.qF : z != null ? "#eff6ff" : "#fff"}" stroke="${qm ? COLI.q : COLI.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z != null ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 8, z, 24, COLI.q) : z != null ? txG(x + bw / 2, y + bh / 2 + 7.5, vs(z), 22, COLI.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", `Bricks. Each one is the ${op === "*" ? "product" : "sum"} of the two bricks under it`); }
/* a table. A cell "?" is the one to find */
const tabH = (heads, rows, cls) => `<table class="itT${cls ? " " + cls : ""}">${heads ? `<tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>` : ""}${rows.map(r => `<tr>${r.map((c, i) => i || cls === "plain" ? `<td${c === "?" ? ' class="qm"' : ""}>${typeof c === "number" ? vs(c) : c}</td>` : `<th>${typeof c === "number" ? vs(c) : c}</th>`).join("")}</tr>`).join("")}</table>`;
/* the keys that say a row, as the MMT-100AU has them · the same as a string for the calculator: ~ is the (−) key */
const keyL = E => { const L = []; bkTok(E).forEach(z => { if(z.k === "(" || z.k === ")") L.push([z.k, "b"]); else if(z.k === "o") L.push([BK[E.O[z.i]], "o"]); else { if(E.N[z.i] < 0) L.push([`(${MINUS})`, "g"]); L.push([String(absI(E.N[z.i])), "d"]); } }); L.push(["=", "e"]); return L; };
const keysH_ = E => `<span class="kyR">${keyL(E).map(([t, c]) => `<kbd class="${c}">${t}</kbd>`).join("")}</span>`, keysS = E => bkTok(E).map(z => z.k === "n" ? (E.N[z.i] < 0 ? "~" : "") + absI(E.N[z.i]) : z.k === "o" ? E.O[z.i] : z.k).join("") + "=";
