/* =====================================================================
   A FACTOR TREE BUILT ON THE SCREEN (bd tree). Click a number, then say
   how it breaks up: from a list of pairs (Sweet), or by typing two
   numbers (Mild). It is right when every number at the end of a branch is
   prime, whichever way it was broken up.
     TRN(v)            a tree that is one number: { v, id, c:null | [two trees] }
     trLay(T)          where everything goes: { N:[{ t, x (0 to 1), d }…], E:[[from, to]…], n, h }
     trSvg(T, o)       the tree as a still picture. o.q { id: words } numbers left out, o.big
     trAll(T)          the same tree, finished
   ===================================================================== */
const TRN = (v, id) => ({ v, id:id || "r", c:null }), trEnds = T => T.c ? T.c.flatMap(trEnds) : [T], trAt = (T, id) => T.id === id ? T : T.c ? trAt(T.c[0], id) || trAt(T.c[1], id) : null;
const trCut = (T, a) => { T.c = [TRN(a, T.id + "0"), TRN(T.v / a, T.id + "1")]; return T; }, trAll = (T, how) => { const t = { v:T.v, id:T.id, c:null }; if(T.c && T.c.every(z => z.v > 1)) t.c = T.c.map(z => trAll(z, how)); else if(!isPr(T.v) && T.v > 1){ const P = prsQ(T.v), p = how === "min" ? P[0] : P[P.length - 1]; t.c = p.map((z, i) => trAll(TRN(z, T.id + i), how)); } return t; };
function trLay(T){ let k = 0, h = 0; const N = [], E = [], go = (t, d) => { h = Math.max(h, d); let x; if(t.c){ const [a, b] = t.c.map(z => go(z, d + 1)); E.push([t, t.c[0]], [t, t.c[1]]); x = (a + b) / 2; } else x = k++ + .5; N.push({ t, x, d }); t._x = x; t._d = d; return x; }; go(T, 0); N.forEach(z => { z.x /= k; }); return { N, E, n:k, h }; }
const trCol = t => t.v === 1 ? "one" : isPr(t.v) ? "pr" : "co";
function trSvg(T, o){
  o = o || {}; const L = trLay(T), cw = 58, rh = 54, r = 19, W = Math.max(L.n * cw, 120), H_ = L.h * rh + 2 * r + 6, P = z => [z._x * cw + (W - L.n * cw) / 2, z._d * rh + r + 3];
  return `<svg class="trS" viewBox="0 0 ${W} ${H_}" style="max-width:${Math.round(W * (o.k || 1))}px" role="img" aria-label="${esc(o.al || `A factor tree for ${T.v}`)}">${L.E.map(([a, b]) => { const p = P(a), q = P(b); return `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="#94a3b8" stroke-width="2.400"/>`; }).join("")}${L.N.map(({ t }) => { const [x, y] = P(t), q = o.q && o.q[t.id], e = !t.c, pr = isPr(t.v) && e && !q, tx = q || nS(t.v), fs = tx.length > 3 ? 13 : tx.length > 2 ? 16 : 19; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${q ? "#fdf2f8" : pr ? "#ede9fe" : "#fff"}" stroke="${q ? "#db2777" : pr ? "#6d28d9" : "#475569"}" stroke-width="${pr || q ? 2.6 : 1.8}"${q ? ' stroke-dasharray="4 3"' : ""}/><text x="${x}" y="${y + fs * .35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${q ? "#be185d" : "#0f172a"}" class="mtx">${tx}</text>`; }).join("")}</svg>`;
}
/* ---------- the tree on a card ---------- */
const trDone = s => doneW(s) ? trAll(s.T) : s.T;
function trBody(it, s){
  const done = isDone(s), T = trDone(s), L = trLay(T), rh = L.h > 3 ? 50 : 58, H_ = Math.max(1, L.h) * rh + 52, sel = !done && s.at ? trAt(T, s.at) : null;
  const nodes = L.N.map(({ t, x, d }) => { const c = trCol(t), bad = s.badT && s.badT.includes(t.id), y = d * rh + 26; return `<button type="button" class="trN ${done && !t.c ? c : ""}${t.c ? " up" : " end"}${sel && sel.id === t.id ? " sel" : ""}${bad ? " bad" : ""}${String(t.v).length > 3 ? " l4" : ""}" data-t="${t.id}" style="left:${(x * 100).toFixed(2)}%;top:${y}px"${done ? " disabled" : ""} aria-label="${t.v}${t.c ? `, broken into ${t.c[0].v} and ${t.c[1].v}. Click to undo` : ". Click to break it up"}" aria-pressed="${!!(sel && sel.id === t.id)}">${nS(t.v)}</button>`; }).join("");
  const lines = L.E.map(([a, b]) => `<line x1="${(a._x / L.n * 100).toFixed(2)}%" y1="${a._d * rh + 26}" x2="${(b._x / L.n * 100).toFixed(2)}%" y2="${b._d * rh + 26}"/>`).join("");
  let bar; if(done) bar = `<div class="trBar fin">${Hq(`${nS(T.v)} = ${ixS(xpo(T.v))}`)}</div>`;
  else if(!sel) bar = `<div class="trBar"><span>${T.c ? "Click a number to break it up. Stop when they are all prime." : `Click ${nS(T.v)} to start.`}</span></div>`;
  else if(sel.c) bar = `<div class="trBar"><span>${nS(sel.v)} is ${nS(sel.c[0].v)} × ${nS(sel.c[1].v)}.</span><button type="button" class="plotX" data-tu="${sel.id}">Undo this</button></div>`;
  else if(s.how === "pick") bar = `<div class="trBar"><span>${nS(sel.v)} =</span>${s.prs(sel.v).map(([a, b]) => `<button type="button" class="trP" data-tp="${a}">${a} × ${b}</button>`).join("")}</div>`;
  else bar = `<div class="trBar"><span>${nS(sel.v)} =</span><input class="cell ans trI" inputmode="numeric" maxlength="4" data-ti="0" aria-label="One number" autocomplete="off"><span>×</span><input class="cell ans trI" inputmode="numeric" maxlength="4" data-ti="1" aria-label="The other number" autocomplete="off"><button type="button" class="trP" data-tg="1">Break it</button></div>`;
  return `<div class="trB" style="height:${H_}px;--n:${L.n}"><svg aria-hidden="true">${lines}</svg>${nodes}</div>${bar}`;
}
const trHTML = (it, s) => `<div class="plotQ trQ${isDone(s) ? " done" : ""}" id="trQ">${trBody(it, s)}</div>`;
function bindTr(it, s){
  const box = $("trQ"), T = s.T, again = f => { box.innerHTML = trBody(it, s); wire(); const e = f && box.querySelector(f); if(e) e.focus({ preventScroll:true }); fitTree(box); };
  /* what to look at next: the first end that isn't prime */
  const cut = a => { const t = trAt(T, s.at); trCut(t, a); s.badT = null; s.at = null; setPrompt("", ""); again(`[data-t="${t.c[0].id}"]`); };
  const typed = () => { const [a, b] = [0, 1].map(i => box.querySelector(`[data-ti="${i}"]`)), t = trAt(T, s.at), x = +a.value, y = +b.value; if(!/^\d+$/.test(a.value.trim()) || !/^\d+$/.test(b.value.trim())){ setPrompt("Type a whole number in each box.", "warn"); return; } if(x * y !== t.v){ setPrompt(`${nS(x)} × ${nS(y)} = ${nS(x * y)}, not ${nS(t.v)}. Try again.`, "warn"); a.focus(); a.select(); return; } cut(x); };
  const wire = () => { box.querySelectorAll("[data-ti]").forEach(e => { e.addEventListener("keydown", v => { v.stopPropagation(); if(v.key === "Enter"){ v.preventDefault(); const o = box.querySelector(`[data-ti="${1 - +e.dataset.ti}"]`); if(!o.value.trim()) o.focus(); else typed(); } }); }); };
  box.addEventListener("click", e => {
    const n = e.target.closest("[data-t]"), p = e.target.closest("[data-tp]"), g = e.target.closest("[data-tg]"), u = e.target.closest("[data-tu]");
    if(n){ s.at = s.at === n.dataset.t ? null : n.dataset.t; const t = s.at && trAt(T, s.at); again(t && !t.c ? s.how === "pick" ? "[data-tp]" : '[data-ti="0"]' : `[data-t="${n.dataset.t}"]`); }
    else if(p) cut(+p.dataset.tp); else if(g) typed(); else if(u){ const t = trAt(T, u.dataset.tu); t.c = null; s.badT = null; again(s.how === "pick" ? "[data-tp]" : '[data-ti="0"]'); }
  });
  wire(); fitTree(box);
}
/* a wide tree on a narrow card: smaller circles */
function fitTree(box){ const b = box.querySelector(".trB"); if(!b) return; const w = b.clientWidth / +b.style.getPropertyValue("--n"); b.classList.toggle("tight", w < 50); b.classList.toggle("tighter", w < 40); }
function markTr(it, s){
  const E = trEnds(s.T); if(!s.T.c) return { invalid:`Click ${nS(s.T.v)}, and break it up first.` }; const one = E.find(t => t.v === 1), c = E.filter(t => t.v > 1 && !isPr(t.v)); s.at = null;
  if(one){ s.badT = E.filter(t => t.v === 1).map(t => t.id); return { ok:false, marks:[false], fix:`1 isn’t prime, and × 1 doesn’t break a number up. ${s.why()}` }; }
  if(c.length){ s.badT = c.map(t => t.id); const v = c[0].v, p = prsQ(v)[0]; return { ok:false, marks:[false], fix:`${nS(v)} isn’t prime: ${nS(v)} = ${p[0]} × ${p[1]}. ${s.why()}` }; }
  return { ok:true, marks:[true] };
}
