/* =====================================================================
   THE MODEL FOR ORDER OF OPERATIONS: the tool’s own engine (OO, cut from
   its page by build.py). A number sentence describes a picture: the tiles
   come first, then the words, then the symbols, then one amount is made
   at a time. Every tile keeps its name, so it slides to where it goes.
     { src:"5 + 3 × 5", seq:["pic", "say", "sym", "go"], oth: true }
   ===================================================================== */
const rootO = src => OO.parse(src), RUNS = new Map();
const runO = src => { if(!RUNS.has(src)) RUNS.set(src, OO.build(src, 160)); return RUNS.get(src); };
const valO = src => runO(src).value, hasNegN = n => n.t === "num" ? n.v < 0 : n.t === "pile" ? n.tiles.some(t => t.s < 0) : n.t === "grp" ? hasNegN(n.e) : hasNegN(n.a) || hasNegN(n.b), negO = src => runO(src).states.some(hasNegN);
const noDash = t => String(t).replace(/ — /g, ": ");
/* the words and the symbols of a sentence, on the page and as plain text. As in the tool (teacher decision, 19 Oct 2026), a run of the same
   kind of sign is shown with the brackets that the convention puts in: (20 ÷ 5) × 2. symT is the sentence as it is typed, dspT as it is shown */
const wdsT = src => OO.wordsPlain(rootO(src), { div:"frac" }), symT = src => OO.symText(rootO(src), true, { noAuto:true }), dspT = src => OO.symText(rootO(src), true);
const symH = t => `<span class="nw eqn">${String(t).replace(/ /g, "\u00a0")}</span>`, SY = src => symH(dspT(src)), WD = src => `<span class="oW">${wdsT(src)}</span>`, NO = v => symH(OO.fmt(v));
/* ---------- drawing ---------- */
const TCOL = { p:["#4ade80", "#15803d", "rgba(5,46,22,.8)"], n:["#ef4444", "#b91c1c", "rgba(255,255,255,.95)"] };
function tileH(t, x, y, z, sg, k){
  const red = t.s < 0 || t.mark && !sg, c = red ? TCOL.n : TCOL.p, f = v => f2(v), T0 = OO.T;
  const op = t.op == null ? t.fade ? .24 : 1 : t.op, kk = k == null ? 1 : k;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(z * kk)})"${op < .995 ? ` opacity="${f(op)}"` : ""}><rect width="${T0}" height="${T0}" rx="8" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.5"${t.fade ? ' stroke-dasharray="6 4"' : ""}/>${sg && !t.mark ? `<path d="M12 20H28${t.s > 0 ? "M20 12V28" : ""}" stroke="${c[2]}" stroke-width="3.6" stroke-linecap="round" fill="none"/>` : ""}${sg && t.mark ? '<path d="M9 9L31 31M31 9L9 31" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>' : ""}</g>`;
}
/* only the tiles, as big as they fit: a picture for the card */
function picO(src, o){
  o = Object.assign({ W:430, H:190, pad:8, cap:.84 }, o || {}); const root = runO(src).root, L = OO.layout(root, { paper:true, measure:() => 0, div:"frac" }), X = L.tiles.map(t => t.x), Y = L.tiles.map(t => t.y), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) + OO.T - x0, h = Math.max(...Y) + OO.T - y0;
  const s = Math.min((o.W - 2 * o.pad) / w, (o.H - 2 * o.pad) / h, o.cap), H = Math.round(h * s + 2 * o.pad), W = o.snug ? Math.round(w * s + 2 * o.pad) : o.W, sg = o.sg == null ? negO(src) : o.sg;
  return `<svg class="pcPic ooS ${o.cls || ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A picture made of tiles")}">${L.tiles.map(t => tileH(t, (W - w * s) / 2 + (t.x - x0) * s, o.pad + (t.y - y0) * s, s, sg)).join("")}</svg>`;
}
const HUE = OO.HUES;
/* a state of the sentence on a board: tiles and words by name. ext: the size that every state of this question fits in */
function layOO(states, W, H){
  let wf = OO.WF, ex = null, Ls = null, z = 1; const m = 12;
  for(let t = 0; t < 9; t++){ const M = (tx, k) => k === "sym" ? chW(tx, OO.SYMF) * 1.04 : chW(tx, wf) * 1.1; Ls = states.map(st => OO.layout(st, { measure:M, div:"frac" })); ex = { w:Math.max(...Ls.map(l => l.w)), h:Math.max(...Ls.map(l => l.h)) + (wf - OO.WF) * .4 }; z = Math.min((W - 2 * m) / ex.w, (H - 2 * m) / ex.h, 1.15); if(wf * z >= (W < 430 ? 11 : 14) || wf > 54) break; wf *= 1.14; }
  return { Ls, ex, z, wf, P0:OO.layout(states[0], { paper:true, measure:() => 0, div:"frac" }) };
}
function spritesOO(A, i, sh, W, H, sg){
  /* with no words yet, a part that is taken out of an amount stays beside what is left of it: ten tiles, six of them red */
  const L = sh.pic ? A.P0 : A.Ls[i], z = sh.pic ? Math.min(A.z * 1.12, 1.15, (W - 24) / L.w) : A.z, ox = (W - L.w * z) / 2, oy = sh.pic ? (H - L.h * z) / 2 : (H - A.ex.h * z) / 2, M = new Map(), X = new Map();
  if(!sh.no) L.tiles.forEach(t => M.set(t.id, Object.assign({}, t, { X:ox + t.x * z, Y:oy + t.y * z, z, op:t.fade ? .24 : 1 })));
  L.texts.forEach(t => { const sy = t.kind === "sym" || t.kind === "op"; if(sy ? !sh.sym : !sh.say) return; X.set(t.key, { x:ox + t.x * z, y:oy + t.y * z, fs:(sy ? OO.SYMF : A.wf) * z, sy, h:esc(t.text), c:t.hue != null ? HUE[t.hue] : sy ? "#0f172a" : "#475569" }); });
  return { M, X, sg };
}
const wordX = z => `<text x="${f2(z.x)}" y="${f2(z.y)}" font-size="${f2(z.fs)}" class="${z.sy ? "ooM" : "ui"}" text-anchor="middle" font-weight="${z.sy ? 500 : 800}" fill="${z.c}"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${z.h}</text>`;
function mixOO(A, B, t){
  const e = ease(clamp(t, 0, 1)), lp = (a, b) => a + (b - a) * e; let h = "";
  if(A) A.M.forEach((z, k) => { if(!B.M.has(k)) h += tileH(Object.assign({}, z, { op:z.op * clamp(1 - t * 2.2, 0, 1) }), z.X, z.Y, z.z, A.sg); });
  B.M.forEach((z, k) => { const a = A && A.M.get(k); if(a){ const q = t < .5 ? a : z; h += tileH(Object.assign({}, z, { s:q.s, mark:q.mark, fade:q.fade, op:lp(a.op, z.op) }), lp(a.X, z.X), lp(a.Y, z.Y), lp(a.z, z.z), B.sg); return; } const u = A ? clamp((t - .4) / .5, 0, 1) : 1; if(u > 0) h += tileH(Object.assign({}, z, { op:z.op * u }), z.X, z.Y, z.z, B.sg); });
  if(A) A.X.forEach((z, k) => { const b = B.X.get(k); if(!b || b.h !== z.h) h += wordX(Object.assign({}, z, { op:clamp(1 - t * 2.4, 0, 1) })); });
  B.X.forEach((z, k) => { const a = A && A.X.get(k); h += wordX(a && a.h === z.h ? Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y), fs:lp(a.fs, z.fs) }) : Object.assign({}, z, A ? { op:clamp((t - .5) / .45, 0, 1) } : {})); });
  return h;
}
const STEPN = { mul:"Make one amount", div:"Make one amount", count:"How many?", add:"Put together", addmix:"Put together", cancel:"Zero pairs", zp:"Add zero pairs", out:"Take it out", sub:"Take away" };
ENG.oo = mkEng({
  derive(q){ const run = runO(q.src), o1 = q.oth ? (OO.otherReading(run.root) || {}).run : null, o = o1 && o1.maxTiles <= 72 ? o1 : null; return { q, run, alt:o || null, sg:negO(q.src) || !!(o && o.states.some(hasNegN)) }; },
  steps(R, q){
    const r = R.run, L = [], w = OO.wordsPlain(r.root, { div:"frac" }), n = r.steps.length;
    q.seq.forEach(k => {
      if(k === "pic") L.push({ id:"pic", t:"The picture", tip:"What amounts can you see?", sc:{ i:0, pic:1 } });
      if(k === "say") L.push({ id:"say", t:"Say what you see", tip:`${cap(w)}.`, sc:{ i:0, say:1 } });
      if(k === "sym") L.push({ id:"sym", t:"Write it", tip:`${cap(w)}: ${symH(OO.symText(r.root, true))}.`, sc:{ i:0, say:1, sym:1 } });
      if(k === "txt") L.push({ id:"txt", t:"Read it", tip:"How would you say it?", sc:{ i:0, sym:1, no:1 } });
      if(k === "wds") L.push({ id:"wds", t:"Say it", tip:`${cap(w)}.`, sc:{ i:0, say:1, sym:1, no:1 } });
      if(k === "all") L.push({ id:"all", t:"See it", tip:"Each amount is a part of the picture.", sc:{ i:0, say:1, sym:1 } });
      if(k === "go") r.steps.forEach((d, i) => { const last = i === n - 1; L.push({ id:"r" + (i + 1), t:STEPN[d.kind] || "Next", dur:1500, tip:noDash(OO.cueFor(r.states[i], d, { div:"frac" })) + (last ? ` That leaves ${NO(r.value)}.`.replace("That leaves", d.kind === "cancel" || d.kind === "sub" ? "That leaves" : "That makes") : ""), sc:{ i:i + 1, say:1, sym:1 } }); });
      if(k === "oth" && R.alt) L.push({ id:"oth", t:"The other reading", dur:1500, tip:`${symH(OO.symText(R.alt.root, true))} says “${OO.wordsPlain(R.alt.root, { div:"frac" })}”. ${R.alt.value === r.value ? "It makes the same number, but it is another picture." : `That is another picture, and it makes ${NO(R.alt.value)}.`}`, sc:{ alt:1, i:0, say:1, sym:1 } });
    });
    if(q.say) L.forEach(z => { const y = q.say[z.id]; if(y){ if(y[0]) z.t = y[0]; z.tip = y[1]; } });
    return L;
  },
  draw(R, cur, prev, pr, G){
    const key = `${G.W}x${G.H}`; if(R.key !== key){ R.key = key; R.A = layOO(R.run.states, G.W, G.H); R.B = R.alt ? layOO([R.alt.states[0]], G.W, G.H) : null; }
    const S1 = sc => spritesOO(sc.alt ? R.B : R.A, sc.alt ? 0 : sc.i, sc, G.W, G.H, R.sg), B = S1(cur.sc); return pr >= 1 || !prev ? mixOO(null, B, 1) : mixOO(S1(prev.sc), B, pr);
  }
});
const ooQ = (src, q, o) => Object.assign({ eng:"oo", view:"Say what you see", mq:Object.assign({ tab:1, src, seq:["pic", "say", "sym", "go"] }, q || {}) }, o || {});
