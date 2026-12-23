/* =====================================================================
   DRAWING — both models are drawn as strings, in the pixels of the board
   (or of a card's picture). Every step has its own amount done, 0 to 1,
   so Show me and Back play the same move forwards and backwards.
   ===================================================================== */
const DR = (() => {
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const at = (x, y) => f1(x) + " " + f1(y);
  const lerp = (a, b, e) => a + (b - a) * e;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const MINUS1 = "−";
  /* numbers: up to 3 decimal places here, a narrow space for thousands from five digits */
  const group = s => s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, "\u202F") : s;
  const vs = (x, dp) => { const t = (Math.round(Math.abs(x) * 10 ** (dp || 3)) / 10 ** (dp || 3)).toFixed(dp || 3).replace(/\.?0+$/, ""), [ip, d] = t.split("."); return (x < 0 && +t !== 0 ? MINUS1 : "") + group(ip) + (d ? "." + d : ""); };
  const fx = (x, dp) => { const t = (Math.round((Math.abs(x) + 1e-10) * 10 ** dp) / 10 ** dp).toFixed(dp), [ip, d] = t.split("."); return (x < 0 && +t !== 0 ? MINUS1 : "") + group(ip) + (d ? "." + d : ""); };
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  /* how wide some words are, near enough: the two fonts, at one size */
  const txW = (s, fs, ui) => [...String(s).replace(/<[^>]+>/g, "")].reduce((a, c) => a + (/[\u202F\u00a0 .,’'il|]/.test(c) ? .3 : /[mwMW%]/.test(c) ? .82 : /[×÷=≈+−π]/.test(c) ? .72 : /[A-Z]/.test(c) ? .68 : .53), 0) * fs * (ui ? 1.02 : 1);
  /* words: a "?" that stands for a hidden number is pink; o: fs, c, a (anchor), ui, halo, op, b (weight), rot */
  function tx(x, y, h, o){
    o = o || {}; if(o.op != null && o.op <= .01) return "";
    const s = String(h).replace(/&(?!\w+;)/g, "&amp;").replace(/\?/g, `<tspan fill="#db2777" font-weight="800">?</tspan>`);
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(o.fs || 16)}" text-anchor="${o.a || "middle"}" fill="${o.c || "#0f172a"}" class="${o.ui ? "ui" : "mt"}${o.halo === false ? "" : " halo"}"${o.b ? ` font-weight="${o.b}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ""}>${s}</text>`;
  }
  const ln = (a, b, o) => { o = o || {}; if(o.op != null && o.op <= .01) return ""; return `<path d="M${at(a[0], a[1])}L${at(b[0], b[1])}" stroke="${o.c || "#0f172a"}" stroke-width="${o.sw || 2}" stroke-linecap="round" fill="none"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}/>`; };
  const pt = (d, o) => { o = o || {}; if(o.op != null && o.op <= .01) return ""; return `<path d="${d}" fill="${o.f || "none"}" stroke="${o.c || "none"}" stroke-width="${o.sw || 2}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}/>`; };
  const D2 = Math.PI / 180;
  /* an arc from angle a0 to a1 in degrees, anticlockwise from the right: in pieces of up to 90°, so a half turn never bulges */
  const f2 = v => (Math.round(v * 100) / 100).toString();
  const arcP = (cx, cy, r, a0, a1) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9)), P = a => f2(cx + r * Math.cos(a * D2)) + " " + f2(cy - r * Math.sin(a * D2)); let d = P(a0); for(let i = 1; i <= n; i++) d += `A${f2(r)} ${f2(r)} 0 0 0 ${P(a0 + (a1 - a0) * i / n)}`; return d; };
  /* a sector (or the whole circle), and just its curved edge */
  const secD = (cx, cy, r, a0, a1) => Math.abs(a1 - a0) >= 359.99 ? `M${arcP(cx, cy, r, 0, 360)}Z` : `M${f2(cx)} ${f2(cy)}L${arcP(cx, cy, r, a0, a1)}Z`;
  const arcD = (cx, cy, r, a0, a1) => `M${arcP(cx, cy, r, a0, a1)}`;
  const box = (x, y, w, h, o) => pt(`M${at(x, y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`, o);
  /* a line with an arrowhead at each end, for a length beside a shape */
  function dim(a, b, o){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(8, L / 4), w = 4, H = (p, s) => `M${at(p[0] + s * ux * h - uy * w, p[1] + s * uy * h + ux * w)}L${at(p[0], p[1])}L${at(p[0] + s * ux * h + uy * w, p[1] + s * uy * h - ux * w)}`; return ln(a, b, o) + pt(H(a, 1) + H(b, -1), o); }
  return { f1, at, lerp, ease, part, group, vs, fx, RAD, txW, tx, ln, pt, secD, arcD, box, dim, D2 };
})();
/* the board is as big as its panel; text is a share of it */
function boardSize(G, mx){ const w = document.getElementById("boardWrap"); G.W = Math.max(240, w.clientWidth); G.H = Math.max(200, w.clientHeight); G.u = clamp(Math.min(G.W / 27, G.H / 19), 13.5, mx || 21); }
function putBoard(E0, h){ const s = document.getElementById("board"); s.setAttribute("viewBox", `0 0 ${E0.G.W} ${E0.G.H}`); if(E0.G.last !== h){ s.innerHTML = h; E0.G.last = h; } }
/* how far each step has got: done, under way or still to come. H(id): 0 to 1, eased */
const stepAmt = E0 => id => { const i = E0.IDX[id]; if(i == null) return 0; return E0.S.step > i ? 1 : E0.S.step < i ? 0 : DR.ease(E0.S.pr == null ? 1 : E0.S.pr); };
