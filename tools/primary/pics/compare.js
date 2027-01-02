/* Strips to compare, all to scale (2 Jan 2027). A number is a length, so the larger number is the longer strip, however many digits it has.
   CP.strips({ rows:[{ h:label, v, p:places written }], lo:0, hi:10000, on:true coloured, open:[a, b] a piece opened out for every strip, wait:true keeps its place, go })
   Each part has the colour of its place (strip.js). A number written with a 0 at the end is cut into the parts of its last place: 0.50 is 50 hundredths, as long as 5 tenths.
   CP.digits("3.040", { tap:true, off:[3] }) the digits in boxes with the names of their places; the 0s can be pressed, and off ones are rubbed out. */
var CP = (function(){
const { SZ, NM, nm } = ST, { parts, last, dec } = DC, pc = x => +x.toFixed(4) + "%";
/* the parts a strip is coloured with, from lo up to v */
const segs = (x, lo) => { const r = x.v - lo; if(r <= 0) return []; return x.p !== undefined && x.p > last(x.v) ? [[x.p, r / SZ[x.p]]] : parts(r); };
function row(x, lo, hi, on){ const L = hi - lo, n = L > 5e4 ? L / 1e4 : Math.round(L / 1e4) > 1 ? L / 1e3 : 10; let at = lo, s = "";
  if(on) segs(x, x.from === undefined ? lo : x.from).forEach(([p, c]) => { const a = at, b = a + c * SZ[p]; at = b; const y = Math.max(a, lo), z = Math.min(b, hi); if(z <= y) return; s += `<span class="pc c${p}${c > 1 && SZ[p] / L >= .008 ? " sp" : ""}" style="left:${pc((y - lo) / L * 100)};width:${pc((z - y) / L * 100)};--n:${(z - y) / SZ[p]}"></span>`; });
  return `<div class="rw"><span class="gl">${x.h}</span><div class="sb"><div class="sc">${s}${Array.from({ length:n - 1 }, (v, i) => `<i class="tk${(i + 1) % 10 && n * 1e4 !== L ? "" : " on"}" style="left:${pc((i + 1) * 100 / n)}"></i>`).join("")}</div></div></div>`; }
const scale = (lo, hi) => `<div class="sl" aria-hidden="true"><i>${dec(lo)}</i><i>${dec(hi)}</i></div>`;
function strips(o){
  const lo = o.lo || 0, hi = o.hi || 1e4, R = o.rows, t = x => PK.plain(x.h), say = R.map(x => o.on ? `${/^[A-D]$/.test(t(x)) ? "Strip " + t(x) : t(x)}: ${x.v > lo ? segs(x, lo).map(s => nm(s[0], s[1])).join(" and ") + " coloured" : "nothing coloured"}.` : `${t(x)}: not coloured yet.`).join(" ");
  let h = R.map(x => row(x, lo, hi, o.on)).join("") + scale(lo, hi);
  if(o.open){ const [a, b] = o.open, W = hi - lo, x = v => +((v - lo) / W * 100).toFixed(3); h += `<div class="op${o.wait ? " wt" : ""}"><div class="wd"><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${x(a)} 0H${x(b)}L100 10H0z"/></svg></div>${R.map(y => row(Object.assign({}, y, { from:a }), a, b, o.on)).join("")}${scale(a, b)}</div>`; }
  return `<div class="st cp n${R.length}${o.open ? " zo" : ""}${o.go ? " go" : ""}" role="img" aria-label="Strips from ${dec(lo)} to ${dec(hi)}, with a mark at every ${hi - lo > 5e4 ? "one" : "tenth"}. ${say}${o.open && o.on && !o.wait ? ` The piece from ${dec(o.open[0])} to ${dec(o.open[1])} is opened out.` : ""}">${h}</div>`;
}
/* digits with the names of their places */
function digits(s, o){ o = o || {}; const i0 = s.indexOf("."), off = o.off || []; return `<div class="bxs${s.length > 5 ? " many" : ""}" role="group" aria-label="${dec0(s)}">${[...s].map((c, i) => { if(c === ".") return '<span class="dpt">.</span>'; const p = i > i0 ? i - i0 : i - i0 + 1, n = p > 0 ? NM[p] : p ? "tens" : "ones", z = c === "0" && o.tap, x = off.includes(i), b = `<b>${c}</b><i>${n}</i>`; return z ? `<button type="button" class="db c${Math.max(0, p)} zr${x ? " off" : ""}" data-tap="z:${i}" aria-pressed="${x}" aria-label="the 0 in the ${n} place${x ? ", rubbed out" : ""}">${b}</button>` : `<span class="db c${Math.max(0, p)}${x ? " off" : ""}">${b}</span>`; }).join("")}</div>`; }
const dec0 = s => `The digits of ${s}`;
/* the opening: two numbers, two strips, and a question */
function hero(a, b){ const w = 560, x0 = 20, H = 84, bar = (y, t) => { let s = `<text x="${x0}" y="${y - 20}" font-size="74" font-weight="850" fill="#10233f">${t}</text><rect x="${x0}" y="${y}" width="${w}" height="${H}" rx="10" fill="#fff" stroke="#10233f" stroke-width="5"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x0 + i * w / 10} ${y}v${H}" stroke="#9fb0c9" stroke-width="2.500"/>`; return s + `<text x="${x0 + w / 2}" y="${y + 61}" text-anchor="middle" font-size="56" font-weight="850" fill="#b45309" stroke="#fff" stroke-width="16" paint-order="stroke">?</text>`; };
  return UN.svg(bar(96, a) + bar(312, b) + `<g font-size="50" font-weight="800" fill="#1d4ed8"><text x="${x0 - 2}" y="448">0</text><text x="${x0 + w + 2}" y="448" text-anchor="end">1</text></g>`, `${a} and ${b}: which strip is longer?`); }
const ic = s => `<svg viewBox="0 0 78 66" aria-hidden="true">${s}</svg>`, bx = (y, w, c) => `<rect x="5" y="${y}" width="68" height="17" rx="3" fill="#fff" stroke="#10233f" stroke-width="3"/><rect x="6.500" y="${y + 1.5}" width="${w}" height="14" fill="${c}"/>`;
const icon = { larger:ic(bx(11, 50, "#1d4ed8") + bx(38, 24, "#0f766e")), zoom:ic('<path d="M31 17H46L73 50H5z" fill="#fcd98a"/><g stroke="#10233f" stroke-width="3.500" stroke-linecap="round"><path d="M5 17H73M5 50H73M5 10V24M73 10V24M5 43V57M73 43V57M18.600 13V21M32 13V21M46 13V21M59.400 13V21M18.600 46V54M32 46V54M59.400 46V54"/></g><path d="M46 29V48" stroke="#1d4ed8" stroke-width="3.500"/><circle cx="46" cy="31" r="6.500" fill="#1d4ed8"/>') };
return { strips, digits, hero, icon };
})();
