/* A place value chart: the digits move from place to place, and the point stays where it is (2 Jan 2027).
   Sizes are whole ten-thousandths (decimals.js). A place is its power of ten: 2 hundreds, 0 ones, -1 tenths, -3 thousandths.
   PL.chart({ hi, lo: first and last place, rows:[{ v, lab }, { v, k, lab, ask, k0 }], lit:[place, …], tag:true, arc:[from, to, words], go })
   The second row is the first one with every digit moved k places (k > 0: to the left, k times ten). ask: still empty, with a ?. go: show the move, one place at a time;
   k0: the digits are in that row already, k0 places along. A 0 that is only there because a place would be empty is pale: it moves like every other digit.
   A second row without k is a number of its own, with its own lit.
   lit: rings these places of the first row, and where they go; tag writes what the ringed digits are worth. arc: an arrow between two places of a one-row chart.
   PL.at(v) { place: digit } · PL.move(v, k) v times ten, k times over · PL.nm(place, count) "5 tenths" · PL.hl(v, [places]) the number with digits picked out. */
var PL = (function(){
const { dec } = DC, W = ["thousandths", "hundredths", "tenths"], T = e => Math.pow(10, e + 4);
const nmOf = e => e < -3 ? "ten-thousandths" : e < 0 ? W[e + 3] : NU.UNIT[e], nm = (e, c) => `${PK.fmt(c)} ${c === 1 ? nmOf(e).slice(0, -1) : nmOf(e)}`;
const dig = (v, e) => Math.floor(v / T(e)) % 10, top = v => { let e = 0; while(v >= T(e + 1)) e++; return e; }, low = v => { let e = 0; while(e > -4 && v % T(e)) e--; return e; };
const at = v => { const o = {}; for(let e = top(v); e >= low(v); e--) o[e] = dig(v, e); return o; }, move = (v, k) => k < 0 ? v / Math.pow(10, -k) : v * Math.pow(10, k);
const hl = (v, es) => { let s = ""; const f = at(v), t = top(v); Object.keys(f).map(Number).sort((a, b) => b - a).forEach(e => { if(e === -1) s += "."; if(t > 3 && e === 2) s += PK.SP; s += es.includes(e) ? `<b>${f[e]}</b>` : f[e]; }); return s; };
const col = (e, whole) => whole ? (e > 2 ? "ft" : "fo") : e > 0 ? "fi" : "c" + -e, pc = x => +x.toFixed(4) + "%";
function chart(o){
  const hi = o.hi, lo = o.lo, pt = lo < 0, U = hi - lo + 1 + (pt ? .42 : 0), x = e => (hi - e + (e < 0 ? .42 : 0)) / U * 100, w = 100 / U, E = []; for(let e = hi; e >= lo; e--) E.push(e);
  const A = o.rows[0], B = o.rows[1], a = at(A.v), lit = o.lit || [], moved = B && !B.ask && B.k !== undefined, k = moved ? B.k : 0, pale = {}, out = {};
  if(moved){ const b = at(B.v); Object.keys(a).concat(Object.keys(b).map(e => +e - k)).forEach(e => { e = +e; if(!(e in out)) out[e] = { d:a[e] || 0, z:!((e + k) in b) }; if(!(e in a)) pale[e] = 0; }); }
  const cell = (e, last) => `<i class="cl ${col(e, !pt)}" style="left:${pc(x(e))};width:${pc(w)}"></i>`, tg = e => o.tag ? `<small>${dec(dig(A.v, e) * T(e))}</small>` : "";
  const d = (e, c, cls, t, st) => e > hi || e < lo ? "" : `<b class="d ${col(e, !pt)}${cls}" style="left:${pc(x(e))};width:${pc(w)}${st || ""}"><span>${c}</span>${t || ""}</b>`;
  const dot = v => pt ? `<b class="pd${low(v) < 0 ? "" : " z"}" style="left:${pc((hi + 1) / U * 100)};width:${pc(.42 / U * 100)}">.</b>` : "";
  let r1 = Object.keys(a).map(e => d(+e, a[e], lit.includes(+e) ? " lit" : "", lit.includes(+e) ? tg(+e) : "")).join("") + Object.keys(pale).map(e => d(+e, 0, " z", "")).join(""), r2 = "", ar = "", hd = "";
  if(moved) Object.keys(out).forEach(e => { e = +e; const t = e + k, s = out[e], n = Math.abs(B.k0 === undefined ? k : k - B.k0), f = B.k0 === undefined ? e : e + B.k0, g = Math.sign(k - (B.k0 || 0)); if(t > hi || t < lo) return;
    const edge = q => x(Math.max(lo - 1, Math.min(hi + 1, q))); r2 += d(t, s.d, `${s.z ? " z" : ""}${lit.includes(e) ? " lit" : ""}${n ? " m" + Math.min(3, n) : ""}`, lit.includes(e) && o.tag ? `<small>${dec(dig(B.v, t) * T(t))}</small>` : "", `;--p0:${pc(edge(f))};--p1:${pc(edge(f + g))};--p2:${pc(edge(f + 2 * g))}`);
    if(k && !s.z && e <= hi && e >= lo && e in a){ ar += `<path d="M${(x(e) + w / 2).toFixed(2)} 1L${(x(t) + w / 2).toFixed(2)} 9"/>`; hd += `<i class="ah" style="left:${pc(x(t) + w / 2)}"></i>`; } });
  const own2 = B && !B.ask && !moved ? at(B.v) : null; if(own2) r2 = Object.keys(own2).map(e => d(+e, own2[e], (B.lit || []).includes(+e) ? " lit" : "", (B.lit || []).includes(+e) && o.tag ? `<small>${dec(dig(B.v, +e) * T(+e))}</small>` : "")).join("");
  const say = f => Object.keys(f).map(Number).sort((p, q) => q - p).map(e => nm(e, f[e])).join(", "), lab = (r, c) => r.lab ? `<em class="pvl ${c}"><span>${r.lab}</span></em>` : "";
  const arc = o.arc ? (() => { const [p, q, t] = o.arc, l = x(Math.max(p, q)) + w / 2, n = x(Math.min(p, q)) + w / 2; return `<div class="pva${p < q ? "" : " rv"}"><i style="left:${pc(l)};width:${pc(n - l)}"></i><b style="left:${pc((l + n) / 2)}">${t}</b></div>`; })() : "";
  return `<div class="pv r${o.rows.length}${o.go ? " go" : ""}${B && B.k0 !== undefined ? " slide" : ""}${hi > 4 ? " lg" : ""}" role="img" aria-label="A place value chart. ${PK.plain(A.lab || "The number")}: ${dec(A.v)}, which is ${say(a)}.${B ? " " + PK.plain(B.lab) + ": " + (B.ask ? "empty, to work out" : `${dec(B.v)}, which is ${say(at(B.v))}`) + "." : ""}${o.arc ? ` An arrow goes from the ${nmOf(o.arc[0])} to the ${nmOf(o.arc[1])}: ${o.arc[2] === "?" ? "how many times?" : PK.plain(o.arc[2])}.` : ""}">
    <div class="pvw">${pt ? `<i class="pb" style="left:${pc((hi + 1) / U * 100)};width:${pc(.42 / U * 100)}"></i>` : ""}<div class="pvn">${E.map(e => `<span class="${col(e, !pt)}" style="left:${pc(x(e))};width:${pc(w)}">${nmOf(e)}</span>`).join("")}</div>
    <div class="pvr">${lab(A, "a")}<div class="in">${E.map(cell).join("")}</div>${dot(A.v)}${r1}</div>${arc}${B ? `<div class="mid"><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">${ar}</svg>${hd}</div><div class="pvr b${B.ask ? " mt" : ""}">${lab(B, "b")}<div class="in">${E.map(cell).join("")}</div>${B.ask ? `<b class="qq" style="width:${pc(w)}">?</b>` + dot(1) : dot(B.v) + r2}</div>` : ""}</div></div>`;
}
/* the names over the places: smaller when they don't fit, and on their side when even that isn't enough */
function fit(el){ const p = el.querySelector(".pv"); if(!p) return; p.classList.remove("vt"); p.style.removeProperty("--nf"); const n = [...p.querySelectorAll(".pvn span")], over = () => n.some(x => x.scrollWidth > x.clientWidth + 1); let f = parseFloat(getComputedStyle(n[0]).fontSize); while(over() && f > 15) p.style.setProperty("--nf", (f -= 1) + "px"); if(over()){ p.classList.add("vt"); p.style.removeProperty("--nf"); } }
/* the opening: a number in its places, and the row under it still empty */
function hero(ds, names, point, words){ const n = names.length, w = 560, x0 = 20, g = point ? 44 : 0, c = (w - g) / n, H = 118, X = i => x0 + i * c + (point && i > point ? g : 0), C = ["#10233f", "#15369c", "#1d4ed8", "#0f766e"]; let s = point ? `<rect x="${X(point) + c}" y="24" width="${g}" height="428" fill="#fde9bd"/>` : "";
  const row = (y, f) => { let h = ""; for(let i = 0; i < n; i++) h += `<rect x="${X(i)}" y="${y}" width="${c}" height="${H}" fill="#fff" stroke="#10233f" stroke-width="5"/>${f(i)}`; return h; }, t = (i, y, h, z, q) => `<text x="${X(i) + c / 2}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="800" fill="${q}">${h}</text>`, k = i => point ? C[Math.max(0, i - point + 1)] : "#0f766e";
  s += names.map((h, i) => t(i, 60, h, Math.min(34, c / h.length * 1.72), k(i))).join("") + row(82, i => ds[i] ? t(i, 168, ds[i], 88, k(i)) : "") + row(334, i => t(i, 420, "?", 80, "#b45309")); if(point) s += [160, 412].map((y, j) => `<circle cx="${X(point) + c + g / 2}" cy="${y}" r="9" fill="#10233f"${j ? "" : ""}/>`).join("");
  return UN.svg(s + `<text x="300" y="284" text-anchor="middle" font-size="47" font-weight="850" fill="#10233f">${words}</text>`, `${words}: what goes in the empty places?`); }
const ic = s => `<svg viewBox="0 0 78 66" aria-hidden="true">${s}</svg>`;
const icon = { make:ic('<rect x="5" y="9" width="7" height="16" rx="2" fill="#1d4ed8"/><path d="M9 29v8M5.500 33.500L9 37.500l3.500-4" fill="none" stroke="#10233f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="5" y="42" width="68" height="16" rx="2" fill="#1d4ed8"/><path d="M11.800 42v16M18.600 42v16M25.400 42v16M32.200 42v16M39 42v16M45.800 42v16M52.600 42v16M59.400 42v16M66.200 42v16" stroke="#fff" stroke-width="2"/>'),
  times:ic('<g fill="#fff" stroke-width="3"><rect x="5" y="25" width="30" height="36" rx="5" stroke="#15369c"/><rect x="43" y="25" width="30" height="36" rx="5" stroke="#1d4ed8"/></g><g font-size="27" font-weight="800" text-anchor="middle" font-family="var(--ui)"><text x="20" y="53" fill="#15369c">4</text><text x="58" y="53" fill="#1d4ed8">4</text></g><path d="M58 20C52 4 28 4 21 17M17.500 11.500L20.500 19l7.500-3" fill="none" stroke="#b45309" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>') };
return { chart, fit, hero, icon, at, move, nm, nmOf, hl, dig, top, low, T };
})();
