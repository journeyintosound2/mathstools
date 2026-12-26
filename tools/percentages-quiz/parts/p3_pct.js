/* =====================================================================
   PERCENTAGES: what the papers share. The numbers, the units and the
   words are those of the teaching tool 100% of What? (ENG.pw).
   ===================================================================== */
const { PT1, MX1, CT2, CT3, CP3, CT4, CT5, GSTX, PL5, PC5, UN, uW, amH, amT, amX, amL, sameU, pT, pH, pE, pX, mT, planP, spreadX, aN, AN } = PW;
VIEW.pw = "100% of What?";
const TABQ = { part:1, mix:1, of:2, cmp:2, chg:3, pch:3, two:3, rev:4, gst:4, pl:5, price:5, pco:5 };
const pwR = q => PW.derive(Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q));
const pwLev = (t, level, ok) => { for(let i = 0; i < 3000; i++){ const q = PW.atLev(t, LVE[level] || level, 1); if(!ok || ok(q, pwR(q))) return q; } return null; };
const pwQ = (q, o) => mqOf("pw", Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q), Object.assign({ view:VIEW.pw }, o));
const n_ = h => `<span class="nw">${h}</span>`, cnt = u => !!u && !UN[u], own1 = (L, ok) => { for(let i = 0; i < 600; i++){ const x = pick(L); if(!ok || ok(x)) return x; } return null; };
/* an amount to type. Not whole cents: to 2 decimal places */
const amF = (v, u, L, o) => { const ex = amX(v, u); return Fn(ex ? r6(v) : rd(v, 2), Object.assign({ al:"The answer" }, u && u !== "$" ? { unit:u } : {}, ex ? {} : { dp:2 }, o || {}), (L || []).filter(z => z && isFinite(z[0]) && z[0] > 0 && z[1])); };
const PRE$ = { pre:() => "$" }, rowA = (lab, v, u, L, o) => rowF(lab, amF(v, u, L, o), u === "$" ? PRE$ : {}), tplA = (u, a, z) => `${a || ""}${u === "$" ? "$" : ""}@0@${z || ""}`;
/* a percentage to type. 0.35 for 35% is a nudge, which is free */
const pcF = (p, L, o) => { const ex = isInt(r6(p * 100)), one = isInt(r6(p * 10)), nu = p > 1 ? [{ x:r6(p / 100), msg:"That is the decimal. Write it as a percentage: how many out of 100?" }] : []; return Fn(ex ? r6(p) : rd(p, 1), Object.assign({ al:"The percentage", unit:"%", nudges:nu }, ex && (one || !(o || {}).dp) ? {} : { dp:1 }, o || {}), (L || []).filter(z => z && isFinite(z[0]) && z[0] > 0 && z[1] && Math.abs(z[0] - p / 100) > 1e-9)); };
const rowPc = (lab, p, L, o) => rowF(lab, pcF(p, L, o));
/* the tool's own question at one of its steps, as a choice here */
const askOf = (q, id, set) => toolSteps("pw", Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q), set).get(id);
const cleanA = h => String(h).replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase());

/* ---------- how it is worked out, in words ---------- */
/* p% of A, from easy percentages */
function howOf(p, A, u){
  const e = z => amL(A * z / 100, u), V = amH(A * p / 100, u), eq = amX(A * p / 100, u) ? "=" : "≈";
  if(p === 50) return `50% is half: ${n_(`${vs(A)} ÷ 2`)} ${eq} ${V}.`; if([25, 20, 10, 1].includes(p)) return `${vs(100 / p)} lots of ${p}% make 100%, so ${p}% is ${n_(`${vs(A)} ÷ ${vs(100 / p)}`)} ${eq} ${V}.`;
  if(p === 75) return `25% is ${e(25)}, and 75% is 3 lots of that: ${V}.`; if(p === 5) return `10% is ${e(10)}, and 5% is half of that: ${V}.`; if(p === 2.5) return `10% is ${e(10)}, 5% is half of that, and 2.5% is half again: ${V}.`; if(p === .5) return `1% is ${e(1)}, and 0.5% is half of that: ${V}.`;
  const L = planP(p); if(Math.abs(L.reduce((s, z) => s + z[0] * z[1], 0) - p) > 1e-6 || L.length > 3) return `1% is ${e(1)}, and ${pT(p)} is ${vs(p, 2)} lots of that: ${V}.`;
  const say = ([b, n], i) => b === 10 ? n === 1 ? `10% is ${e(10)}` : `10% is ${e(10)}, so ${n * 10}% is ${e(10 * n)}` : b === 5 ? `5% is half of 10%: ${e(5)}` : b === 2.5 ? `2.5% is half of 5%: ${e(2.5)}` : b === 1 ? n === 1 ? `1% is ${e(1)}` : `1% is ${e(1)}, so ${n}% is ${e(n)}` : b === .5 ? `0.5% is ${e(.5)}` : `100% is ${amH(A, u)}`;
  return `${L.map(say).join(". ")}. ${L.length > 1 ? `Together that is ${V}.` : ""}`.trim();
}
/* with the calculator: a ÷ b × 100, rounded */
const CALP = (a, b) => isInt(r6(a / b * 1000)) ? `${n_(`${vs(a)} ÷ ${vs(b)} × 100`)} = ${vs(a / b * 100)}, which is ${n_(vs(a / b * 100) + "%")}` : `${n_(`${vs(a)} ÷ ${vs(b)} × 100`)} ≈ ${rd(a / b * 100, 1).toFixed(1)}, which is about ${n_(rd(a / b * 100, 1).toFixed(1) + "%")}`;
/* a out of b as a percentage */
function howPc(a, b){
  const r = rat(Math.round(a * 1000), Math.round(b * 1000)), p = a / b * 100, f = FR(vs(a), vs(b)), e = pX(p) ? "=" : "≈"; if(!(isInt(a) && isInt(b)) || 100 % r.d) { const d = a / b; return `${n_(`${vs(a)} ÷ ${vs(b)}`)} ${isInt(r6(d * 1e4)) ? `= ${vs(d, 4)}` : `= ${vs(Math.floor(d * 1e4) / 1e4, 4)}…`}, and × 100 gives ${isInt(r6(p * 100)) ? pH(p) : `about ${pH(rd(p, 1))}`}.`; }
  if(r.d === 1) return `${f} = ${vs(r.n)}, which is ${pH(p)}.`; if(b === 100) return `${f} is ${pH(p)}.`; if(100 % b === 0) return `${f} = ${FR(a * 100 / b, 100)} = ${pH(p)}.`; return `${f}${r.n === a ? "" : ` = ${FR(r.n, r.d)}`}${r.d === 100 ? "" : ` = ${FR(r.n * 100 / r.d, 100)}`} ${e} ${pH(p)}.`;
}

/* =====================================================================
   THE PICTURE: bars of an amount, one under the other, on one scale, and
   a percentage ruler with its 100% at the end of the whole.
     B   [{ segs:[[from, to, fill, edge, "d" dashed | "h" hatched]], cuts:[size, up to], in:[[from, to, words, colour]], at:[[value, words, colour]], name }]
     o   { max: the amount at the right-hand end, rul:{ W: the amount that is 100%, max: up to which percentage, marks:[[p, words, colour]], nums, bare: no numbers }, h, W }
   ===================================================================== */
const PF_ = { p:["#93c5fd", "#1d4ed8"], w:["#eff6ff", "#334155"], u:["#fed7aa", "#c2410c"], d:["#fce7f3", "#be185d"], g:["#fde68a", "#b45309"], ok:["#bbf7d0", "#15803d"], bad:["#fecaca", "#dc2626"], n:["#fff", "#94a3b8"] }, PINK = "#be185d", VIO = "#6d28d9";
let HATN = 0;
function pctG(B, o){
  const W = o.W || 460, x0 = o.x0 || 12, x1 = W - (o.r || 14), X = v => x0 + v / o.max * (x1 - x0), V = x => (x - x0) / (x1 - x0) * o.max, h = o.h || (B.length > 1 ? 38 : 50), row = []; let y = 5, s = "";
  const pill = (cx, yy, t, c, solid) => { const w = chW(t, 15) + 13; return `<rect x="${f1n(cx - w / 2)}" y="${f1n(yy - 16)}" width="${f1n(w)}" height="21" rx="6.5" fill="${solid ? c : "#fff"}" stroke="${c}" stroke-width="1.8"/>` + txG(cx, yy, t, 15, solid ? "#fff" : c, "middle", "ui"); };
  let pin = null;
  if(o.rul){
    const R = o.rul, top = R.max || 100, XP = p => X(R.W * p / 100), px = XP(10) - XP(0), ry = y + 25, M = (R.no100 ? [] : [[100, "100%", VIO, 1]]).concat(R.marks || []).map(m => ({ m, w:chW(m[1], 15) + 15 })).sort((a, b) => a.m[0] - b.m[0]), c = spreadX(M.map(a => [XP(a.m[0]), a.w]), 1, W - 1, 4), used = M.map((a, i) => [c[i] - a.w / 2, c[i] + a.w / 2]);
    s += `<rect x="${f1n(XP(0))}" y="${f1n(ry)}" width="${f1n(XP(Math.min(100, top)) - XP(0))}" height="12" rx="2.5" fill="#ede9fe" stroke="${VIO}" stroke-width="1.6"/>`; if(top > 100) s += `<rect x="${f1n(XP(100))}" y="${f1n(ry)}" width="${f1n(XP(top) - XP(100))}" height="12" rx="2.5" fill="#faf5ff" stroke="${VIO}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
    for(let p = R.tick || 10; p < top - 1e-6; p += R.tick || 10) s += `<line x1="${f1n(XP(p))}" x2="${f1n(XP(p))}" y1="${f1n(ry)}" y2="${f1n(ry + (p % 50 ? 6 : 9))}" stroke="${VIO}" stroke-width="1.4"/>`;
    M.forEach((a, i) => { const xx = XP(a.m[0]); s += `<path d="M${f1n(xx)} ${f1n(ry + 6)}V${f1n(ry - 1)}L${f1n(c[i])} ${f1n(ry - 4)}" fill="none" stroke="${a.m[2]}" stroke-width="2.2"/>` + pill(c[i], ry - 9, a.m[1], a.m[2], a.m[3]); });
    const ev = R.every || [10, 20, 25, 50].find(z => px * z / 10 >= chW("100%", 12.5) + (top >= 200 ? 14 : 8)) || 50; if(!R.bare) for(let p = 0; p <= top + 1e-6; p += ev){ const t = p + "%", w = chW(t, 12.5) + 8, cx = clamp(XP(p), w / 2 - 2, W - w / 2 + 2); if(used.some(z => Math.min(z[1], cx + w / 2) > Math.max(z[0], cx - w / 2))) continue; used.push([cx - w / 2, cx + w / 2]); s += txG(cx, ry - 6, t, 12.5, "#7c3aed", "middle", "ui"); }
    pin = [XP(100), ry + 12]; y = ry + 12 + 7;
  }
  B.forEach((b, i) => {
    if(b.name && o.side) s += txG(x0 - 8, y + h / 2 + 5, b.name, 14, COLF.mut, "end", "ui"); else if(b.name) { s += txG(x0, y + 13, b.name, 14, COLF.mut, "start", "ui"); y += 19; }
    row.push(y); b.segs.forEach(([a, z, k, st]) => { const w = X(z) - X(a), f = PF_[k]; if(w < .5) return; s += `<rect x="${f1n(X(a))}" y="${f1n(y)}" width="${f1n(w)}" height="${h}" fill="${f[0]}" stroke="${f[1]}" stroke-width="2.1"${st ? ` stroke-dasharray="7 5"` : ""}/>`;
      if(st === "h"){ const id = "hz" + (++HATN); s += `<clipPath id="${id}"><rect x="${f1n(X(a))}" y="${f1n(y)}" width="${f1n(w)}" height="${h}"/></clipPath><g clip-path="url(#${id})">`; for(let q = X(a) - h; q < X(z); q += 10) s += `<line x1="${f1n(q)}" y1="${f1n(y + h)}" x2="${f1n(q + h)}" y2="${f1n(y)}" stroke="${f[1]}" stroke-width="1.2" opacity=".45"/>`; s += "</g>"; } });
    if(b.cuts){ const [z, to, from] = b.cuts; for(let v = (from || 0) + z; v < to - z * .01; v += z) s += `<line x1="${f1n(X(v))}" x2="${f1n(X(v))}" y1="${f1n(y)}" y2="${f1n(y + h)}" stroke="#475569" stroke-width="1.3"/>`; }
    (b.in || []).forEach(([a, z, t, c]) => { const w = (X(z) - X(a)) * .92, fs = Math.min(15.5, w / Math.max(.01, chW(t, 1))); if(fs >= 9.5) s += txG((X(a) + X(z)) / 2, y + h / 2 + fs * .36, t, fs, c || COLF.ink, "middle", "ui"); });
    if(pin && b.pin !== false) s += `<line x1="${f1n(pin[0])}" x2="${f1n(pin[0])}" y1="${f1n(pin[1])}" y2="${f1n(y + h)}" stroke="${VIO}" stroke-width="2" stroke-dasharray="5 4"/>`;
    y += h; const L = (b.at || []).slice().sort((p, q) => p[0] - q[0]); if(L.length){ const c = spreadX(L.map(z => [X(z[0]), chW(z[1], 17) + 2]), 1, W - 1, 8); L.forEach((z, j) => { s += `<path d="M${f1n(X(z[0]))} ${f1n(y)}v5L${f1n(c[j])} ${f1n(y + 9)}" fill="none" stroke="${z[2] || COLF.line}" stroke-width="1.8"/>` + txG(c[j], y + 24, z[1], 17, z[2] || COLF.ink, "middle", "ui"); }); y += 28; }
    y += i < B.length - 1 ? 9 : 5;
  });
  return { s, W, H:y, X, V, row, h };
}
const pctP = (B, o) => { const g = pctG(B, o); return svgQ(g.W, g.H, g.s, "pctP", o.aria || "A bar with a percentage ruler"); };
/* p% of A, with the part shaded. o: cuts: every how many per cent; q: which number is asked for: "v" the part, "p" the percentage, "" none */
const ofP = (p, A, u, o) => { o = o || {}; const v = A * p / 100, m = Math.max(100, p); return pctP([{ segs:[[0, A, "w"]].concat([[0, Math.min(v, A), "p"]], v > A ? [[A, v, "u"]] : []), cuts:o.cuts ? [A * o.cuts / 100, Math.max(A, v)] : null, at:[[v, o.q === "v" ? "?" : amT(v, u), o.q === "v" ? PINK : COLF.a], [A, amT(A, u)]] }], { max:A * m / 100, rul:o.noR ? null : { W:A, max:m, marks:[[p, o.q === "p" ? "?" : pT(p), o.q === "p" ? PINK : COLF.a]] }, aria:o.aria || `A bar for ${amT(A, u)}, with part of it shaded` }); };
/* before and now. q: "n" the new amount, "c" the change, "p" the percentage */
function chgP(A, N, u, o){
  o = o || {}; const up = N > A, lo = Math.min(A, N), hi = Math.max(A, N), k = N / A * 100, d = Math.abs(k - 100), cc = up ? COLF.b : PINK, c = `${up ? "+" : MINUS}${o.q === "c" || o.q === "n" || o.hc ? "?" : amT(Math.abs(N - A), u)}`;
  return pctP([{ segs:[[0, A, "p"]], cuts:o.cuts ? [A * o.cuts / 100, A] : null, in:o.cuts ? null : [[0, A, `before: ${o.hid === "A" ? "?" : amT(A, u)}`, "#1e3a8a"]], name:o.cuts ? `before: ${amT(A, u)}` : null }, { segs:up ? [[0, A, "p"], [A, N, "u"]] : [[0, N, "p"], [N, A, "d", "h"]], in:[[lo, hi, c, cc], [0, lo, "now", "#1e3a8a"]], at:[[N, o.q === "n" || o.q === "c" ? "?" : amT(N, u), o.q === "n" || o.q === "c" ? PINK : COLF.ink]] }], { max:hi, rul:{ W:A, max:up ? k : 100, marks:[[(100 + k) / 2, o.q === "p" ? "?" : `${up ? "+" : MINUS}${pT(d)}`, o.q === "p" ? PINK : cc]] }, aria:"Two bars: before, and now" });
}
/* the known part, and the whole that isn’t known. g: the size of the equal parts */
function backP(k, v, u, o){
  o = o || {}; const up = k > 100, ch = !!o.ch, m = Math.max(100, k); return pctP([{ segs:up ? [[0, 100, "p"], [100, k, "u"]] : [[0, k, "p"], [k, 100, ch ? "d" : "n", ch ? "h" : "d"]], cuts:o.g ? [o.g, m] : null, at:[[k, amT(v, u), COLF.a], [100, "?", PINK]] }], { max:m, rul:{ W:100, max:m, marks:[[k, o.hidK ? "?" : pT(k), o.hidK ? PINK : up ? COLF.b : COLF.a]] }, aria:`A bar. ${o.hidK ? "Part" : pT(k)} of it is ${amT(v, u)}` });
}
/* the price with GST, as 11 equal parts */
const gstP = (T, o) => { o = o || {}; return pctP([{ segs:[[0, 100, "p"], [100, 110, "g"]], cuts:[10, 110], at:[[110, o.t || amT(T, "$"), COLF.ink]].concat(o.b ? [[100, o.b, o.b === "?" ? PINK : COLF.a]] : []), in:o.g ? [[100, 110, o.g, "#92400e"]] : null }], { max:110, rul:{ W:100, max:110, marks:[[110, o.hidK ? "?" : "110%", o.hidK ? PINK : COLF.b]], nums:null, every:50 }, aria:"The price with GST, cut into 11 equal parts" }); };
/* what it cost, and what it sold for */
function plP(a, b, o){ o = o || {}; const up = b > a, lo = Math.min(a, b), hi = Math.max(a, b), c = Math.abs(b - a); return pctP([{ segs:[[0, a, "p"]], in:[[0, a, `cost ${o.hid === "a" ? "?" : amT(a, "$")}`, "#1e3a8a"]] }, { segs:up ? [[0, a, "p"], [a, b, "ok"]] : [[0, b, "p"], [b, a, "d", "h"]], in:[[0, lo, up ? "covers the cost" : `sold for ${o.hid === "b" ? "?" : amT(b, "$")}`, "#1e3a8a"], [lo, hi, o.q === "c" || o.hid ? "?" : `${up ? "profit" : "loss"} ${amT(c, "$")}`, up ? "#166534" : PINK]], at:up ? [[b, `sold for ${o.hid === "b" ? "?" : amT(b, "$")}`, "#0f766e"]] : null }], { max:hi, h:40, rul:o.of ? { W:o.of === "s" ? b : a, max:Math.max(100, hi / (o.of === "s" ? b : a) * 100), marks:o.p === false ? [] : [[(lo + hi) / 2 / (o.of === "s" ? b : a) * 100, "?", PINK]] } : null, aria:`It cost ${amT(a, "$")} and sold for ${amT(b, "$")}` }); }
/* a receipt. L: [words, amount or "?", bold] */
function recQ(L, title){ const W = 300, rh = 31; let y = 40, s = `<path d="M6 6H${W - 6}V${y + L.length * rh + 14}l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7H6z" fill="#fff" stroke="#94a3b8" stroke-width="1.8" stroke-linejoin="round"/>` + txG(W / 2, 28, title || "Receipt", 15, COLF.mut, "middle", "ui"); L.forEach(([a, b, bold]) => { if(bold) s += `<line x1="20" x2="${W - 20}" y1="${y + 3}" y2="${y + 3}" stroke="#475569" stroke-width="1.6"/>`; s += txG(22, y + 23, a, bold ? 16.5 : 15.5, bold ? COLF.ink : COLF.mut, "start", "ui"); if(b === "?") s += `<rect x="${W - 82}" y="${y + 6}" width="60" height="23" rx="6" fill="#fdf2f8" stroke="${PINK}" stroke-width="2"/>` + txG(W - 52, y + 23, "?", 17, PINK, "middle", "ui"); else s += txG(W - 22, y + 23, b, bold ? 18 : 17, COLF.ink, "end"); y += rh; }); return svgQ(W, y + 16, s, "recP", "A receipt: " + L.map(z => `${z[0]} ${z[1]}`).join(", ")); }
const $2 = v => `$${v.toFixed(2)}`;

/* =====================================================================
   AN ANSWER THAT IS DRAGGED (end): the end of a bar, to where it goes.
   z: { mk(v, st) → [bars, how] for pctG, with v where the end is, i: which bar, max, v0, sol, tol, snap, step, chk(v) → a message, say }
   What is dragged is never saved.
   ===================================================================== */
const ENDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "end", Object.assign({ why:o.why, i:0, v:null, tol:1e-6, snap:0, step:1 }, z))); it.calc = false; return it; };
const endV = s => isDone(s) && !s.last ? s.sol : s.v == null ? s.v0 : s.v;
function endG(s){
  const done = isDone(s), st = done ? "ok" : s.mk0 ? "bad" : "open", v = endV(s), g = pctG(...s.mk(v, st)), c = done ? COLF.ok : st === "bad" ? COLF.bad : COLF.a, x = g.X(v * s.u), y = g.row[s.i]; s.g = g;
  return g.s + (done ? "" : `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The end of the bar. Use the arrow keys." aria-valuenow="${Math.round(v)}"><rect x="${f1n(x - 4)}" y="${f1n(y - 5)}" width="8" height="${g.h + 10}" rx="4" fill="${c}"/><circle cx="${f1n(x)}" cy="${f1n(y + g.h / 2)}" r="13" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M${f1n(x - 3)} ${f1n(y + g.h / 2 - 5)}l-5 5l5 5M${f1n(x + 3)} ${f1n(y + g.h / 2 - 5)}l5 5l-5 5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}
function endHTML(it, s){ const done = isDone(s), h = endG(s), g = s.g; return `<div class="plotQ bdQ m-end${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="endS" viewBox="0 0 ${g.W} ${f1n(g.H)}" role="group" aria-label="A bar. Drag its end, or use the arrow keys."><g id="endG">${h}</g>${done ? "" : `<rect id="endHit" width="${g.W}" height="${f1n(g.H)}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${s.v == null ? s.say || "Drag the end of the bar." : "Drag it again to change it."}</span></div>`}</div>`; }
function bindEnd(s){
  const svg = $("endS"), G1 = $("endG"); let D = null;
  const draw = f => { G1.innerHTML = endG(s); $("bdM").textContent = "Drag it again to change it."; if(f){ const e = G1.querySelector("[data-h]"); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.g.W, r.height / s.g.H); return [(e.clientX - r.left - (r.width - s.g.W * z) / 2) / z, (e.clientY - r.top - (r.height - s.g.H * z) / 2) / z]; };
  const near = p => { const y = s.g.row[s.i]; return p[1] > y - 22 && p[1] < y + s.g.h + 22 && p[0] > -4 && p[0] < s.g.W + 4; };
  const set = x => { let v = clamp(s.g.V(x) / s.u, s.min || 0, s.max); if(s.snap) v = Math.round(v / s.snap) * s.snap; v = r6(clamp(v, s.min || 0, s.max)); if(v !== s.v){ s.v = v; s.mk0 = 0; draw(); } };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); if(!near(p)) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} const x = s.g.X(endV(s) * s.u); D = { dx:Math.abs(p[0] - x) < 22 ? x - p[0] : 0 }; svg.classList.add("drag"); if(!D.dx) set(p[0]); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = near(p) ? "grab" : ""; return; } set(p[0] + D.dx); });
  const up = () => { D = null; svg.classList.remove("drag"); }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && near(at(e.touches[0]))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1 }[e.key]; if(!d) return; e.preventDefault(); const z = s.snap || s.step; s.v = r6(clamp(endV(s) + d * z, s.min || 0, s.max)); s.mk0 = 0; draw(true); });
}
function markEnd(it, s){
  if(s.v == null) return { invalid:"Drag the end of the bar first." }; if(Math.abs(s.v - s.sol) <= s.tol + 1e-9) return { ok:true };
  s.mk0 = 1; const m = s.chk ? s.chk(s.v) : ""; return { ok:false, fix:`${m ? m + " " : ""}${s.why()}` };
}
/* a number that is close to it, for a message: “about 40%” */
const abP = v => `${vs(Math.round(v))}%`;
