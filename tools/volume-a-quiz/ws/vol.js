  /* =====================================================================
     VOLUME OF COMPOSITE SOLIDS — the paper's sections (tools/volume-a-quiz/
     ws/vol.js). The order is the teaching tool's (Layer by Layer): shade the
     uniform face (A), its area is given (B), prisms (C), cylinders (D),
     half, quarter and sectors (E), two solids joined (F), a hole taken away
     (G), mL, L and kL (H), how many litres (I), in context (J), the depth of
     the water (K), spot the mistake (L), backwards (M), design a container
     that holds exactly 1 litre (N) and fluency (O, off).
     ===================================================================== */
  const lbP = (q, step, o) => picP("lbl", q, step, Object.assign({ aria:"The solid for this question" }, o || {}));
  const V3 = it => UNP(lU(it.R)), V2 = it => UNP(lU2(it.R));
  const solidP = (it, o) => () => lbP(it.mq, "solid", Object.assign({ H:215 }, o || {}));
  const shadeP = (it, o) => () => lbP(it.mq, "solid", Object.assign({ H:215, scn:{ shade:true } }, o || {}));
  /* the working, one step on a line: at Sweet a box for every number, at Mild the steps are named */
  const radF = (it, L) => it.mq.giv === "d" ? FRL("r", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lineEl("sh"), UNP(it.R.u)) : "";
  const SHN = { box:"Box", cylinder:"Cylinder", "triangular prism":"Top", "half cylinder":"Top", "big cylinder":"Big one", "small cylinder":"Small one" };
  function frameV(it, L){
    const q = it.mq, R = it.R, B = c => BX(c);
    if(q.tab === 2){
      const G = LB.groupsOf(R.W);
      return (L === 0 ? G.map(g => FRL(g.nm, `${g.on.length > 1 ? `${g.on.length} × ` : ""}${gaps(g.p.fm)} = ${B("w")}`, V2(it))).join("") : FRL("Pieces", lineEl())) + (L === 0 && G.length < 2 && G[0].on.length < 2 ? "" : FRL("A", L === 0 ? B("w") : lineEl(), V2(it))) + FRL("V", L === 0 ? `${B("w")} × ${B("s")}` : lineEl());
    }
    if(R.lV || R.wV){
      const a = R.lV ? [R.D.low, R.lT, R.D.up, R.uT] : ["Before", R.wT, "Hole", R.hT];
      return (q.tab === 4 && q.s.k === "hb" ? FRL("r", L === 0 ? `${B("s")} ÷ 2 = ${B("s")}` : lineEl("sh"), UNP(R.u)) : "") + FRL(SHN[a[0]] || a[0], L === 0 ? `${gaps(a[1])} = ${B("w")}` : lineEl(), V3(it)) + FRL(SHN[a[2]] || a[2], L === 0 ? `${gaps(a[3])} = ${B("w")}` : lineEl(), V3(it));
    }
    return radF(it, L) + FRL("A", L === 0 ? `${gaps(R.aT)} = ${B("w")}` : lineEl(), V2(it)) + FRL("V", L === 0 ? `${B("w")} × ${B("s")}` : lineEl());
  }
  const shadeAsk = (it, rest) => L => (LVI[it.lv] === 0 ? "The uniform face is shaded. " : "Shade the uniform face. ") + rest;
  const withLv = (it, level) => { if(it) it.lv = level; return it; };
  /* a volume to find, its uniform face shaded (Sweet) or for the student to shade; the key shades it */
  function volP(it, level, text, o){
    withLv(it, level); const sw = level === "sweet";
    return fromF(it, Object.assign({ ask:shadeAsk(it, text + (it.form && it.form !== "num" ? FORMQ[it.form] : "")), fig:sw ? shadeP(it) : solidP(it), figKey:shadeP(it), frame:L => frameV(it, L), lines:L => L <= 1 ? 1 : L }, o || {}));
  }
  /* ---------- A: shade the uniform face ---------- */
  const NMF = { rect:"rectangle", tri:"triangle", trap:"trapezium", circ:"circle", L:"L-shape", T:"T-shape", U:"U-shape", house:"rectangle with a triangle on top", step:"staircase", corner:"rectangle with a corner cut off", arrow:"arrow", barn:"rectangle with a trapezium on top", trough:"semicircle", cheese:"sector", steps:"L-shape", skip:"trapezium", shed:"rectangle with a triangle on top", feed:"trapezium" };
  const nameF = q => q.tab === 3 ? q.th === 180 ? "semicircle" : q.th === 90 ? "quarter circle" : "sector" : q.tab === 4 ? null : NMF[q.c || q.b || q.f];
  function wShadeA(level, i, o, used){
    const mkS = { sweet:[() => lQ(1, "sweet", { set:{ s1:"circ" }, ok:x => x.h > x.p.r }), () => lQ(2, "sweet", { set:{ s2:"easy" } }), () => lQ(1, "sweet", { set:{ s1:"tri" } }), () => lCtx("trough")],
      mild:[() => lQ(2, "sweet", { set:{ s2:"easy" } }), () => lCtx("skip"), () => lQ(3, "sweet", { set:{ s3:"quarter" } }), () => lQ(2, "sweet", { set:{ s2:"hard" } })],
      medium:[() => lQ(2, "sweet", { set:{ s2:"hard" } }), () => lQ(3, "sweet", { set:{ s3:"sector" }, ok:x => x.th < 180 }), () => lCtx("trough"), () => jQ("sweet", [pick(["cb", "cc"])])],
      spicy:[() => lQ(2, "sweet", { set:{ s2:"hard" } }), () => lCtx("shed"), () => lQ(3, "sweet", { set:{ s3:"sector" }, ok:x => x.th > 180 && x.th <= 270 }), () => jQ("sweet", [pick(["cb", "cc"])])] }[level];
    let Q4 = null; for(let t = 0; t < 40 && !Q4; t++){ const L = shuffle(mkS).map(f => f()); if(L.every(Boolean) && new Set(L.map(kindOf)).size === 4 && !used.has("A" + L.map(kindOf).sort().join())) Q4 = L; }
    if(!Q4){ Q4 = shuffle(mkS).map(f => f()); } used.add("A" + Q4.map(kindOf).sort().join());
    const odd = Q4.some(q => q.tab === 4), pic1 = (q, key) => lbP(q, "solid", { H:190, W:300, u:12, maxW:38, k:.86, scn:{ skip:["L*", "ang*", "tk*"], shade:key ? true : null } });
    const cell = (q, j, key) => { const n = nameF(q); return `<div class="shC"><span class="mcL">${"abcd"[j]})</span><div class="shP">${pic1(q, key)}${key && !n ? `<svg class="shX" viewBox="0 0 10 10"><path d="M1 1L9 9M9 1L1 9"/></svg>` : ""}</div>${key ? `<div class="shN key">${n || "no uniform face"}</div>` : `<div class="shN"><span class="ln"></span></div>`}</div>`; };
    return { it:{ q:"shade" + i }, full:true, cc:"wsShade", ask:`Shade the uniform face of each solid: the one that stays the same all the way through. Write the name of its shape.${odd ? " One of these solids has no uniform face: put a cross through it." : ""}`, fig:"",
      body:() => `<div class="shR">${Q4.map((q, j) => cell(q, j, false)).join("")}</div>`, get bodyKey(){ return `<div class="shR">${Q4.map((q, j) => cell(q, j, true)).join("")}</div>`; }, ans:() => "", key:"", why:odd ? "Slices from above change from one shape to another, so that solid has to be done as two solids." : "" };
  }
  /* ---------- B: the area of the face is given ---------- */
  function wGivenB(level, i, o, used){
    const it = freshIt(used, () => { const x = vGiven(level); if(x) x.key = "g" + kindOf(x.mq); return x; }), A = vsL(it.R.A.a);
    return fromF(it, { fig:() => lbP(it.mq, "solid", { H:215, scn:it.scn }), frame:L => L === 0 ? FRL("V", `${BX("w")} × ${BX("s")}`) : wls(1), lines:1 });
  }
  /* ---------- C: prisms ---------- */
  function wPrismC(level, i, o, used){
    const it = freshIt(used, () => { const x = level === "sweet" ? (i % 2 ? vLie(level) : vPrism(level)) : level === "mild" ? (i % 2 ? vPrism(level) : vLie(level)) : vLie(level); if(x) x.key = "c" + kindOf(x.mq); return x; }), nm = it.mq.tab === 1 ? it.R.B.nm : "solid";
    return volP(it, level, `Find the volume of this ${nm}.`, { full:it.mq.tab === 2 && LB.groupsOf(it.R.W).length > 2 && level === "sweet" });
  }
  /* ---------- D: cylinders ---------- */
  function wCylD(level, i, o, used){ const it = freshIt(used, () => { const x = vCyl(level); if(x) x.key = "cyl" + x.mq.giv + (x.form || ""); return x; }); return volP(it, level, "Find the volume of this cylinder."); }
  /* ---------- E: half, quarter, any other part ---------- */
  function wPartE(level, i, o, used){
    if(level !== "sweet" && i % 3 === 1){ const it = freshIt(used, () => vOf(level)); return fromF(it, { fig:() => lbP(it.mq, "solid", { H:200, scn:it.scn }), frame:L => FRL("Fraction", L === 0 ? `${BX("s")} out of 360` : lineEl()), lines:L => L <= 1 ? 1 : 2 }); }
    const k = at(level, i, { sweet:["half"], mild:["quarter", "half"], medium:["sector", "half"], spicy:["sector"] }[level]), it = freshIt(used, () => { const x = vPart(level, k); if(x) x.key = "p" + x.mq.th + (x.form || ""); return x; }), th = it.mq.th;
    return volP(it, level, `Find the volume of this ${th === 180 ? "half cylinder" : th === 90 ? "quarter cylinder" : "part of a cylinder"}.`);
  }
  /* ---------- F: two solids joined ---------- */
  const JLV = { sweet:["tb", "cb"], mild:["cb", "tb", "cc"], medium:["hb", "cc", "cb"], spicy:["hb", "cb", "cc"] };
  /* a single answer line on paper: the pieces have lines of their own */
  const oneVol = (level, k, tab4) => { const q = jQ(level, [k], ["pipe", "bh"].includes(k) ? { u:"cm" } : {}); if(!q) return null; const x = VQ("vc-add", level, q, ""); if(x) x.key = "j" + k + (x.form || ""); return x; };
  function wJoinF(level, i, o, used){
    if(level === "sweet" && i % 3 === 2 || level === "mild" && i % 3 === 2){ const it = freshIt(used, () => kGiven(level)); return fromF(it, { fig:solidP(it), frame:() => wls(1), lines:1 }); }
    const k = at(level, i, JLV[level]), it = freshIt(used, () => oneVol(level, k)), nm = it.R.D.nm;
    return fromF(it, { ask:`This solid is ${/^[aeiou]/i.test(nm) ? "an" : "a"} ${nm}. Find its volume.${FORMQ[it.form] || ""}`, fig:solidP(it), figKey:() => lbP(it.mq, "up", { H:235, W:460, maxW:PICW(), scn:{ skip:["L*"] } }), frame:L => frameV(it, L), lines:L => L <= 1 ? 1 : L });
  }
  /* ---------- G: a hole taken away ---------- */
  function wHoleG(level, i, o, used){
    const k = i % 2 ? "bh" : "pipe", it = freshIt(used, () => oneVol(level, k));
    return fromF(it, { ask:(k === "pipe" ? "How much plastic is in this pipe?" : "A round hole goes right through this wooden block. What volume of wood is left?") + (FORMQ[it.form] || ""), fig:solidP(it), figKey:solidP(it), frame:L => frameV(it, L), lines:L => L <= 1 ? 1 : L });
  }
  /* ---------- H: mL, L and kL ---------- */
  function wUnitH(level, i, o, used){
    const n = vsL, P1 = (q, a) => ({ q:`${q} =`, a }), T = {
      a:() => { const v = 50 * rnd(5, 39); return P1(`${n(v)} cm³`, `${n(v)} mL`); }, b:() => { const v = 250 * rnd(3, 30); return P1(`${n(v)} cm³ (in litres)`, `${n(v / 1000)} L`); }, c:() => { const v = pick([1.5, 2.4, 3, 4.5, 7.5, 12]); return P1(`${n(v)} m³ (in litres)`, `${n(v * 1000)} L`); },
      d:() => { const v = pick([500, 1200, 2500, 3600, 18000, 750]); return P1(`${n(v)} L (in m³)`, `${n(v / 1000)} m³`); }, e:() => { const v = pick([32000, 48000, 75000, 28500, 6400]); return P1(`${n(v)} L (in kilolitres)`, `${n(v / 1000)} kL`); }, f:() => { const v = pick([1.25, 1.5, .6, .75, 3.2]); return P1(`${n(v)} L (in cm³)`, `${n(v * 1000)} cm³`); },
      g:() => { const v = pick([2, .5, 1.5, 3]); return P1(`${n(v)} m³ (in cm³)`, `${n(v * 1e6)} cm³`); }, h:() => { const v = pick([2.5, 12, 40, .8]); return P1(`${n(v)} kL (in m³)`, `${n(v)} m³`); }, m:() => { const v = pick([375, 600, 1250, 85]); return P1(`${n(v)} mL (in cm³)`, `${n(v)} cm³`); }
    };
    const f = fluP({ sweet:"aabcfm", mild:"abcdfm", medium:"bcdefh", spicy:"bdeghf" }[level].split("").map(k => T[k]()), 1); f.ask = "Change the units. (1 cm³ holds 1 mL, 1000 cm³ make 1 L, 1 m³ holds 1000 L, and 1000 L is 1 kL.)"; f.it.q += level + i;
    return f;
  }
  /* ---------- I: how many litres? ---------- */
  const HLV = { sweet:["fish", "tank"], mild:["trough", "fish", "feed"], medium:["feed", "trough", "pool", "tank"], spicy:["pool", "trough", "pool"] };
  function wHoldI(level, i, o, used){
    const c = at(level, i, HLV[level]), it = freshIt(used, () => { const x = kHold(level, c); if(x) x.key = "h" + c; return x; }), m = it.R.u === "m", wet = c === "pool" || c === "fish";
    return fromF(it, { full:true, cc:"wsCtx", fig:solidP(it), figKey:() => lbP(it.mq, "fin", { H:215, set:{ ans:"both", dp:1 } }), frame:L => (wet ? FRL("Depth of the water", lineEl("sh"), UNP(it.R.u)) : "") + frameV(it, L) + FRL("Litres", L === 0 ? `${BX("w")} ${m ? "×" : "÷"} ${BX("s")}` : lineEl()), lines:L => L <= 1 ? 1 : 3 });
  }
  /* ---------- J: in context: cover or fill, then find it ---------- */
  const MLV = { sweet:["skip", "shed"], mild:["steps", "skip", "shed"], medium:["pipe", "cheese", "steps"], spicy:["stand", "pipe", "stand"] };
  function wCtxJ(level, i, o, used){
    const c = at(level, i, MLV[level]), it = freshIt(used, () => { const x = kMake(level, c); if(x) x.key = "m" + c; return x; }), jobs = it.R.C.cf, tickR = key => `<div class="ticks ind"><span class="wd">Cover (C) or fill (F)?</span>${jobs.map(([t, a]) => `<span class="nw2">${key ? `<b class="cfK">${a.toUpperCase()}</b>` : BX("s")} ${lc(t)}</span>`).join("")}</div>`;
    return fromF(it, { full:true, cc:"wsCtx", fig:L => L <= 1 ? solidP(it)() : `<div class="drawBox sk"></div>`, figKey:solidP(it), ask:L => paperText(it.q) + (L >= 2 ? " Draw a sketch first." : ""),
      ans:L => tickR(false) + (L <= 1 ? frameV(it, L) : wls(3)) + fieldsP(it, L), key:tickR(true) + keyOf(it) });
  }
  /* ---------- K: the depth of the water ---------- */
  function wDepthK(level, i, o, used){ const it = freshIt(used, () => kDepth(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:it.pic ? (() => mmSc(it.pic, SCALE())) : "", lines:L => L <= 1 ? 2 : 3 }); }
  /* ---------- L: spot the mistake ---------- */
  function wMisL(level, i, o, used){ const f = i % 2 ? kMis : vMis, it = freshIt(used, () => f(level)); return fromMC(it, { fix:true, fig:it.pic ? solidP(it) : "" }); }
  /* ---------- M: backwards ---------- */
  function wBackM(level, i, o, used){ const f = i % 2 ? kBack : vBack, it = freshIt(used, () => f(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:it.pic ? (() => mmSc(it.pic, SCALE())) : "", lines:L => L <= 2 ? 2 : 3 }); }
  /* ---------- N: design a container that holds exactly 1 litre ---------- */
  const DESN = {
    sweet:{ ask:"Design a box that holds <b>exactly 1 litre</b> (1000 cm³). Choose its length and width, then work out the height. Then design a different one.", rows:["Length", "Width", "Area of the base", "Height"], un:["cm", "cm", "cm²", "cm"],
      ex:() => { const [a, b] = shuffle([[20, 10, 5], [25, 8, 5], [10, 10, 10], [20, 5, 10], [25, 10, 4], [12.5, 10, 8]]).slice(0, 2), f = z => `${z.map(vsL).join(" × ")} = 1000`; return `Many answers. Two are ${f(a)} and ${f(b)}.`; } },
    mild:{ ask:"Design a container that holds <b>exactly 1 litre</b> (1000 cm³), with a <b>triangle or a trapezium</b> as its uniform face. Then design one with a different face.", rows:["Shape of the face", "Its lengths", "Area of the face", "Length of the prism"], un:["", "cm", "cm²", "cm"],
      ex:() => { const [w, h, l] = pick([[20, 10, 10], [16, 10, 12.5], [10, 10, 20], [25, 8, 10]]), [a, b, d, m] = pick([[12, 8, 10, 10], [15, 10, 8, 10], [9, 7, 10, 12.5]]); return `Many answers. A triangle: ½ × ${w} × ${h} = ${vsL(w * h / 2)} cm², and 1000 ÷ ${vsL(w * h / 2)} = ${vsL(l)} cm long. A trapezium: ½ × (${a} + ${b}) × ${d} = ${vsL((a + b) / 2 * d)} cm², and 1000 ÷ ${vsL((a + b) / 2 * d)} = ${vsL(m)} cm long.`; } },
    medium:{ ask:"Design a <b>cylinder</b> that holds 1 litre (1000 cm³). Choose a radius, then find the height to 1 decimal place. Then design a <b>half cylinder</b> that holds 1 litre.", rows:["Radius", "Area of the uniform face", "Height (or length)", "Would it be easy to hold?"], un:["cm", "cm²", "cm", ""],
      ex:() => { const r = pick([4, 5, 6]), s = pick([5, 6, 8]); return `Many answers. A cylinder with a radius of ${r} cm: π × ${r}² = ${r * r}π cm², and 1000 ÷ (${r * r} × π) ≈ ${vsL(rd(1000 / (PIN * r * r), 1))} cm high. A half cylinder with a radius of ${s} cm: ½ × π × ${s}² = ${vsL(s * s / 2)}π cm², and 1000 ÷ (${vsL(s * s / 2)} × π) ≈ ${vsL(rd(2000 / (PIN * s * s), 1))} cm long.`; } },
    spicy:{ ask:"Design a container made of <b>two solids joined together</b> that holds 1 litre (1000 cm³), like a bottle with a neck. Choose every length but one, then work out the last one to 1 decimal place. Then design a different one.", rows:["The two solids", "The lengths I chose", "Volume of the first solid", "The last length"], un:["", "cm", "cm³", "cm"],
      ex:() => { const [w, d, h, r] = pick([[10, 8, 10, 3], [9, 9, 10, 2.5], [12, 10, 7, 3], [10, 10, 8, 4]]), left = 1000 - w * d * h; return `Many answers. A box ${w} cm by ${d} cm by ${h} cm holds ${w * d * h} cm³, so ${left} cm³ is left for a cylinder on top. With a radius of ${vsL(r)} cm it is ${left} ÷ (π × ${vsL(r)}²) ≈ ${vsL(rd(left / (PIN * r * r), 1))} cm high.`; } }
  };
  function wDesignN(level, i, o, used){
    const D = DESN[level], ex = D.ex();
    const tbl = `<table class="desT"><thead><tr><th></th><th>Design 1</th><th>Design 2</th></tr></thead><tbody>${D.rows.map((r, j) => `<tr><td>${r}</td>${[0, 1].map(() => `<td><span class="unP">${D.un[j]}</span></td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const box = `<div class="desS">${["Sketch of design 1", "Sketch of design 2"].map(t => `<div class="drawBox des"><span class="dbN">${t}</span></div>`).join("")}</div>`;
    return { it:{ q:"des" + level + i }, full:true, cc:"wsDes", ask:D.ask, fig:"", body:box + tbl, bodyKey:"", ans:() => PLINE("Show that one of them holds 1000 cm³:"), key:ex, why:"" };
  }
  /* ---------- O: fluency ---------- */
  function wFluO(level, i, o, used){
    const n = vsL, mkP = [() => { const a = rnd(4, 12), h = rnd(3, 9); return { q:`Face ${a * 2} cm², length ${h} cm:`, a:`${n(a * 2 * h)} cm³` }; }, () => { const a = rnd(2, 6), b = rnd(3, 8), c = rnd(2, 6); return { q:`Box ${a} by ${b} by ${c} m:`, a:`${n(a * b * c)} m³` }; }, () => { const r = rnd(2, 6), h = rnd(2, 9); return { q:`Cylinder, r = ${r} cm, h = ${h} cm, in terms of π:`, a:`${n(r * r * h)}π cm³` }; },
      () => { const r = 2 * rnd(1, 4), h = rnd(2, 9); return { q:`Half cylinder, r = ${r} m, h = ${h} m, in terms of π:`, a:`${n(r * r * h / 2)}π m³` }; }, () => { const w = 2 * rnd(2, 6), t = rnd(2, 7), l = rnd(3, 10); return { q:`Triangle ${w} by ${t} cm, prism ${l} cm long:`, a:`${n(w * t / 2 * l)} cm³` }; }, () => { const r = 2 * rnd(1, 4), h = rnd(2, 8); return { q:`Quarter cylinder, r = ${r} cm, h = ${h} cm, in terms of π:`, a:`${n(r * r * h / 4)}π cm³` }; }];
    return fluP(shuffle(mkP.map(f => f())));
  }
  const NEEDM = o => !o.levels.some(l => l === "medium" || l === "spicy"), upM = f => mk((l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u));
  const TYPES = [
    { k:"A", col:"#c2410c", bg:"#fff7ed", n:1, title:"Shade the uniform face", desc:"Four solids in a row: shade the face that stays the same all the way through, and name its shape. From Medium one of them has no uniform face.",
      ex:() => `a tent: the triangle at the end`, head:() => "Shade the uniform face.", cols:() => 1, make:mk(wShadeA), card },
    { k:"B", col:"#ea580c", bg:"#fff7ed", n:2, title:"The area is given", desc:"The area of the shaded face is written on it: multiply by the length.",
      ex:() => `V = 34 × 9 = 306 cm³`, head:() => "The area of the face, times the length.", cols:two, make:mk(wGivenB), card },
    { k:"C", col:"#2563eb", bg:"#eff6ff", n:2, title:"Prisms", desc:"Sweet: the uniform face is shaded, with a frame for the working. From Mild: shade it yourself, and prisms lying on their side.",
      ex:() => `A = 10 × 3 + 4 × 5 = 50, V = 50 × 9`, head:() => "Shade the uniform face, find its area, then multiply by the length.", cols:two, make:mk(wPrismC), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Cylinders", desc:"A radius, or a diameter to halve. Decimals at Sweet and Mild; answers in terms of π mixed in from Medium.",
      ex:() => `π × 3² × 8 = 72π ≈ 226.2 cm³`, head:() => "Find the volume of each cylinder.", cols:two, make:mk(wCylD), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Parts of a cylinder", desc:"Half cylinders, quarter cylinders and sectors, and a fraction of a cylinder whose volume is given.",
      ex:() => `60° out of 360° is ⅙ of the cylinder`, head:() => "Find the volume of each part of a cylinder.", cols:two, make:mk(wPartE), card },
    { k:"F", col:"#be185d", bg:"#fdf2f8", n:2, title:"Two solids joined", desc:"Find each volume, then add. Nothing is lost where they touch: volumes just add.",
      ex:() => `10 × 8 × 4 + π × 3² × 5 = 320 + 45π`, head:() => "Find each volume, then add.", cols:two, make:mk(wJoinF), card },
    { k:"G", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Take a hole away", desc:"Pipes, and blocks with a round hole through them: the whole solid, take away the hole.",
      ex:() => `π × 5² × 12 − π × 3² × 12 = 192π`, head:() => "Take away the hole.", cols:two, make:mk(wHoleG), card },
    { k:"H", col:"#0d9488", bg:"#f0fdfa", n:1, max:4, title:"mL, L and kL", desc:"Six quick changes: cm³ to mL and litres, cubic metres to litres and kilolitres, and back.",
      ex:() => `2400 cm³ = 2.4 L`, head:() => "Volume and capacity.", cols:() => 1, make:mk(wUnitH), card },
    { k:"I", col:"#0f766e", bg:"#f0fdfa", n:1, title:"How many litres?", desc:"Fish tanks, rainwater tanks, troughs, and at Medium and Spicy a pool with a sloping floor that isn’t filled to the top.",
      ex:() => `60 000 cm³ ÷ 1000 = 60 L`, head:() => "How much does it hold?", cols:() => 1, make:mk(wHoldI), card },
    { k:"J", col:"#a16207", bg:"#fefce8", n:1, title:"In context", desc:"Concrete, soil, air and cheese. First sort three jobs into cover or fill. From Medium: a box to sketch in, and costs.",
      ex:() => `0.9 m³ at $280 a cubic metre: $252`, head:() => "Cover or fill? Then work it out.", cols:() => 1, make:mk(wCtxJ), card },
    { k:"K", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"The depth of the water", desc:"Litres poured into a tank, a rock lowered in, water poured from one container to another. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `24 L in a 60 by 40 tank: 10 cm deep`, head:() => "How deep is the water?", cols:two, make:upM(wDepthK), card },
    { k:"L", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"The bottom taken as the uniform face, the diameter used for the radius, hidden circles taken away, 1 m³ as 100 litres. Circle what went wrong, then fix it.",
      ex:() => `2 × π × 4 × 6? that isn’t the circle’s area`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisL), card },
    { k:"M", col:"#9f1239", bg:"#fff1f2", n:2, title:"Backwards", desc:"The volume is given (exactly, in terms of π): find a length, a height, a radius or an angle. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `π × r² × 5 = 80π: r² = 16, r = 4`, head:() => "Work backwards from the volume.", cols:two, make:upM(wBackM), card },
    { k:"N", col:"#15803d", bg:"#f0fdf4", n:1, max:2, tag:"open", tagCls:"extra", title:"Design it: 1 litre", desc:"Design a container that holds exactly 1 litre, twice: a box, a prism with a triangle or trapezium, a cylinder, or two solids joined. Many answers; the key gives one or two.",
      ex:() => `25 × 8 × 5 = 1000 cm³`, head:() => "Design a container that holds exactly 1 litre.", cols:() => 1, make:mk(wDesignN), card },
    { k:"O", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick volumes in words, with no picture: sketch one if it helps.",
      ex:() => `cylinder, r = 3, h = 4: 36π`, head:() => "Quick volumes.", cols:() => 1, make:mk(wFluO), card }
  ];
  function example(){
    const q = { tab:4, s:{ k:"hb", w:8, d:10, H:5 }, giv:"r", u:"cm" };
    let pic0 = ""; try{ pic0 = lbP(q, "solid", { H:200, maxW:36, k:.82, add:(E0, sp) => { const R = E0.S.R; return R.P.map((b, i) => { const p = E0.onB(b, E0.G.HF); return E0.pgS("xs" + i, b.f.out.map(z => p(z[0], z[1], b.L)), { fill:"rgba(253,186,116,.85)", c:"#c2410c", sw:2, z:1 }); }); } }); } catch(e){ if(window.__VAQ_DEBUG__) console.error(e); }
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">SHADE</span>${W("The front is the same all the way through: a rectangle and a semicircle (r = 4 cm).")}</div>`
      + `<div class="exLine"><span class="k">AREA</span><span class="nw">A = 8 × 5 + ½ × π × 4² = 40 + 8π cm²</span></div>`
      + `<div class="exLine"><span class="k">TIMES THE LENGTH</span><span class="nw">V = (40 + 8π) × 10 = 400 + 80π ≈ 651.3 cm³</span></div></div></div>`;
  }
  startPage({ title:"Volume of Composite Solids", paper:"Volume of Composite Solids", code:"Stage 5 · MA5-VOL-C-01",
    types:TYPES, levels:LV_(["the uniform face shaded, whole numbers, a frame for every step", "shade it yourself, prisms on their side, diameters", "sectors, answers in terms of π, holes, costs", "a sloping pool, depth of water, exact answers, backwards"]), example,
    yourTurn:n => [
      `Find a container at home that says how many millilitres it holds. Measure it and work out its volume. How close are you?`,
      `Draw a solid with an L-shaped uniform face. Choose the lengths and find its volume in two different ways.`,
      `Two cylinders hold the same amount, but one has a radius twice as long as the other. What can you say about their heights?`,
      `Make up a question about a pool, a pond or a sandpit for a partner, with the answer in litres or cubic metres.`,
      `Draw two different solids that each have a volume of 60 cm³.`
    ][n % 5],
    api:{ wShadeA, wGivenB, wPrismC, wCylD, wPartE, wJoinF, wHoleG, wUnitH, wHoldI, wCtxJ, wDepthK, wMisL, wBackM, wDesignN, wFluO } });
