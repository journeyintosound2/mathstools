/* Cards on a line: take a number card and hang it where you think it goes (2 Jan 2027).
   Nothing is put right by the board. The class hangs the cards, then presses Show their places: each card walks to where its number really is, and a small mark stays where it was hung.
   b = HB.make(el, { on, fresh() -> state }). A state is { lo, hi, n:10 steps, lab:"ends" | "half" | "all", ends:["0", "1 billion"], cards:[{ v, h, x, fix, free }] }
   x: 0 to 1 along the line, or null while it waits under the line. h: other words for the number. fix: it can't be moved (it hangs at its own place). free: a blank card, whose number is the place it hangs at.
   b.cards(), b.val(i) a card's number, b.all() all hung, b.right() the order is right, b.off(i) how far from its place (1 is the whole line), b.order() the numbers from small to large
   b.cover(true) is the class's own places, b.cover(false) the true ones: that is the button on the board. b.quiet(true): the blank card keeps its number to itself. ask:true: in a question, the true places and the blank card's number are shown once it has been marked.
   on(type, b, i): "hang" when a card has been hung or moved, "down" when it is back under the line, "sel", "load", "move". */
var HB = (function(){
const f = PK.fmt;
function make(el, o){
  const b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); }; let S = { lo:0, hi:10, n:10, cards:[] }, mine = true, hush = false, locked = false, sel = -1, held = -1, W = 0, H = 0, G = {}, C = [];
  el.classList.add("hbBoard"); el.innerHTML = '<div class="hbW"><svg class="hbS" aria-hidden="true"></svg><div class="gbN" aria-hidden="true"></div><div class="hbHit"></div><div class="hbC"></div></div>';
  const box = el.querySelector(".hbW"), svg = el.querySelector(".hbS"), num = el.querySelector(".gbN"), hit = el.querySelector(".hbHit"), cw = el.querySelector(".hbC");
  const span = () => S.hi - S.lo, tr = i => { const c = S.cards[i]; return c.free ? c.x : (c.v - S.lo) / span(); }, pos = i => mine ? S.cards[i].x : tr(i);
  b.cards = () => S.cards; b.val = i => { const c = S.cards[i]; if(!c.free) return c.v; if(c.x === null) return null; const s = span() / (S.n || 10) / 10; return S.lo + Math.round(c.x * span() / s) * s; };
  b.all = () => S.cards.every(c => c.x !== null); b.off = i => S.cards[i].x === null ? 1 : Math.abs(S.cards[i].x - (S.cards[i].v - S.lo) / span());
  b.right = () => { const a = S.cards.map((c, i) => [c.x, b.val(i)]).sort((p, q) => p[0] - q[0]); return b.all() && a.every((x, i) => !i || (x[1] > a[i - 1][1] && x[0] > a[i - 1][0])); };
  b.order = () => S.cards.map((c, i) => b.val(i)).filter(x => x !== null).sort((x, y) => x - y); b.v = () => S.cards.reduce((t, c) => t + (c.x === null ? 0 : 1), 0);
  b.state = () => ({ lo:S.lo, hi:S.hi, n:S.n, lab:S.lab, ends:S.ends, cards:S.cards.map(c => Object.assign({}, c)) }); b.stop = () => ro.disconnect(); b.only = () => {}; b.gaps = () => []; b.sel = () => sel;
  b.load = s => { S = { lo:s.lo, hi:s.hi, n:s.n || 10, lab:s.lab || "ends", ends:s.ends, cards:s.cards.map(c => Object.assign({ x:null }, c, c.fix ? { x:(c.v - s.lo) / (s.hi - s.lo) } : {})) }; sel = -1; if(C.length !== S.cards.length || C.some((z, i) => z._k !== key(i))) build(); paint(); };
  const key = i => { const c = S.cards[i]; return [c.v, c.h, c.free, c.fix].join("|"); };
  b.set = a => { if(!a || a.length < 2 || a.length > 5 || new Set(a).size < a.length) return false; const s = o.line(a); if(!s) return false; b.load(Object.assign(s, { cards:a.map(v => ({ v })) })); return true; };
  b.fresh = () => { b.load(o.fresh()); on("load"); }; b.clear = () => { S.cards.forEach(c => { if(!c.fix) c.x = null; }); sel = -1; paint(); on("down", -1); };
  b.lock = x => { locked = x; if(o.ask) mine = hush = !x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { if(x !== mine){ mine = x; paint(); } }; b.quiet = x => { if(x !== hush){ hush = x; paint(); } };
  b.hang = (i, x) => { const c = S.cards[i]; if(locked || !c || c.fix) return false; ours(); c.x = x === null ? null : Math.max(0, Math.min(1, x)); sel = -1; paint(); on(x === null ? "down" : "hang", i); return true; };
  /* picking a card up goes back to the class's own places */
  const ours = () => { if(!mine){ mine = true; if(o.mine) o.mine(); paint(); } };
  function build(){ cw.innerHTML = S.cards.map((c, i) => `<button type="button" class="hbK${c.fix ? " fix" : ""}${c.free ? " free" : ""}${c.h ? " long" : ""}" data-i="${i}"><b></b></button>`).join(""); C = [...cw.children]; C.forEach((z, i) => z._k = key(i)); W = 0; }
  /* as large as will go in one row, with the line, its labels and the cards under and over it all in sight. y is where the line is */
  function measure(){ W = box.clientWidth; H = box.clientHeight; if(!W) return false; const fs = parseFloat(getComputedStyle(num).fontSize) || 18, px = W < 560 ? 20 : 46, bd = box.closest(".bdBoard"), ey = bd && bd.querySelector(".bdEye"), er = ey && ey.getBoundingClientRect(), br = box.getBoundingClientRect();
    for(const z of W < 560 ? [1] : [1.6, 1.4, 1.25, 1.1, 1, .88]){ cw.style.setProperty("--z", z); const ch = C.length ? C[0].offsetHeight : 50, all = C.reduce((t, q) => t + q.offsetWidth + 10, -10); let rows = 1, x = 0; C.forEach(k => { const q = k.offsetWidth + 10; if(x && x + q > W){ rows++; x = 0; } x += q; });
      /* room for the button in the corner too, if the waiting cards would reach it */
      const rv = er && er.width && (W - Math.min(W, all)) / 2 < er.right - br.left + 8 ? Math.max(0, br.bottom - er.top + 4) : 0, tray = rows * (ch + 8) + 14 + rv, up = 30 + Math.min(3, C.length) * (ch + 7), most = H - tray - fs * 2.5 - 12;
      G = { px, w:W - 2 * px, fs, ch, tray, y:Math.max(most - Math.max(0, most - up) * .5, Math.min(up * .8, Math.max(most, ch + 30))) }; if(all <= W * .78 && up <= most) break; } return true; }
  function paint(){
    C.forEach((z, i) => { const c = S.cards[i], t = c.free ? c.x === null || hush ? "?" : f(b.val(i)) : c.h || f(c.v); if(z._t !== t){ z._t = t; z.firstChild.innerHTML = t; } });
    if(!W && !measure()) return; const { px, w, y, ch, fs } = G, n = S.n, X = q => px + q * w; let s = `<path d="M${px} ${y}H${px + w}" stroke="#10233f" stroke-width="5" stroke-linecap="round"/>`, h = "";
    for(let i = 0; i <= n; i++){ const q = i % n === 0 ? 16 : i * 2 === n ? 13 : 8; s += `<path d="M${X(i / n).toFixed(1)} ${y - q}V${y + q}" stroke="#10233f" stroke-width="${i % n ? 2.5 : 4}" stroke-linecap="round"/>`; }
    const tl = (x, t, c) => { const q = String(t).replace(/<[^>]+>/g, "").length * fs * .285, cx = Math.max(q + 2, Math.min(W - q - 2, x)); return { x:cx, q, h:`<span class="${c}" style="left:${cx.toFixed(1)}px;top:${(y + 20).toFixed(1)}px">${t}</span>` }; }, E = S.ends || [f(S.lo), f(S.hi)], A = [tl(px, E[0], "e"), tl(px + w, E[1], "e")], L = !mine ? "all" : S.lab, st = [1, 2, 5, 10].find(z => n % z === 0 && f(S.hi).length * fs * .57 + 8 < z * w / n) || n;
    if(L !== "ends") [n / 2].concat(Array.from({ length:n - 1 }, (q, i) => i + 1)).forEach(i => { if(i % 1 || (L === "half" ? i * 2 !== n : i % st)) return; const t = tl(X(i / n), f(S.lo + i * span() / n), ""); if(A.every(z => Math.abs(z.x - t.x) > z.q + t.q + 6)) A.push(t); }); h = A.map(z => z.h).join("");
    /* lanes: the lowest one with room, left to right */
    const hung = S.cards.map((c, i) => i).filter(i => i !== held && pos(i) !== null).map(i => { const q = C[i].offsetWidth / 2, x = X(pos(i)); return { i, q, x, cx:Math.max(q + 1, Math.min(W - q - 1, x)) }; }).sort((p, q) => p.x - q.x || p.i - q.i), lane = [], lh = Math.min(ch + 7, hung.length > 1 ? (y - 26 - ch) / (Math.max(1, hung.length - 1)) : ch + 7);
    hung.forEach(z => { let r = 0; while(lane[r] !== undefined && lane[r] > z.cx - z.q - 4) r++; lane[r] = z.cx + z.q; z.r = r; });
    hung.forEach(z => { const ty = y - 26 - ch - z.r * lh, c = S.cards[z.i], ok = !mine; s += `<path d="M${z.x.toFixed(1)} ${ty + ch - 3}V${y}" stroke="${ok ? "#15803d" : "#6d28d9"}" stroke-width="3.500"/><circle cx="${z.x.toFixed(1)}" cy="${y}" r="7.500" fill="${ok ? "#15803d" : "#6d28d9"}" stroke="#fff" stroke-width="2.500"/>`; put(C[z.i], z.cx - z.q, ty); C[z.i].style.zIndex = 9 - z.r;
      /* where the class had hung it */
      if(ok && c.x !== null && !c.fix && !c.free && Math.abs(c.x - tr(z.i)) * w > 9){ const g = X(c.x); s += `<path d="M${g.toFixed(1)} ${y + 4}l-7 12h14z" fill="#b9a5ec" stroke="#6d28d9" stroke-width="2"/>`; } });
    /* the ones that wait */
    let x = 0, row = 0; const wait = S.cards.map((c, i) => i).filter(i => i !== held && pos(i) === null), R = [[]]; wait.forEach(i => { const q = C[i].offsetWidth + 10; if(x && x + q > W){ R.push([]); x = 0; } R[R.length - 1].push(i); x += q; }); R.forEach((r, j) => { let t = (W - r.reduce((p, i) => p + C[i].offsetWidth + 10, -10)) / 2; r.forEach(i => { put(C[i], t, y + fs * 2.5 + 26 + j * (ch + 8)); C[i].style.zIndex = 1; t += C[i].offsetWidth + 10; }); });
    if(held >= 0 && hx !== null) s += `<path d="M${hx.toFixed(1)} ${Math.min(hy + ch / 2, y)}V${y}" stroke="#6d28d9" stroke-width="3" stroke-dasharray="5 6"/><circle cx="${hx.toFixed(1)}" cy="${y}" r="8" fill="#6d28d9" stroke="#fff" stroke-width="2.500"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s; num.innerHTML = h; hit.style.cssText = `top:0;height:${y + 30}px`; hit.classList.toggle("on", sel >= 0);
    C.forEach((z, i) => { const c = S.cards[i]; z.classList.toggle("sel", i === sel); z.classList.toggle("ok", !mine && pos(i) !== null); z.classList.toggle("hung", pos(i) !== null); z.disabled = locked || !!c.fix; z.setAttribute("aria-pressed", i === sel); z.setAttribute("aria-label", `${c.free ? "Blank card" + (c.x === null || hush ? "" : ", " + PK.half(b.val(i))) : c.h ? PK.plain(c.h) : PK.half(c.v)}${pos(i) === null ? ", not hung yet" : `, ${Math.round(pos(i) * 100)} hundredths along the line`}`); });
  }
  const put = (z, x, y) => { z.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  let hx = null, hy = 0;
  BD.drag(box, { from:".hbK", ok:t => !locked && !t.disabled,
    tap(t){ ours(); const i = +t.dataset.i; sel = sel === i ? -1 : i; paint(); on("sel", i); },
    start(t, e, x0, y0){ ours(); held = +t.dataset.i; sel = -1; const r = t.getBoundingClientRect(); this.t = t; this.q = [x0 - r.left - r.width / 2, y0 - r.top]; t.classList.add("go"); t.style.zIndex = 30; this.move(e.clientX, e.clientY); },
    move(x, y){ const r = box.getBoundingClientRect(), t = this.t, cx = x - r.left - this.q[0], ty = y - r.top - this.q[1], q = t.offsetWidth / 2, up = ty + G.ch / 2 < G.y + 26; hx = up ? Math.max(G.px, Math.min(G.px + G.w, cx)) : null; hy = ty; const c = S.cards[held]; if(c.free) c.x = up ? (hx - G.px) / G.w : null; put(t, Math.max(0, Math.min(W - 2 * q, cx - q)), Math.max(0, Math.min(H - G.ch, ty))); paint(); on("move"); },
    end(x, y, e, gone){ this.t.classList.remove("go"); const i = held, p = hx; held = -1; hx = null; if(gone){ paint(); return; } b.hang(i, p === null ? null : (p - G.px) / G.w); } });
  BD.drag(box, { from:".hbHit", ok:() => !locked && sel >= 0, tap(t, e){ b.hang(sel, (e.clientX - box.getBoundingClientRect().left - G.px) / G.w); } });
  box.addEventListener("click", e => { const t = e.target.closest(".hbK"); if(t && e.detail === 0 && !t.disabled){ sel = sel === +t.dataset.i ? -1 : +t.dataset.i; paint(); on("sel", +t.dataset.i); } });
  box.addEventListener("keydown", e => { const t = e.target.closest(".hbK"), d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if(!t || locked) return; const i = +t.dataset.i, c = S.cards[i]; if(c.fix) return; if(d){ e.preventDefault(); e.stopPropagation(); b.hang(i, c.x === null ? .5 : Math.round((c.x + d * .01) * 100) / 100); } else if(e.key === "Delete" || e.key === "Backspace"){ e.preventDefault(); b.hang(i, null); } });
  const ro = new ResizeObserver(() => { if(held < 0){ measure(); paint(); } }); ro.observe(box); if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(held < 0 && C.length){ measure(); paint(); } });
  b.load(o.state || { lo:0, hi:10, cards:[] });
  return b;
}
return { make };
})();
