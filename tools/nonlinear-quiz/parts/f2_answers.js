/* =====================================================================
   TWO MORE KINDS OF ANSWER
     form   a few short lines to finish: a choice (buttons, or small
            graphs) or a number on each. The answer AND its reason.
     make   a graph to make: drag its points (or move them with the arrow
            keys) until it is the one that is asked for.
   and an equation to type, any way round, with keys for the powers.
   ===================================================================== */
/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markNum(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* ---------- a graph to make ----------
   spec: { st the start, hs:[{ k, at:(st) => [x, y], put:(st, x, y) => the new st, c colour, name, dir "y" up and down only | "xy" | "x" }], R:(st) => relationship or a list of { R, c, dash }, chk:(st) → true, a message or { nudge }, ans:[{ R, … }] what a right one looks like, back:[{ R, c, … }] graphs that are there already, tell:(st) => words under the grid } */
const MAKEQ = (o, plane, spec) => itemOf(o, stepOf(o.cat, "make", Object.assign({ plane, st:Object.assign({}, spec.st), st0:Object.assign({}, spec.st), moved:false, why:o.why }, spec, { st:Object.assign({}, spec.st) })));
const graphsOf = (s, st) => { const g = s.R(st); return Array.isArray(g) ? g : [{ R:g }]; };
const lineS = (g, P, c, sw, d) => `<polyline points="${P.map(p => g.X(p[0]).toFixed(1) + "," + g.Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
function makeInner(s){
  const g = planeGeo(s.plane), done = isDone(s), bad = s.first !== null && !s.last, c = s.last ? PLN.green : bad ? PLN.red : PLN.purple, [x0, x1, y0, y1] = s.plane.win; let h = "";
  if(done && !s.last && s.ans) s.ans.forEach(z => curveP(z.R, s.plane.win, z.a, z.b).forEach(P => { h += lineS(g, P, PLN.green, 3, "7 6"); }));
  graphsOf(s, s.st).forEach(z => curveP(z.R, s.plane.win, z.a, z.b).forEach(P => { h += lineS(g, P, z.c && !done && !bad ? z.c : c, 3.4, z.dash); }));
  return h;
}
/* the points to drag have a layer of their own, and one that is being dragged only moves: drawn again, a finger would lose it */
const makeAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st); return { tr:`translate(${g.X(clamp(p[0], x0, x1)).toFixed(1)} ${g.Y(clamp(p[1], y0, y1)).toFixed(1)})`, say:plainT(ptN(p)), now:p[H.dir === "x" ? 0 : 1] }; };
const makeHands = s => isDone(s) ? "" : s.hs.map((H, i) => { const z = makeAt(s, H), k = H.c || PLN.purple, up = (H.dir || "y") !== "x", ac = H.dir === "x" || H.dir === "xy", A = (dx, dy) => `<path d="M${dx * 15} ${dy * 15}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${up ? A(0, -1) + A(0, 1) : ""}${ac ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const makeMsg = s => s.tell ? s.tell(s.st) : s.hs.map(H => `${H.short || H.name}: ${ptN(H.at(s.st))}`).join(" &nbsp; ");
const makeHTML = s => { const done = isDone(s); return `<div class="plotQ mk${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, { lines:(s.plane.lines || []).concat(...(s.back || []).map(g => crv(g.R, Object.assign({ c:PLN.num, sw:2.6 }, g))(s.plane.win))), cls:"plotS mkS", svgA:' id="plotS"', aria:s.plane.aria || "A grid with a graph on it. Drag its points, or choose one with the Tab key and move it with the arrow keys." }), `<g id="plotG">${makeInner(s)}</g><g id="plotH">${makeHands(s)}</g>`)}` + (done ? "" : `<div class="plotF"><span id="plotM">${makeMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`; };
function bindMake(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = makeInner(s); s.hs.forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = makeAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = makeMsg(s); $("plotX").disabled = !s.moved; if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return g.un((e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  const move = (i, x, y) => { const n = s.hs[i].put(Object.assign({}, s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (x, y) => { const D = s.hs.map((H, i) => { const p = H.at(s.st); return [Math.hypot((clamp(p[0], x0, x1) - x) / g.xg * g.s, (clamp(p[1], y0, y1) - y) / g.yg * g.sy), i]; }).sort((a, b) => a[0] - b[0]); return D[0][0] > 34 ? -1 : D[0][1]; };
  /* a finger on a point that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && grab(...at(e.touches[0])) >= 0) e.preventDefault(); }, { passive:false });
  /* a finger or the mouse: the point it starts on, or the nearest one if it starts close to it. It moves by as much as the pointer does */
  svg.addEventListener("pointerdown", e => {
    const [x, y] = at(e), i = grab(x, y); if(i < 0) return;
    e.preventDefault(); const p = s.hs[i].at(s.st); dr = { i, dx:p[0] - x, dy:p[1] - y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  svg.addEventListener("pointermove", e => { if(!dr) return; const [x, y] = at(e); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  ["pointerup", "pointercancel"].forEach(k => svg.addEventListener(k, () => { dr = null; svg.classList.remove("drag"); }));
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; for(let k = 1; k <= 100; k++) if(move(i, p[0] + d[0] * sx * k / 8, p[1] + d[1] * sy * k / 8)) break; redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = Object.assign({}, s.st0); s.moved = false; redraw(); });
}
function markMake(it, s){
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.make };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* the usual points to drag. A parabola: its vertex (c) and the point where x = at (k, in steps of ks) · y = aˣ: the point where x = 1 · a start and a multiplier: both */
const nearV = (v, L) => L.reduce((b, z) => Math.abs(z - v) < Math.abs(b - v) ? z : b, L[0]);
const HV = (o) => ({ k:"c", name:"The vertex", short:"Vertex", c:PLN.blue, at:st => [0, st.c], put:(st, x, y) => { st.c = Math.round(y / ((o || {}).cs || 1)) * ((o || {}).cs || 1); return st; } });
const HK = (at, ks) => ({ k:"k", name:"A point on the curve", short:"Point", c:PLN.purple, at:st => [at, st.c + st.k * at * at], put:(st, x, y) => { st.k = nearV((y - st.c) / (at * at), ks); return st; } });
const HA = as => ({ k:"a", name:"The point where x = 1", short:"Point", c:PLN.purple, at:st => [1, r10((st.c == null ? 1 : st.c) * st.a)], put:(st, x, y) => { st.a = nearV(y / (st.c == null ? 1 : st.c), as); return st; } });
const HS = cs => ({ k:"c", name:"The start, where x = 0", short:"Start", c:PLN.blue, at:st => [0, st.c], put:(st, x, y) => { st.c = nearV(y, cs); return st; } });

/* ---------- a smooth curve through the points a student has placed ---------- */
function smooth(P){
  if(P.length < 3) return P; const out = [], g = (i, k) => P[clamp(i, 0, P.length - 1)][k];
  for(let i = 0; i < P.length - 1; i++) for(let j = 0; j < 14; j++){ const t = j / 14, h = P[i + 1][0] - P[i][0], m = a => { const L = P[a - 1], R = P[a + 1], c = P[a]; if(!L) return (R[1] - c[1]) / (R[0] - c[0]); if(!R) return (c[1] - L[1]) / (c[0] - L[0]); const s1 = (c[1] - L[1]) / (c[0] - L[0]), s2 = (R[1] - c[1]) / (R[0] - c[0]); return s1 * s2 <= 0 ? 0 : 2 * s1 * s2 / (s1 + s2); }, m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t;
    out.push([P[i][0] + h * t, (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m1]); }
  out.push(P[P.length - 1]); return out;
}

/* ---------- an equation to type ---------- */
/* slips: [[relationship, message]] */
const EQR = (o, R, slips) => itemOf(o, stepOf(o.cat, "eqn", { R, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || (R.t === "exp" ? ["ˣ", "½", "×"] : R.t === "quad" ? ["²", "½", "−"] : ["²", "ˣ", "−"]) }));
const KEYW = { "ˣ":["a<sup>x</sup>", "to the power of x"], "²":["x<sup>2</sup>", "squared"], "½":["½", "a half"], "−":["−", "minus"], "×":["×", "times"], "⅓":["⅓", "a third"], "¼":["¼", "a quarter"], "x²":["x<sup>2</sup>", "x squared"] };
const eqnSay = v => { if(empty(v)) return ""; const r = readR(v); return r.err || r.R.t === "mix" ? "" : `That reads ${eqR(r.R)}`; };
const eqnKeys = s => `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${k}" aria-label="${KEYW[k][1]}" title="${KEYW[k][1]}"><span>${KEYW[k][0]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${eqnSay(s.vals[0])}</span></div><div class="typeHint">Or type ^ for a power: ${NW("x^2")} or ${NW("5^x")}.${s.keys.includes("½") && s.R.t === "exp" ? ` A fraction goes in brackets: ${NW("(2/5)^x")}.` : ""}</div>`;
/* what is typed is tidied as it goes: ^2 becomes ², ^x becomes ˣ */
function tidyEqn(inp){
  const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2/g, "²").replace(/\^x/gi, "ˣ").replace(/\*/g, "×").replace(/-/g, "−"), w = f(v); if(w !== v){ const q = f(v.slice(0, p)).length; inp.value = w; try{ inp.setSelectionRange(q, q); } catch(e){} }
  const e = $("ekS"); if(e) e.innerHTML = eqnSay(inp.value);
}
function bindEqn(s){
  const card = $("qCard"), inp = card.querySelector('input[data-v="0"]');
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd; inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyEqn(inp); s.vals[0] = inp.value; inp.classList.remove("right", "wrong"); }); });
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
  const r = readR(s.vals[0]); if(r.err) return { invalid:r.err };
  const A = s.R, B = r.R; if(B.t !== "mix" && sameR(A, B)) return { ok:true, marks:[true] };
  if(B.t === "lin" && !B.m && A.m) return { invalid:`There has to be an ${X_} in it.` };
  if(B.t === A.t && A.t !== "exp" && Math.abs((A.k || A.m) - (B.k || B.m)) < .012 && Math.abs(A.c - B.c) < .012) return { nudge:"That has been rounded. Use a fraction, like 1/3, to be exact." };
  if(B.t === "exp" && A.t === "exp" && Math.abs(A.a - B.a) < .012 && eqvR(A.c, B.c) && !A.dec) return { nudge:"That has been rounded. Use a fraction, like (1/3)ˣ, to be exact." };
  const sl = B.t === "mix" ? null : s.slips.find(([R]) => sameR(R, B)); let msg = sl ? sl[1] : "";
  if(!msg && B.t !== "mix") msg = B.t !== A.t ? { lin:`That is a straight line.`, quad:`That is a parabola: ${X_} is squared.`, exp:`That one multiplies: ${X_} is the index.` }[B.t] : A.t === "exp" ? (eqvR(A.c, B.c) ? "The start is right. What is it multiplied by each time?" : eqvR(A.a, B.a) ? "The multiplier is right. What is the value when x = 0?" : "") : (eqvR(A.c, B.c) ? `The ${vs(A.c)} is right. Now use one more point to find the number with ${A.t === "quad" ? X2 : X_}.`.replace("The 0 is right.", "It does go through (0, 0).") : eqvR(A.k == null ? A.m : A.k, B.k == null ? B.m : B.k) ? `The number with ${A.t === "quad" ? X2 : X_} is right. Where does it cross the ${Y_}-axis?` : "");
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
