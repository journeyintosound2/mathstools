/* A strip that is 1, cut into ten again and again (2 Jan 2027). All to scale. The next tenth is opened out underneath, then the next hundredth of that.
   Sizes are whole numbers of ten-thousandths, so nothing is ever out by a hair: 1 is 10 000, a tenth 1000, a hundredth 100, a thousandth 10.
   ST.strip({ pcs:[[place, count, "q"?, words?], …] laid end to end from the left, rows:1|2|3, lab:true names each part, whole:4 whole strips as well, first:"call this 1" words for the rows })
   place: 1 tenths, 2 hundredths, 3 thousandths. "q": a part that is not known yet.
   ST.boxes(t, { p:places, ask:place, lit:place, all }) the digits in boxes, with the names of the places; ask hides one name, lit rings a digit. */
var ST = (function(){
const SZ = [1e4, 1e3, 100, 10, 1], NM = ["ones", "tenths", "hundredths", "thousandths", "ten-thousandths"], ROW = ["1", "1 tenth", "1 hundredth"], pc = x => +x.toFixed(4) + "%";
const nm = (p, c) => `${c} ${c === 1 ? NM[p].slice(0, -1) : NM[p]}`;
function strip(o){
  const P = o.pcs || [], end = P.reduce((s, x) => s + x[1] * SZ[x[0]], 0), n = o.rows || 1, W = [[0, 1e4]], names = o.first || ROW;
  for(let i = 1; i < n; i++){ const w = SZ[i], a = Math.min(Math.floor(end / w) * w, W[i - 1][1] - w); W.push([a, a + w]); }
  const lab = W.map(() => ""); let at = 0; const body = W.map(() => "");
  P.forEach(g => { const [p, c, cls, words] = g, a = at, b = at + c * SZ[p]; at = b; if(!c) return;
    W.forEach((w, r) => { const x = Math.max(a, w[0]), y = Math.min(b, w[1]), L = w[1] - w[0]; if(y <= x) return; const k = (y - x) / SZ[p]; body[r] += `<span class="pc c${p}${cls ? " " + cls : ""}${k > 1 && SZ[p] / L >= .01 ? " sp" : ""}" style="left:${pc((x - w[0]) / L * 100)};width:${pc((y - x) / L * 100)};--n:${k}"></span>`; });
    if(!o.lab && !words) return; let r = Math.min(p, n) - 1; while(r > 0 && (a < W[r][0] || b > W[r][1])) r--; const w = W[r], L = w[1] - w[0], f = (b - a) / L, h = words || nm(p, c), nx = r < n - 1 ? W[r + 1][1] : b, out = Math.max(b, nx);
    lab[r] += f >= .45 || (f >= .15 && words && PK.plain(words).length < 6 && cls !== "q") ? `<em class="lb in c${p}${cls ? " " + cls : ""}" style="left:${pc((a - w[0]) / L * 100)};width:${pc(f * 100)}"><b>${h}</b></em>` : (out - w[0]) / L > (PK.plain(h).length > 5 ? .72 : .88) ? `<em class="lb in c${p}${cls ? " " + cls : ""}" style="right:calc(${pc((w[1] - b) / L * 100)} + 6px)"><b>${h}</b></em>` : `<em class="lb c${p}${cls ? " " + cls : ""}" style="left:${pc((out - w[0]) / L * 100)}">${h}</em>`; });
  const say = W.map((w, r) => { const s = (w[1] - w[0]) / 10, c = Math.max(0, Math.min(10, Math.floor((end - w[0]) / s))); return `${r ? "The next part, opened out" : "The whole strip"}: ${names[r]}, cut into ten equal parts, ${c} coloured.`; });
  let h = o.whole ? `<div class="sw" aria-hidden="true">${Array.from({ length:o.whole }, () => "<i>1</i>").join("")}</div>` : "";
  W.forEach((w, r) => { const nx = W[r + 1], x = v => (v - w[0]) / (w[1] - w[0]) * 100; h += `<div class="rw"><span class="gl">${names[r]}</span><div class="sb"><div class="sc">${body[r]}${Array.from({ length:9 }, (v, i) => `<i class="tk" style="left:${(i + 1) * 10}%"></i>`).join("")}</div>${nx ? `<i class="bd" style="left:${pc(x(nx[0]))};width:10%"></i>` : ""}${lab[r]}</div></div>`;
    if(nx) h += `<div class="wd"><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${+x(nx[0]).toFixed(3)} 0H${+x(nx[1]).toFixed(3)}L100 10H0z"/></svg></div>`; });
  return `<div class="st s${n}${o.whole ? " hw" : ""}${o.go ? " go" : ""}" role="img" aria-label="${o.whole ? o.whole + " whole strips, and one more. " : ""}${say.join(" ")}">${h}</div>`;
}
function boxes(t, o){ o = o || {}; const w = Math.floor(t / 1e4), d = String(t % 1e4).padStart(4, "0").slice(0, o.p), b = (x, p) => `<span class="db c${p}${o.lit === p ? " lit" : ""}"><b>${x}</b><i>${o.ask === p ? "?" : NM[p]}</i></span>`;
  return `<div class="bxs" role="img" aria-label="${[w, ...d].map((x, p) => `${x} in the ${o.ask === p ? "place with no name yet" : NM[p] + " place"}`).join(", ")}">${b(w, 0)}<span class="dpt">.</span>${[...d].map((x, i) => b(x, i + 1)).join("")}</div>`; }
/* the opening: 1, then a tenth of it opened out, then a hundredth */
function hero(two){
  const C = ["#1d4ed8", "#0f766e", "#6d28d9"], w = 560, x0 = 20, H = 82, bar = (y, c, n, h) => { let s = `<rect x="${x0}" y="${y}" width="${w}" height="${H}" rx="10" fill="#fff" stroke="#10233f" stroke-width="5"/><rect x="${x0 + 2.5}" y="${y + 2.5}" width="${w * n / 10}" height="${H - 5}" fill="${c}"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x0 + i * w / 10} ${y}v${H}" stroke="${i < n ? "#fff" : "#10233f"}" stroke-width="${i < n ? 3 : 2.5}"/>`; const t = h.length * 24 + 14; return s + `<rect x="${x0 + w * n / 20 - t / 2}" y="${y + 14}" width="${t}" height="${H - 28}" fill="${c}"/><text x="${x0 + w * n / 20}" y="${y + 56}" text-anchor="middle" font-size="44" font-weight="800" fill="#fff">${h}</text>`; }, wd = (y, n, g) => `<path d="M${x0 + n * w / 10} ${y}h${w / 10}L${x0 + w} ${y + g}H${x0}z" fill="#fde9bd" opacity=".8"/>`, big = (y, t) => `<text x="300" y="${y}" text-anchor="middle" font-size="72" font-weight="850" fill="#10233f">${t}</text>`;
  return UN.svg(two ? big(112, "0.37") + wd(242, 3, 78) + bar(160, C[0], 3, "0.3") + bar(320, C[1], 7, "0.07") : big(78, "0.375") + wd(194, 3, 50) + wd(326, 7, 50) + bar(112, C[0], 3, "0.3") + bar(244, C[1], 7, "0.07") + bar(376, C[2], 5, "0.005"), two ? "0.3 and 0.07 make 0.37" : "0.3, 0.07 and 0.005 make 0.375");
}
const ic = s => `<svg viewBox="0 0 78 66" aria-hidden="true">${s}</svg>`;
const icon = { make:ic('<path d="M26 27h9L73 41H5z" fill="#fcd98a"/><rect x="5" y="9" width="68" height="18" rx="3" fill="#fff" stroke="#10233f" stroke-width="3"/><rect x="6.500" y="10.500" width="20" height="15" fill="#1d4ed8"/><rect x="5" y="41" width="68" height="18" rx="3" fill="#fff" stroke="#10233f" stroke-width="3"/><rect x="6.500" y="42.500" width="40" height="15" fill="#0f766e"/><path d="M15.500 10v15M39 10v15M52 10v15M20 42v15M33 42v15M60 42v15" stroke="#cfdaea" stroke-width="2"/>'),
  name:ic('<rect x="3" y="15" width="21" height="36" rx="5" fill="#dbe8ff" stroke="#1d4ed8" stroke-width="3"/><rect x="28.500" y="15" width="21" height="36" rx="5" fill="#d6f3ec" stroke="#0f766e" stroke-width="3"/><rect x="54" y="15" width="21" height="36" rx="5" fill="#eee5ff" stroke="#6d28d9" stroke-width="3"/><g font-size="25" font-weight="800" text-anchor="middle" font-family="var(--ui)"><text x="13.500" y="42" fill="#1d4ed8">3</text><text x="39" y="42" fill="#0f766e">7</text><text x="64.500" y="42" fill="#6d28d9">5</text></g>') };
return { strip, boxes, hero, icon, SZ, NM, nm };
})();
