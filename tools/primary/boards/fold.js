/* The folding strip: the digits stay in order, and a name between two digits folds away or opens again (numbers.js for the names).
   b = FB.make(el, { on, N:9, fresh() -> a number, split:true }) -> b.v(), b.at() the places whose names show (the last is always the ones), b.parts() [[place, count], …], b.name() in words, b.state() { n, at, sel }, b.load(state)
   Drag a purple handle left to push two digits together, right to pull them apart; or tap it, or use the arrow keys. Press a part and − and + count in it. A part can only count as far as its digits go:
   3 millions has no ten thousands to take until it is folded to 300 ten thousands. That is what a new name is for.
   steps:false: no counting. split:true is Partition Splitter's one splitter: the digits stay where they are and the line is dragged between them.
   on(type): "fold" after a fold or the splitter has moved, "step", "none" (nothing to take there), "full" (no room for another digit), "sel", "load", "move" while it is held. */
var FB = (function(){
const { T, UNIT, u, and, U } = NU, f = PK.fmt, CL = ["o", "t", "m"], fam = k => CL[Math.floor(k / 3)], still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const parts = (n, at) => at.map((k, i) => [k, Math.floor((i ? n % T(at[i - 1]) : n) / T(k))]), name = (n, at) => { const a = parts(n, at).filter(x => x[1]); return a.length ? and(a) : U(0, 0); };
/* every place in the number, and only those, with the ones at the end */
const tidy = (at, L) => at.filter(k => k < L && k > 0).sort((a, b) => b - a).concat(0), all = n => Array.from({ length:String(n).length }, (x, i) => String(n).length - 1 - i);
const IC = { shut:'<path d="M3 12h6M6 8.500L9.500 12 6 15.500M21 12h-6M18 8.500L14.500 12l3.500 3.500"/>', open:'<path d="M9.500 12H3M6.500 8.500L3 12l3.500 3.500M14.500 12H21M17.500 8.500L21 12l-3.500 3.500"/>' }, ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
function make(el, o){
  const N = o.N || 9, split = !!o.split, steps = !split && o.steps !== false, b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); };
  let n = 0, at = [0], sel = -1, locked = false, cov = false, p = [], ox = 0, W = 0, P = 0, D = 0, held = -1, raf = 0, hx = 0, slim = false, hush = false, stale = false;
  el.classList.add("fbBoard"); if(split) el.classList.add("sp");
  el.innerHTML = `<div class="fbW"><div class="fbS" role="group" aria-label="The number strip"></div><div class="dbL"><button type="button" class="pbB" data-st="-1">&minus;</button><p></p><button type="button" class="pbB" data-st="1">+</button></div><div class="pbCov" hidden><b>?</b></div></div>`;
  const box = el.querySelector(".fbW"), S = el.querySelector(".fbS"), line = el.querySelector(".dbL"), L = () => String(n).length, dg = k => +String(n)[L() - 1 - k];
  /* a long count is written in threes: 34 560 thousands, but 3456 thousands */
  const shut = k => { if(split) return P; const g = at.filter(x => x !== k), z = Math.max(...g.filter(x => x < k)), a = g.filter(x => x > k), m = (a.length ? Math.min(...a) : L()) - z; return D + 4 + (m > 4 && (k - z) % 3 === 0 ? D * .22 : 0); };
  b.v = () => n; b.at = () => at.slice(); b.parts = () => parts(n, at); b.name = () => name(n, at); b.pieces = () => b.parts().filter(x => x[1]).length; b.sel = () => sel;
  b.state = () => ({ n, at:at.slice(), sel }); b.gaps = () => []; b.stop = () => { ro.disconnect(); cancelAnimationFrame(raf); };
  b.load = st => { cancelAnimationFrame(raf); raf = 0; n = st.n; at = tidy(st.at || all(n), L()); sel = st.sel === undefined ? -1 : st.sel; if(!at.includes(sel)) sel = -1; if(split && at.length > 2) at = [at[0], 0]; rebuild(); };
  b.set = v => { if(!(v > 0) || String(v).length > N) return false; b.load({ n:v }); return true; };
  b.fresh = () => { b.load({ n:o.fresh ? o.fresh() : PK.R(1000, 9999), at:split ? [0] : undefined }); on("load"); };
  b.clear = () => { at = split ? [0] : all(n); settle(); on("fold", -1); };
  b.lock = x => { locked = x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { cov = x; el.classList.toggle("cv", x); box.querySelector(".pbCov").hidden = !x; paint(); }; b.only = () => {};
  /* the name is covered: how many there are in the part that was pressed is not written either */
  b.quiet = x => { if(x !== hush){ hush = x; paint(); } };
  /* fold the name of place k away, or open it again */
  b.fold = (k, open) => { if(locked || cov || k < 1 || k >= L()) return false; const is = at.includes(k); if(open === undefined) open = !is; if(open === is) return false; at = open ? tidy(at.concat(k), L()) : at.filter(x => x !== k); if(!at.includes(sel)) sel = -1; settle(); on("fold", k); return true; };
  b.cut = k => { if(locked || cov) return false; const t = k > 0 && k < L() ? [k, 0] : [0]; if(t.join() === at.join()) return false; at = t; paint(); on("fold", k); return true; };
  b.pick = k => { if(locked || !steps || !at.includes(k)) return; sel = sel === k ? -1 : k; paint(); on("sel", k); };
  b.step = d => {
    if(locked || sel < 0 || cov) return false; const i = at.indexOf(sel), c = b.parts()[i][1] + d, room = i ? at[i - 1] - sel : N - sel; if(c < 0){ on("none", sel); return false; } if(c >= T(room)){ on("full", sel); return false; }
    const was = L(); n += d * T(sel); at = tidy(at, L()); if(!at.includes(sel)) sel = -1; if(L() !== was) rebuild(); else paint(); on("step", d); return true;
  };
  /* ---- drawing: one size for the number, however it is folded */
  function measure(){ const w = box.clientWidth, h = box.clientHeight; if(!w) return false; W = w; P = Math.min(150, h * .44, (w - (split ? 32 : 4)) / L()); D = Math.min(P * .68, 92); slim = (P - 17) / 5.5 < 13.5; S.classList.toggle("narrow", slim); const lab = slim ? P < 48 && L() > 4 ? 224 : 158 : 128; S.style.height = Math.round(Math.max(118, slim ? D * 1.24 + lab : Math.min(D * 1.24 + lab, Math.max(h - (steps ? 66 : 8), D * 1.24 + 118)))) + "px"; return true; }
  const goal = () => { p = []; for(let k = 1; k < L(); k++) p[k] = at.includes(k) ? 1 : 0; }, adv = k => split ? P : shut(k) + (P - shut(k)) * p[k], wide = () => { let t = P; for(let k = L() - 1; k > 0; k--) t += adv(k); return t; };
  function rebuild(){
    hx = 0; goal(); measure(); ox = (W - wide()) / 2; let h = ""; for(let k = L() - 1; k >= 0; k--) h += `<button type="button" class="fbG" data-g="${k}"></button>`; for(let k = L() - 1; k >= 0; k--) h += `<b class="fbD ${fam(k)}" data-k="${k}"></b>`; for(let k = L() - 1; k > (split ? 99 : 0); k--) h += `<button type="button" class="fbH" data-h="${k}"><span></span></button>`; if(split && L() > 1) h += `<button type="button" class="fbH on cutter" data-h="0" role="slider" aria-label="Splitter" aria-valuemin="0" aria-valuemax="${L() - 1}"><span>${ic("open")}</span></button>`;
    S.innerHTML = h; paint();
  }
  const groups = () => split || held < 0 ? at : tidy(at.filter(k => k !== held).concat(p[held] >= .5 ? held : []), L());
  function paint(){
    if(!W && !measure()) return; const X = []; let x = ox + P / 2; for(let k = L() - 1; k >= 0; k--){ X[k] = x; x += k ? adv(k) : 0; }
    const g = groups(), C = parts(n, g), y = 48, H = D * 1.24, zero = []; C.forEach((c, i) => { const top = i ? g[i - 1] - 1 : L() - 1; let lead = true; for(let k = top; k >= c[0]; k--){ if(dg(k)) lead = false; zero[k] = (lead && i > 0 && c[1] !== 0) || (i > 0 && !c[1]); } });
    S.style.setProperty("--d", D + "px"); S.style.setProperty("--nf", Math.min(26, (P - 17) / 5.5).toFixed(1) + "px");
    S.querySelectorAll(".fbD").forEach(e => { const k = +e.dataset.k; e.textContent = dg(k); e.style.transform = `translate(${(X[k] - D / 2).toFixed(1)}px,${y + 8}px)`; e.style.width = D + "px"; e.style.height = H + "px"; e.classList.toggle("z", !!zero[k]); });
    const edge = k => (X[k] + X[k - 1]) / 2;
    S.querySelectorAll(".fbG").forEach(e => { const k = +e.dataset.g, i = g.indexOf(k); e.hidden = i < 0; if(i < 0) return; const a = i ? edge(g[i - 1]) + 5 : X[L() - 1] - P / 2 + 5, z = k ? edge(k) - 5 : X[0] + P / 2 - 5, c = C[i][1], sq = k === held && p[k] < 1 ? Math.max(.05, (p[k] - .5) * 2) : 1; const wd = (c === 1 ? UNIT[k].slice(0, -1) : UNIT[k]), two = z - a > P * 1.7, v = slim && z - a < 12 + 8.8 * Math.max(...(two ? [wd] : wd.split(" ")).map(t => t.length)); e.className = `fbG ${fam(k)}${k === sel ? " sel" : ""}${v ? " v" : ""}`; e.style.transform = `translate(${a.toFixed(1)}px,${y}px)`; e.style.width = (z - a).toFixed(1) + "px"; const nm = `<span style="transform:scale${v ? "Y" : "X"}(${sq.toFixed(2)})">${wd.replace(" ", (v ? z - a < 38 : two) ? " " : "<br>")}</span>`; if(e._h !== nm) e.innerHTML = e._h = nm; e.style.setProperty("--top", (H + 14) + "px"); e.disabled = locked || !steps; e.setAttribute("aria-label", u(k, c) + (steps ? ". Count in this part" : "")); e.setAttribute("aria-pressed", k === sel); });
    S.querySelectorAll(".fbH").forEach(e => { if(split){ const k = at[0]; e.style.transform = `translate(${(held >= 0 ? hx : k ? edge(k) : X[0] + P / 2).toFixed(1)}px,0)`; e.style.height = y + H + 14 + "px"; e.disabled = locked; e.setAttribute("aria-valuenow", L() - 1 - k); e.setAttribute("aria-valuetext", name(n, at).replace(/<[^>]+>/g, "")); return; } const k = +e.dataset.h, op = held === k ? p[k] >= .5 : at.includes(k); e.style.transform = `translate(${edge(k).toFixed(1)}px,0)`; e.style.height = y + H + 14 + "px"; e.style.width = Math.min(58, shut(k)) + "px"; e.style.marginLeft = -Math.min(58, shut(k)) / 2 + "px"; if(e._o !== op){ e._o = op; e.firstChild.innerHTML = ic(op ? "shut" : "open"); e.classList.toggle("on", op); } e.disabled = locked; e.setAttribute("aria-expanded", op); e.setAttribute("aria-label", (op ? "Fold away the " : "Open the ") + UNIT[k]); });
    const c = sel >= 0 && b.parts().find(x => x[0] === sel); line.hidden = !steps; line.classList.toggle("quiet", sel < 0 || locked); line.querySelectorAll(".pbB").forEach(q => { q.hidden = sel < 0 || locked; if(c) q.setAttribute("aria-label", `${+q.dataset.st > 0 ? "One more" : "One less"} ${UNIT[sel].slice(0, -1)}`); }); line.querySelector("p").innerHTML = locked || cov ? "" : c ? `<b>${hush ? `? ${UNIT[c[0]]}` : U(c[0], c[1])}</b>` : "Press a part to count in it.";
  }
  /* after a fold, or when it is let go: everything slides to its place */
  function settle(){ if(split){ paint(); return; } const a = p.slice(), x0 = ox; goal(); const z = p.slice(), x1 = (W - wide()) / 2; cancelAnimationFrame(raf); if(still()){ ox = x1; held = -1; paint(); return; } const t0 = performance.now(); p = a.slice(); (function go(t){ const q = Math.min(1, Math.max(0, (t - t0) / 240)), e = 1 - Math.pow(1 - q, 3); for(let k = 1; k < L(); k++) p[k] = a[k] + (z[k] - a[k]) * e; ox = x0 + (x1 - x0) * e; paint(); if(q < 1) raf = requestAnimationFrame(go); else{ raf = 0; if(stale) again(); } })(t0); }
  const again = () => { stale = false; measure(); goal(); ox = (W - wide()) / 2; paint(); };
  BD.drag(S, { from:".fbH", ok:t => !locked && !cov, 
    /* on the round handle a press folds; lower down, where the line runs through a part, it is the part that was pressed */
    tap(t, e){ if(split) return; const r = S.getBoundingClientRect(), k = +t.dataset.h, on1 = !at.includes(k) && e.clientY - r.top > 50; if(!on1 || !steps) b.fold(k); else b.pick(groups().find(q => q < k)); },
    start(t, ev){ cancelAnimationFrame(raf); if(raf){ raf = 0; goal(); ox = (W - wide()) / 2; } this.k = held = +t.dataset.h; this.x = ev.clientX; this.was = at.slice(); this.p0 = p[held]; this.ox = ox; this.key = groups().join(); t.classList.add("go"); this.t = t; if(split) this.r = S.getBoundingClientRect(); },
    move(x){ if(split){ const a = ox + P, z = ox + wide(); hx = Math.max(a, Math.min(z, x - this.r.left)); const k = L() - 1 - Math.round((hx - ox) / P - 1); at = k > 0 ? [k, 0] : [0]; } else{ const k = this.k; p[k] = Math.max(0, Math.min(1, this.p0 + (x - this.x) / (P - shut(k)))); ox = Math.max(0, Math.min(this.ox, W - wide())); } paint(); const q = groups().join(); if(q !== this.key){ this.key = q; if(!split) at = groups(); on("move"); if(!split) at = this.was; } },
    end(x, y, ev, gone){ this.t.classList.remove("go"); const g = groups(); held = -1; if(gone) at = this.was; else at = g.slice(); if(!at.includes(sel)) sel = -1; settle(); if(at.join() !== this.was.join()) on("fold", this.k); else on("move"); } });
  S.addEventListener("click", ev => { const t = ev.target.closest(".fbH"); if(t && ev.detail === 0 && !split) b.fold(+t.dataset.h); });
  BD.press(S, ".fbG", t => b.pick(+t.dataset.g)); BD.press(line, ".pbB", t => b.step(+t.dataset.st));
  S.addEventListener("keydown", ev => { const t = ev.target.closest(".fbH"), d = { ArrowLeft:-1, ArrowRight:1 }[ev.key]; if(!t || !d) return; ev.preventDefault(); ev.stopPropagation(); if(split){ const k = at[0] - d; if(k >= 0 && k < L()) b.cut(k); } else b.fold(+t.dataset.h, d > 0); });
  const ro = new ResizeObserver(() => { if(!n) return; if(held >= 0 || raf){ stale = true; return; } again(); }); ro.observe(box);
  b.load(o.state || { n:1 });
  return b;
}
return { make, parts, name, tidy, all };
})();
