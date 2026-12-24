  /* =====================================================================
     THE PAPER, LINEAR PATH (tools/linear-path-quiz/ws/pcom.js): what
     Equations of Lines, Shapes on the Plane and Moves and Symmetry share on
     paper: grids in mm to draw on, tables to fill in, a formula with a box
     for each number, and words to circle. The card, the scaffolds and the
     answer key are the linear family's (tools/linear-quiz/ws/common.js,
     above); several helpers are the functions family's (ws/fcom.js).
     ===================================================================== */
  const gK = v => `<b class="gK">${v}</b>`, W_ = t => `<span class="wt">${t}</span>`, tn = v => typeof v === "number" ? vs(v) : v;
  const uniq = (used, f, key) => { for(let t = 0; t < 80; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } return null; };
  /* a card of its own: sig says what makes it different from the others */
  const drawnQ = (sig, o) => Object.assign({ it:{ q:sig, steps:[{}] }, sigK:sig }, o);
  /* never the same question twice on a paper: a section stops when it has run out of different ones */
  const onceOnly = (k, make) => { const f = mk(make); return (level, i, n, opts, used) => { for(let t = 0; t < 14; t++){ const q = f(level, i, n, opts, used); if(!q) return q; const s = "1x" + k + (q.sigK || q.it && (q.it.sig || q.it.q) || q.ask); if(used.has(s)) continue; used.add(s); return q; } return null; }; };
  /* a grid: mm is the side of one square; layers as in the quizzes (parts/p1_base.js) */
  const GD = (win, layers, mm, o) => { o = o || {}; const p = Object.assign({ win, sq:20, fs:11 }, o), k = (mm || 5) / p.sq * DK(); return mmW(gridF(p, layers || []), k, o.maxW); };
  const dotsL = (pts, names, c) => ({ dots:pts, names, c:c || "#0f766e", r:4 });
  /* tables */
  const TB = (rows, key, cls) => `<table class="tq valT${cls ? " " + cls : ""}">${rows.map(r => `<tr><th>${r.h}</th>${r.v.map((v, i) => { const b = r.b === true || !!(r.b && r.b[i]); return `<td>${b ? key ? gK(tn(v)) : "" : tn(v)}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const TBi = (rows, key, cls) => `<div class="ind">${TB(rows, key, cls)}</div>`;
  const TQ = (heads, rows, key, cls) => `<table class="tblP ind ${cls || ""}"><tr>${heads.map((h, i) => `<th${i ? "" : ' class="tq"'}>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((c, i) => c && c.a != null ? `<td class="an">${key ? gK(c.a) : c.f || ""}</td>` : `<td${i ? "" : ' class="tq"'}>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  /* words to circle, with the right one ringed in the key; ok can be a list */
  const RING = (lab, list, ok, key) => `<div class="ptAns ind ring"><span class="wt">${lab}</span><span class="rgC">${list.map((w, i) => `<span class="cw${key && [].concat(ok).includes(i) ? " hitC" : ""}">${w}</span>`).join("")}</span></div>`;
  /* a line to write on, or its answer in the key */
  const PLK = (lab, v, key, tail) => key ? row(W_(lab), `<b class="gK wdK">${v}</b>`) : PLINE(lab, tail);
  /* one line of working with boxes in it: "text" or { a: the answer, c: a wider box } */
  const LBX = (key, lab, ...p) => row(lab ? W_(lab) : "", `<span class="nwf mth">${p.map(z => z && z.a != null ? BB(tn(z.a), key, z.c || "n1") : `<span class="nw">${z}</span>`).join("")}</span>`);
  const B_ = (a, c) => ({ a, c });
  /* a fraction with boxes on the top and the bottom: [[a, b], op] */
  const FBX = (key, t, b, op) => { const s = L => L.map((v, i) => `${i ? ` ${op || "−"} ` : ""}${v && v.txt != null ? v.txt : BB(i && op !== "+" ? nP(v) : i ? nP(v) : vs(v), key, "n1")}`).join(""); return `<span class="fr big fbx"><span class="fn">${s(t)}</span><span class="fd">${s(b)}</span></span>`; };
  const PBL = `( <span class="ln sh xs"></span> , <span class="ln sh xs"></span> )`;
  /* a point to write */
  const PTL_ = (lab, p, key, more) => row(W_(lab), key ? gK(PTH(p)) : `<span class="nw">${PBL}</span>`, more || "");
  const PARTS = (list, key, one) => `<div class="fGrid ind${one ? " one" : ""}">${list.map((p, j) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]}</span><span class="fQ">${p[0]}</span>${key ? `<span class="dA">${p[1]}</span>` : `<span class="ln sh${p[2] ? " " + p[2] : ""}"></span>`}</div>`).join("")}</div>`;
  /* someone's claim: choices to circle at Sweet and Mild, lines at Medium and Spicy */
  const MIS = (it, level, o) => { const w = LVI[level] >= 2 && OPTS.space !== "full" || OPTS.space === "lines", s = it.steps[0]; return fromMC(it, Object.assign({ writeAt:2, writeN:1, fig:() => it.pic ? mmW(it.pic, .13 * DK()) : "", full:s.opts.some(z => stripT(z.h).length > 40), key:w ? s.opts.find(x => x.ok).h : null }, o)); };
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:onceOnly(k, make), card }, x || {});
  const exStrip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${NW(m)}</span><span class="w">&ensp;${w}</span></div>`).join("")}</div></div>`;
  const onlyOf = (all, some) => TYPES => { const on = TYPES.map(T => T.k).filter(onT); return on.length > 0 && on.every(k => all.includes(k)) && on.some(k => some.includes(k)); };
  const PG = AF ? AF.pgH : null, rH = r => ratH(r);
