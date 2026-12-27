  /* =====================================================================
     THE PAPER, INTEGERS (tools/integers-quiz/ws/icom.js): what Integers:
     Size, Order and Stories and Multiplying and Dividing Integers share on
     paper: a number line to mark or to draw on, integers to ring, a row to
     write, and brackets to put in. The card, the scaffolds and the key are
     the linear family's (tools/linear-quiz/ws/common.js), with ws/fcom.js of
     the functions family and ws/frc.js of the fractions family.
     ===================================================================== */
  /* the screen's words, for a pencil */
  const IWORDS = [[/Click <b>every<\/b> integer/g, "Put a ring round <b>every</b> integer"], [/ Click the <b>least<\/b> first\./g, " Start with the <b>least</b>."], [/ Put the marker there\./g, " Mark it on the line."], [/^Put .* on the number line\.$/, "Mark each integer on the number line with a dot, and write its letter above it."], [/^Choose &lt; or &gt; to make each one true\.$/, "Circle &lt; or &gt; to make each one true."], [/in the pink brick\?/, "in the brick with the question mark?"], [/ Fill in the gaps\./, " Fill in the gaps."]];
  const iTx = h => IWORDS.reduce((s, [a, b]) => s.replace(a, b), pTx(String(h || "")));
  const PIN = (sig, o) => drawnQ(sig, o), LTI = "ABCDEFGH";
  /* a number line at the paper's size: k mm for each unit of the picture */
  const LNI = (o, k, mx) => picS(lineI_(Object.assign({ W:520 }, o)), k || .172, mx || 150);
  /* the letters over a line: room is left above it, and the key puts them there */
  const lineL = (s, key) => LNI({ a:s.a, b:s.b, st:s.st, nb:s.nb, lab:s.lab, at:key ? s.X.map((z, i) => [z.v, s.X.length > 1 ? LTI[i] : z.t || vs(z.v), COLI.ok, COLI.okF]) : [], pad:!key }, s.X.length > 1 ? .3 : .172, s.X.length > 1 ? 150 : 76).replace(/viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)" width="([\d.]+)mm" height="([\d.]+)mm"/, (m, w, h, a, b) => key ? m : `viewBox="0 -36 ${w} ${+h + 36}" width="${a}mm" height="${(+b * (+h + 36) / +h).toFixed(1)}mm"`);
  const LETI = L => `<div class="ind lets">${L.map((z, i) => `<span class="nb"><b>${LTI[i]}</b> ${vs(z.v)}</span>`).join("")}</div>`;
  const RINGS = (a, b, sol, key) => `<div class="ptAns ind ring rgI"><span class="rgC">${upTo(b - a + 1).map(i => `<span class="cw${key && sol.includes(a + i) ? " hitC" : ""}">${vs(a + i)}</span>`).join("")}</span></div>`;
  const ORDI = (L, key) => { const S = L.slice().sort((a, b) => a.v - b.v), h = z => z.h || vs(z.v); return (key ? "" : `<div class="rBank ind">${L.map(z => `<span class="rbI frI0">${h(z)}</span>`).join("")}</div>`) + `<div class="stp ind ordP">${S.map((z, i) => (i ? '<span class="lt">&lt;</span>' : "") + (key ? gK(h(z)) : LNF("xs"))).join("")}</div>`; };
  /* a row with room for brackets, or with them in the key */
  const BRKP = (s, key) => `<div class="stp ind bkP"><span class="nwf">${bkH(key ? bkOn(s.E, s.sol) : s.E)}</span></div>`;
  /* a question from these quizzes */
  function fromI(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({}, o || {}), ask = f.ask || iTx(it.q), why = iTx(s.why()), k = sig + it.key + "|" + stripT(it.q) + "|" + (it.sig || ""), P0 = () => it.pic ? /itT/.test(it.pic) ? `<div class="itP">${it.pic}</div>` : /cdR/.test(it.pic) ? it.pic : picS(it.pic, /upP/.test(it.pic) ? .15 : /plnS/.test(it.pic) ? .19 : .172, 90) : "", B = x => drawnQ(k, Object.assign({ ask, why, fig:P0, it }, f, x));
    /* a table that is nearly as wide as the page goes over its questions */
    if(/itT/.test(it.pic || "") && (/itT wide/.test(it.pic) || (it.pic.split("</tr>")[0].match(/<t[hd]/g) || []).length > 4)){ f.fig = ""; f.body = P0(); f.full = true; }
    if(s.t === "bd" && s.mode === "line") return B({ full:s.X.length > 1 || s.b - s.a > 24 * s.st, fig:() => lineL(s, false), figKey:() => lineL(s, true), body:s.X.length > 1 ? LETI(s.X) : "", steps:() => "<span></span>" });
    if(s.t === "bd" && s.mode === "pick") return B({ full:true, steps:(L, key) => RINGS(s.a, s.b, s.sol, key) });
    if(s.t === "bd") return B({ full:s.L.length > 4 || s.L.some(z => z.h), steps:(L, key) => ORDI(s.L, key) });
    if(s.t === "row") return B({ full:true, steps:(L, key) => (L <= 1 && !key ? `<div class="rBank ind"><span class="rbH">Use:</span> ${(s.keys || []).map(v => `<span class="rbI frI0">${vs(v)}</span>`).join("")}</div>` : "") + (key ? row(WD0("On one line:"), gK(bkH(s.sol))) : PLINE("On one line:")) });
    if(s.t === "brk") return B({ steps:(L, key) => BRKP(s, key) + (key ? "" : wls(1)), why:(s.many === false ? "" : "One way is shown. ") + why });
    if(s.t === "cf" && f.full == null && (s.labs.map(z => z[1]).join("").length > 20 || s.rows.some(r => stripT(r.h).length > 22))) f.full = true;
    if(s.t === "form") s.rows.forEach(r => { r.lab = String(r.lab).replace(/\.$/, "").replace(/ ?=<\/span>$/, "</span> ="); if(r.opts && L4(r)) f.full = f.full == null ? true : f.full; });
    if(s.t === "form" && it.pic && /itT|pyrP|plnS/.test(it.pic) && f.full == null) f.full = true;
    if(s.t === "num" && it.pic && f.full == null && /plnS|cdR/.test(it.pic)) f.full = true;
    const q = fromQ(Object.assign({}, it, { q:iTx(it.q) }), sig, Object.assign({ fig:P0 }, f)); if(q) q.sigK = k; return q;
  }
  const L4 = r => r.opts.some(z => stripT(z[1]).length > 24);
  const iq = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), dnI = (l, m) => LVI[l] > LVI[m] ? m : l, upI = (l, m) => LVI[l] < LVI[m] ? m : l, asI = (f, l) => () => f(l);
  /* one of these makers for each level */
  const oneI = (L, k, o) => (level, i, o0, used) => iq(used, L[level], level, k, o);
  /* a window for a line that is drawn on: at least n wide, with 0 in it */
  const winI = (L, n) => { let a = Math.min(0, ...L) - 1, b = Math.max(0, ...L) + 1; while(b - a < n){ if(-a <= b) a--; else b++; } return [a, b]; };
  /* room over a line to draw the arrows, and the arrows in the key */
  const ARWL = (hops, w, key) => { const p = lineI_({ W:520, a:w[0], b:w[1], st:1, nb:w[1] - w[0] > 24 ? 5 : w[1] - w[0] > 16 ? 2 : 1, hops:hops.map((h, i) => [h[0], h[1], h[2], h[3], h[4] == null ? i : h[4]]), aria:"A number line" }); return picS(key ? p : p.replace(/<g class="hopG">.*?<\/g>/s, ""), .172, 150); };
  const DFR = (s, key) => key ? gK(s) : BX("n1 wI");
  /* one row for each sum: its parts are cells, and { a } is for the student */
  const ROWS = (heads, rows, key, cls) => TQF(heads, rows, key, cls || "");
