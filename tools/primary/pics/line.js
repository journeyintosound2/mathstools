/* A number line with flags (1 Jan 2027). The numbers are real text, so they stay large on a phone; flags that would touch go up a row.
   LN.line({ lo, hi, n:10 steps, lab:"ends"|"half"|"all", ends:["0","1 billion"], pegs:[{ v, h, c:"q"|"a"|"ok"|"no", hide, long }], near:end, at:number, band:[a, b] })
   near and at: the shorter way, from the flag to the nearest end. hide: kept in its place, not seen yet. long: the longest words this flag will ever have.
   LN.zoom(top, low, { wait }) two lines: the band of the top one opened out into the whole of the lower one. wait: its place is kept.
   LN.deep([line, line, \u2026], { go, wait:n, of:n }) each line is the band of the one above it, opened out. of: keep room for this many lines.
   In any line: fm(v) writes a number (decimals). tap:"piece" or "mark" with row:1 puts ten pieces, or nine marks, above the line to press; each one is data-tap="s:row:number".
   LN.fit(el) puts flags in rows; give it to PK.start as fit. */
var LN = (function(){
const f = PK.fmt;
function line(o){
  const lo = o.lo, hi = o.hi, n = o.n || 10, W = hi - lo, st = W / n, x = v => +((v - lo) / W * 100).toFixed(3); let s = '<span class="rail"></span>';
  if(o.band) s += `<span class="bnd" style="left:${x(o.band[0])}%;width:${x(o.band[1]) - x(o.band[0])}%"></span>`;
  if(o.near !== undefined && o.near !== null){ const a = Math.min(o.near, o.at), b = Math.max(o.near, o.at); s += `<span class="seg" style="left:${x(a)}%;width:${(x(b) - x(a)).toFixed(3)}%"></span>`; }
  for(let i = 0; i <= n; i++) s += `<i class="t${i === 0 || i === n ? " e" : i * 2 === n ? " h" : ""}" style="left:${i * 100 / n}%"></i>`;
  const fm = o.fm || f; if(o.tap) for(let i = o.tap === "mark" ? 1 : 0; i < n; i++) s += `<button type="button" class="hit ${o.tap}${(o.bad || []).includes(i) ? " no" : ""}" style="left:${(i - (o.tap === "mark" ? .5 : 0)) * 100 / n}%;width:${100 / n}%" data-tap="s:${o.row}:${i}" aria-label="${o.tap === "mark" ? `mark ${i}` : `from ${fm(lo + i * st)} to ${fm(lo + (i + 1) * st)}`}"><i></i></button>`;
  const E = o.ends || [fm(lo), fm(hi)], L = (i, h, c) => `<span class="tl${c || ""}${o.near !== undefined && o.near === lo + i * st ? " on" : ""}" style="left:${i * 100 / n}%">${h}</span>`;
  s += L(0, E[0], " e"); for(let i = 1; i < n; i++) if(o.lab === "all" || (o.lab === "half" && i * 2 === n)) s += L(i, fm(lo + i * st), o.lab !== "all" ? "" : i * 2 === n ? " hf" : i % 2 ? " od" : " ev"); s += L(n, E[1], " e");
  const say = []; (o.pegs || []).forEach(p => { const t = PK.plain(p.h), k = (p.v - lo) / st, q = Math.round(k * 1e6) / 1e6; if(!p.hide) say.push(`${/^[A-C]$/.test(t) ? "Flag " + t : t === "?" ? "A flag" : "The flag " + t} is ${q === Math.round(q) ? "at mark " + q : `between marks ${Math.floor(q)} and ${Math.ceil(q)}`}.`); s += `<span class="pg ${p.c || "q"}${p.hide ? " hid" : ""}${p.pop ? " pop" : ""}" style="left:${x(p.v)}%" data-l="${Math.max(t.length, p.long || 0)}"><b>${p.h}</b></span>`; });
  return `<div class="ln${o.cls ? " " + o.cls : ""}" role="${o.tap ? "group" : "img"}" aria-label="A number line from ${PK.plain(E[0])} to ${PK.plain(E[1])}, in ${n} equal steps. ${say.join(" ")}">${s}</div>`;
}
function zoom(top, low, o){ o = o || {}; const W = top.hi - top.lo, a = (top.band[0] - top.lo) / W * 100, b = (top.band[1] - top.lo) / W * 100;
  return `<div class="lz${o.wait ? " wt" : ""}${o.go ? " go" : ""}" style="--a:${a}%;--w:${(b - a) / 100}">${line(Object.assign({}, top, o.wait ? { band:null } : {}))}<svg class="fn" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${a} 0H${b}L100 10H0z"/></svg>${line(Object.assign({ cls:"lo" }, low))}</div>`; }
function deep(L, o){ o = o || {}; let s = "", A = 0, B = 1; L.forEach((l, i) => { if(i){ const t = L[i - 1], W = t.hi - t.lo; A = (l.lo - t.lo) / W * 100; B = (l.hi - l.lo) / W; s += `<svg class="fn" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${+A.toFixed(3)} 0H${+(A + B * 100).toFixed(3)}L100 10H0z"/></svg>`; } s += line(Object.assign({}, l, { cls:(i ? "lo" : "") + (l.pegs && l.pegs.length ? "" : " np") + (i && i === L.length - 1 ? " end" : "") + (o.wait && i >= L.length - o.wait ? " wt" : "") })); });
  for(let i = L.length; i < (o.of || 0); i++) s += `<div class="ln lo ph${i < o.of - 1 ? " np" : ""}" aria-hidden="true"></div>`;
  return `<div class="lz dp${o.go ? " go" : ""}" style="--a:${A}%;--w:${B}">${s}</div>`; }
/* flags: the lowest row with room, left to right. Words that come later are counted now, so nothing moves when they do. Labels and flags near an end move in, to stay on the card */
function fit(el){ const C = (el.closest(".pic") || el).getBoundingClientRect();
  el.querySelectorAll(".ln").forEach(l => { const mid = l.querySelectorAll(".tl:not(.e)"); if(mid.length > 1){ const m = Math.max(...[...mid].map(t => t.offsetWidth || t.textContent.length * 9)) + 12, g = l.clientWidth / (mid.length + 1); l.classList.toggle("l2", m > g); l.classList.toggle("l5", m > 2 * g); } });
  el.querySelectorAll(".ln").forEach(l => { const w = l.clientWidth, P = [...l.querySelectorAll(".pg")]; if(!w) return; const X = l.getBoundingClientRect().left, a = C.left - X + 7, b = C.right - X - 7, at = e => parseFloat(e.style.left) / 100 * w, inn = (x, h) => +(Math.max(0, a + h - x) - Math.max(0, x + h - b)).toFixed(1), rows = [];
    l.querySelectorAll(".tl").forEach(t => { const s = inn(at(t), t.offsetWidth / 2); t.style.marginLeft = s ? s + "px" : ""; }); const T = [...l.querySelectorAll(".tl")].map(t => [t, at(t) + inn(at(t), t.offsetWidth / 2), t.offsetWidth / 2]), E = T.filter(t => t[0].classList.contains("e")); T.forEach(t => { if(!E.includes(t)) t[0].classList.toggle("cov", E.some(e => Math.abs(e[1] - t[1]) < e[2] + t[2] + 6)); }); if(!P.length) return;
    const z = parseFloat(getComputedStyle(P[0].firstChild).fontSize);
    P.map(p => { const o = p.firstChild.offsetWidth, h = Math.max(o, p.dataset.l * z * .58 + 30) / 2, x = at(p), s = inn(x, o / 2); p.firstChild.style.left = s ? s + "px" : ""; return { p, h, x:x + inn(x, h) }; }).sort((m, n) => m.x - n.x).forEach(q => { let r = 0; while(rows[r] !== undefined && rows[r] > q.x - q.h - 4) r++; rows[r] = q.x + q.h; q.p.style.setProperty("--r", r); q.p.style.zIndex = 9 - r; });
    l.style.setProperty("--rows", rows.length); }); open_(el); }
/* the opened-out pieces: from each line to the one under it */
const open_ = el => el.querySelectorAll(".lz").forEach(z => { const r = [...z.querySelectorAll(".rail")].map(x => x.parentNode.offsetTop + x.offsetTop); z.querySelectorAll(".fn").forEach((f, i) => { if(r[i + 1] === undefined) return; f.style.top = r[i] + 4 + "px"; f.style.height = r[i + 1] - r[i] + "px"; }); });
/* the opening: one number on its line, and the same piece of line opened out */
function hero(a, b, c, d, t){
  const X = (v, l, h) => 50 + (v - l) / (h - l) * 500, flag = (x, y, h, w) => `<path d="M${x} ${y - 20}V${y}" stroke="#10233f" stroke-width="6"/><rect x="${x - w / 2}" y="${y - 84}" width="${w}" height="66" rx="17" fill="#10233f"/><text x="${x}" y="${y - 36}" text-anchor="middle" font-size="43" font-weight="800" fill="#fff">${h}</text>`;
  const ln = (y, l, h) => { let s = `<path d="M50 ${y}H550" stroke="#10233f" stroke-width="9" stroke-linecap="round"/>`; for(let i = 0; i <= 10; i++) s += `<path d="M${50 + i * 50} ${y - (i % 10 ? i === 5 ? 17 : 11 : 23)}V${y + (i % 10 ? i === 5 ? 17 : 11 : 23)}" stroke="#10233f" stroke-width="${i % 10 ? 4 : 7}" stroke-linecap="round"/>`; return s + [l, h].map((v, i) => `<text x="${i ? 590 : 10}" y="${y + 68}" text-anchor="${i ? "end" : "start"}" font-size="42" font-weight="800" fill="#1d4ed8">${f(v)}</text>`).join(""); };
  return UN.svg(`<path d="M${X(c, a, b)} 150H${X(d, a, b)}L550 384H50z" fill="#fde9bd" opacity=".75"/><path d="M${X(c, a, b)} 150H${X(d, a, b)}" stroke="#f59e0b" stroke-width="24" stroke-linecap="round"/>` + ln(150, a, b) + ln(384, c, d) + flag(X(t, a, b), 132, "?", 60) + flag(X(t, c, d), 366, f(t), f(t).length * 23 + 44), `${f(t)} is between ${f(c)} and ${f(d)}`);
}
const ic = s => `<svg viewBox="0 0 78 66" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`, rail = '<path d="M5 48H73M5 40V56M73 40V56M39 42V54M22 44V52M56 44V52" stroke="#10233f" stroke-width="3.500" fill="none"/>';
const fl = (x, y, w, c) => `<path d="M${x} ${y + 14}V46" stroke="${c}" stroke-width="3"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="15" rx="4.500" fill="${c}"/>`;
const icon = { order:ic(rail + fl(14, 24, 15, "#6d28d9") + fl(39, 14, 19, "#1d4ed8") + fl(64, 4, 23, "#0f766e")), round:ic('<path d="M5 48H39" stroke="#f59e0b" stroke-width="9"/>' + rail + fl(39, 16, 26, "#1d4ed8") + '<path d="M22 24C14 24 7 27 5 34M5 34l-2.500-7M5 34l6.500-3.500" fill="none" stroke="#b45309" stroke-width="3.500"/>') };
return { line, zoom, deep, fit, hero, icon };
})();
