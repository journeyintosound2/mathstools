/* =====================================================================
   THE DRAWING KIT: what tools/chance/ needs from tools/relate/stage.js, cut down for one picture at a time.
   A picture is a list of { svg, z, o }; draw(list) writes it on the board. Sizes are in screen points.
   ===================================================================== */
const S = { set:{ form:"p" } };
const G = { W:800, H:500, u:16, wide:true };
const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", ans:"#15803d", unk:"#db2777", red:"#dc2626", start:"#1d4ed8", step:"#c2410c", times:"#6d28d9" };
const f1 = v => (+v).toFixed(1);
const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixC = (a, b, e) => { if(a === b) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
const rawS = (k, svg, o) => Object.assign({ svg, z:1, o:1 }, o || {});
const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
/* how wide words are, at size 1 */
function txW(s, fs, cls){ const key = (cls || "") + s; let w = TW.get(key); if(w == null){ MC.font = `800 100px ${getComputedStyle(document.documentElement).getPropertyValue(/ui/.test(cls || "ui") ? "--uiFont" : "--mathFont")}`; w = MC.measureText(String(s)).width / 100; if(!(w > 0)) w = String(s).length * .56; TW.set(key, w); } return w * fs; }
/* words on the board: fs size, c colour, a anchor, w the most room (they shrink to fit), plate a white plate behind */
function words(x, y, t, o){
  o = o || {}; let fs = o.fs || G.u; const wd = o.weight || 800; if(o.w){ const w = txW(t, fs, "ui"); if(w > o.w) fs *= o.w / w; } const a = o.a || "middle", w = txW(t, fs, "ui"), x0 = a === "middle" ? x - w / 2 : a === "end" ? x - w : x;
  return (o.plate ? `<rect x="${f1(x0 - fs * .42)}" y="${f1(y - fs * .98)}" width="${f1(w + fs * .84)}" height="${f1(fs * 1.38)}" rx="${f1(fs * .45)}" fill="${o.plate === true ? "#fff" : o.plate}"${o.edge ? ` stroke="${o.edge}" stroke-width="1.6"` : ""}/>` : "") + `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(fs)}" text-anchor="${a}" font-weight="${wd}" fill="${o.c || COL.ink}"${o.o != null ? ` opacity="${o.o}"` : ""}>${esc(t)}</text>`;
}
const txS = (k, x, y, h, o) => { o = o || {}; return rawS(k, words(x, y, h, { fs:o.fs, c:o.c, a:o.a }), { z:o.z == null ? 3 : o.z, o:o.o == null ? 1 : o.o }); };
const lnS = (k, p, q, c, o) => { o = o || {}; return rawS(k, `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c}" stroke-width="${o.sw || 2.6}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }); };
/* a stacked fraction, middle at (x, y), on its own white plate */
const fracW = (n, d, fs) => Math.max(txW(String(n), fs), txW(String(d), fs)) + fs * .3;
function fracH(x, y, n, d, fs, c, plate){ const w = fracW(n, d, fs); return (plate === false ? "" : `<rect x="${f1(x - w / 2 - fs * .12)}" y="${f1(y - fs * 1.12)}" width="${f1(w + fs * .24)}" height="${f1(fs * 2.24)}" rx="${f1(fs * .3)}" fill="#fff"/>`) + `<line x1="${f1(x - w / 2)}" y1="${f1(y)}" x2="${f1(x + w / 2)}" y2="${f1(y)}" stroke="${c}" stroke-width="${f1(Math.max(1.5, fs * .09))}"/>` + words(x, y - fs * .2, String(n), { fs, c }) + words(x, y + fs * .92, String(d), { fs, c }); }
const fracS = (sp, k, x, y, n, d, o) => sp.push(rawS(k, fracH(x, y, n, d, o.fs, o.c || COL.ink), { z:3, o:o.o }));
const cT = q => pctOf(q.v), ends10 = () => true;
/* words on the board are never too small to read on a phone */
const ft = k => Math.max(G.u * k, 11.6);
function draw(sp){ $("board").innerHTML = sp.slice().sort((a, b) => a.z - b.z).map(s => s.o != null && s.o < 1 ? (s.o <= 0 ? "" : `<g opacity="${(+s.o).toFixed(2)}">${s.svg}</g>`) : s.svg).join(""); }
function sizeBoard(){ const w = $("boardWrap"), W = Math.max(280, Math.floor(w.clientWidth)), H = Math.max(200, Math.floor(w.clientHeight)); G.W = W; G.H = H; G.u = clamp(Math.min(W / 42, H / 24), 10.5, 27); G.wide = W >= 560; $("board").setAttribute("viewBox", `0 0 ${W} ${H}`); }
