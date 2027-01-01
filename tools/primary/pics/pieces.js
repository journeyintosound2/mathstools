/* Trading pieces: ten of one size make one of the next, in the paper of units.js.
   PC.show(e, big, small, { from:[big, small], go:true }) draws big pieces of 10^(e+1), then small ones of 10^e, ten to a group.
   from: what it was before a trade, whose name stays above the new one; go: show the pieces moving.
   Ten in a group sit where the big one goes, so a trade is the same pieces closing up or coming apart. */
var PC = (function(){
const { T } = NU, f = PK.fmt;
function show(e, big, small, o){
  o = o || {}; const row = e % 2 === 0, g = big + Math.ceil(small / 10), old = o.from, was = o.go && old, Y = old ? 92 : 66, B = 392 - Y; let s = "";
  const A = row ? Math.min(46, (B - (g - 1) * 10) / g) : 0, W = row ? 0 : Math.min(250, (572 - (g - 1) * 18) / g), h = W / 10, lg = row ? 6 : Math.min(7, (B - W) / 9);
  const tall = row ? g * A + (g - 1) * 10 : W + 9 * lg, y0 = Y + Math.max(0, (B - tall) / 2), x0 = row ? 300 - (10 * A + 9 * lg) / 2 : 300 - (g * W + (g - 1) * 18) / 2;
  /* where small piece j of group i goes: apart, or closed up into the big one */
  const at = (i, j, shut) => row ? [x0 + j * (shut ? A : A + lg), y0 + i * (A + 10)] : [x0 + i * (W + 18), y0 + tall - h - j * (shut ? h : h + lg)];
  const bit = (i, j, shut, cls, k) => { const p = at(i, j, shut), q = at(i, j, !shut); return `<g${cls ? ` class="${cls}" style="--dx:${(q[0] - p[0]).toFixed(1)}px;--dy:${(q[1] - p[1]).toFixed(1)}px${k ? ";--dl:" + k + "s" : ""}"` : ""}>${UN.unit(e, p[0], p[1], row ? A : W, row ? A : h)}</g>`; };
  for(let i = 0; i < g; i++){
    if(i < big){ const nw = was && i >= was[0], p = at(i, row ? 0 : 9, true); if(nw) for(let j = 0; j < 10; j++) s += bit(i, j, true, "slip"); s += `<g${nw ? ' class="set"' : ""}>${UN.unit(e + 1, p[0], p[1], row ? 10 * A : W, row ? A : W)}</g>`; }
    else for(let j = 0; j < Math.min(10, small - (i - big) * 10); j++) s += bit(i, j, false, was && i < was[0] ? "slip" : "");
  }
  const nm = a => [[e + 1, a[0]], [e, a[1]]].filter(x => x[1]).map(x => NU.u(x[0], x[1])).join(" and "), t = (old ? "= " : "") + nm([big, small]), z = Math.min(40, 1000 / t.length), c = UN.fam(big ? e + 1 : e);
  /* the key: what one of each is worth, drawn to the same scale as each other */
  const k = (kk, x) => { const sq = kk % 2 === 0, w = row ? (sq ? 15 : 150) : (sq ? 40 : 40), hh = row ? 15 : (sq ? 40 : 4); return [UN.unit(kk, x, 446 - hh / 2, w, hh) + `<text x="${x + w + 12}" y="456" font-size="28" font-weight="800" fill="${UN.fam(kk)[2]}">${f(T(kk))}</text>`, w + 12 + f(T(kk)).length * 15.5]; };
  const k1 = k(e, 0), k2 = k(e + 1, 0), L = k1[1] + 46 + k2[1], a = 300 - L / 2;
  return UN.svg((old ? `<text x="300" y="30" text-anchor="middle" font-size="${Math.min(30, 1000 / nm(old).length)}" font-weight="700" fill="#4a5c78">${nm(old)}</text>` : "") + `<text x="300" y="${old ? 72 : 42}" text-anchor="middle" font-size="${z}" font-weight="800" fill="${c[2]}"${was ? ' class="zl"' : ""}>${t}</text>` + s + k(e, a)[0] + k(e + 1, a + k1[1] + 46)[0], t);
}
const icon = `<svg viewBox="0 0 78 66" aria-hidden="true"><g stroke="#1d4ed8" stroke-width="2">${[0, 1, 2, 3, 4].map(i => `<rect x="${3 + i * 15}" y="6" width="11" height="14" rx="1" fill="#a9c8ff"/>`).join("")}<path d="M39 25v13M33 33l6 6 6-6" fill="none" stroke="#10233f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="5" y="45" width="68" height="15" rx="1" fill="#a9c8ff"/><path d="M18.600 45v15M32.200 45v15M45.800 45v15M59.400 45v15" stroke-opacity=".6"/></g></svg>`;
return { show, icon };
})();
