/* =====================================================================
   THE MODEL FOR VISUAL PATTERNS: the tool's own figures (patterns.js) on
   one scale, coloured in one of the tool's ways of seeing them. A step is
   a scene; between two scenes every piece slides from where it was to
   where it goes. A question asks for the scenes it wants:
     { pat, w (a way of seeing), seq:["f3", "way", "new", "next", "zero",
       "sum", "far"], far: 10, ns:[1, 2, 3], say:{ step: words } }
   ===================================================================== */
const PIECE = new Map();
function pieceH(e, key){
  const k = [e.t, key, e.r || 0, e.s || 0, e.a || 0, e.L || 0, e.headAtStart ? 1 : 0, e.pts ? e.pts.join() : ""].join("|");
  if(!PIECE.has(k)){ const g = VP.drawEl(Object.assign({}, e, { x:0, y:0 }), null); VP.paintEl(g, key, false); PIECE.set(k, g.innerHTML); }
  return PIECE.get(k);
}
const colKey = (p, e, w) => e.count === false ? "t" : w == null ? p.base : typeof w === "function" ? w(e) : e.g && e.g[w] || p.base;
/* cubes from the back, tables under seats */
const zOf = e => e.t === "cube" ? (e.X + e.Y + e.Z) * 10 + e.Y : e.count === false ? -1 : 0;
const isNewP = (p, n) => { const b = new Set((VP.figure(p, n - 1) || []).map(e => e.id)); return id => !b.has(id); };
/* where the figures of a scene go on a board W × H. sl: [{ k, n, w, isNew, sum, lab, note }] */
function layVP(p, sl, W, H, o){
  o = o || {}; const f1 = VP.boxOf(VP.figure(p, 1)), pad = o.pad == null ? 14 : o.pad, gap = o.gap || clamp(W * .066, 20, 44), fs = o.fs || (W < 430 ? 12.5 : 15), fx = o.fx || fs + 1, two = sl.some(z => z.sum) || sl.some(z => z.note);
  const box = z => { const f = z.card ? null : VP.figure(p, z.n), b = f && f.length ? VP.boxOf(f) : null; return b || Object.assign({}, f1, { none:true }); }, B = sl.map(box);
  const lw = z => Math.max(chW(z.lab || `Figure ${z.n}`, fs), z.sum ? chW(z.sum, fx) : 0, z.note ? chW(z.note, fs) : 0) + 4, lab = fs * 1.55 + (two ? fx * 1.55 : 0);
  const rowsS = L => { let s = o.cap || clamp(Math.min(W, H * 1.5) / 11, 30, 62); for(let t = 0; t < 7; t++){ let sw = 0, fw = 0; L.forEach(i => { if(B[i].w * s < lw(sl[i])) fw += lw(sl[i]); else sw += B[i].w; }); const free = W - 2 * pad - gap * (L.length - 1) - fw, a = sw ? free / sw : 99; s = Math.min(s, Math.max(1, a)); } return s; };
  const mh = L => Math.max(...L.map(i => B[i].h)), all = sl.map((z, i) => i), far = sl.findIndex(z => z.big);
  const plan = P => { const free = H - 2 * pad - P.length * lab - (P.length - 1) * 12, s = Math.min(...P.map(rowsS), free / P.reduce((a, L) => a + mh(L), 0)); return { P, s }; };
  const cand = [plan([all])]; if(sl.length > 2 && !o.one){ if(far > 0) cand.push(plan([all.filter(i => i !== far), [far]])); else for(let k = sl.length - 1; k >= sl.length / 2; k--) cand.push(plan([all.slice(0, k), all.slice(k)])); }
  let best = cand[0]; cand.slice(1).forEach(c => { if(c.s > best.s * (far > 0 ? 1.12 : W < 430 ? 1.25 : 1.6)) best = c; }); const s = best.s, out = [];
  let y = (H - best.P.reduce((a, L) => a + mh(L) * s + lab, 0) - (best.P.length - 1) * 12) / 2;
  best.P.forEach(L => { const h = mh(L) * s, ws = L.map(i => Math.max(B[i].w * s, lw(sl[i]))), tot = ws.reduce((a, b) => a + b, 0) + gap * (L.length - 1); let x = (W - tot) / 2;
    L.forEach((i, j) => { const b = B[i], cx = x + ws[j] / 2, top = p.align === "bottom" ? y + h - b.h * s : y + (h - b.h * s) / 2; out[i] = { s, tx:cx - (b.minX + b.w / 2) * s, ty:top - b.minY * s, cx, yL:y + h + fs * 1.25, yS:y + h + fs * 1.25 + fx * 1.55, none:b.none, bx:[cx - b.w * s / 2, top, b.w * s, b.h * s], x0:x, x1:x + ws[j], top:y, bot:y + h, dv:j ? x - gap / 2 : null }; x += ws[j] + gap; });
    y += h + lab + 12; });
  return { P:out, s, fs, fx };
}
/* the pieces and the words of a scene, by name */
function spritesVP(p, sc, W, H, o){
  const L = layVP(p, sc.sl, W, H, o), M = new Map(), X = new Map();
  sc.sl.forEach((z, i) => { const q = L.P[i], f = z.card ? [] : VP.figure(p, z.n), nw = z.isNew ? isNewP(p, z.n) : null;
    if(q.dv != null) X.set(z.k + "|", { t:"dv", x:q.dv, y:q.top - L.fs * .3, h:q.yL });
    if(q.none) X.set(z.k + "!", { t:"none", x:q.bx[0], y:q.bx[1], w:q.bx[2], h:q.bx[3], fs:L.fs, say:z.card ? "too big to draw" : f === null ? "can’t be drawn" : "nothing" });
    (f || []).forEach(e => { const fr = nw && nw(e.id) && e.count !== false; M.set(z.k + ":" + e.id, { e, col:fr ? "N" : colKey(p, e, z.w), op:nw && !fr ? .34 : 1, x:q.tx + e.x * q.s, y:q.ty + e.y * q.s, s:q.s, z:i * 1e4 + zOf(e), n:z.n, b:z.big ? bornVP(p, e.id, z.n) : 0, sl:z }); });
    X.set(z.k + "l", { t:"tx", x:q.cx, y:q.yL, h:z.lab || `Figure ${z.n}`, fs:L.fs, c:"#334155", b:800 });
    if(z.sum) X.set(z.k + "s", { t:"tx", x:q.cx, y:q.yS, h:z.sum, fs:L.fx, c:"#0f172a", b:700, m:true }); if(z.note) X.set(z.k + "n", { t:"tx", x:q.cx, y:q.yS, h:z.note, fs:L.fs, c:"#475569", b:700 }); });
  return { M, X, L };
}
const BORN = new Map(), bornVP = (p, id, n) => { const k = p.id + ":" + n; if(!BORN.has(k)){ const m = {}; for(let i = 1; i <= n; i++) (VP.figure(p, i) || []).forEach(e => { if(m[e.id] == null) m[e.id] = i; }); BORN.set(k, m); } return BORN.get(k)[id] || 1; };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, f2 = v => (Math.round(v * 100) / 100).toString();
const drawP = z => `<g transform="translate(${f2(z.x)} ${f2(z.y)}) scale(${f2(z.s * (z.k == null ? 1 : z.k))})"${z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${pieceH(z.e, z.col)}</g>`;
const drawX = z => z.t === "dv" ? `<path d="M${f2(z.x)} ${f2(z.y)}V${f2(z.h)}" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}/>` : z.t === "none" ? `<g opacity="${f2(z.op == null ? 1 : z.op)}"><rect x="${f2(z.x + z.w / 2 - Math.max(z.w, z.fs * 9.4) / 2)}" y="${f2(z.y + z.h / 2 - Math.max(z.h, z.fs * 3.4) / 2)}" width="${f2(Math.max(z.w, z.fs * 9.4))}" height="${f2(Math.max(z.h, z.fs * 3.4))}" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="6 5"/><text x="${f2(z.x + z.w / 2)}" y="${f2(z.y + z.h / 2 + z.fs * .35)}" font-size="${f2(z.fs * .92)}" class="ui" font-weight="700" text-anchor="middle" fill="#475569">${z.say}</text></g>`
  : `<text x="${f2(z.x)}" y="${f2(z.y)}" font-size="${f2(z.fs)}" class="${z.m ? "vpM" : "ui"}" font-weight="${z.b}" text-anchor="middle" fill="${z.c}"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${z.h}</text>`;
/* one scene turning into the next: t from 0 to 1. What is there moves first, then the new pieces arrive */
function mixVP(A, B, t, from){
  const e = ease(clamp(t / .5, 0, 1)), out = [], lp = (a, b) => a + (b - a) * e;
  if(A) A.M.forEach((z, k) => { if(!B.M.has(k)) out.push(Object.assign({}, z, { op:z.op * (1 - e) })); });
  B.M.forEach((z, k) => { const a = A && A.M.get(k); if(a){ out.push(Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y), s:lp(a.s, z.s), op:lp(a.op, z.op), col:e < .5 ? a.col : z.col })); return; }
    if(!A){ out.push(z); return; } const N = z.n, st = z.b ? N > from + 1 ? .46 + clamp((z.b - from) / (N - from + .001), 0, 1) * .4 : .7 : z.sl.big2 && isNewP(z.sl.p, N)(z.e.id) ? .74 : .48, q = clamp((t - st) / .13, 0, 1); if(q > 0) out.push(Object.assign({}, z, { op:z.op * q, k:.6 + .4 * ease(q) })); });
  out.sort((a, b) => a.z - b.z); let h = out.map(drawP).join("");
  B.X.forEach((z, k) => { const a = A && A.X.get(k); h += drawX(a ? Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y) }, z.t === "dv" ? { h:lp(a.h, z.h) } : { fs:lp(a.fs, z.fs) }) : Object.assign({}, z, A ? { op:clamp((t - .55) / .4, 0, 1) } : {})); });
  if(A) A.X.forEach((z, k) => { if(!B.X.has(k)) h += drawX(Object.assign({}, z, { op:clamp(1 - t * 2.4, 0, 1) })); });
  return h;
}
/* a picture for the card: figures side by side */
function stripVP(p, sl, o){
  o = Object.assign({ W:470, H:196, pad:8, cap:34, fs:13 }, o || {}); if(typeof sl[0] === "number") sl = sl.map(n => ({ n })); sl = sl.map((z, i) => Object.assign({ k:"f" + z.n + (z.k || "") }, z, o.w != null && z.w === undefined ? { w:o.w } : {}));
  if(!o.fixH){ const T = layVP(p, sl, o.W, 4000, o), q = T.P, lo = Math.min(...q.map(z => z.top)), hi = Math.max(...q.map(z => z.yS)); const need = hi - lo + 2 * o.pad + (sl.some(z => z.sum || z.note) ? 4 : -T.fx * 1.3); o.H = Math.min(o.H, Math.max(70, need)); }
  const B = spritesVP(p, { sl }, o.W, o.H, o), Q = B.L.P, x0 = Math.max(0, Math.min(...Q.map(z => z.x0)) - o.pad), x1 = Math.min(o.W, Math.max(...Q.map(z => z.x1)) + o.pad), vw = Math.max(x1 - x0, 110), vx = (x0 + x1 - vw) / 2;      /* no empty space at the sides: the words stay readable in a narrow card */
  return `<svg class="pcPic vpS ${o.cls || ""}" style="--gw:${Math.round(vw * (o.up || 1.25))}px" viewBox="${f2(vx)} 0 ${f2(vw)} ${f2(o.H)}" role="img" aria-label="${esc(o.aria || sl.map(z => z.lab || `Figure ${z.n}`).join(", ") + ` of the pattern “${p.name}”`)}">${mixVP(null, B, 1)}</svg>`;
}
/* ---------- an engine with the same handles as the teaching tools' (c7_model.js drives it) ---------- */
function mkEng(api){
  const S = { set:{ tab:1 }, q:null, R:null, step:1, pr:1, votes:{} }, G = {}, ST = [], IDX = {};
  return { S, G, ST, IDX, NB, reset(){ if(api.reset) api.reset(); }, derive:q => api.derive(q), tipOf:s => s.tip || "",
    buildSteps(){ ST.length = 0; Object.keys(IDX).forEach(k => delete IDX[k]); [{ id:"_", t:"", tip:"" }].concat(api.steps(S.R, S.q)).forEach(z => ST.push(Object.assign({ dur:1300 }, z))); ST.forEach((s, i) => { IDX[s.id] = i; }); },
    layoutBoard(){ const w = $("boardWrap"); G.W = Math.max(260, w.clientWidth); G.H = Math.max(170, w.clientHeight); $("board").setAttribute("viewBox", `0 0 ${G.W} ${G.H}`); },
    renderBoard(){ $("board").innerHTML = api.draw(S.R, ST[S.step], S.step > 1 ? ST[S.step - 1] : null, S.pr, G); } };
}
ENG.vp = mkEng({
  derive:q => ({ q, p:PAT[q.pat], w:q.w == null ? null : q.w, ns:q.ns || [1, 2, 3] }),
  steps(R, q){
    const { p, w, ns } = R, sl = (L, f) => L.map(n => Object.assign({ k:"f" + n, n }, f ? f(n) : {})), pl = p.noun[1], hasW = w != null && !!(WAY[p.id] || {})[w], l3 = ns[ns.length - 1];
    const D = {
      f3:() => ({ t:ns.length === 1 ? `Figure ${ns[0]}` : "Look", tip:"What stays the same? What grows?", sc:{ sl:sl(ns) } }),
      way:() => ({ t:"See it in parts", tip:hasW ? `Figure ${l3} has ${sayW(p.id, w, l3)}.` : `${p.ways[w]}.`, sc:{ sl:sl(ns, () => ({ w })) } }),
      new:() => ({ t:"What is new?", tip:p.nonlinear ? "The orange ones are new. Is it the same number each time?" : `The orange ones are new. There ${slP(p) === 1 ? "is" : "are"} ${slP(p)} more each time.`, sc:{ sl:sl(ns, n => n === 1 && !(VP.figure(p, 0) || []).length ? {} : { isNew:n > 1 }) } }),
      sum:() => ({ t:"Write it as a sum", tip:`Each part of the sum is a part of the picture. Figure ${l3} is ${NW(sumW(p.id, w, l3))}.`, sc:{ sl:sl(ns, n => ({ w, sum:sumW(p.id, w, n) })) } }),
      next:() => ({ t:`Figure ${l3 + 1}`, tip:hasW ? `Figure ${l3 + 1} has ${sayW(p.id, w, l3 + 1)}.` : `${cap(cntP(p, l3 + 1) + "")} ${pl}.`, dur:1900, sc:{ sl:sl(ns.concat([l3 + 1]), n => ({ w, p, big2:n === l3 + 1 })) } }),
      zero:() => ({ t:"Go back to figure 0", tip:VP.figure(p, 0) === null ? "Going back takes away too many. There is no figure 0." : icP(p) === 0 ? "Nothing is left, so figure 0 is empty." : `Take away what is new in figure 1. ${icP(p) === 1 ? "There is 1" : `There are ${icP(p)}`} left.`, dur:1700, sc:{ sl:sl([0].concat(ns), () => ({ w })) } }),
      far:() => ({ t:`Figure ${q.far}`, tip:hasW ? `${cap(sayW(p.id, w, q.far))}: ${NW(sumW(p.id, w, q.far) + (/[+×]/.test(sumW(p.id, w, q.far)) ? ` = ${sumV(p.id, w, q.far)}` : ""))}.` : `${cntP(p, q.far)} ${pl}.`, dur:2600, sc:{ sl:sl(ns, () => ({ w })).concat([{ k:"far", n:q.far, w, big:true, card:bigF(p, q.far), sum:hasW ? sumW(p.id, w, q.far) : null }]) } })
    };
    return q.seq.map(k => { const z = D[k](); z.id = k; if(q.say && q.say[k]){ const y = q.say[k]; if(y[0]) z.t = y[0]; z.tip = y[1]; } return z; });
  },
  draw(R, cur, prev, pr, G){ const B = spritesVP(R.p, cur.sc, G.W, G.H); if(pr >= 1 || !prev) return mixVP(null, B, 1); return mixVP(spritesVP(R.p, prev.sc, G.W, G.H), B, pr, R.ns[R.ns.length - 1]); }
});
const bigF = (p, n) => n > 12 || VP.sizeOf(p, n) > 130;
const vpQ = (q, o) => Object.assign({ eng:"vp", view:"Visual Patterns", mq:Object.assign({ tab:1, ns:[1, 2, 3], seq:["f3"] }, q) }, o || {});
