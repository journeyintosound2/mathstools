/* =====================================================================
   THREE MORE KINDS OF ANSWER
     lexp   something to type that can have logarithms in it: 3 log₂ x − 1,
            or an expression in p and q. Marked by what it is worth; the
            form it was asked for (one logarithm, pulled apart) is a nudge
     slot   a sentence with places for numbers: log_□ □ = □. The numbers
            are there as tiles: click one and it goes to the next place
     pin    a ruler where every step multiplies: drag a mark along it
   ===================================================================== */
const SUBD = { 0:"₀", 1:"₁", 2:"₂", 3:"₃", 4:"₄", 5:"₅", 6:"₆", 7:"₇", 8:"₈", 9:"₉", a:"ₐ" };
const subT = b => String(b).split("").map(c => SUBD[c] || c).join("");
/* a key is [what is typed, what it shows, what it is called] */
const logKey = b => [b === "a" ? "log_a " : `log${subT(b)} `, `<span class="lg">log</span><sub>${isLt(b) ? it0(b) : b}</sub>`, `log base ${b}`], it0 = c => `<i class="lv">${c}</i>`;
const KEYL = { "+":["+", "+", "plus"], "-":["−", "−", "minus"], "(":["(", "(", "open bracket"], ")":[")", ")", "close bracket"], "/":["/", '<span class="ofr">/</span>', "divided by"], "^2":["²", "( )²", "squared"], "^3":["³", "( )³", "cubed"], "*":["×", "×", "times"], "½":["½", "½", "a half"] };
const keyOf = k => Array.isArray(k) ? k : KEYL[k] || [k, it0(k), k];
const isTyped = s => s.t === "lexp";
const saysHTML = s => { if(empty(s.vals[0])) return ""; const r = readLog(s.vals[0], s.base); return r.err ? "" : `Reads as ${EQ0(r.h)}`; };
const keysHTML = s => s.keys.length ? `<div class="eqKeys"><span class="ekB">${s.keys.map(k => { const [v, h, n] = keyOf(k); return `<button type="button" class="ek" data-ek="${esc(v)}" aria-label="${esc(n)}" title="${esc(n)}"><span>${h}</span></button>`; }).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${saysHTML(s)}</span></div>` : "";
const tidyT = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => "⁰¹²³⁴⁵⁶"[d]).replace(/-/g, "−").replace(/log_?(\d+)(?=[\s(xypqa])/gi, (m, d) => "log" + subT(d)).replace(/log_a/gi, "logₐ");
function bindKeys(s){
  const card = $("qCard");
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && card.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyIn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function tidyIn(inp, s){ const v = inp.value, p = inp.selectionStart, n = tidyT(v); if(n !== v){ const c = tidyT(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } s.vals[+inp.dataset.v] = inp.value; const e = $("ekS"); if(e) e.innerHTML = saysHTML(s); }
const typedHTML = (s, box) => `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (isDone(s) ? "" : `${keysHTML(s)}<div class="typeHint">${s.hint || ""}</div>`);

/* ---------- something typed with logarithms ----------
   want: the answer as it would be typed · form "one" one logarithm · "apart" logarithms of single letters and numbers · "any" · letters: the ones it may use · slips [[as typed, message]] */
const LEXPQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "lexp", Object.assign({ want, form:"any", slips:[], vals:[""], why:o.why, lab:"", letters:"xy", keys:[], hint:"" }, spec || {})));
function readLog(raw, base){
  const t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; if(/=/.test(t)) return { err:"Leave out the equals sign." };
  try{ const a = GRM.parseExpr(GRM.lex(GRM.norm((base === "a" ? t.replace(/log\s*a(?=[\s(])/gi, "log_a") : t).replace(/log\s*₍?ₐ₎?/gi, "log_a ")))); return { a, h:GRM.tex(a) }; } catch(e){ return { err:e && e.message ? e.message : "I can’t read that part." }; }
}
/* what it is worth for five different sets of letters */
const ENVL = [[2.7, 1.9, 3.1, .7, 1.3], [5.3, 8.9, 1.7, 2.9, .4], [1.3, 4.7, 6.1, 1.1, 2.3], [7.9, 2.3, 2.3, 3.7, 5.9], [11.3, 6.7, 4.9, .3, 1.9]];
const evL = a => ENVL.map(v => { const env = { a:GRM.dec(String(v[2])), p:GRM.dec(String(v[3])), q:GRM.dec(String(v[4])) }; try{ return GRM.fnOf(a, env)(v[0], v[1]); } catch(e){ return NaN; } });
const sameV = (A, B) => A.every((v, i) => isFinite(v) && isFinite(B[i]) && Math.abs(v - B[i]) < 1e-7 * (1 + Math.abs(v)));
const unP = a => a[0] === "()" ? unP(a[1]) : a, logsIn = (a, L) => { L = L || []; if(a[0] === "log") L.push(a); a.slice(1).forEach(b => { if(Array.isArray(b)) logsIn(b, L); }); return L; }, opsIn = a => ["+", "-", "*", "/", "^", "sqrt"].includes(a[0]) || a.slice(1).some(b => Array.isArray(b) && opsIn(b));
function formL(form, a){
  const L = logsIn(a), b = unP(a);
  if(form === "one"){
    if(b[0] !== "log") return !L.length ? "" : L.length > 1 ? "That is equal to it. Now write it as one logarithm." : `That is equal to it. Now make it one logarithm with nothing in front: a number in front goes inside as a power.`;
    const n = unP(b[2]); if(!GRM.letters(n).size && opsIn(n) && !(n[0] === "/" && [n[1], n[2]].every(z => unP(z)[0] === "n") && gcdQ(GRM.val(unP(n[1])[1]), GRM.val(unP(n[2])[1])) === 1)) return "That is equal to it. Now work out the number inside.";
  }
  if(form === "apart"){
    const big = L.find(z => opsIn(unP(z[2]))); if(big) return `That is equal to it. But ${EQ0(GRM.tex(big))} can be pulled apart more.`;
    const wh = L.find(z => { const c = GRM.constOf(z, {}); return c && c.d === 1n || GRM.tex(unP(z[1])) === GRM.tex(unP(z[2])); }); if(wh) return `That is equal to it. But ${EQ0(GRM.tex(wh))} is a whole number: work it out.`;
  }
  return "";
}
function markLexpF(s, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readLog(raw, s.base); if(r.err) return { invalid:r.err };
  const S = [...GRM.letters(r.a)], L = s.letters.split(""), odd = S.find(l => !L.includes(l) && !(l === "a" && s.base === "a")); if(odd) return { invalid:`There is no ${it0(odd)} in this question.` };
  const A = evL(r.a), W = evL(readLog(s.want).a);
  if(sameV(A, W)){ const n = s.form === "any" ? "" : formL(s.form, r.a); return n ? { nudge:n } : { ok:true }; }
  const sl = (s.slips || []).find(([t]) => sameV(evL(readLog(t).a), A)); return { ok:false, why:sl ? sl[1] : "" };
}
function markLexp(it, s){ const r = markLexpF(s, s.vals[0]); if(r.invalid || r.nudge) return r; return r.ok ? { ok:true, marks:[true] } : { ok:false, marks:[false], fix:`${r.why ? r.why + " " : ""}${s.why()}` }; }

/* ---------- a sentence with places for numbers ----------
   tiles: the numbers (or letters) · lines: [{ k:"log" | "pow", want:[base, power, number] }]. In a line log_b n = e the places are filled in the order they are read: base, number, power */
const SLOTQ = (o, tiles, lines, spec) => itemOf(o, stepOf(o.cat, "slot", Object.assign({ tiles:shuffle(tiles), lines, put:lines.map(() => [null, null, null]), at:[0, 0], why:o.why }, spec || {})));
const slOrd = k => k === "log" ? [0, 2, 1] : [0, 1, 2], SLN = ["the base", "the power", "the number"], SLC = ["b", "s", "n"];
function slotBox(s, l, p){
  const v = s.put[l][p], done = isDone(s), m = s.marks && s.marks[l * 3 + p] != null ? s.marks[l * 3 + p] ? " right" : " wrong" : "", on = !done && s.at && s.at[0] === l && s.at[1] === p, h = v == null ? "" : nH(s.tiles[v], s.dec);
  if(done && !s.last) return `<span class="slB show c${SLC[p]}">${nH(s.lines[l].want[p], s.dec)}</span>`;
  return `<button type="button" class="slB c${SLC[p]}${on ? " at" : ""}${v == null ? " none" : ""}${m}" data-sl="${l}|${p}"${done ? " disabled" : ""} aria-label="${esc(`${s.lines[l].k === "log" ? "Logarithm" : "Power"}, ${SLN[p]}: ${v == null ? "empty" : plainT(h)}`)}">${h || "&nbsp;"}</button>`;
}
const slotLine = (s, l) => { const B = p => slotBox(s, l, p); return `<div class="slL">${s.lines[l].k === "log" ? `<span class="lg">log</span><sub>${B(0)}</sub>${B(2)}<span class="slE">=</span>${B(1)}` : `${B(0)}<sup>${B(1)}</sup><span class="slE">=</span>${B(2)}`}</div>`; };
const slotInner = s => { const l = s.at ? s.at[0] : s.lines.length - 1; return `${s.lines.map((z, i) => slotLine(s, i)).join("")}${isDone(s) ? "" : `<div class="slT" role="group" aria-label="Numbers to put in">${s.tiles.map((v, i) => { const used = s.put[l].includes(i); return `<button type="button" class="slK" data-tk="${i}"${used ? " disabled" : ""}>${nH(v, s.dec)}</button>`; }).join("")}<button type="button" class="plotX" id="slX"${s.put.flat().some(v => v != null) ? "" : " disabled"}>Clear</button></div><div class="typeHint" aria-live="polite">${s.at ? `Click a number for ${SLN[s.at[1]]}${s.lines.length > 1 ? ` in the ${s.lines[s.at[0]].k === "log" ? "logarithm" : "power"}` : ""}. Click a place to change it.` : "Click a place to change it."}</div>`}`; };
const slotHTML = (it, s) => `<div class="slQ" id="slQ">${slotInner(s)}</div>`;
const slNext = s => { for(let l = 0; l < s.lines.length; l++) for(const p of slOrd(s.lines[l].k)) if(s.put[l][p] == null) return [l, p]; return null; };
function bindSlot(s){
  const el = $("slQ"), go = f => { el.innerHTML = slotInner(s); bind(); const n = f && el.querySelector(f); if(n && !n.disabled) n.focus({ preventScroll:true }); else { const k = el.querySelector(".slK:not([disabled])") || $("qCard").querySelector("[data-check]"); if(k) k.focus({ preventScroll:true }); } };
  const bind = () => {
    el.querySelectorAll("[data-tk]").forEach(b => b.addEventListener("click", () => { const a = s.at || slNext(s); if(!a) return; s.put[a[0]][a[1]] = +b.dataset.tk; s.marks = null; s.at = slNext(s); go(); }));
    el.querySelectorAll("[data-sl]").forEach(b => b.addEventListener("click", () => { const [l, p] = b.dataset.sl.split("|").map(Number); s.put[l][p] = null; s.marks = null; s.at = [l, p]; go(`[data-sl="${l}|${p}"]`); }));
    const x = $("slX"); if(x) x.addEventListener("click", () => { s.put = s.lines.map(() => [null, null, null]); s.marks = null; s.at = [0, 0]; go(); });
  }; if(!s.first && s.first !== false) s.at = slNext(s) || s.at; bind();
}
function markSlot(it, s){
  if(s.put.flat().some(v => v == null)) return { invalid:"Put a number in every place first." };
  const K = v => { const z = zq(v); return typeof z === "string" ? z : `${z.n}/${z.d}`; }, T = s.put.map(P => P.map(i => s.tiles[i])), marks = []; let bad = -1, tr = -1;
  s.lines.forEach((z, l) => { const ok = z.want.map((w, p) => K(w) === K(T[l][p])); ok.forEach(v => marks.push(v)); if(!ok.every(Boolean)){ if(bad < 0) bad = l; const [b, e, n] = T[l].map(zq); if(![b, e, n].some(v => typeof v === "string") && b.n > 0 && Math.abs(Math.pow(qv(b), qv(e)) - qv(n)) < 1e-9) tr = l; } });
  if(bad < 0) return { ok:true, marks }; if(tr >= 0) return { nudge:s.other || "That is true, but it isn’t the same fact as the one in the question. Keep the same base." };
  const [b, e, n] = T[bad], w = s.lines[bad].want, k = s.lines[bad].k, sw = K(e) === K(w[2]) && K(n) === K(w[1]), bw = K(b) !== K(w[0]);
  const msg = s.say ? s.say(T[bad], bad) : ""; return { ok:false, marks, fix:`${msg || (sw ? `The power and the number have changed places.` : bw && isLt(w[0]) ? `Which letter is the base?` : bw ? `${EQ0(k === "log" ? lgS(b, n, e) : pwS(b, e, n))} isn’t true. Start with the base: which number is multiplied by itself?` : "")} ${s.why()}`.trim() };
}

/* ---------- a mark to drag along a ruler ----------
   o.b, lo, hi · n: the number to place · tol in steps · at: where the mark starts */
const PINQ = (o, spec) => itemOf(o, stepOf(o.cat, "pin", Object.assign({ v:spec.at, tol:.24, why:o.why, fig:{} }, spec)));
const pinV = s => logV(zq(s.b), zq(s.n)), PINW = 560;
function pinHTML(it, s){
  const done = isDone(s), t = pinV(s), g = pinGeo(s), N = plainT(nH(s.n)), w = N.length * 10 + 18, tag = (v, c, a) => `<g ${a || ""} transform="translate(${f1q(g.X(v))} 0)"><path d="M0 ${g.y0 + g.h}V34" stroke="${c}" stroke-width="2.4"/><rect x="${-w / 2}" y="6" width="${w}" height="29" rx="9" fill="${c}"/><text y="27" font-size="19" text-anchor="middle" fill="#fff">${N}</text></g>`;
  const mk = done ? (s.last ? "" : tag(s.v, "#dc2626").replace("<text", '<text class="x"')) + tag(t, "#15803d") : `<g class="mkH" id="pinH" tabindex="0" role="slider" aria-label="The mark for ${N}" aria-valuemin="${s.lo}" aria-valuemax="${s.hi}" aria-valuenow="${r6(s.v)}" aria-valuetext="${esc(pinSay(s))}" transform="translate(${f1q(g.X(s.v))} 0)"><rect x="-26" y="0" width="52" height="${g.y0 + g.h}" fill="transparent"/><path d="M0 ${g.y0 + g.h}V34" stroke="${s.first === false ? "#dc2626" : "#db2777"}" stroke-width="2.4"/><rect class="dot" x="${-w / 2}" y="6" width="${w}" height="29" rx="9" fill="${s.first === false ? "#dc2626" : "#db2777"}"/><text y="27" font-size="19" text-anchor="middle" fill="#fff">${N}</text><path d="M${-w / 2 - 5} 20.500l-7 -6v12zM${w / 2 + 5} 20.500l7 -6v12z" fill="#db2777"/></g>`;
  return `<div class="plotQ pin${done ? " done" : ""}">${rulQ({ b:s.b, lo:s.lo, hi:s.hi, W:PINW, h:g.h, steps:true, pad:34, extra:() => mk, svgA:' id="pinS"', aria:`A ruler where every step is × ${plainT(nH(s.b))}. Drag the mark, or use the arrow keys.`, top:g.y0 })}${done ? "" : `<div class="plotF"><span>Drag the mark, or use the arrow keys.</span></div>`}</div>`;
}
const pinGeo = s => { const pad = 34, X = v => pad + (v - s.lo) / (s.hi - s.lo) * (PINW - 2 * pad); return { X, un:x => s.lo + (x - pad) / (PINW - 2 * pad) * (s.hi - s.lo), y0:52, h:44 }; };
const pinSay = s => { const a = Math.floor(s.v + 1e-9), n = i => plainT(nH(powQ(zq(s.b), i))); return Math.abs(s.v - Math.round(s.v)) < .02 ? `at ${n(Math.round(s.v))}` : `between ${n(a)} and ${n(a + 1)}, ${Math.round((s.v - a) * 100)} hundredths of a step past ${n(a)}`; };
function bindPin(s){
  const svg = $("pinS"), el = $("pinH"), g = pinGeo(s); let dr = null;
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return (e.clientX - r.left - (r.width - vb.width * z) / 2) / z; };
  const set = v => { s.v = clamp(Math.round(v * 50) / 50, s.lo, s.hi); s.moved = true; el.setAttribute("transform", `translate(${f1q(g.X(s.v))} 0)`); el.setAttribute("aria-valuenow", r6(s.v)); el.setAttribute("aria-valuetext", pinSay(s)); };
  svg.addEventListener("pointerdown", e => { const x = px(e), d = Math.abs(x - g.X(s.v)); e.preventDefault(); dr = { d:d < 34 ? g.X(s.v) - x : 0 }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); if(d >= 34) set(g.un(x)); el.focus({ preventScroll:true }); });
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && Math.abs(px(e.touches[0]) - g.X(s.v)) < 40) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(dr) set(g.un(px(e) + dr.d)); });
  ["pointerup", "pointercancel"].forEach(k => svg.addEventListener(k, () => { dr = null; svg.classList.remove("drag"); }));
  svg.addEventListener("keydown", e => { const k = { ArrowLeft:-.05, ArrowDown:-.05, ArrowRight:.05, ArrowUp:.05, PageUp:1, PageDown:-1 }[e.key], h = { Home:s.lo, End:s.hi }[e.key]; if(k == null && h == null) return; e.preventDefault(); set(h != null ? h : s.v + k); });
}
function markPin(it, s){
  if(!s.moved) return { invalid:"Drag the mark along the ruler first." }; const t = pinV(s), d = s.v - t, a = Math.floor(t + 1e-9), n = i => nH(powQ(zq(s.b), i), dcB(s.b)), wh = isWh(t);
  if(Math.abs(d) <= s.tol && (wh || s.v > a - .001 && s.v < a + 1.001)) return { ok:true };
  if(wh) return { ok:false, fix:s.why() }; const out = s.v < a - .001 || s.v > a + 1.001;
  return { ok:false, fix:`${out ? `${nH(s.n)} is between ${n(a)} and ${n(a + 1)}. ` : `It is between ${n(a)} and ${n(a + 1)}, but closer to ${t - a > .5 ? n(a + 1) : n(a)}. `}${s.why()}` };
}
