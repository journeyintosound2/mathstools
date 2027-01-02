/* The coloured part of a strip that is 1, and the names it has (2 Jan 2027). Needs pics/strip.js and decimals.js.
   On top, the strip that is 1. Under it, only the coloured part, made longer, with one purple line to drag for each pair of places: to the left of it the larger parts, to the right of it the smaller ones. The length never changes.
   b = RB.make(el, { on, fresh() -> state, ask:"w" }) -> b.v(), b.parts() [[place, count], …] with no zeros, b.name(), b.pieces(), b.state() { v, hi, lo, at:[…] }, b.load(s): only v is needed, b.line(i, x) drag line i to x, b.set(v)
   places: 0 ones, 1 tenths, 2 hundredths, 3 thousandths. at[i] is where line i stands, in ten-thousandths: a whole number of the larger parts.
   b.quiet(w): the names under the parts are a ?. on(type, b, x): "line" after a line has moved (x = { k, n }: n of place k were cut, or joined when n is less than 0), "load", "move" while it is held. */
var RB = (function(){
const { SZ, NM, nm } = ST, still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, L = ["#33456a", "#1d4ed8", "#0f8377", "#7c3aed"], D = ["#10233f", "#12296b", "#073b36", "#3b1178"];
const std = (v, hi, lo) => { const a = []; for(let k = hi; k < lo; k++) a.push(Math.floor(v / SZ[k]) * SZ[k]); return a; }, first = v => { let k = 0; while(k < 3 && v < SZ[k]) k++; return k; };
/* the places a number needs: two at least, so there is always a line to move */
function places(v){ let hi = first(v), lo = Math.max(hi, DC.last(v)); if(lo === hi){ if(hi === 3) hi--; else lo++; } return [hi, lo]; }
function make(el, o){
  const b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); }; let v = 3400, hi = 1, lo = 2, at = [3000], locked = false, cov = false, hw = false, W = 0, H = 0, G = {}, held = -1, raw = 0, stale = false;
  el.classList.add("rbBoard");
  el.innerHTML = `<div class="rbW"><svg class="cbS" aria-hidden="true"></svg><div class="cbN rbN" aria-hidden="true"></div>${[0, 1].map(i => `<button type="button" class="rbH" data-i="${i}" role="slider"><i></i></button>`).join("")}<div class="pbCov" hidden><b>?</b></div></div>`;
  const box = el.querySelector(".rbW"), svg = el.querySelector(".cbS"), num = el.querySelector(".rbN"), F = [...el.querySelectorAll(".rbH")], N = () => lo - hi, mx = i => Math.floor(v / SZ[hi + i]) * SZ[hi + i];
  const all = () => { const c = [0, ...at, v]; return c.slice(1).map((x, i) => [hi + i, (x - c[i]) / SZ[hi + i], c[i], x]); };
  b.v = () => v; b.parts = () => all().filter(x => x[1]).map(x => [x[0], x[1]]); b.name = () => DC.W(b.parts()); b.pieces = () => b.parts().reduce((s, x) => s + x[1], 0); b.hi = () => hi; b.lo = () => lo;
  b.state = () => ({ v, hi, lo, at:at.slice() }); b.gaps = () => []; b.only = () => {}; b.stop = () => ro.disconnect();
  b.load = s => { v = s.v; const p = places(v); hi = s.hi === undefined ? p[0] : s.hi; lo = s.lo === undefined ? Math.max(p[1], hi + 1) : s.lo; at = (s.at || std(v, hi, lo)).slice(); paint(); };
  b.set = x => { if(!(x > 0)) return false; const [h, l] = places(x); if(l - h > 2 || x > 2e4) return false; b.load({ v:x }); return true; };
  b.fresh = () => { b.load(o.fresh()); on("load"); }; b.clear = () => { const was = at.join(); at = std(v, hi, lo); paint(); if(at.join() !== was) on("line"); };
  b.lock = x => { locked = x; if(o.ask) hw = !x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { cov = x; el.classList.toggle("cv", x); box.querySelector(".pbCov").hidden = !x; paint(); };
  b.quiet = w => { if(w !== hw){ hw = w; paint(); } };
  /* one line moves, and pushes the other one along if it has to: a larger part can't be to the right of a smaller one */
  function moved(a, i, x){ const c = a.slice(), k = SZ[hi + i]; c[i] = Math.max(0, Math.min(mx(i), Math.round(x / k) * k)); for(let j = i - 1; j >= 0; j--) c[j] = Math.min(c[j], Math.floor(c[j + 1] / SZ[hi + j]) * SZ[hi + j]); for(let j = i + 1; j < c.length; j++) c[j] = Math.max(c[j], c[j - 1]); return c; }
  const told = (a, i) => ({ k:hi + i, n:(a[i] - at[i]) / SZ[hi + i] });
  b.line = (i, x) => { if(locked || cov || i >= N()) return false; const a = at.slice(), c = moved(at, i, x); if(c.join() === a.join()) return false; at = c; paint(); on("line", told(a, i)); return true; };
  /* ---- drawing */
  function measure(){ W = box.clientWidth; H = box.clientHeight; if(!W) return false; const fs = parseFloat(getComputedStyle(num).fontSize) || 22, small = W < 600, x0 = small ? 22 : 30, dim = fs * 1.2 + 4, h1 = Math.max(24, Math.min(44, H * .1)), g = Math.max(54, Math.min(96, H * .2)), low = 60 + fs * 2, h2 = Math.max(44, Math.min(120, H - dim - h1 - g - low)), y0 = Math.max(0, (H - dim - h1 - g - low - h2) / 2); G = { x0, w:W - 2 * x0, fs, small, dim, h1, h2, y1:y0 + dim, y2:y0 + dim + h1 + g }; return true; }
  function paint(){
    if(!W && !measure()) return; const { x0, w, fs, y1, h1, y2, h2, dim } = G, R = Math.max(1, Math.ceil(v / 1e4)), full = R * 1e4, X1 = z => x0 + z / full * w, u = w / v, X = z => x0 + z * u, P = all(); let s = "", h = "";
    /* the strip that is 1 (or two of them) */
    s += `<path d="M${x0} ${y1 + h1}H${X1(v).toFixed(1)}L${x0 + w} ${y2}H${x0}z" fill="#fde9bd" opacity=".78"/><rect x="${x0}" y="${y1}" width="${w}" height="${h1}" fill="#fff"/>`;
    P.forEach(p => { if(p[1]) s += `<rect x="${X1(p[2]).toFixed(1)}" y="${y1}" width="${((p[3] - p[2]) / full * w).toFixed(1)}" height="${h1}" fill="${L[p[0]]}"/>`; });
    for(let i = 1; i < 10 * R; i++){ const z = i * 1e3, a = z < v ? "#fff" : "#10233f"; s += `<path d="M${X1(z).toFixed(1)} ${y1}v${h1}" stroke="${i % 10 ? a : "#10233f"}" stroke-width="${i % 10 ? z < v ? 2.2 : 1.6 : 4}"/>`; }
    s += `<rect x="${x0}" y="${y1}" width="${w}" height="${h1}" rx="3" fill="none" stroke="#10233f" stroke-width="3.500"/>`;
    for(let i = 0; i < R; i++){ const a = X1(i * 1e4), z = X1((i + 1) * 1e4), m = (a + z) / 2, yy = y1 - dim / 2 - 1, q = fs * .28 + 11; s += `<path d="M${a + 1.5} ${yy}H${m - q}M${m + q} ${yy}H${z - 1.5}M${a + 1.5} ${yy - 7}v14M${z - 1.5} ${yy - 7}v14" stroke="#4a5c78" stroke-width="2.200" fill="none"/>`; h += `<span style="left:${m.toFixed(1)}px;top:${yy.toFixed(1)}px">1</span>`; }
    /* the coloured part, longer: each size of part has its own colour and its own cuts, and every ten of them are marked */
    P.forEach(p => { if(!p[1]) return; const k = p[0], a = X(p[2]), px = SZ[k] * u; s += `<rect x="${a.toFixed(1)}" y="${y2}" width="${((p[3] - p[2]) * u).toFixed(1)}" height="${h2}" fill="${L[k]}"/>`;
      if(px >= 3) for(let z = p[2] + SZ[k]; z < p[3]; z += SZ[k]){ const ten = k && z % SZ[k - 1] === 0; s += `<path d="M${X(z).toFixed(1)} ${y2}v${h2}" stroke="#fff" stroke-width="${ten ? Math.max(2.5, Math.min(5, px * .3)) : Math.max(1, Math.min(3, px * .2)).toFixed(1)}"/>`; }
      if(px < 3) for(let z = Math.ceil((p[2] + 1) / SZ[k - 1]) * SZ[k - 1]; z < p[3]; z += SZ[k - 1]) s += `<path d="M${X(z).toFixed(1)} ${y2}v${h2}" stroke="#fff" stroke-width="1.200"/>`; });
    s += `<rect x="${x0}" y="${y2}" width="${w}" height="${h2}" rx="4" fill="none" stroke="#10233f" stroke-width="4"/>`;
    /* what each part is called: as near to its part as the others let it be */
    const yb = y2 + h2 + (N() > 1 ? 54 : 14), yl = yb + 12 + fs * .8, gp = hw ? 8 : 12, Q = P.filter(p => p[1]).map(p => { const m = (X(p[2]) + X(p[3])) / 2; return { p, m, x:m }; });
    num.innerHTML = h + Q.map(a => `<span class="rbL${hw ? " hid" : ""}" style="top:${yl.toFixed(1)}px;color:${hw ? "" : D[a.p[0]]}">${hw ? "?" : nm(a.p[0], a.p[1])}</span>`).join("");
    /* their real widths: a guess let two of them touch. If all of them together are wider than the board (a phone), they are written a little smaller */
    const Z = [...num.querySelectorAll(".rbL")], wide = Z.reduce((t, e) => t + e.offsetWidth + 2, 0), free = W - gp * (Z.length - 1); if(wide > free) Z.forEach(e => { e.style.fontSize = Math.max(.72, free / wide * .995).toFixed(3) * 1.06 + "em"; }); Q.forEach((a, i) => { a.q = Z[i].offsetWidth / 2 + 1; });
    for(let n = 0; n < 60; n++){ let ok = true; Q.forEach(a => { a.x = Math.max(a.q, Math.min(W - a.q, a.x)); }); Q.forEach((a, i) => { const c = Q[i + 1]; if(c && c.x - a.x < a.q + c.q + gp - .1){ const e = (a.q + c.q + gp - c.x + a.x) / 2; a.x -= e; c.x += e; ok = false; } }); if(ok) break; }
    Q.forEach((a, i) => { const l = X(a.p[2]) + 2, r = X(a.p[3]) - 2, c = L[a.p[0]]; Z[i].style.left = a.x.toFixed(1) + "px"; s += `<path d="M${l.toFixed(1)} ${yb - 7}v7H${Math.max(r, l + 1).toFixed(1)}v-7M${a.m.toFixed(1)} ${yb}L${a.x.toFixed(1)} ${yb + 12}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`; });
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s;
    F.forEach((z, i) => { z.hidden = i >= N() || (locked && !(at[i] > 0 && at[i] < v)); if(z.hidden) return; z.style.transform = `translate(${X(held === i ? raw : at[i]).toFixed(1)}px,${y2}px)`; z.style.setProperty("--h", h2 + "px"); z.disabled = locked || cov; z.tabIndex = locked ? -1 : 0; const k = hi + i; z.setAttribute("aria-label", `The line between ${NM[k]} and ${NM[k + 1]}`); z.setAttribute("aria-valuemin", 0); z.setAttribute("aria-valuemax", mx(i) / SZ[k]); z.setAttribute("aria-valuenow", at[i] / SZ[k]); z.setAttribute("aria-valuetext", hw ? "covered" : PK.plain(b.name())); });
  }
  /* ---- by hand: drag a line, or press it to go all the way and back */
  let a0 = null;
  BD.drag(box, { from:".rbH", ok:() => !locked && !cov,
    start(t, e, x0){ held = +t.dataset.i; a0 = at.slice(); this.off = x0 - box.getBoundingClientRect().left - (G.x0 + at[held] * G.w / v); t.classList.add("go"); this.t = t; this.move(e.clientX); },
    move(x){ raw = Math.max(0, Math.min(mx(held), (x - this.off - box.getBoundingClientRect().left - G.x0) * v / G.w)); const c = moved(a0, held, raw), same = c.join() === at.join(); at = c; paint(); if(!same) on("move"); },
    end(x, y, e, gone){ const i = held; this.t.classList.remove("go"); held = -1; if(stale){ stale = false; measure(); } if(gone) at = a0; paint(); if(gone) on("move"); else if(at.join() !== a0.join()) on("line", told(a0, i)); },
    tap(t){ const i = +t.dataset.i; b.line(i, at[i] === mx(i) ? 0 : mx(i)); } });
  F.forEach((z, i) => z.addEventListener("keydown", e => { const s = { ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1 }[e.key]; if(!s || locked || cov) return; e.preventDefault(); e.stopPropagation(); b.line(i, at[i] + s * SZ[hi + i]); }));
  const ro = new ResizeObserver(() => { if(held >= 0){ stale = true; return; } measure(); paint(); }); ro.observe(box);
  b.load(o.state || { v });
  return b;
}
return { make, std, places };
})();
