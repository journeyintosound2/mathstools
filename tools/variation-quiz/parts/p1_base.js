/* =====================================================================
   WHAT THE TWO PAPERS SHARE: a variation and its equation, a story from
   the teaching tool, a table, and a graph with its own scales. The
   pictures on a grid and the rows of a form come from the Linear Path
   family.
   ===================================================================== */
const { T4W, T4N, whichOf } = SG || {};
const K_ = LV("k"), xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
/* this family has no curves of the Non-linear Path kind on its grids */
const segK = () => [], curveSv = () => "";
/*@PICTURES@*/

const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic, partsOf = s => [[s.cat, s.first === true]];
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, same1 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* a number as it is written: a decimal that ends soon, or a fraction */
const kN = v => { if(Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7) return vs(v, 3); for(let d = 2; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-7) return ratH(rat(n, d)); } return vs(v, 3); };
/* two decimal places, and ≈ when that isn't all of it */
const isR2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const q2V = v => `${isR2(v) ? "" : "≈ "}${vs(v, 2)}`;
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && it.pic);
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.q}` : ""; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /class="(?:bw|tq bw)"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");

/* ---------- a variation: y = k × xᵖ ---------- */
const VR = (p, k) => ({ p, k }), vrV = (R, x) => R.k * Math.pow(x, R.p), DIRV = k => VR(1, k), INVV = k => VR(-1, k);
/* its right-hand side with k written as h (a number, or the letter k); X another letter */
const vrR = (p, h, X) => { X = X || X_; const q = `${X}<sup>2</sup>`, one = h === "1"; return p === 1 ? `${one ? "" : h}${X}` : p === 2 ? `${one ? "" : h}${q}` : FR(h, p === -1 ? X : q); };
const vrH = (R, X, Y) => EQ0(`${Y || Y_} = ${vrR(R.p, kN(R.k), X)}`), vrG = (p, X, Y) => EQ0(`${Y || Y_} = ${vrR(p, K_, X)}`), propH = (p, X, Y) => EQ0(`${Y || Y_} ∝ ${vrR(p, "1", X)}`);
/* the three ways to say each kind, in NESA's words. They mean the same thing */
const SAYW = { 1:["varies directly as", "is directly proportional to", "is proportional to"], "-1":["varies inversely as", "is inversely proportional to", "is proportional to the reciprocal of"] };
const sayW = (p, level) => pick(level === "sweet" ? SAYW[p].slice(0, 2) : SAYW[p]);
const DIVH = EQ0(`${Y_} ÷ ${X_}`), MULH = EQ0(`${X_} × ${Y_}`);
const KDW = { dir:"direct", inv:"inverse", no:"neither" }, KDN = { dir:"direct variation", inv:"inverse variation", no:"neither" };
/* the choice of a kind, the same three words in the same order every time */
const kindRow = (kd, why, two) => rowKeep("So it is", kd, (two ? ["dir", "inv"] : ["dir", "inv", "no"]).map(q => [q, cap(KDW[q]), q === kd ? null : why]));
const testRow = (kd, why, lab) => rowKeep(lab || "The same for every pair", kd, [["dir", DIVH, kd === "dir" ? null : why], ["inv", MULH, kd === "inv" ? null : why], ["no", "Neither of them", kd === "no" ? null : why]]);
/* the two rows of a form have to agree */
const agree = it => withS(it, { also:p => p[0] != null && p[1] != null && p[0] !== p[1] ? `Those two don’t go together: ${DIVH} stays the same in a direct variation, and ${MULH} in an inverse one.` : "" });

/* ---------- the tool's board for a story ---------- */
const SGQ = (mq, o) => Object.assign({ eng:"sg", mq }, o);
const whichQ = (w, o) => SGQ({ tab:4, kind:"which", id:w.id, n:[w.x0, w.y0, w.x1], lvl:"b" }, Object.assign({ start:"fact", stop:"fact", view:"Same Graph, Different Story" }, o));
const testQ = (w, o) => SGQ({ tab:4, kind:"test", id:w.id, lvl:"b" }, Object.assign({ start:"pts", stop:"pts", view:"Direct, inverse or neither?" }, o));

/* ---------- a table ---------- */
/* w: a story (or null: x and y) · more: rows to add once it is checked: "div", "mul" */
function tabV(w, xs, ys, o){
  o = o || {}; const m = w && w.$ ? money : v => kN(v), R = [[w ? w.xt : X_].concat(xs.map(x => vs(x))), [w ? w.yt : Y_].concat(ys.map(m))];
  if(o.div) R.push([DIVH].concat(xs.map((x, i) => q2V(ys[i] / x)))); if(o.mul) R.push([MULH].concat(xs.map((x, i) => q2V(ys[i] * x))));
  return tabQ(R).replace('class="tq"', `class="tq${o.cls ? " " + o.cls : ""}${o.div || o.mul ? " more" : ""}"`);
}

/* ---------- a graph with its own scales, first quadrant ---------- */
const stepG = (r, n) => [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => r / s <= n + 1e-9) || 10000;
function plV(w, X, Y, o){
  const xg = stepG(X, 8), yg = stepG(Y, 7), nx = Math.ceil(X / xg - 1e-9), ny = Math.ceil(Y / yg - 1e-9);
  return Object.assign({ win:[0, nx * xg, 0, ny * yg], xg, yg, sq:clamp(300 / nx, 26, 60), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:w ? w.xt : null, yt:w ? w.yt : null, yf:w && w.$ ? money : null, xf:null }, o || {});
}
/* a point with its name beside it; at: "r" right and above (as it stands), "l" to the left, "b" below */
const PTV = (p, c, o) => { o = o || {}; const t = o.t == null ? `(${vs(p[0])}, ${o.$ ? money(p[1]) : kN(p[1])})` : o.t; return { raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), w = plainT(t).length * g.f * .62 + 10, at = o.at || (x + w > g.W ? "l" : "r"), q = at === "l" ? [x - 9, y - 8, "end"] : at === "b" ? [x + 8, y + g.f * 1.5, "start"] : [x + 9, y - 8, "start"]; return endQ(x, y, "c", c || FCOL.ink, 4.8) + (t ? `<text x="${f1q(q[0])}" y="${f1q(q[1])}" font-size="${g.f + 2.5}" text-anchor="${q[2]}" class="halo" fill="${c || FCOL.ink}">${t}</text>` : ""); } }; };
/* the graph of a story or a rule: a curve, or dots when only whole numbers make sense */
const curV = (f, w, win, c, o) => w && w.dots ? [Object.assign({ fn:f, c, sw:2.2, dash:"2 7" }, o || {}), { dots:rngV(1, win[1]).map(x => [x, f(x)]).filter(p => p[1] <= win[3] + 1e-9), c, r:3.6 }] : [Object.assign({ fn:f, c }, o || {})];
const rngV = (a, b) => Array.from({ length:Math.floor(b) - a + 1 }, (_, i) => a + i);
const COLV = { dir:"#0f766e", inv:"#0369a1", no:"#6d28d9" };
const picV = (pl, layers, aria) => gridF(Object.assign({ aria:aria || "A graph" }, pl), layers);
/* the first letter small, unless it is a name */
const lc1 = s => /^(Ben|Ana)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), axW = w => `<span class="axW">Across: <b>${lc1(w.xt)}</b>. Up: <b>${lc1(w.yt)}</b>.</span>`;
