/* The strip that is 1, cut into ten by hand, and again, and again (2 Jan 2027). Needs pics/strip.js and decimals.js.
   Each cut opens one part out into a strip of its own underneath, ten times as long. Every open strip has a purple handle at the end of the coloured part, which stops only where that strip is cut.
   Sizes are whole numbers of ten-thousandths: 1 is 10 000, a tenth 1000, a hundredth 100, a thousandth 10.
   b = CB.make(el, { on, top:3, fresh() -> state, ask:"w" }) -> b.v(), b.d() how many times it has been cut, b.state() { v, d }, b.load(s), b.cut(), b.end(v) colour up to v, b.step(r, ±1) one part of strip r, b.set(v)
   b.quiet(w): how many there are in each strip is a ?. ask:"w" the same in a question, until it has been marked.
   When ten of one part make one of the next, all ten are seen first, then the strip moves on.
   on(type, b, x): "cut", "end", "step" (x = [strip, ±1]), "none" (nothing to take), "full" (past 1), "load", "move" while it is held. */
var CB = (function(){
const { SZ, NM } = ST, still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, one = k => "1 " + NM[k].slice(0, -1), ONE = 1e4;
const CUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6.500" r="3"/><circle cx="6" cy="17.500" r="3"/><path d="M8.600 8.200L20 17M8.600 15.800L20 7"/></svg>', C = ["", "#1d4ed8", "#0f766e", "#6d28d9"], L = ["", "#1d4ed8", "#0f8377", "#7c3aed"];
function make(el, o){
  const TOP = o.top || 3, b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); }, R = Array.from({ length:TOP }, (x, i) => i + 1);
  let v = 0, shown = null, d = 0, locked = false, cov = false, hw = false, W = 0, H = 0, G = {}, held = 0, pin = null, raf = 0, wait = 0, E = 1, stale = false, was = 0;
  el.classList.add("cbBoard"); el.style.setProperty("--tp", TOP);
  el.innerHTML = `<div class="cbW"><svg class="cbS" aria-hidden="true"></svg><div class="cbN" aria-hidden="true"></div>${R.map(r => `<div class="cbR c${r}" data-r="${r}"><button type="button" class="pbB" data-s="-1" aria-label="${one(r)} less">&minus;</button><b></b><button type="button" class="pbB" data-s="1" aria-label="${one(r)} more">+</button><span>${NM[r]}</span></div><div class="gbHit" data-l="${r}"></div>`).join("")}${R.map(r => `<button type="button" class="gbF cbF" data-f="${r}" role="slider" aria-label="The end of the coloured part, in ${NM[r]}"><i></i></button>`).join("")}<button type="button" class="tbU cbX" data-x="1">${CUT}<span></span></button><div class="pbCov" hidden><b>?</b></div></div>`;
  const box = el.querySelector(".cbW"), svg = el.querySelector(".cbS"), num = el.querySelector(".cbN"), rows = [...el.querySelectorAll(".cbR")], hits = [...el.querySelectorAll(".gbHit")], F = [...el.querySelectorAll(".cbF")], X = el.querySelector(".cbX");
  /* where each open strip starts: the part that holds the end of the coloured part. pin keeps a strip where it was while it is held, or until all ten have been seen */
  function wins(v, p){ const a = [0, 0, Math.min(ONE - 1e3, Math.floor(v / 1e3) * 1e3), 0]; if(p && p[2] !== undefined) a[2] = p[2]; a[3] = p && p[3] !== undefined ? p[3] : Math.max(a[2], Math.min(a[2] + 900, Math.floor(v / 100) * 100)); return a; }
  /* where the tenths stop and the hundredths stop. A strip with all ten coloured still counts ten */
  function ends(A){ const u = shown === null ? v : shown, P = pin || {}, t = P[2] !== undefined && u === A[2] + 1e3 ? A[2] : Math.floor(u / 1e3) * 1e3, h = P[3] !== undefined && u === A[3] + 100 ? A[3] : Math.floor(u / 100) * 100; return [0, t, Math.max(t, h), u]; }
  const snap = s => Math.max(0, Math.min(ONE, s)), deep = x => { let p = 0; while(x % SZ[p]) p++; return p; };
  b.v = () => v; b.d = () => d; b.state = () => ({ v, d }); b.gaps = () => []; b.only = () => {}; b.top = () => TOP;
  b.stop = () => { ro.disconnect(); halt(); };
  const halt = () => { cancelAnimationFrame(raf); clearTimeout(wait); raf = wait = 0; E = 1; pin = shown = null; };
  b.load = s => { halt(); v = s.v || 0; d = Math.min(TOP, Math.max(s.d || 0, v % ONE ? deep(v) : 0)); paint(); };
  b.set = x => { if(!(x > 0) || x > ONE || x % SZ[TOP]) return false; b.load({ v:x, d:Math.max(d, 1, deep(x)) }); return true; };
  b.fresh = () => { b.load(o.fresh ? o.fresh() : { v:PK.R(1, 9) * 1e3, d:1 }); on("load"); };
  b.clear = () => { b.load({ v:0, d:0 }); on("clear"); };
  b.lock = x => { locked = x; if(o.ask) hw = !x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { cov = x; el.classList.toggle("cv", x); box.querySelector(".pbCov").hidden = !x; paint(); };
  b.quiet = w => { if(w !== hw){ hw = w; paint(); } };
  b.cut = () => { if(locked || cov || d >= TOP) return false; halt(); d++; if(still()) paint(); else tween(620); on("cut", d); return true; };
  /* by hand: colour up to here */
  b.end = x => { x = snap(x); if(locked || cov || x === v) return false; halt(); v = x; d = Math.max(d, v % ONE ? deep(v) : 0); paint(); on("end"); return true; };
  b.step = (r, s) => { if(locked || cov || r > d) return false; halt(); const x = v + s * SZ[r]; if(x < 0){ on("none", r); return false; } if(x > ONE){ on("full", r); return false; } const A = wins(v), Z = wins(x), up = s > 0, mv = r > 1 && R.some(i => i > 1 && i <= d && i <= r && A[i] !== Z[i]);
    if(mv && !still()){ const keep = {}; R.forEach(i => { if(i > 1 && i <= r) keep[i] = (up ? A : Z)[i]; }); pin = keep; if(!up) shown = v; v = x; paint(); wait = setTimeout(() => { wait = 0; pin = shown = null; paint(up ? "new" : ""); }, up ? 620 : 480); on("step", [r, s]); return true; }
    v = x; paint(); on("step", [r, s]); return true; };
  /* a step that is still on its way is finished first */
  const settle = () => { if(wait){ halt(); paint(); } };
  function tween(ms){ const t0 = performance.now(); E = 0; paint(); (function go(t){ const q = Math.min(1, Math.max(0, (t - t0) / ms)); E = q < .5 ? 2 * q * q : 1 - Math.pow(2 - 2 * q, 2) / 2; paint(); raf = q < 1 ? requestAnimationFrame(go) : 0; })(t0); }

  /* ---- drawing */
  function measure(){ W = box.clientWidth; H = box.clientHeight; if(!W) return false; const fs = parseFloat(getComputedStyle(num).fontSize) || 20, small = W < 600 && H >= TOP * 120, gut = small ? 0 : Math.max(150, fs * 7.2), x0 = gut + (small ? 20 : 28), hh = small ? 50 : 0, dim = fs * 1.2 + 6, per = H / TOP, gap = Math.max(26, Math.min(58, per * .23)), h = Math.max(30, Math.min(W > 900 ? 96 : 80, per - hh - dim - gap + gap / TOP));
    G = { x0, w:W - x0 - (small ? 20 : 26), fs, small, hh, dim, gap, h, pitch:hh + dim + h + gap, gut }; return true; }
  const room = n => Math.max(0, (H - (n * G.pitch - G.gap) - (n < TOP ? Math.min(54, G.gap + G.dim) : 0)) / 2), top = r => { const n = Math.max(1, d), z = room(n), y0 = E < 1 ? room(Math.max(1, d - 1)) : z; return y0 + (z - y0) * E + (r - 1) * G.pitch + G.hh + G.dim; };
  function paint(how){
    if(!W && !measure()) return; const A = wins(v, pin), [, t, h, e] = ends(A), u = e, { x0, w, fs } = G, hS = G.h, n = Math.max(1, d), Y = R.map(top), seg = [[0, t, 1], [t, h, 2], [h, e, 3]], span = [0, ONE, 1e3, 100];
    let s = "", txt = "";
    for(let r = 1; r <= n; r++){
      const y = Y[r - 1], L0 = A[r], S = span[r], f = r === d && E < 1 && r > 1 ? E : 1, pa = r > 1 ? x0 + (A[r] - A[r - 1]) / span[r - 1] * w : x0, pw = r > 1 ? w / 10 : w, xa = pa + (x0 - pa) * f, xw = pw + (w - pw) * f, ya = r > 1 ? Y[r - 2] + (y - Y[r - 2]) * f : y, X = z => xa + (z - L0) / S * xw;
      /* the way from the part that was cut to its own strip */
      if(r > 1) s += `<path d="M${pa.toFixed(1)} ${Y[r - 2] + hS}h${pw.toFixed(1)}L${(xa + xw).toFixed(1)} ${ya}H${xa.toFixed(1)}z" fill="#fde9bd" opacity="${(.78 * f).toFixed(2)}"/>`;
      s += `<g${how === "new" && r > 1 ? ' class="cbNew"' : ""}><rect x="${xa.toFixed(1)}" y="${ya}" width="${xw.toFixed(1)}" height="${hS}" fill="#fff"/>`;
      seg.forEach(z => { const p = Math.max(z[0], L0), q = Math.min(z[1], L0 + S); if(q > p) s += `<rect x="${X(p).toFixed(1)}" y="${ya}" width="${((q - p) / S * xw).toFixed(1)}" height="${hS}" fill="${L[z[2]]}"/>`; });
      /* the cuts. A part that has been cut again shows its own small cuts too */
      const cuts = d >= r ? 9 : 0, seen = r === 1 && d === 1 ? Math.round(9 * E) : cuts; for(let i = 1; i <= seen; i++){ const z = L0 + i * S / 10; s += `<path d="M${X(z).toFixed(1)} ${ya}v${hS}" stroke="${z < u ? "#fff" : "#10233f"}" stroke-width="${z < u ? 3 : 2}"/>`; }
      if(r < d && w / 100 > 3.4){ const a = A[r + 1]; for(let i = 1; i < 10; i++){ const z = a + i * S / 100; s += `<path d="M${X(z).toFixed(1)} ${ya + hS * .62}V${ya + hS}" stroke="${z < u ? "#fff" : "#4a5c78"}" stroke-width="1.100"/>`; } }
      s += `<rect x="${xa.toFixed(1)}" y="${ya}" width="${xw.toFixed(1)}" height="${hS}" rx="4" fill="none" stroke="#10233f" stroke-width="4"/>`;
      /* the part that is open, or that would be cut next */
      if(r < d || (r === d && d < TOP && !locked && !cov)){ const a = A[r + 1]; s += `<rect x="${X(a).toFixed(1)}" y="${ya}" width="${(xw / 10).toFixed(1)}" height="${hS}" fill="none" stroke="#f59e0b" stroke-width="5" rx="3"/>`; }
      s += "</g>";
      /* what this strip is */
      if(f > .9){ const c = r === 1 ? "1" : one(r - 1), q = (c.length * fs * .56 + 22) / 2, yy = ya - G.dim / 2 - 1, m = x0 + w / 2; s += `<path d="M${x0 + 1} ${yy}H${m - q}M${m + q} ${yy}H${x0 + w - 1}M${x0 + 1} ${yy - 7}v14M${x0 + w - 1} ${yy - 7}v14" stroke="#4a5c78" stroke-width="2.200" fill="none"/>`; txt += `<span style="left:${m.toFixed(1)}px;top:${yy.toFixed(1)}px">${c}</span>`; }
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s; num.innerHTML = txt;
    const cnt = ["", t / 1e3, (h - t) / 100, (e - h) / 10];
    rows.forEach((z, i) => { const r = i + 1, y = Y[i]; z.hidden = r > d || (r === d && E < .9); if(z.hidden) return; if(!G.small) z.style.width = G.gut - 20 + "px"; else z.style.width = ""; z.style.transform = G.small ? `translate(${x0}px,${(y - G.dim - G.hh).toFixed(1)}px)` : `translate(0,${(y + G.h / 2).toFixed(1)}px) translateY(-50%)`; const q = z.querySelector("b"), x = hw ? "?" : String(cnt[r]); if(q.textContent !== x) q.textContent = x; z.classList.toggle("q", hw); z.querySelectorAll(".pbB").forEach(u => { u.disabled = locked || cov; }); });
    F.forEach((z, i) => { const r = i + 1, L0 = A[r], S = span[r]; z.hidden = r > d || (r === d && E < 1) || (locked && r > 1); if(z.hidden) return; const x = x0 + Math.max(0, Math.min(1, (u - L0) / S)) * w; z.style.transform = `translate(${x.toFixed(1)}px,${(Y[i] + G.h / 2).toFixed(1)}px)`; z.style.setProperty("--h", G.h + 12 + "px"); z.disabled = locked || cov; z.tabIndex = locked ? -1 : 0; z.setAttribute("aria-valuemin", 0); z.setAttribute("aria-valuemax", 1); z.setAttribute("aria-valuenow", DC.dec(v)); z.setAttribute("aria-valuetext", hw ? "covered" : PK.plain(DC.W(DC.parts(v))) || "nothing coloured"); });
    hits.forEach((z, i) => { z.hidden = i + 1 > n || d === 0; z.style.top = Y[i] - 6 + "px"; z.style.height = G.h + 12 + "px"; z.style.left = x0 + "px"; z.style.width = G.w + "px"; });
    X.hidden = d >= TOP || locked || cov || E < 1; if(!X.hidden){ const lb = d ? G.small ? "Cut this part" : "Cut this part into ten" : "Cut it into ten", sp = X.querySelector("span"); if(sp.textContent !== lb) sp.textContent = lb; X.setAttribute("aria-label", d ? `Cut ${one(d)} into ten` : "Cut the strip into ten"); const c = d ? x0 + (A[d + 1] - A[d]) / span[d] * w + w / 20 : x0 + w / 2, q = X.offsetWidth / 2, x = Math.max(q + 2, Math.min(W - q - 2, c)); X.style.transform = `translate(${(x - q).toFixed(1)}px,${(Y[n - 1] + G.h + 15).toFixed(1)}px)`; X.style.setProperty("--p", (c - x + q).toFixed(1) + "px"); }
  }
  /* ---- by hand */
  const at = (r, x, A) => A[r] + Math.round(Math.max(0, Math.min(1, (x - box.getBoundingClientRect().left - G.x0) / G.w)) * (d ? 10 : 1)) * (d ? SZ[r] : ONE);
  const slide = (r, x) => { const n = at(r, x, pin0); if(n === v) return; v = n; paint(); on("move"); }; let pin0 = null;
  BD.drag(box, { from:".cbF,.gbHit", ok:() => !locked && !cov,
    start(t, e, x0){ settle(); halt(); held = +(t.dataset.f || t.dataset.l); was = v; pin0 = wins(v); pin = {}; R.forEach(r => { if(r > 1 && r <= held) pin[r] = pin0[r]; }); this.off = t.dataset.f ? x0 - box.getBoundingClientRect().left - (G.x0 + Math.max(0, Math.min(1, (v - pin0[held]) / [0, ONE, 1e3, 100][held])) * G.w) : 0; F[held - 1].classList.add("go"); slide(held, e.clientX - this.off); },
    move(x){ slide(held, x - this.off); },
    end(x, y, e, gone){ F[held - 1].classList.remove("go"); held = 0; if(stale){ stale = false; measure(); } if(gone){ pin = null; v = was; paint(); on("move"); return; } const A = wins(v, pin), Z = wins(v), mv = A.some((z, i) => z !== Z[i]); if(mv && !still() && v < ONE){ wait = setTimeout(() => { wait = 0; pin = null; paint("new"); }, 620); } else{ pin = null; paint(); } if(v !== was) on("end"); },
    /* press a part: colour up to the end of it, or take that one off if it is the last. The handle covers half of the part each side of it on a phone, so a press there counts for the part under the finger */
    tap(t, e){ settle(); halt(); const r = +(t.dataset.l || t.dataset.f), A = wins(v); if(t.dataset.f && Math.abs(e.clientX - box.getBoundingClientRect().left - G.x0 - Math.max(0, Math.min(1, (v - A[r]) / [0, ONE, 1e3, 100][r])) * G.w) < 9) return; const q = Math.max(0, Math.min(.9999, (e.clientX - box.getBoundingClientRect().left - G.x0) / G.w)), a = A[r] + Math.floor(q * 10) * SZ[r]; const x = a + SZ[r] === v ? a : a + SZ[r]; if(x === v) return; v = x; paint(); on("end"); } });
  F.forEach((z, i) => z.addEventListener("keydown", e => { const s = { ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1 }[e.key]; if(!s || locked || cov) return; e.preventDefault(); e.stopPropagation(); settle(); if(!d) return; b.step(i + 1, s); }));
  BD.press(el, ".cbR .pbB", t => { settle(); b.step(+t.closest(".cbR").dataset.r, +t.dataset.s); }); BD.press(el, ".cbX", () => { settle(); b.cut(); });
  const ro = new ResizeObserver(() => { if(held){ stale = true; return; } measure(); paint(); }); ro.observe(box);
  b.load(o.state || { v:0, d:0 });
  return b;
}
return { make };
})();
