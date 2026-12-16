  /* =====================================================================
     THE WORKSHEET'S OWN BANK (tools/zero-product-quiz/ws_paper.js; put after
     the tool's maths and steps by tools/zero-product-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
    return null;
  };
  const wKey = q => q.tab + ":" + qSig(q);
  /* a question from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ok, door){
    return wFresh(used, () => {
      S.door = door || "best"; VX = "x"; S.set.tryv = false; S.set.nums = false; S.set.chk = true; S.set.disc = tab === 4; S.set.many = false;
      const q = makeQ(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; q._door = S.door; S.door = "best"; VX = "x";
      return q;
    }, wKey);
  }
  const posR = q => q.roots.every(r => qv(r) > 0);
  const smallR = (q, m) => q.roots.every(r => Math.abs(qv(r)) <= (m || 9));
  const plainQ = q => !q.ctx && !q.red && q.p.k === 0;
  const mN = v => v < 0 ? "−" + Math.abs(v) : String(v);
  const pN = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
  const orJ = a => a.join(` <span class="orW">or</span> `);
  const f2 = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(2); };
  const P1Of = q => ({ a:q.p.a, b:q.p.b, c:q.p.c });

  /* ---------------------------------------------------------- the makers */
  /* A: the area model's grid */
  function wGrid(level, i, o, used){
    const L = LVI[level];
    const q = L <= 1 ? wq(used, 2, "two", q => q.std.c !== 0 && (L ? true : q.std.c > 0 && posR(q)) && Math.abs(q.std.c) <= 40)
      : wq(used, 3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && !q.fac.one && Math.abs(q.std.a * q.std.c) <= (L === 2 ? 36 : 72) && (L === 3 ? q.std.b < 0 || q.std.c < 0 : true));
    return q && { q };
  }
  /* B: a product is 0 */
  function wProd(level, i, o, used){
    const L = LVI[level];
    const kinds = L === 0 ? ["two", "two", "x"] : L === 1 ? ["two", "x", "sq"] : L === 2 ? ["kx", "lin", "two"] : ["lin", "lin", "kx"];
    const q = wq(used, 1, kinds, q => !q.k && smallR(q, 8) && (L ? true : q.roots.every(r => qv(r) >= 0)));
    return q && { q };
  }
  /* C: factorise, then solve */
  function wFac(level, i, o, used){
    const L = LVI[level];
    /* Spicy: every other one takes out a common factor first (factorise fully) */
    if(L === 3 && (i + MSEED) % 2 === 1){ const q = wq(used, 3, "div", q => smallR(q) && q.roots.some(r => qv(r) < 0)); if(q) return { q }; }
    const kinds = L === 0 ? ["two"] : L === 1 ? ["two", "sq", "cf"] : L === 2 ? ((i + MSEED) % 2 ? ["dots", "cf"] : ["two", "sq"]) : ["two", "dots", "sq"];
    const q = wq(used, 2, kinds, q => !q.ctx && smallR(q) && (L ? true : posR(q)) && (L < 2 || q.roots.some(r => qv(r) < 0)));
    return q && { q };
  }
  /* D: make one side 0 first */
  function wZero(level, i, o, used){
    const L = LVI[level];
    if(L >= 2 && (i + MSEED) % 2 === 0){ const q = wq(used, 1, "trap", q => smallR(q) && Math.abs(q.k) <= 24); return q && { q }; }
    const q = wq(used, 2, L === 0 ? ["moved"] : ["moved", "moved", "cf"], q => !pZero(q.R) && smallR(q) && (L ? true : posR(q) || q.roots.some(r => qv(r) === 0)));
    return q && { q };
  }
  /* E: non-monic */
  const NMK = { sweet:["div", "cfx"], mild:["nm", "nm", "div"], medium:["neg", "nm", "moved"], spicy:["moved", "nm", "neg"] };
  function wNm(level, i, o, used){
    const K = NMK[level], k = K[(i + MSEED) % K.length];
    const q = wq(used, 3, k, q => smallR(q, 8) && (k !== "nm" || (q.div === 1 && q.std.a > 1)));
    return q && { q, kind:k };
  }
  /* F: the quick test and the method */
  function wTest(level, i, o, used){
    const L = LVI[level], k = ["fac", "surd", "none", "one", "fac", "surd"][(i + MSEED) % 6];
    const q = wq(used, 4, k, q => plainQ(q) && q.std.a > 0 && (L ? true : q.std.a === 1) && Math.abs(q.D) <= 150, "best");
    return q && { q };
  }
  /* G: the formula, or completing the square */
  function wForm(level, i, o, used){
    const L = LVI[level];
    if(L === 0){ const q = wq(used, 4, "fac", q => plainQ(q) && q.std.a === 1, "Q"); return q && { q, door:"Q" }; }
    if(L === 1){ const cs = (i + MSEED) % 3 === 2; const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a === 1 && (!cs || q.std.b % 2 === 0), cs ? "C" : "Q"); return q && { q, door:cs ? "C" : "Q" }; }
    if(L === 2){ const cs = (i + MSEED) % 2 === 1; const q = wq(used, 4, "surd", q => plainQ(q) && (cs ? q.std.a === 1 && q.std.b % 2 === 0 : q.std.a > 1), cs ? "C" : "Q"); return q && { q, door:cs ? "C" : "Q" }; }
    const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a > 1, "Q"); return q && { q, door:"Q", dec:true };
  }
  /* H: word problems */
  function wWord(level, i, o, used){
    const L = LVI[level];
    if(L <= 1){ const sid = ["rect", "cons"][(i + MSEED) % 2]; const q = wq(used, 2, "word", q => q.ctx && q.ctx.s === sid); return q && { q }; }
    const fid = ["ball", "path", "rect"][(i + MSEED) % 3];
    const q = fid === "rect" ? wq(used, 2, "word", q => q.ctx && q.ctx.s === "rect") : wq(used, 4, "form", q => q.ctx && q.ctx.s === fid);
    return q && { q };
  }
  /* I: spot the mistake */
  function wMis(level, i, o, used){
    const TS = LVI[level] <= 1 ? ["div", "sign", "trap"] : ["trap", "nodiv", "half", "div", "sign"], type = TS[(i + MSEED) % TS.length];
    if(type === "div"){ const q = wq(used, 2, "cf", q => !pZero(q.R) && !q.L.b); return q && { q, type }; }
    if(type === "sign"){ const q = wq(used, 1, "two", q => !q.k && q.roots.some(r => qv(r) < 0) && q.roots.some(r => qv(r) > 0)); return q && { q, type }; }
    if(type === "trap"){ const q = wq(used, 1, "trap", q => smallR(q) && Math.abs(q.k) <= 20); return q && { q, type }; }
    if(type === "nodiv"){ const q = wq(used, 1, "lin", q => !q.k && smallR(q, 8)); return q && { q, type }; }
    const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a > 0 && Math.abs(q.std.b) <= 9, "Q"); return q && { q, type };
  }
  /* J: work backwards */
  function wBack(level, i, o, used){
    const L = LVI[level], t = L <= 1 ? "ans" : ["ans", "one", "frac"][(i + MSEED) % 3];
    return wFresh(used, () => {
      if(t === "one"){ const h = pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]); return { t, h, b:2 * h, key:"one" + h }; }
      let f1, f2;
      if(t === "frac" && L === 3){ const a = pick([2, 3, 5]); let b; do { b = rnd(-7, 7); } while(!b || b % a === 0); f1 = { a, b }; f2 = { a:1, b:rnd(-6, 6) || 2 }; }
      else if(t === "frac"){ f1 = f2 = { a:1, b:pick([-6, -5, -4, -3, 3, 4, 5]) }; }
      else { const r1 = L === 0 ? rnd(1, 8) : rnd(-7, 8) || 3; let r2, g = 0; do { r2 = L === 0 ? rnd(1, 9) : rnd(-7, 8); } while((!r2 || r2 === r1) && g++ < 50); if(!r2 || r2 === r1) return null; f1 = { a:1, b:-r1 }; f2 = { a:1, b:-r2 }; }
      return { t, f1, f2, P:fMul(f1, f2), key:JSON.stringify([f1, f2]) };
    }, x => x.key);
  }
  /* K: reducible to a quadratic */
  function wRed(level, i, o, used){ const q = wq(used, 4, "red"); return q && { q }; }
  /* L: fluency */
  function wFlu(level, i, o, used){
    const L = LVI[level], k = i % 3;
    const q = k === 0 ? wq(used, 1, L ? ["two", "x", "lin"] : ["two", "x"], q => !q.k && smallR(q)) : k === 1 ? wq(used, 2, ["two", "moved", "dots", "cf"], q => smallR(q) && (L ? true : posR(q)))
      : L >= 2 ? wq(used, 3, ["nm", "div", "neg"], q => smallR(q, 8)) : wq(used, 2, "two", q => smallR(q));
    return q && { q };
  }

  /* ---------------------------------------------------------- the answers */
  function ansW(q){
    if(q.tab !== 4) return { xs:q.roots.map(qv), H:q.roots.map(r => numH(r)), exact:true };
    if(q.red) return { xs:q.xs4.slice(), H:q.xs4.map(v => numH(Q(v))), exact:true };
    if(!q.nSol) return { xs:[], H:[], none:true, exact:true };
    const fa = formulaAns(q.std);
    if(fa.exact) return { xs:fa.xs.map(qv), H:fa.xs.map(r => numH(r)), exact:true };
    return { xs:fa.xs.slice().sort((u, v) => u - v), H:[fa.h], pm:true, exact:false };
  }
  const ansHW = (q, v) => { const A = ansW(q); return A.none ? "no answer" : A.pm ? `${LV(v || "x")} = ${A.H[0]}` : orJ(A.H.map(h => `${LV(v || "x")} = ${h}`)); };

  /* ---------------------------------------------------------- the working, as the tool sets it out (= under =) */
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "one": return d("c1", "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, r.E || "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "chk": return d("c1", "") + d(`chk ${cls}`, r.h, ' style="grid-column:2 / -1"');
      case "or": {
        const side = o => o ? `<div class="orC">${o.eq ? `${o.eq[0]}<span class="op">=</span>${o.eq[1]}` : pillW(o.pl)}</div>` : "<div></div>";
        if(r.one) return `<div class="orRow one">${side(r.L)}</div>`;
        return `<div class="orRow">${side(r.L)}${r.R && r.first ? `<div class="orM">or</div>` : "<div></div>"}${side(r.R)}</div>`;
      }
    }
    return "";
  }
  /* the tool's working for the key (the notes that list every factor pair, and the ones that say what is tempting, are left out) */
  function kWork(q, o){
    o = o || {};
    const rows = q._R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /pairs|alt|spec|door|disc/.test(r.cls || "")) && !(r.cls === "mis") && (o.chk !== false || r.t !== "chk"));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }

  /* ---------------------------------------------------------- the area model's grid, in mm */
  /* P = ax² + bx + c with fac (the tool's split): the grid [[ax², mx], [nx, c]], the sides top (a'x + m') and left (gx + r) */
  function gridW(P, fac, o){
    o = o || {};
    const key = !!o.key, showMid = key || o.mid, showSides = key;
    const top = fac.top, left = fac.left, m = fac.m, n = fac.n;
    const W1 = 22, W2 = 15, H1 = 15, H2 = 10, L = 17, T = 8;
    const W = L + W1 + W2 + 2, H = T + H1 + H2 + 2, out = [];
    const cell = (x, y, w, h, fill, stroke, txt, col, dash) => {
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".4"${dash ? ' stroke-dasharray="1.2 .9"' : ""}/>`);
      if(txt) out.push(`<text x="${x + w / 2}" y="${y + h / 2 + 1.4}" font-size="3.9" text-anchor="middle" class="svT" fill="${col}">${txt}</text>`);
    };
    const term = (c, pw) => { const a = Math.abs(c), s = c < 0 ? "−" : ""; return pw === 2 ? `${s}${a === 1 ? "" : a}<tspan font-style="italic">x</tspan><tspan baseline-shift="super" font-size="2.6">2</tspan>` : pw === 1 ? `${s}${a === 1 ? "" : a}<tspan font-style="italic">x</tspan>` : `${s}${a}`; };
    cell(L, T, W1, H1, "#ede9fe", "#7c3aed", term(P.a, 2), "#5b21b6");
    cell(L + W1, T, W2, H1, showMid ? "#f8fafc" : "#fff", "#334155", showMid ? term(m, 1) : "", "#0f172a", !showMid);
    cell(L, T + H1, W1, H2, showMid ? "#f8fafc" : "#fff", "#334155", showMid ? term(n, 1) : "", "#0f172a", !showMid);
    cell(L + W1, T + H1, W2, H2, "#fef3c7", "#d97706", term(P.c, 0), "#92400e");
    /* the sides: boxes to fill (filled in the key) */
    const fT2 = f => { const a = f.a === 1 ? "" : f.a; return f.b ? `${a}<tspan font-style="italic">x</tspan>` : `${a}<tspan font-style="italic">x</tspan>`; };
    const sideTxt = (v, isX, f) => isX ? fT2(f) : (v < 0 ? "−" : "+") + Math.abs(v);
    const sb = (x, y, w, h, txt, col) => { out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".8" fill="#fff" stroke="${key ? "#86efac" : "#111827"}" stroke-width=".35"/>`); if(txt) out.push(`<text x="${x + w / 2}" y="${y + h / 2 + 1.3}" font-size="3.5" text-anchor="middle" class="svT k" fill="${col}">${txt}</text>`); };
    const bw = 11, bh = 5.6;
    sb(L + W1 / 2 - bw / 2, 1, bw, bh, showSides ? sideTxt(0, true, top) : "", "#15803d");
    sb(L + W1 + W2 / 2 - bw / 2, 1, bw, bh, showSides && top.b ? sideTxt(top.b, false) : "", "#15803d");
    sb(1, T + H1 / 2 - bh / 2, 14, bh, showSides ? sideTxt(0, true, left) : "", "#15803d");
    sb(1, T + H1 + H2 / 2 - bh / 2, 14, bh, showSides && left.b ? sideTxt(left.b, false) : "", "#15803d");
    return `<svg class="pic gridA" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${out.join("")}</svg>`;
  }
