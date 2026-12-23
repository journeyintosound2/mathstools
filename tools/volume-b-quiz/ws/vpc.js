  /* =====================================================================
     VOLUME OF PYRAMIDS, CONES AND SPHERES — the paper's sections
     (tools/volume-b-quiz/ws/vpc.js). The order is the teaching tool's (One
     Third): how far up the can the water comes (A), the area of the base is
     given (B), pyramids (C), cones (D), the height from the slant height
     (E, not at Sweet), part of the way up (F), spheres and half spheres
     (G), solids joined (H) and cut out (I), in context (J), melted and
     made into something else (K, Medium and Spicy), cover or fill (L),
     spot the mistake (M), backwards (N, Medium and Spicy), a cone and its
     can to make at their true size (O, off), and fluency (P, off).
     ===================================================================== */
  const obP = (q, step, o) => picP("ont", q, step, Object.assign({ aria:"The solid for this question", H:240 }, o || {}));
  const UP3 = it => UNP(u3O(it.R)), UP2 = it => UNP(u2O(it.R)), UP1 = it => UNP(it.R.u);
  const lnS1 = () => lineEl("sh");
  /* ---------- the working, one step on a line: at Sweet a box for every number, at Mild the steps are named ---------- */
  const CUX = `<span class="sqP">${BX("s")}³</span>`;
  /* ⅓ × π × 3² × 8 → the rule stays, every length becomes a box */
  const gapV = t => { let pre = ""; const s = String(t).replace(/(\d[\d.]*) × \1 × (?=\d)/, "$1² × ").replace(/^(?:3 × )?(?:½ × )?(?:4\/3 × |⅓ × )/, m => { pre = m; return ""; }); return pre + s.replace(/(\d[\d.]*)²/g, "@S@").replace(/(\d[\d.]*)³/g, "@C@").replace(/\d+(?:\.\d+)?/g, "@N@").replace(/@S@/g, SQX).replace(/@C@/g, CUX).replace(/@N@/g, BX("s")); };
  const radF = (it, L) => it.mq.giv === "d" && it.mq.r != null ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), UP1(it)) : "";
  /* the perpendicular height from the slant height */
  const pyF = (it, L) => it.mq.sl !== "l" ? "" : (it.mq.r == null ? FRL("Half of the side", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), UP1(it)) : "") + FRL("(height)²", L === 0 ? `${SQX} − ${SQX} = ${BX("w")}` : lineEl()) + FRL("Height", L === 0 ? BX("w") : lnS1(), UP1(it));
  function frameT(it, L){ const q = it.mq; return radF(it, L) + pyF(it, L) + FRL("Area of the base", L === 0 ? `${gapV(it.R.At)} = ${BX("w")}` : lineEl(), UP2(it)) + (L === 0 ? FRL("Volume", `⅓ × ${BX("w")} × ${BX("s")}`) : wls(1)); }
  function frameB3(it, L){ return radF(it, L) + (L === 0 ? FRL(it.mq.k === "sp" ? "Sphere" : "Half of a sphere", `${it.mq.k === "sp" ? "" : "½ × "}4/3 × π × ${CUX}`) : wls(1)); }
  function frameJ(it, L){ const R = it.R; return radF(it, L) + pyF(it, L) + R.pt.map(p => FRL(R.pt.length > 1 ? pLab2(it.mq, p) : "Volume", L === 0 ? `${gapV(p.t)} = ${BX("w")}` : lineEl(), UP3(it))).join(""); }
  const pLab2 = (q, p) => q.tab === 4 ? pLab(q, p) : p.nm.replace(/^The /, "").replace(/^./, c => c.toUpperCase());
  /* one answer line on paper: the parts have lines of their own */
  const lastOnly = x => { if(!x || x.steps[0].fields.length === 1) return x; const F = x.steps[0].fields, j = F.length - 1; return Object.assign({}, x, { plines:[(x.plines || x.lines)[j].replace(/@F\d+@/, "@F0@")], steps:[Object.assign({}, x.steps[0], { fields:[F[j]] })] }); };
  /* both heights in plain ink, so that a colour doesn't choose for the student */
  const plainF = sp => sp.forEach(s => { if(/^(Lh|Ll|Vh|Vl)/.test(s.k || "")) s.c = "#334155"; });
  const goOver = (level, sl) => sl === "b" ? "Go over the height you need in colour. Then find" : "Find";
  const both = (f, g) => (sp, E0) => { f(sp, E0); if(g) g(sp, E0); };
  /* ---------- A: how far up the can? ---------- */
  const FILLN = { sweet:[1, 1, 2, 3], mild:[1, 2, "ball", 1.5], medium:["ball", 1.5, 2, .5], spicy:["ball", .5, 1.5, 2.5] };
  const waterIn = f => (sp, E0) => { const i = sp.findIndex(s => s.k === "can" || s.k === "a"); if(i < 0) return; const c = sp[i], F = E0.locF(c.s, c.x, c.y), q = E0.S.q, B = q.tab === 5 ? { r:q.r, h:q.H } : E0.dimOf(), W = []; E0.fillS(W, "wat", "can", B, F, [0, 0, 0], 0, f, { kk:.42 }); sp.splice(i, 0, ...W); for(let j = sp.length - 1; j >= 0; j--) if(/^b/.test(sp[j].k || "") && q.tab === 5) sp.splice(j, 1); };
  function wFillA(level, i, o, used){
    const cells = FILLN[level].map((n, j) => { const ball = n === "ball", s = ball ? "co" : (j + i) % 2 ? "sq" : "co", f = ball ? 2 / 3 : n / 3; for(let t = 0; t < 80; t++){
      const h = ball ? 6 * rnd(1, 4) : pick(n === 1 || n === 2 || n === 3 ? [6, 9, 12, 15, 18, 21] : [6, 12, 18, 24]), W = h * (s === "co" ? pick([.7, .8, .9]) : pick([.55, .62, .7])), q = ball ? { tab:5, c:"vbq1", r:h / 2, H:h, giv:"r", sl:"h", u:"cm" } : s === "co" ? { tab:1, k:"co", r:W / 2, h, giv:"r", u:"cm" } : { tab:1, k:"sq", w:W, d:W, h, u:"cm" }, sg = "A" + n + s + h; if(used.has(sg) && t < 60) continue; used.add(sg);
      return { n, q, f, h, ball, nm:s === "co" ? "cone" : "pyramid", bx:s === "co" ? "can" : "box" }; } return null; }).filter(Boolean);
    const say = x => x.ball ? "The ball of wax melts" : x.n === .5 ? `Half a ${x.nm} of water` : x.n === 1 ? `1 ${x.nm} of water` : `${x.n === 1.5 ? "1½" : x.n === 2.5 ? "2½" : x.n} ${x.nm}s of water`;
    const pic1 = (x, key) => obP(x.q, "solid", { scn:{ skip:["Lr*", "Lw*", "Ld*"] }, fix:key ? waterIn(x.f) : null, H:200, W:340, u:x.nm === "pyramid" ? 16.5 : 14, maxW:43, k:.92 });
    const cell = (x, j, key) => `<div class="shC"><div class="shP">${pic1(x, key)}</div><div class="hgR"><span>${say(x)}</span></div><div class="hgR"><span>Depth =</span>${key ? `<b class="cfK">${n1(x.f * x.h)} cm</b>` : `<span class="ln"></span><span>cm</span>`}</div></div>`;
    return { it:{ q:"fill" + i }, full:true, cc:"wsShade", ask:`Each ${level === "sweet" ? "cone or pyramid has" : "cone, pyramid or ball has"} the same width and the same height as the can or the box${level === "sweet" ? "" : " that it fits"}. How far up does it fill it? Draw the level and shade it, then write how deep it is.`, fig:"",
      body:() => `<div class="shR">${cells.map((x, j) => cell(x, j, false)).join("")}</div>`, get bodyKey(){ return `<div class="shR">${cells.map((x, j) => cell(x, j, true)).join("")}</div>`; }, ans:() => "", key:"", why:`A cone or a pyramid fills one third of the can or the box around it${level === "sweet" ? "" : ", and a ball fills two thirds of its can"}.` };
  }
  /* ---------- B: the area of the base is given ---------- */
  function wBaseB(level, i, o, used){
    if(i % 3 === 2){ const it = freshIt(used, () => tAny(level === "sweet" ? "sweet" : "mild")); return fromF(it, { fig:"", frame:L => L === 0 ? FRL("Volume", `⅓ × ${BX("s")} × ${BX("s")}`) : wls(1), lines:1 }); }
    const it = freshIt(used, () => { const x = tBase(level === "sweet" ? "sweet" : "mild", i % 2 ? "co" : "sq"); if(x) x.key = "B" + x.key + x.steps[0].fields[0].ans; return x; }), t = it.q.match(/area of <b>(.*?)<\/b>/)[1];
    const F = key => () => obP(it.mq, "solid", { R:it.R, scn:it.scn, fix:key ? baseTag(t) : both(baseTag(t), plainF) });
    return fromF(it, { ask:it.q.replace("Find its volume", `${level === "sweet" ? "Go over the height you need in colour, then find" : "Find"} its volume`), fig:F(false), figKey:F(true), frame:L => L === 0 ? FRL("Volume", `⅓ × ${BX("s")} × ${BX("s")}`) : wls(1), lines:1 });
  }
  /* ---------- C and D: the base first, then the volume ---------- */
  function wVol(level, i, used, k, tag){
    const sl = tEarly(level) && k !== "re" ? "b" : "h", it = freshIt(used, () => { const x = lastOnly(tVol(level, k, { sl })); if(x) x.key = tag + k + (x.form || "") + (x.mq.giv || "") + (x.mq.w || x.mq.r); return x; }), f = it.steps[0].fields[0], q = it.mq;
    return fromF(it, { ask:`${goOver(level, sl)} the volume of this ${tNm(q)}.${f.t === "pi" ? FORMQ.pi : dpQO(f.dp)}`, fig:() => obP(q, "solid", { fix:sl === "b" ? plainF : null }), figKey:() => obP(q, "solid", {}), frame:L => frameT(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  const wPyrC = (level, i, o, used) => wVol(level, i, used, level !== "sweet" && i % 3 === 2 ? "re" : "sq", "C");
  const wConeD = (level, i, o, used) => wVol(level, i, used, "co", "D");
  /* ---------- E: the height from the slant height ---------- */
  function wSlantE(level, i, o, used){
    const lv1 = level === "sweet" ? "mild" : level, any = level === "spicy" || level === "medium" && i % 4 > 1, k = i % 2 ? "co" : "sq", it = freshIt(used, () => { const x = tVol(lv1, k, any ? { sl:"l", num:"any" } : { sl:"l" }); if(x) x.key = "E" + k + (x.mq.giv || "") + (x.mq.w || x.mq.r); return x; }), f = it.steps[0].fields[0];
    return fromF(it, { ask:`Find the perpendicular height first, then the volume of this ${tNm(it.mq)}.${f.t === "pi" ? FORMQ.pi : dpQO(f.dp)}`, fig:() => obP(it.mq, "solid", {}), figKey:() => obP(it.mq, "solid", { v:{ ln:{ h:1, l:1 }, solved:true } }), frame:L => frameT(it, L), lines:L => L <= 1 ? 1 : 3 });
  }
  /* ---------- F: part of the way up ---------- */
  const DLV = { sweet:["frac", "half"], mild:["half", "frac"], medium:["half", "three", "third"], spicy:["third", "cut", "back", "three"] };
  function wDeepF(level, i, o, used){ const k = at(level, i, DLV[level]), it = freshIt(used, () => { const x = tDeep(level, k); if(x) x.key = "F" + k + (x.steps[0].fields ? x.steps[0].fields[0].ans : ""); return x; }); if(it.steps[0].t === "mc") return fromMC(it, { why:true, fig:() => mmSc(it.pic, SCALE() * .74) }); return fromF(it, { fig:it.pic ? () => mmSc(it.pic, SCALE() * .74) : `<div class="drawBox sk"></div>`, figKey:it.pic ? null : () => "", lines:L => L <= 1 ? 1 : 2 }); }
  /* ---------- G: spheres and half spheres ---------- */
  function wBallG(level, i, o, used){
    if(i % 3 === 2){ const it = freshIt(used, () => oCan(level)); return fromF(it, { fig:it.pic ? () => mmSc(it.pic, SCALE() * .74) : "", lines:1 }); }
    const k = i % 2 ? "he" : "sp", it = freshIt(used, () => { const x = oSp(level, k); if(x) x.key = "G" + k + x.mq.r + x.mq.giv; return x; });
    return fromF(it, { fig:() => obP(it.mq, "solid", { H:205 }), frame:L => frameB3(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- H and I: solids joined together, and cut out ---------- */
  const HLV = { sweet:["bopy", "cyco"], mild:["cyhe", "cyco", "cohe"], medium:["caps", "cohe", "coco", "bopy"], spicy:["cyco", "bopy", "caps", "cohe"] }, ILV = { sweet:["tkpy", "tkco"], mild:["tkco", "tkhe"], medium:["tkhe", "tksp", "tkco"], spicy:["tkco", "tksp", "tkhe"] };
  function wPieces(level, i, used, L0, tag){
    const c = at(level, i, L0[level]), sl = level === "spicy" && (c === "cyco" || c === "bopy") ? "l" : "h", it = freshIt(used, () => { const x = lastOnly(oJoin(level, c, sl === "l" ? { sl } : {})); if(x) x.key = tag + c; return x; }), f = it.steps[0].fields[0];
    return fromF(it, { side:false, ask:it.q.replace(/ Find each piece first\..*$/, "") + (level === "sweet" ? dpQO(f.dp) : ""), fig:() => obP(it.mq, "solid", { H:290, k:.92 }), frame:L => frameJ(it, L), lines:L => L <= 1 ? 1 : 3 });
  }
  const wAddH = (level, i, o, used) => wPieces(level, i, used, HLV, "H"), wTakeI = (level, i, o, used) => wPieces(level, i, used, ILV, "I");
  /* ---------- J: in context ---------- */
  const JLV = { sweet:["ctent", "csand", "ccandle"], mild:["cream", "csand", "tank"], medium:["silo", "wax", "cup", "bowl"], spicy:["sandl", "tank", "bowl", "cream"] };
  function wCtxJ(level, i, o, used){
    const c = at(level, i, JLV[level]), it = freshIt(used, () => { const x = c[0] === "c" && TCX[c.slice(1)] ? tCtx(level, c.slice(1), { sl:"h" }) : ["cream", "silo", "tank"].includes(c) ? oLit(level === "sweet" ? "mild" : level, c) : c === "bowl" ? oShare(level) : tShare(c === "sandl" ? "spicy" : level, c.replace(/^sandl$/, "sand")); if(x) x.key = "J" + c; return x; }), one = c[0] === "c" && !!TCX[c.slice(1)], share = ["wax", "cup", "bowl", "sandl"].includes(c);
    return fromF(it, { full:true, cc:"wsCtx", ask:L => it.q + (L >= 2 ? " Draw a sketch first." : ""), fig:L => L <= 1 ? obP(it.mq, "solid", { H:270 }) : `<div class="drawBox sk"></div>`, figKey:() => obP(it.mq, "solid", { H:270, v:it.mq.sl === "l" ? { ln:{ l:1 }, solved:true } : {} }),
      ans:L => (L <= 1 ? (one ? frameT(it, L) : frameJ(it, L)) + (share ? FRL("Share it out", lineEl()) : one ? "" : FRL("Total", L === 0 ? BX("w") : lineEl(), UP3(it))) : wls(4)) + fieldsP(it, L) });
  }
  /* ---------- K: melt it, and make something else ---------- */
  function wMeltK(level, i, o, used){ const it = freshIt(used, () => i % 2 ? oCast(level) : oMelt(level, level === "medium" ? "mbal" : null)); return fromF(it, { fig:it.pic ? () => obP(it.mq, "solid", { H:200 }) : `<div class="drawBox sk"></div>`, figKey:it.pic ? null : () => "", lines:2 }); }
  /* ---------- L: cover or fill, and which height? ---------- */
  const CFJ = [["The canvas on a tent that is a square pyramid", "c", "l"], ["The air inside a tent that is a square pyramid", "f", "h"], ["The wax in a candle that is a square pyramid", "f", "h"], ["The tiles on a cone-shaped roof", "c", "l"], ["The card in a party hat", "c", "l"], ["The sand in a pile that is a cone", "f", "h"], ["The water in a full cone-shaped cup", "f", "h"], ["The wafer in an ice-cream cone", "c", "l"], ["The glass in a solid pyramid paperweight", "f", "h"], ["The paint on the sloping faces of a pyramid", "c", "l"]], CFB = [["The leather on a ball", "c"], ["The air in a ball", "f"], ["The soup in a bowl that is half of a sphere", "f"], ["The glass in a dome that is half of a sphere", "c"], ["The skin of a round balloon", "c"], ["The metal in a solid ball", "f"]];
  function wCoverL(level, i, o, used){
    const P0 = shuffle(CFJ.filter(x => x[1] === "c")).slice(0, 2).concat(shuffle(CFJ.filter(x => x[1] === "f")).slice(0, 2)), B0 = shuffle(CFB).slice(0, 2), L = shuffle(P0.concat(B0)), ck = (on, key) => key ? `<b class="cfK">${on ? "✓" : ""}</b>` : BX("s");
    const tab = key => `<table class="cfT"><thead><tr><th></th><th>covers<br><i>area, cm²</i></th><th>fills<br><i>volume, cm³</i></th><th>slant<br>height</th><th>perpendicular<br>height</th><th>radius<br>only</th></tr></thead><tbody>${L.map(([t, j, h]) => `<tr><td>${t}</td><td>${ck(j === "c", key)}</td><td>${ck(j === "f", key)}</td><td>${ck(h === "l", key)}</td><td>${ck(h === "h", key)}</td><td>${ck(!h, key)}</td></tr>`).join("")}</tbody></table>`;
    return { it:{ q:"cf" + L.map(x => x[0]).join() }, full:true, cc:"wsCF", ask:"Does each one cover a surface, or fill a space? Then tick the length that the sloping part needs.", fig:"", body:() => tab(false), get bodyKey(){ return tab(true); }, ans:() => "", key:"", why:"Covering is an area, and a sloping surface needs the slant height. Filling is a volume, and it needs the perpendicular height. A ball needs only its radius." };
  }
  /* ---------- M: spot the mistake ---------- */
  function wMisM(level, i, o, used){ const it = freshIt(used, () => (i % 2 ? oMis : tMis)(level)); return fromMC(it, { fix:true, fig:it.pic ? () => mmSc(it.pic, SCALE() * .8) : "" }); }
  /* ---------- N: backwards (Medium or Spicy) ---------- */
  function wBackN(level, i, o, used){ const it = freshIt(used, () => (i % 2 ? oBack : tBack)(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:"", lines:L => L <= 2 ? 3 : 4 }); }
  /* ---------- O: a cone and the can that three of them fill, at their true size ---------- */
  const MM = 10, TAB = 8, AT = 5, MK = { r:2.5, h:6, l:6.5 };                         /* 1 cm is 10 mm; a glue tab is 8 mm deep; the small tabs that hold the circle are 5 mm */
  const pf = p => p[0].toFixed(3) + "," + p[1].toFixed(3);
  function svgMake(L, k){
    k = k || 1; const r = MK.r * MM, h = MK.h * MM, l = MK.l * MM, th = 2 * PIN * MK.r / MK.l, half = th / 2, a0 = PIN / 2 + half, a1 = PIN / 2 - half, P = (a, d) => [d * Math.cos(a), d * Math.sin(a)], A = P(a0, l), B = P(a1, l); let s = "", pts = [[0, 0], [0, l]];
    /* the cone: a sector hanging from its point, open at its base, with one long tab on its left edge */
    { const v = P(a0, 1), nn = [v[1], -v[0]], g = nn[1] > 0 ? -1 : 1, q = (d, z) => [v[0] * d + nn[0] * z * g, v[1] * d + nn[1] * z * g], t = [q(l * .1, 0), q(l * .2, TAB), q(l * .88, TAB), q(l * .97, 0)], m = q(l * .54, TAB * .5); s += `<polygon class="gT" points="${t.map(pf).join(" ")}"/><text class="gG" text-anchor="middle" transform="translate(${pf(m)}) rotate(${(Math.atan2(v[1], v[0]) * 180 / PIN - 180).toFixed(2)})" y="1">glue</text>`; pts.push(...t); }
    s += `<path class="gF" d="M0 0 L${pf(B)} A${l} ${l} 0 0 1 ${pf(A)}Z"/><path class="gC" fill="none" d="M${pf(B)} A${l} ${l} 0 0 1 ${pf(A)}"/><line class="gC" x1="0" y1="0" x2="${B[0].toFixed(3)}" y2="${B[1].toFixed(3)}"/>`;
    [[0, .1, "gC"], [.1, .97, "gD"], [.97, 1, "gC"]].forEach(([p, e, c]) => { s += `<line class="${c}" x1="${(A[0] * p).toFixed(3)}" y1="${(A[1] * p).toFixed(3)}" x2="${(A[0] * e).toFixed(3)}" y2="${(A[1] * e).toFixed(3)}"/>`; }); pts.push(A, B);
    /* the circle for the bottom of the can */
    const cy = l - r, cx = Math.sqrt((l + r + 3) ** 2 - cy * cy); s += `<circle class="gF e gC" cx="${cx.toFixed(3)}" cy="${cy.toFixed(3)}" r="${r}"/><circle cx="${cx.toFixed(3)}" cy="${cy.toFixed(3)}" r=".6" fill="#111827"/>`; pts.push([cx + r, cy + r]);
    /* the wall of the can: open at the top, with small tabs along the bottom */
    const w = 2 * PIN * r, x0 = A[0] - 2, y0 = l + 7, n = 18, d = w / n; for(let i = 0; i < n; i++){ const a = x0 + i * d; s += `<polygon class="gT" points="${[[a, y0 + h], [a + d, y0 + h], [a + d * .82, y0 + h + AT], [a + d * .18, y0 + h + AT]].map(pf).join(" ")}"/>`; }
    s += `<polygon class="gT" points="${[[x0 + w, y0 + 1.5], [x0 + w + TAB, y0 + 5], [x0 + w + TAB, y0 + h - 5], [x0 + w, y0 + h - 1.5]].map(pf).join(" ")}"/><text class="gG" text-anchor="middle" transform="translate(${(x0 + w + TAB * .5).toFixed(2)} ${(y0 + h / 2).toFixed(2)}) rotate(-90)" y="1">glue</text>`;
    s += `<rect class="gF" data-w="wall" x="${x0.toFixed(3)}" y="${y0}" width="${w.toFixed(3)}" height="${h}"/><path class="gC" fill="none" d="M${x0.toFixed(3)} ${y0 + h} V${y0} H${(x0 + w).toFixed(3)}"/><line class="gD" x1="${x0.toFixed(3)}" y1="${y0 + h}" x2="${(x0 + w).toFixed(3)}" y2="${y0 + h}"/><line class="gD" x1="${(x0 + w).toFixed(3)}" y1="${y0}" x2="${(x0 + w).toFixed(3)}" y2="${y0 + h}"/>`; pts.push([x0, y0], [x0 + w + TAB, y0 + h + AT]);
    s += `<text class="gN" x="0" y="${(l * .62).toFixed(1)}" text-anchor="middle">cone</text><text class="gN" x="${cx.toFixed(1)}" y="${(cy + r * .55).toFixed(1)}" text-anchor="middle">bottom of the can</text><text class="gN" x="${(x0 + w / 2).toFixed(1)}" y="${y0 + h / 2 + 1.5}" text-anchor="middle">side of the can</text>`;
    if(L === 0){ const m = P(a1, l * .56), dg = Math.atan2(B[1], B[0]) * 180 / PIN; s += `<text class="gL" text-anchor="middle" transform="translate(${pf(m)}) rotate(${dg.toFixed(2)})" y="-1.6">${n1(MK.l)} cm</text><line class="gH" x1="${cx.toFixed(3)}" y1="${cy.toFixed(3)}" x2="${(cx + r).toFixed(3)}" y2="${cy.toFixed(3)}"/><text class="gL" x="${(cx + r / 2).toFixed(2)}" y="${(cy - 1.8).toFixed(2)}" text-anchor="middle">${n1(MK.r)} cm</text><text class="gL" text-anchor="middle" transform="translate(${(x0 + 5).toFixed(2)} ${y0 + h / 2}) rotate(-90)">${MK.h} cm</text>`; }
    const X0 = Math.min(...pts.map(p => p[0])), X1 = Math.max(...pts.map(p => p[0])), Y0 = Math.min(...pts.map(p => p[1])), Y1 = Math.max(...pts.map(p => p[1])), W = X1 - X0 + 1, H = Y1 - Y0 + 1;
    return `<svg class="mmNet" viewBox="${(X0 - .5).toFixed(3)} ${(Y0 - .5).toFixed(3)} ${W.toFixed(3)} ${H.toFixed(3)}" width="${(W * k).toFixed(3)}mm" height="${(H * k).toFixed(3)}mm" data-kind="cone and can">${s}</svg>`;
  }
  const RUL = `<svg class="mmNet rul" viewBox="-1 -1 52 6" width="52mm" height="6mm"><path d="M0 0V4M50 0V4M0 2H50" fill="none" stroke="#111827" stroke-width=".4"/>${[1, 2, 3, 4].map(i => `<path d="M${i * 10} 1V3" stroke="#111827" stroke-width=".3"/>`).join("")}</svg>`;
  const RULP = `<div class="rulP ind">${RUL}<span>This line is 5 cm. If it isn’t, print again at 100%.</span></div>`;
  function wMakeO(level, i, o, used){
    const V1 = PIN * MK.r ** 2 * MK.h / 3, ask = L => `<b>Make a cone and its can.</b> They have the same radius and the same height. ${L === 0 ? "The lengths are marked. The cone and the can are both 6 cm high." : "Measure the lengths you need with a ruler. The can shows you how high they are."} Find both volumes before you cut them out.`;
    const fr = L => L >= 2 ? "" : `<div class="fr2">` + FRL("Can", `π × ${SQX} × ${BX("s")} = ${BX("w")}`) + FRL("Cone", `⅓ × π × ${SQX} × ${BX("s")} = ${BX("w")}`) + `</div>`;
    const then = { sweet:"Fill the cone with rice, level it off and pour it into the can. How many full cones does it take? Before the second one, mark how high the rice is. How far up the can is it?", mild:"Fill the cone with rice and pour it into the can. How many full cones does it take? The sloping edge of the cone is 6.5 cm. Why isn’t that the height in your working?", medium:"Fill the cone with rice and pour it into the can until it is full. Then fill the cone to only half of its height. How many of these small loads fill the can? Work it out first.", spicy:"Fill the can with rice, one cone at a time. Then design a cone with the same radius that fills the can in exactly two pours. How high is it, and how long is its sloping edge?" }[level];
    return { it:{ q:"make" }, full:true, cc:"wsMake", ask, fig:"", body:L => `<div class="netBox">${svgMake(L)}</div>`, bodyKey:`<div class="netBox">${svgMake(0, .5)}</div>`,
      ans:L => fr(L) + `<div class="mk2 ind"><div class="mrow">${PRE("Can =")}<span class="ln"></span><span class="wd tl">cm³</span></div><div class="mrow">${PRE("Cone =")}<span class="ln"></span><span class="wd tl">cm³</span></div></div><div class="howP ind"><b>Make them:</b> Cut along the solid lines. Fold every tab in. Roll the cone until its straight edges meet, and glue the long tab inside. Do the same with the side of the can, then glue the circle onto the small tabs. Leave the cone open, and the top of the can open. <b>Then:</b> ${then}</div>${RULP}`,
      key:`Can = <b>π × 2.5² × 6 = 37.5π ≈ ${n1(rd(3 * V1, 1))}</b> cm³&emsp;Cone = <b>12.5π ≈ ${n1(rd(V1, 1))}</b> cm³`, why:"Three full cones fill the can, and each one comes 2 cm further up. 6.5 cm is the slant height: the perpendicular height is √(6.5² − 2.5²) = 6 cm. Filled to half of its height, the cone holds ⅛ as much, so it takes 24 small loads. For two pours the cone has to hold half of the can, so it is 6 × 3 ÷ 2 = 9 cm high, and its sloping edge is √(9² + 2.5²) ≈ 9.3 cm." };
  }
  /* ---------- P: fluency ---------- */
  function wFluP(level, i, o, used){
    const n = n1, Pp = [() => { const A = 3 * rnd(3, 20), h = rnd(2, 12); return { q:`Pyramid, area of the base ${A} cm², height ${h} cm:`, a:`${A * h / 3} cm³` }; }, () => { const r = rnd(2, 6), h = 3 * rnd(1, 5); return { q:`Cone, r = ${r}, height ${h} cm, in terms of π:`, a:`${r * r * h / 3}π cm³` }; }, () => { const r = pick([3, 6, 9]); return { q:`Sphere, r = ${r} cm, in terms of π:`, a:`${4 * r ** 3 / 3}π cm³` }; }, () => { const r = pick([3, 6, 9]); return { q:`Half sphere, r = ${r} m, in terms of π:`, a:`${2 * r ** 3 / 3}π m³` }; }, () => { const v = 5 * rnd(3, 30); return { q:`A can holds ${3 * v} mL. Its cone holds:`, a:`${v} mL` }; },
      () => { const v = 10 * rnd(2, 12); return { q:`A can holds ${3 * v} mL. The ball that just fits it:`, a:`${2 * v} cm³` }; }, () => { const v = 8 * rnd(3, 20); return { q:`A cone cup holds ${v} mL. Filled to half of its depth:`, a:`${v / 8} mL` }; }, () => { const w = rnd(3, 9), h = 3 * rnd(1, 4); return { q:`Square pyramid, side ${w}, height ${h} cm:`, a:`${w * w * h / 3} cm³` }; }, () => { const v = 10 * rnd(1, 12); return { q:`A ball holds ${v} cm³. Twice the radius holds:`, a:`${8 * v} cm³` }; }];
    return fluP(shuffle(Pp.map(f => f())).slice(0, 6));
  }
  const NEEDM = o => !o.levels.some(l => l === "medium" || l === "spicy"), NEEDE = o => !o.levels.some(l => l !== "sweet"), upM = f => mk((l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u));
  const TYPES = [
    { k:"A", col:"#0369a1", bg:"#f0f9ff", n:1, title:"How far up the can?", desc:"Four cans and boxes: draw the level after 1, 2 or 3 cones or pyramids of water. From Mild, a ball of wax that melts in its can.",
      ex:() => `1 cone of water: one third of the way up`, head:() => "One third, every time.", cols:() => 1, make:mk(wFillA), card },
    { k:"B", col:"#7c3aed", bg:"#faf5ff", n:2, title:"The area of the base is given", desc:"Both heights are marked, so choose. Every third one has a base with 3, 5, 6 or 8 sides, in words.",
      ex:() => `⅓ × 36 × 10 = 120`, head:() => "One third × area of the base × perpendicular height.", cols:two, make:mk(wBaseB), card },
    { k:"C", col:"#2563eb", bg:"#eff6ff", n:2, title:"Pyramids", desc:"The area of the base first, then the volume. Both heights at Sweet and Mild; every third one is a rectangular pyramid from Mild.",
      ex:() => `⅓ × 10 × 10 × 12 = 400`, head:() => "The base first, then one third of the box.", cols:two, make:mk(wPyrC), card },
    { k:"D", col:"#0891b2", bg:"#ecfeff", n:2, title:"Cones", desc:"The same for a circle. Diameters from Mild; answers in terms of π mixed in from Medium.",
      ex:() => `⅓ × π × 5² × 12 = 100π ≈ 314.2`, head:() => "The base first, then one third of the can.", cols:two, make:mk(wConeD), card },
    { k:"E", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Only the slant height is given", desc:"Pythagoras’ theorem first, then the volume. Whole numbers at Mild, square roots mixed in from Medium. Not at Sweet.", na:NEEDE, naWhy:"Tick Mild, Medium or Spicy for this section",
      ex:() => radify("√(13² − 5²) = 12, then ⅓ × 100 × 12"), head:() => "Find the perpendicular height first.", cols:two, make:mk(wSlantE), card },
    { k:"F", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Part of the way up", desc:"A cone-shaped cup filled to half of its depth holds one eighth. Three quarters, one third, and a pyramid with its top cut off from Medium.",
      ex:() => `½ × ½ × ½ = ⅛`, head:() => "Half as deep, half as wide, both ways.", cols:two, make:mk(wDeepF), card },
    { k:"G", col:"#ea580c", bg:"#fff7ed", n:2, title:"Spheres and half spheres", desc:"4/3 × π × r³, and half of it. Every third one is a ball in the can that just fits it: two thirds.",
      ex:() => `4/3 × π × 6³ = 288π ≈ 904.8`, head:() => "Cube the radius.", cols:two, make:mk(wBallG), card },
    { k:"H", col:"#be185d", bg:"#fdf2f8", n:2, title:"Solids joined together", desc:"A prism with a pyramid, a cylinder with a cone or half of a sphere, two cones. Find each piece, then add. Slant heights at Spicy.",
      ex:() => `cylinder + cone: nothing is hidden from a volume`, head:() => "Find each piece, then add.", cols:two, make:mk(wAddH), card },
    { k:"I", col:"#9d174d", bg:"#fdf2f8", n:2, title:"A piece cut out", desc:"A cone, a pyramid or half of a sphere cut out of a solid, and from Medium the space around a ball in a box.",
      ex:() => `216 − 36π ≈ 102.9`, head:() => "Find each piece, then take away.", cols:two, make:mk(wTakeI), card },
    { k:"J", col:"#a16207", bg:"#fefce8", n:1, title:"In context", desc:"Tents, candles, piles of sand, ice-cream, silos and tanks: litres and millilitres, trips and cups to round the right way. From Medium: a box to sketch in.",
      ex:() => `7.3 loads of sand: 8 trips`, head:() => "Work it out, then answer the question.", cols:() => 1, make:mk(wCtxJ), card },
    { k:"K", col:"#b45309", bg:"#fffbeb", n:2, title:"Melt it, make it again", desc:"The volume stays the same: balls into cones, a bar into balls, a cube of clay into one ball. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `288π ÷ 36π = 8 small balls`, head:() => "The same metal, so the same volume.", cols:two, make:upM(wMeltK), card },
    { k:"L", col:"#0e7490", bg:"#ecfeff", n:1, title:"Cover or fill?", desc:"Six jobs to sort: an area or a volume, and the slant height or the perpendicular height.",
      ex:() => `canvas covers, air fills`, head:() => "Covering needs the slant height. Filling needs the perpendicular height.", cols:() => 1, make:mk(wCoverL), card },
    { k:"M", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"Half for one third, the slant height, the radius squared for a sphere, a whole sphere for half of one, a hidden circle taken away. Circle what went wrong, then fix it.",
      ex:() => `4/3 × π × 6²? A volume needs 6³`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisM), card },
    { k:"N", col:"#9f1239", bg:"#fff1f2", n:2, title:"Backwards", desc:"The volume is given: find a height, a side, a radius or a slant height. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `⅓ × π × r² × 4 = 48π: r = 6`, head:() => "Work backwards from the volume.", cols:two, make:upM(wBackN), card },
    { k:"O", col:"#15803d", bg:"#f0fdf4", n:1, max:1, off:true, tag:"make it", tagCls:"extra", title:"Make it: a cone and its can", desc:"A cone and an open can with the same radius and the same height, to cut out and glue, on one A4 page at true size. Fill the cone with rice: three of them fill the can. Print at 100%, on card if you can.",
      ex:() => `radius 2.5 cm, height 6 cm`, head:() => "Make them, then pour.", cols:() => 1, make:mk(wMakeO), card },
    { k:"P", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no picture: sketch one if it helps.",
      ex:() => `sphere, r = 3: 36π`, head:() => "Quick ones.", cols:() => 1, make:mk(wFluP), card }
  ];
  function example(){
    const q = { tab:2, k:"sq", w:10, d:10, h:12, sl:"b", u:"cm" };
    let pic0 = ""; try{ pic0 = obP(q, "solid", { H:230, maxW:44, k:.86 }); } catch(e){ if(window.__VBQ_DEBUG__) console.error(e); }
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">WHICH HEIGHT?</span>${W("Use the perpendicular height, 12 cm, not the slant height.")}</div>`
      + `<div class="exLine"><span class="k">THE BASE</span><span class="nw">10 × 10 = 100 cm²</span></div>`
      + `<div class="exLine"><span class="k">ONE THIRD OF THE BOX</span><span class="nw">⅓ × 100 × 12 = 400 cm³</span></div></div></div>`;
  }
  startPage({ title:"Volume of Pyramids, Cones and Spheres", paper:"Volume of Pyramids, Cones and Spheres", code:"Stage 5 · MA5-VOL-P-01",
    types:TYPES, levels:LV_(["whole numbers, both heights marked, a frame for every step", "diameters, one decimal place, the steps are named", "the height from the slant height, answers in terms of π, contexts", "square roots, several steps, exact answers, backwards"]), example,
    yourTurn:n => [
      `Find a cone at home: a party hat, a funnel or an ice-cream cone. Estimate how many millilitres it holds, then measure it and work it out.`,
      `Draw a cone. Now draw a can that holds exactly the same amount. What did you change, and why does it work?`,
      `A ball just fits inside a cube, and another ball just fits inside a can. Which ball fills more of its container? Show how you know.`,
      `Write a question about a composite solid where a student might forget to take one third. Swap with a partner.`,
      `Two pyramids have the same volume, but they look very different. Choose lengths for both of them.`
    ][n % 5],
    api:{ wFillA, wBaseB, wPyrC, wConeD, wSlantE, wDeepF, wBallG, wAddH, wTakeI, wCtxJ, wMeltK, wCoverL, wMisM, wBackN, wMakeO, wFluP, svgMake, MK } });
