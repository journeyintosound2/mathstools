/* =====================================================================
   ENG.aoc — THE MODELS OF THE AREA OF A CIRCLE QUIZ
   sl  the teaching tool's own move: cut the circle into slices, unroll
       each half of the rim, fit the halves together: πr long, r high.
       (Its geometry is the tool's: geo, chain, arrange, cut by build.py.)
   sq  the same fact, ready to calculate: a square on the radius, and the
       circle is π of those squares, so 3 squares and a bit. Whole
       circles, a diameter to halve first, and parts of a circle.
   bk  sq backwards: from the area to the radius.
   cp  shapes made with circles: a ring, a square with a circle cut out, a
       window (a rectangle and half a circle), a circle in a square.
   tw  two circles compared, by the squares on their radii.
   A question: { k, r, d (when the diameter is given), u, … }.
   ===================================================================== */
ENG.aoc = (function(HOOK){
  "use strict";
  const { f1, at, lerp, ease, part, vs, fx, txW, tx, ln, pt, secD, arcD, box, dim, D2 } = DR;
  const HIDE = (k, s) => HOOK.hide(k, s);
  const PI = Math.PI, span01 = (v, r) => clamp((v - r[0]) / (r[1] - r[0]), 0, 1);
  /*@AOC_GEO@*/
  const C = { dark:"#16a34a", light:"#86efac", ink:"#14532d", rim:"#2563eb", rad:"#ea580c", sq:"#ea580c", ans:"#15803d", unk:"#db2777", mut:"#475569", soft:"#94a3b8" };
  const S = { q:null, R:null, set:{ ans:"dec", dp:1 }, step:0, pr:1, tw:null, live:null }, G = { W:480, H:360, u:16, last:"" };
  let ST = [], IDX = {};
  const uS = () => S.q.u ? " " + S.q.u : "", uS2 = () => S.q.u ? " " + S.q.u + "²" : "";
  const L_ = v => vs(v) + uS();
  /* ---------- what the numbers come to ---------- */
  function derive(q){
    const R = { u:q.u };
    if(q.k === "cp"){
      const P = { ring:[[1, q.R], [-1, q.r]], sqc:[["s", q.s], [-1, q.r]], win:[["s", q.w, q.h], [.5, q.r]], corner:[["s", q.s], [-.25, q.r]] }[q.c];
      R.p = P.map(p => p[0] === "s" ? { a:p[1] * (p[2] || p[1]), b:0, t:`${vs(p[1])} × ${vs(p[2] || p[1])}`, sg:1 } : { a:0, b:Math.abs(p[0]) * p[1] * p[1], t:`${{ .5:"½ × ", .25:"¼ × ", 1:"" }[Math.abs(p[0])]}π × ${vs(p[1])}²`, sg:p[0] < 0 ? -1 : 1 });
      R.e = { a:R.p.reduce((a, p) => a + p.sg * p.a, 0), b:R.p.reduce((a, p) => a + p.sg * p.b, 0) };
      R.t = R.p[0].t + (R.p[1].sg < 0 ? " − " : " + ") + R.p[1].t; R.A = R.e.a + R.e.b * PI; return R;
    }
    if(q.k === "tw"){ R.n = q.n || [1, 1]; R.b = q.rs.map((r, i) => R.n[i] * r * r); R.As = R.b.map(b => b * PI); return R; }
    const f = q.f || 1; R.r = q.r; R.rr = q.r * q.r; R.f = f; R.e = { a:0, b:R.rr * f }; R.Aw = R.rr * PI; R.A = R.Aw * f; R.c = q.r * PI;
    return R;
  }
  const FR = { .5:"½", .25:"¼", .75:"¾" };
  const frT = q => FR[q.f] || (q.th ? `${q.th}/360` : "");
  /* the answer, in the form the question asks for */
  const areaT = (e, key) => HIDE(key || "v:a", S.set.ans === "pi" ? exT(e) : fx(e.a + e.b * PI, S.set.dp || 1));
  const eqS = () => S.set.ans === "pi" ? "=" : "≈";
  /* ---------- the steps ---------- */
  function buildSteps(){
    const q = S.q, R = S.R, L = [{ id:"none", t:"", tip:"" }], add = (id, t, tip, w, dur) => L.push({ id, t, tip, w, dur:dur || 1100 });
    const r0 = q.d != null ? HIDE("v:r", vs(q.r)) : vs(q.r), hid = r0 === "?", rT = hid ? "r" : r0, rr = HIDE("v:rr", vs(R.rr));          /* a radius still to find is called r */
    if(q.k === "sl"){
      add("solid", "The circle", `Its radius is ${L_(q.r)}. It has no straight sides, so how can we find its area?`, "", 500);
      add("cut", "Cut it into equal slices", "Every straight edge of a slice is a radius.", "", 1300);
      add("unroll", "Unroll each half", "The blue rim straightens out. All of the rim is 2 × π × the radius, so each half is π × the radius.", "", 2200);
      add("fit", "Fit the halves together", "Nothing is added and nothing is lost: it is still the area of the circle.", "", 2600);
      add("thin", "Thinner slices", "The more slices we cut, the closer the shape gets to a rectangle.", "", 1400);
      add("side", "Measure it", `The long side is half of the rim: ${HIDE("v:long", `π × ${vs(q.r)}`)}. The short side is a radius: ${HIDE("v:short", L_(q.r))}.`, "", 1200);
      add("ans", "The area", `Long side × short side: ${HIDE("v:work", `π × ${vs(q.r)} × ${vs(q.r)}`)} ${eqS()} ${areaT(R.e)}${uS2()}.`, "", 900);
    } else if(q.k === "sq"){
      const p = R.f < 1;
      add("solid", p ? "Part of a circle" : "The circle", p ? `This is ${q.nm} of a circle.` : q.d != null ? `We know its diameter, ${L_(q.d)}.` : `We know its radius, ${L_(q.r)}.`, "", 500);
      if(q.d != null) add("half", "Find the radius", `The radius is half of the diameter: ${vs(q.d)} ÷ 2 = ${r0}${uS()}.`);
      if(p) add("whole", "See the whole circle", `${hid ? "Now use its radius, r." : `Its radius is ${rT}${uS()}.`} Find the area of the whole circle, then take ${q.nm2}.`);
      add("sq", "A square on the radius", `${hid ? "Each side is the radius" : `Each side is ${rT}${uS()}`}, so its area is ${rT} × ${rT} = ${rr}${uS2()}. That is what ${rT}² means.`);
      add("pi", "How many squares fill the circle?", "Pour the circle into squares like that one. It fills 3 of them and a bit more: π of them.", "", 1900);
      if(p){ add("area", "The whole circle", `π × ${rT}² = π × ${rr} ${S.set.ans === "pi" ? `= ${HIDE("v:w", exT({ a:0, b:R.rr }))}` : `≈ ${HIDE("v:w", fx(R.Aw, S.set.dp || 1))}`}${uS2()}`); add("ans", `Take ${q.nm2}`, `${frT(q)} × π × ${rT}² ${eqS()} ${areaT(R.e)}${uS2()}`); }
      else add("ans", "The area", `π × ${rT}² = π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}`);
    } else if(q.k === "bk"){
      const f = R.f < 1, V = vs(q.A);
      add("solid", f ? "The area is given" : "The area is given", `The area of ${f ? "this part of a circle" : "the circle"} is ${V}${uS2()}. How long is its ${q.want === "d" ? "diameter" : "radius"}?`, "", 500);
      if(f) add("whole", "See the whole circle", `The whole circle is ${1 / q.f} times as big: ${V} × ${1 / q.f} = ${HIDE("v:w", vs(q.A / q.f))}${uS2()}.`);
      add("pi", "The circle is π squares", "The area is π lots of the square on the radius.", "", 1900);
      add("sq", "One of the squares", `Divide by π to undo × π: ${f ? HIDE("v:w", vs(q.A / q.f)) : V} ÷ π ≈ ${HIDE("v:rr", fx(q.A / R.f / PI, 2))}.`);
      add(q.want === "d" ? "root" : "ans", "The side of the square", `Radius × radius ≈ ${HIDE("v:rr", fx(q.A / R.f / PI, 2))}, so the radius is its square root: about ${HIDE("v:r", fx(Math.sqrt(q.A / R.f / PI), q.dp))}${uS()}.`);
      if(q.want === "d") add("ans", "Double it", `The diameter is twice the radius: about ${HIDE("v:a", fx(2 * Math.sqrt(q.A / R.f / PI), q.dp))}${uS()}.`);
    } else if(q.k === "cp"){
      const w = q.words, V = i => { const p = R.p[i]; return S.set.ans === "pi" || !p.b ? exT({ a:p.a, b:p.b }) : fx(p.a + p.b * PI, 1); };
      add("solid", "The shape", w.solid, "", 500);
      add("p1", w.t1, `${w.p1} ${R.p[0].t} ${R.p[0].b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p1", V(0))}${uS2()}`);
      add("p2", w.t2, `${w.p2} ${R.p[1].t} ${R.p[1].b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p2", V(1))}${uS2()}`);
      add("ans", R.p[1].sg < 0 ? "Take it away" : "Add them", `${R.t} ${eqS()} ${areaT(R.e)}${uS2()}`);
    } else {
      const nm = q.nms || ["Circle A", "Circle B"], one = i => `${R.n[i] > 1 ? R.n[i] + " × " : ""}π × ${vs(q.rs[i])}²`;
      add("solid", "Two circles", q.say || `Their radii are ${L_(q.rs[0])} and ${L_(q.rs[1])}.`, "", 500);
      add("a1", "Squares on the radii", `Each circle is π lots of the square on its radius.`);
      add("a2", "Compare the squares", `${nm[0]}: ${one(0)} = ${HIDE("v:b0", vs(R.b[0]))}π. ${nm[1]}: ${one(1)} = ${HIDE("v:b1", vs(R.b[1]))}π.`);
      add("ans", q.endT || "Which is more?", HIDE("v:say", q.end || ""));
    }
    ST = L; IDX = {}; L.forEach((s, i) => { IDX[s.id] = i; });
  }
  const tipOf = s => NBQ(HIDE("tip:" + s.id, s.tip));
  /* ---------- the picture ---------- */
  const eqLine = (h, e) => e > .01 ? tx(G.W / 2, G.H - G.u * .75, h, { fs:G.u * 1.22, op:e }) : "";
  /* the last line of working that has begun */
  const nowEq = (V, L) => { let out = ""; L.forEach(([id, h], i) => { const e = V(id), nx = L.slice(i + 1).find(z => IDX[z[0]] != null), on = nx ? 1 - part(V(nx[0]), 0, .4) : 1; if(IDX[id] != null) out += eqLine(h, part(e, .35, 1) * on); }); return out; };
  function rLabel(cx, cy, R, a, h, o){ const x = cx + R * .5 * Math.cos(a * D2), y = cy - R * .5 * Math.sin(a * D2); return tx(x, y + (o && o.dy != null ? o.dy : -G.u * .45), h, Object.assign({ fs:G.u * 1.05, c:"#c2410c" }, o || {})); }
  /* ---------- slices ---------- */
  function slices(V){
    const q = S.q, u = G.u, cu = V("cut"), un = V("unroll"), fi = V("fit"), th = V("thin"), si = V("side"), an = V("ans");
    const wide = G.W > G.H * 1.35, n0 = 12, O = wide ? { C0:[0, 0], SC:[1 + .85 + 1.75, 0] } : { C0:[0, 0], SC:[0, -(1 + .55 + 1.15)] };
    const w0 = wide ? 6.75 : 3.9, h0 = wide ? 3.2 : 4.7, s = Math.min((G.W - u * 3.4) / w0, (G.H - u * 4.4) / h0), sh = un <= 0 && wide ? 1 - ease(part(cu, 0, 1)) * 0 : 1;
    const cx = wide ? (G.W - w0 * s) / 2 + s * 1.08 + u * .4 : G.W / 2, cy = wide ? (G.H - u * 1.4) / 2 : u * 1.4 + s * 1.05;
    const X = x => cx + x * s, Y = y => cy - y * s, P = p => at(X(p[0]), Y(p[1]));
    let h = "";
    const one = (n, al) => {
      if(al <= .01) return ""; const pose = { unr:un, zip:part(fi, 0, .45), ev:part(fi, .45, 1) }, A = arrange(n, pose, O); let g = "", rim = "";
      A.pcs.forEach(pc => { const a = arcPt(pc, pc.a0), b = arcPt(pc, pc.a1), arc = `A${f1(s)} ${f1(s)} 0 0 0 ${P(b)}`; g += `<path d="M${P(pc.P)}L${P(a)}${arc}Z" fill="${pc.tone === "top" ? C.dark : un > 0 || cu >= 1 ? C.light : C.dark}" stroke="#fff" stroke-width="${f1(n > 20 ? 1 : 1.8 * Math.max(.01, part(cu, .5, 1)))}" stroke-linejoin="round"/>`; if(un > 0) rim += `M${P(a)}${arc}`; });
      if(rim) g += `<path d="${rim}" fill="none" stroke="${C.rim}" stroke-width="4" stroke-linecap="round" opacity="${part(un, 0, .25).toFixed(2)}"/>`;
      return `<g opacity="${al.toFixed(2)}">${g}</g>`;
    };
    if(cu <= 0) h += pt(secD(cx, cy, s, 0, 360), { f:C.dark });
    else {
      if(un > 0) h += pt(secD(cx, cy, s, 0, 360), { c:C.ink, sw:2, dash:"6 6", op:.45 * part(un, 0, .4) });
      h += one(n0, th > 0 ? 1 - part(th, .35, 1) : 1) + one(40, part(th, 0, .7));
      if(cu < 1){ for(let k = 0; k < n0; k++){ const p = part(cu, k / n0 * .6, k / n0 * .6 + .25); if(p > 0) h += ln([cx, cy], [cx + s * p * Math.cos(k * 30 * D2), cy - s * p * Math.sin(k * 30 * D2)], { c:"#fff", sw:2 }); } }
    }
    /* the radius: on the circle first, on the end of the new shape last */
    h += ln([cx, cy], [cx + s, cy], { c:C.rad, sw:3.6 }) + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4" fill="#0f172a"/>` + rLabel(cx, cy, s, 0, L_(q.r), { c:un > .3 ? "#c2410c" : "#fff", halo:un > .3 });
    if(si > 0){
      const g = geo(40), x0 = O.SC[0] - g.len / 2 - g.c / 4, yc = O.SC[1], xa = X(x0), xb = X(x0 + PI), yt = Y(yc + .5), yb = Y(yc - .5);
      h += box(xa, yt, xb - xa, yb - yt, { c:"#0f172a", sw:1.8, dash:"7 6", op:.5 * si });
      h += ln([xa, yb], [xa, lerp(yb, yt, si)], { c:C.rad, sw:4 });
      h += dim([xa, yt - u * .7], [lerp(xa, xb, si), yt - u * .7], { c:C.rim, sw:1.8, op:si });
      h += tx((xa + xb) / 2, yt - u * 1.25, HIDE("v:long", `π × ${vs(q.r)}`), { fs:u * 1.15, c:"#1d4ed8", op:si });
      const st = HIDE("v:short", L_(q.r)); h += tx(xa - u * .5, (yt + yb) / 2 + u * .35, st, { fs:u * 1.05, c:"#c2410c", a:"end", op:si });
    }
    h += nowEq(V, [["ans", `Area = ${HIDE("v:work", `π × ${vs(q.r)} × ${vs(q.r)}`)} ${eqS()} ${areaT(S.R.e)}${uS2()}`]]);
    return h;
  }
  /* ---------- a circle, or part of one, and the squares on its radius ---------- */
  /* where the part starts and ends, so its straight edge sits flat */
  const arcOf = q => q.f === .5 ? [0, 180] : q.f === .75 ? [90, 360] : [0, q.f === .25 ? 90 : q.th || 360];
  function squares(V){
    const q = S.q, R = S.R, u = G.u, bk = q.k === "bk", f = R.f, whole = f >= 1, [a0, a1] = whole ? [0, 360] : arcOf(q), card = G.card;
    const pi = V("pi"), sq = V("sq"), wh = whole ? 1 : V("whole"), an = V("ans"), mv = card ? 0 : ease(part(bk ? pi : sq, 0, .55)), foot = card ? u * 1.7 : u * 2.6, gap = u * 2.2;
    const half = !whole && f === .5, qr = !whole && f === .25 || q.th && q.th <= 90;
    const Rm = card ? Math.min((G.W - u * 4) / 2, (G.H - u * 3.6) / 2) : Math.min((G.W - u * 3 - gap) / 4, (G.H - foot - u * 1.7) / 2);
    const rR = card && (half || qr) ? Math.min((G.W - u * 4) / (half ? 2 : 1), G.H - u * 4, u * 9) : Rm;
    const cxC = G.W / 2 - (qr && card ? rR / 2 : 0), cxL = (G.W - 4 * Rm - gap) / 2 + Rm, cx = lerp(cxC, cxL, mv), cy = card ? (half || qr ? (G.H + rR) / 2 : G.H / 2) - u * .3 : Math.max(u * 1.2 + Rm, (G.H - foot) / 2 + u * .3);
    const sx = cxL + Rm + gap, sy = cy - Rm; let h = "";
    /* the rest of the circle, once we look at the whole */
    if(!whole) h += pt(secD(cx, cy, rR, 0, 360), { f:"#f0fdf4", c:C.dark, sw:1.8, dash:"6 5", op:wh * (1 - .55 * part(an, .2, 1)) });
    h += pt(secD(cx, cy, rR, a0, a1), { f:whole ? C.light : C.light, c:C.dark, sw:2.4 });
    /* the lengths we are given */
    const dG = q.d != null && !bk, ha = V("half"), rT = q.d != null ? HIDE("v:r", vs(q.r)) + uS() : bk ? HIDE("v:r", fx(Math.sqrt(q.A / f / PI), q.dp)) + uS() : L_(q.r);
    const big = Object.assign({ fs:u * 1.1 }, card ? {} : {});
    if(dG){ const y = cy, op = half || q.f === .5 ? 1 : 1 - .75 * ha; h += ln([cx - rR, y], [cx + rR, y], { c:"#0f172a", sw:2.6, op });
      if(half) h += dim([cx - rR, cy + u * .75], [cx + rR, cy + u * .75], { c:"#0f172a", sw:1.6 }) + tx(cx, cy + u * 2.05, L_(q.d), big);
      else h += tx(cx - (ha > 0 ? rR * .5 : 0), y + u * 1.25, L_(q.d), Object.assign({ op }, big)); }
    const rSee = dG ? ha : bk ? 1 : 1;
    if(rSee > 0){ const rAsk = bk && !card, up = q.f === .75; h += ln([cx, cy], [cx + rR * rSee, cy], { c:C.rad, sw:3.4 }) + (bk && q.want === "d" && card ? "" : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="#0f172a"/>`);
      if(!(bk && q.want === "d" && card)) h += tx(cx + rR * .5, cy + (up || bk && whole || half && dG || sq <= 0 && whole && !dG ? -u * .5 : u * 1.2) + (half && dG ? 0 : 0), rT, Object.assign({}, big, { c:"#c2410c", op:rSee })); }
    if(bk && q.want === "d" && card){ h += ln([cx - rR, cy], [cx + rR, cy], { c:C.unk, sw:3 }) + tx(cx, cy - u * .5, "?", { fs:u * 1.5 }); }
    if(bk){ h += tx(cx - (whole ? 0 : 0), whole ? cy - rR * (card && q.want === "d" ? .5 : .42) : cy - rR * .42, `${vs(q.A)}${uS2()}`, { fs:u * 1.05, c:C.ink, op:1 - .0 * pi }); }
    if(!whole && q.th && ![90, 180, 270].includes(q.th)){ const ar = rR * .24, m = q.th > 125 ? (90 + q.th) / 2 : q.th / 2; h += pt(arcD(cx, cy, ar, a0, a1), { c:"#0f172a", sw:1.8 }) + tx(cx + (ar + u * 1.1) * Math.cos(m * D2), cy - (ar + u * 1.1) * Math.sin(m * D2) + u * .35, q.th + "°", { fs:u }); }
    if(!whole && (q.f === .25 || q.f === .75)){ const s = u * .55, k = q.f === .25 ? 1 : 1; h += pt(`M${at(cx + s, cy)}V${f1(cy - s)}H${f1(cx)}`, { c:"#0f172a", sw:1.6 }); }
    /* one square on the radius */
    if(sq > 0 && !bk){ const s = rR * sq; h += box(cx, cy - s, s, s, { f:"rgba(234,88,12,.16)", c:C.sq, sw:2.6 }); const lp = !whole && q.th ? { 30:[.5, .66], 40:[.3, .7], 45:[.3, .72], 60:[.62, .5] }[q.th] || [.5, .5] : [.5, .5]; h += tx(cx + rR * lp[0], cy - rR * lp[1] + u * .35, HIDE("v:rr", vs(R.rr)), { fs:u * 1.2, c:"#9a3412", op:part(sq, .6, 1) }); }
    /* the circle poured into squares of that size */
    if(pi > 0){
      const e = part(pi, 0, .35), fill = PI * ease(part(pi, .3, 1)), cell = [[0, 1], [1, 1], [0, 0], [1, 0]], show = !whole && an > 0 ? lerp(1, f, ease(an)) : 1;
      cell.forEach(([a, b], i) => { const x = sx + a * Rm, y = sy + b * Rm, k = clamp(fill * show - i, 0, 1); if(k > 0) h += box(x, y + Rm * (1 - k), Rm, Rm * k, { f:C.light }); if(show < 1){ const k0 = clamp(fill - i, 0, 1); if(k0 > k) h += box(x, y + Rm * (1 - k0), Rm, Rm * (k0 - k), { f:"#f0fdf4" }); } h += box(x, y, Rm, Rm, { c:C.sq, sw:2.2, op:e }); });
      if(!bk || sq > 0) cell.forEach(([a, b], i) => { if(i < 3 || !bk) h += i < 3 ? tx(sx + (a + .5) * Rm, sy + (b + .5) * Rm + u * .35, bk ? HIDE("v:rr", fx(q.A / f / PI, 2)) : HIDE("v:rr", vs(R.rr)), { fs:u * 1.05, c:"#9a3412", op:e * (bk ? sq : 1), halo:false }) : ""; });
      if(bk){ const rt = V(q.want === "d" ? "root" : "ans"); if(rt > 0) h += ln([sx, sy + 2 * Rm], [sx + Rm * rt, sy + 2 * Rm], { c:C.rad, sw:4.4 }); }
    }
    const rr = HIDE("v:rr", vs(R.rr)), rN0 = q.d != null ? HIDE("v:r", vs(q.r)) : vs(q.r), rN = rN0 === "?" ? "r" : rN0;
    if(!bk) h += nowEq(V, [["half", `radius = ${vs(q.d || 0)} ÷ 2 = ${rN0}${uS()}`], ["sq", `${rN}² = ${rN} × ${rN} = ${rr}`], ["area", `π × ${rr} ${S.set.ans === "pi" ? `= ${HIDE("v:w", exT({ a:0, b:R.rr }))}` : `≈ ${HIDE("v:w", fx(R.Aw, S.set.dp || 1))}`}${uS2()}`], ["ans", whole ? `Area = π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}` : `Area = ${frT(q)} × π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}`]]);
    else { const w = f < 1 ? HIDE("v:w", vs(q.A / f)) : vs(q.A), r2 = HIDE("v:rr", fx(q.A / f / PI, 2)), r1 = HIDE("v:r", fx(Math.sqrt(q.A / f / PI), q.dp)); h += nowEq(V, [["whole", `${vs(q.A)} × ${1 / f} = ${w}`], ["pi", `${w} = π × r²`], ["sq", `r² = ${w} ÷ π ≈ ${r2}`], [q.want === "d" ? "root" : "ans", `r × r ≈ ${r2}, so r ≈ ${r1}${uS()}`]].concat(q.want === "d" ? [["ans", `d = 2 × ${r1} ≈ ${HIDE("v:a", fx(2 * Math.sqrt(q.A / f / PI), q.dp))}${uS()}`]] : [])); }
    return h;
  }
  /* ---------- shapes made with circles ---------- */
  function composite(V){
    const q = S.q, R = S.R, u = G.u, card = G.card, p1 = V("p1"), p2 = V("p2"), an = V("ans"), foot = card ? u * .4 : u * 2.3, neg = R.p[1].sg < 0;
    const wU = { ring:2 * q.R, sqc:q.s, win:q.w, corner:q.s }[q.c], hU = { ring:2 * q.R, sqc:q.s, win:q.h + q.r, corner:q.s }[q.c];
    const s = Math.min((G.W - u * 8) / wU, (G.H - foot - u * 3.8) / hU), W = wU * s, H = hU * s, x0 = (G.W - W) / 2, y0 = (G.H - foot - H) / 2 + u * (q.c === "ring" ? 0 : -.3); let h = "";
    const lit = (e, on) => on ? 1 : 1, big = { fs:u * 1.08 };
    const F1 = "#bfdbfe", F2 = "#fde68a", done = an;
    if(q.c === "ring"){ const cx = x0 + W / 2, cy = y0 + H / 2, a = q.R * s, b = q.r * s;
      const inn = p1 > 0 ? 1 - part(p2, .5, 1) : 0;
      h += pt(secD(cx, cy, a, 0, 360), { f:C.light, c:C.dark, sw:2.4 }) + pt(secD(cx, cy, b, 0, 360), { f:"#fff", c:C.dark, sw:2.2 }) + (inn > 0 ? pt(secD(cx, cy, b - 1, 0, 360), { f:C.light, op:inn * part(p1, 0, .6) }) : "") + pt(secD(cx, cy, b, 0, 360), { c:p2 > 0 ? "#dc2626" : C.dark, sw:p2 > 0 ? 2.8 : 2.2, dash:p2 > 0 ? "6 5" : null });
      if(q.dim === "d"){ h += dim([cx - a, y0 - u * .6], [cx + a, y0 - u * .6], { c:"#0f172a", sw:1.6 }) + tx(cx, y0 - u * 1, L_(2 * q.R), big) + dim([cx - b, cy], [cx + b, cy], { c:"#0f172a", sw:1.6 }) + tx(cx, cy - u * .5, L_(2 * q.r), big); }
      else { const A = 38, B = -90; h += ln([cx, cy], [cx + a * Math.cos(A * D2), cy - a * Math.sin(A * D2)], { c:C.rad, sw:3 }) + ln([cx, cy], [cx, cy + b], { c:C.rad, sw:3 }) + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="#0f172a"/>`; h += tx(cx + (a + u * .5) * Math.cos(A * D2) , cy - (a + u * .5) * Math.sin(A * D2), L_(q.R), Object.assign({ a:"start" }, big, { c:"#c2410c" })) + tx(cx + u * .4, cy + b * .6, L_(q.r), Object.assign({ a:"start" }, big, { c:"#c2410c" })); }
    } else if(q.c === "sqc" || q.c === "corner"){ const cr = q.c === "corner", r = q.r * s, cx = cr ? x0 : x0 + W / 2, cy = cr ? y0 + H : y0 + H / 2, D = cr ? secD(cx, cy, r, 0, 90) : secD(cx, cy, r, 0, 360);
      const inn = p1 > 0 ? part(p1, 0, .6) * (1 - part(p2, .5, 1)) : 0;
      h += box(x0, y0, W, H, { f:C.light, c:C.dark, sw:2.4 }) + pt(D, { f:"#fff", c:C.dark, sw:2.2 }) + (inn > 0 ? pt(D, { f:C.light, op:inn }) : "") + pt(D, { c:p2 > 0 ? "#dc2626" : C.dark, sw:p2 > 0 ? 2.8 : 2.2, dash:p2 > 0 ? "6 5" : null });
      h += dim([x0, y0 + H + u * .6], [x0 + W, y0 + H + u * .6], { c:"#0f172a", sw:1.6 }) + tx(x0 + W / 2, y0 + H + u * 1.75, L_(q.s), big);
      if(cr || q.showR) h += ln([cx, cy], [cx + r * (cr ? .7071 : 1), cy - r * (cr ? .7071 : 0)], { c:C.rad, sw:3 }) + (cr ? tx(cx + r * .28, cy - r * .5, L_(q.r), Object.assign({}, big, { c:"#c2410c" })) : tx(cx + r * .5, cy - u * .5, L_(q.r), Object.assign({}, big, { c:"#c2410c" })));
    } else { const r = q.r * s, hh = q.h * s, cx = x0 + W / 2, y1 = y0 + r, a1 = p1 > 0 ? 1 : 0;
      h += box(x0, y1, W, hh, { f:p1 > 0 ? F1 : C.light }) + pt(secD(cx, y1, r, 0, 180), { f:p2 > 0 ? F2 : C.light }) + pt(`M${at(x0, y1)}V${f1(y1 + hh)}H${f1(x0 + W)}V${f1(y1)}A${f1(r)} ${f1(r)} 0 0 0 ${at(cx, y1 - r)}A${f1(r)} ${f1(r)} 0 0 0 ${at(x0, y1)}`, { c:C.dark, sw:2.6 }) + ln([x0, y1], [x0 + W, y1], { c:"#0f172a", sw:1.6, dash:"5 5", op:p1 > 0 ? 1 : .35 });
      h += dim([x0, y1 + hh + u * .6], [x0 + W, y1 + hh + u * .6], { c:"#0f172a", sw:1.6 }) + tx(cx, y1 + hh + u * 1.75, L_(q.w), big) + dim([x0 + W + u * .7, y1], [x0 + W + u * .7, y1 + hh], { c:"#0f172a", sw:1.6 }) + tx(x0 + W + u * 1.25, y1 + hh / 2 + u * .35, L_(q.h), Object.assign({ a:"start" }, big));
      if(p2 > 0) h += ln([cx, y1], [cx, y1 - r], { c:C.rad, sw:3, op:p2 }) + tx(cx + u * .4, y1 - r * .45, HIDE("v:r", vs(q.r)) + uS(), Object.assign({ a:"start", op:p2 }, big, { c:"#c2410c" }));
    }
    const V0 = i => { const p = R.p[i]; return `${p.t} ${p.b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p" + (i + 1), S.set.ans === "pi" || !p.b ? exT(p) : fx(p.a + p.b * PI, 1))}`; };
    return h + nowEq(V, [["p1", V0(0)], ["p2", V0(1)], ["ans", `${R.t} ${eqS()} ${areaT(R.e)}${uS2()}`]]);
  }
  /* ---------- two circles, or one against several ---------- */
  function twoC(V){
    const q = S.q, R = S.R, u = G.u, card = G.card, a1 = V("a1"), a2 = V("a2"), an = V("ans"), foot = card ? u * 1.8 : u * 4, N = R.n, gap = u * 2.6, nm = q.nms || ["A", "B"];
    /* several small ones sit in a row, or two rows */
    const cols = N.map(n => n <= 2 ? n : 2), rows = N.map((n, i) => Math.ceil(n / cols[i])), wU = q.rs.map((r, i) => cols[i] * 2 * r + (cols[i] - 1) * r * .15), hU = q.rs.map((r, i) => rows[i] * 2 * r + (rows[i] - 1) * r * .15);
    const s = Math.min((G.W - gap - u * 3) / (wU[0] + wU[1]), (G.H - foot - u * 1.2) / Math.max(...hU)), tot = (wU[0] + wU[1]) * s + gap; let x = (G.W - tot) / 2, h = ""; const base = u * .8 + Math.max(...hU) * s;
    q.rs.forEach((r, i) => {
      const rr = r * s, st = r * 2.15 * s, w = wU[i] * s;
      for(let k = 0; k < N[i]; k++){ const cx = x + rr + (k % cols[i]) * st, cy = base - rr - Math.floor(k / cols[i]) * st;
        h += pt(secD(cx, cy, rr, 0, 360), { f:i ? "#bfdbfe" : C.light, c:i ? "#1d4ed8" : C.dark, sw:2.2 });
        if(a1 > 0) h += box(cx, cy - rr * a1, rr * a1, rr * a1, { f:"rgba(234,88,12,.16)", c:C.sq, sw:2.2 });
        if(i && q.m && an > 0) for(let g = 1; g < q.m; g++) h += ln([cx + rr * g / q.m, cy], [cx + rr * g / q.m, cy - rr], { c:C.sq, sw:1.8, op:an }) + ln([cx, cy - rr * g / q.m], [cx + rr, cy - rr * g / q.m], { c:C.sq, sw:1.8, op:an });
        if(q.giv === "d") h += ln([cx - rr, cy], [cx + rr, cy], { c:"#0f172a", sw:2.2, op:1 - .7 * a1 }) + (k === 0 ? tx(cx - (a1 > 0 ? rr * .5 : 0), cy + u * 1.15, L_(2 * r), { fs:u, op:1 - a1 }) : "");
        if(q.giv !== "d" || a1 > 0) h += ln([cx, cy], [cx + rr, cy], { c:C.rad, sw:3, op:q.giv === "d" ? a1 : 1 }) + (k === 0 ? tx(cx + rr * .5, cy + u * 1.15, L_(r), { fs:u, c:"#c2410c", op:q.giv === "d" ? a1 : 1 }) : "");
      }
      h += tx(x + w / 2, base + u * 1.5, nm[i], { fs:u * .95, ui:true, c:C.mut });
      if(a2 > 0) h += tx(x + w / 2, base + u * 2.9, `${N[i] > 1 ? N[i] + " × " : ""}π × ${vs(r)}² = ${HIDE("v:b" + i, vs(R.b[i]))}π`, { fs:u * (G.W < 380 ? .86 : 1), op:a2 });
      x += w + gap;
    });
    return h;
  }
  const DRAW = { sl:slices, sq:squares, bk:squares, cp:composite, tw:twoC };
  const scene = () => { try{ return DRAW[S.q.k](stepAmt(API)); } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); return ""; } };
  const API = { S, G, get ST(){ return ST; }, get IDX(){ return IDX; }, derive, buildSteps, tipOf, scene, layoutBoard:() => boardSize(G), preDraw(){}, renderOverlay(){}, renderBoard:() => putBoard(API, scene()), handTick:() => false, reset(){ G.last = ""; }, geo, arrange, frT };
  return API;
})(HOOK);
