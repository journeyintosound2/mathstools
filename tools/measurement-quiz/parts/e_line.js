/* =====================================================================
   ENG.uc — THE MODEL OF THE UNIT CONVERSION QUIZ: the teaching tool's
   double number line. The bigger unit runs along the top, the smaller
   along the bottom, and every value is the same jump from what we know
   (1 km, 1000 m). (The units, the exact arithmetic and the zoom are the
   tool's: FAMILIES, round9, mulK, fmt, dp, maxFor, tickStepFor.)
   ln  one conversion. blank: "bottom" (to a smaller unit) or "top"
   pl  the student puts an amount on the line by clicking a mark
   cm  two amounts in different units, on one line
   mx  two units together, like 3 m 25 cm
   ar  units of area: a square 1 m by 1 m is 100 cm by 100 cm, then the
       same line with m² and cm²
   Very small or very big amounts start from a tenth, a hundredth … of
   what we know (1 m, 1000 mm → 0.01 m, 10 mm), so the jump still fits.
   ===================================================================== */
ENG.uc = (function(HOOK){
  "use strict";
  const { f1, at, lerp, ease, part, txW, tx, ln, pt, box, dim } = DR;
  const HIDE = (k, s) => HOOK.hide(k, s);
  /*@UC_NUM@*/
  const C = { ink:"#0f172a", soft:"#94a3b8", anc:"#2563eb", jump:"#ea580c", link:"#15803d", unit:"#7c3aed", unk:"#db2777", mark:"#db2777" };
  const S = { q:null, R:null, set:{}, step:0, pr:1, tw:null, live:null }, G = { W:480, H:360, u:16, last:"" };
  let ST = [], IDX = {};
  const UN = {}; Object.values(FAMILIES).forEach(f => f.units.forEach(u => { UN[u.sym] = u; }));
  const nm = s => (UN[s] ? UN[s].name : { "m²":"square metres", "cm²":"square centimetres", "mm²":"square millimetres", ha:"hectares", "km²":"square kilometres" }[s] || s);
  const p10 = x => Math.pow(10, Math.floor(Math.log10(x) + 1e-9));
  function derive(q){
    const K = q.K, R = { K, u:"" };
    if(q.k === "cm"){ R.v = [q.a, round9(q.b / K)]; R.p = 1; R.max = maxFor(Math.max(R.v[0], R.v[1])); return R; }
    R.top = q.top; R.bot = round9(mulBig(q.top, K));
    R.p = q.top >= .25 && q.top <= 12 ? 1 : p10(q.top);
    R.j = round9(q.top / R.p); R.pK = round9(mulBig(R.p, K)); R.max = q.k === "pl" ? q.n : maxFor(R.j) * R.p;
    return R;
  }
  /* exact: a decimal times a power of ten */
  function mulBig(x, k){ return round9(x * k); }
  function buildSteps(){
    const q = S.q, R = S.R, A = q.A, B = q.B, K = q.K, L = [{ id:"none", t:"", tip:"" }], add = (id, t, tip, dur, live) => L.push({ id, t, tip, w:"", dur:dur || 1000, live:!!live });
    const kT = HIDE("v:K", fmt(K)), up = q.blank === "top", an = q.top == null ? "" : up ? fmt(q.top) : fmt(R.bot), giv = q.top == null ? "" : up ? fmt(R.bot) : fmt(q.top), gu = up ? B : A, au = up ? A : B, op = up ? "÷" : "×";
    if(q.k === "ar"){
      add("solid", `1 ${A}`, `This square is 1 ${q.a1} long and 1 ${q.a1} wide, so its area is 1 ${A}.`, 500);
      add("edge", `Measure it in ${nm(q.b1)}`, `1 ${q.a1} is ${fmt(q.K1)} ${q.b1}, so each side is ${fmt(q.K1)} ${q.b1}.`);
      add("fill", "Fill it with small squares", `${fmt(q.K1)} rows, with ${fmt(q.K1)} small squares in each: ${fmt(q.K1)} × ${fmt(q.K1)} = ${kT} ${B}.${q.K1 > 10 ? ` (Each box drawn here is ${fmt(q.K1 / 10)} ${q.b1} by ${fmt(q.K1 / 10)} ${q.b1}.)` : ""}`, 1500);
    }
    if(q.k === "cm"){
      const f = R.v[0] > R.v[1];
      add("solid", "Start from what we know", `1 ${A} is ${kT} ${B}. Everything on the line is this pair, scaled by the same number.`, 500);
      add("one", "Put the first amount on", `${fmt(q.a)} ${A} is ${fmt(q.a)} jumps of 1 ${A}.`);
      add("ans", "Now the second", `${fmt(q.b)} ${B} ÷ ${kT} = ${HIDE("v:b", fmt(R.v[1]))} ${A}. ${HIDE("v:say", Math.abs(R.v[0] - R.v[1]) < 1e-9 ? "They land on the same place: they are equal." : `So ${f ? `${fmt(q.a)} ${A}` : `${fmt(q.b)} ${B}`} is more.`)}`);
    } else if(q.k === "mx"){
      const w = Math.floor(q.top + 1e-9), ex = round9(q.top - w), exB = round9(ex * K);
      add("solid", "Start from what we know", `1 ${A} is ${kT} ${B}.`, 500);
      add("one", `The ${nm(A)}`, `${w} ${A} is ${w} × ${kT} = ${HIDE("v:w", fmt(w * K))} ${B}.`);
      add("two", `Then ${fmt(exB)} ${B} more`, `${fmt(exB)} ${B} is ${HIDE("v:ex", fmt(ex))} of a ${nm(A).replace(/s$/, "")}. It is only a small part of the next jump.`);
      add("ans", "Read the line", `${w} ${A} ${fmt(exB)} ${B} = ${HIDE("v:ans", q.want === "A" ? `${fmt(q.top)} ${A}` : `${fmt(R.bot)} ${B}`)}`, 700);
    } else if(q.k === "pl"){
      add("solid", "Two scales, one line", `1 ${A} and ${fmt(K)} ${B} are the same place.`, 400);
      add("place", "Your turn", HIDE("v:pl", `${giv} ${gu} goes at ${an} ${au}.`), 400, true);
      add("ans", "Check it with a jump", `From 1 ${A} to ${fmt(q.top)} ${A} is × ${fmt(q.top)}. The same jump along the bottom: ${fmt(K)} × ${fmt(q.top)} = ${fmt(R.bot)} ${B}.`);
    } else {
      add(q.k === "ar" ? "line" : "solid", "Start from what we know", `1 ${A} is ${kT} ${B}. Every value on the line is this pair, scaled by the same number.`, q.k === "ar" ? 900 : 500);
      if(R.p !== 1) add("scale", R.p < 1 ? "Zoom in" : "Zoom out", `${R.p < 1 ? "Take a smaller piece of both" : "Take more of both"}: ${fmt(R.p)} ${A} is ${HIDE("v:pK", fmt(R.pK))} ${B}.`, 1500);
      add("put", `Put ${giv} ${gu} on the line`, up ? `It goes on the bottom line. How many ${nm(A)} is that?` : `It goes on the top line. How many ${nm(B)} is that?`, 1100);
      if(!up){
        add("jump", "The jump", `From ${fmt(R.p)} to ${fmt(q.top)} is × ${fmt(R.j)}. Make the same jump along the bottom line.`);
        add("ans", "The same jump", `${HIDE("v:pK", fmt(R.pK))} × ${fmt(R.j)} = ${HIDE("v:ans", an)} ${au}`);
        add("link", "Straight down", `Or go straight from one line to the other: every ${A} is ${kT} ${B}, so × ${kT}. ${giv} × ${kT} = ${HIDE("v:ans", an)}.`);
      } else {
        add("link", "Straight up", `Going down the page is × ${kT}. Going up undoes it: ÷ ${kT}. ${cap(nm(A))} are bigger, so there are fewer of them.`);
        add("ans", "Divide", `${giv} ÷ ${kT} = ${HIDE("v:ans", an)} ${au}`);
        add("jump", "Check with a jump", `From ${HIDE("v:pK", fmt(R.pK))} to ${giv} is × ${HIDE("v:j", fmt(R.j))}, and the same jump along the top line is ${HIDE("v:j", `${fmt(R.p)} × ${fmt(R.j)} = ${an}`)}.`);
      }
    }
    ST = L; IDX = {}; L.forEach((s, i) => { IDX[s.id] = i; });
  }
  const tipOf = s => NBQ(HIDE("tip:" + s.id, s.tip));
  /* ---------- the line ---------- */
  function geom(max){ const u = G.u, l = u * (Math.max(txW(S.q.A, 1.15, true), txW(S.q.B, 1.15, true)) + 1.6), r = G.W - u * 1.1, y = G.H * (S.q.k === "ar" ? .5 : .5); return { l, r, y, X:v => l + v / max * (r - l), max }; }
  /* a value on the top line and the one under it. o: c, box ("top" or "bot": still to find), op, fs, t, b (their words) */
  function pair(M, v, o){
    const u = G.u, x = M.X(v), fs = (o.fs || 1.2) * u; let h = ln([x, M.y - u * .95], [x, M.y + u * .95], { c:o.c, sw:4.4, op:o.op });
    const put = (t, y, ask) => { if(t == null) return ""; const a = String(t), w = Math.max(u * 2.5, txW(a, fs) + u * .9), xx = clamp(x, w / 2 + 2, G.W - w / 2 - 2); return (ask ? pt(`M${at(xx - w / 2 + 6, y - fs * .98)}h${f1(w - 12)}q6 0 6 6v${f1(fs * 1.34 - 12)}q0 6 -6 6h${f1(-(w - 12))}q-6 0 -6 -6v${f1(-(fs * 1.34 - 12))}q0 -6 6 -6Z`, { f:"#fdf2f8", c:C.unk, sw:1.8, dash:"5 4", op:o.op }) : "") + tx(xx, y, a, { fs, c:o.tc || o.c, op:o.op, b:800 }); };
    return h + put(o.t, M.y - u * 1.55, o.box === "top") + put(o.b, M.y + u * 2.35, o.box === "bot");
  }
  function base(M, o){
    const u = G.u, q = S.q; let h = "";
    /* hop marks: one for every jump of what we know, and finer ones where the amount lands between two of them */
    const st = o.step; for(let v = st; v <= M.max + 1e-9; v = round9(v + st)){ const x = M.X(v); if(x > M.r + .5) break; h += ln([x, M.y - u * .5], [x, M.y + u * .5], { c:"#94a3b8", sw:1.8, op:o.hop == null ? 1 : o.hop }); }
    if(o.fine) for(let i = 1; i * o.fine <= M.max + 1e-9; i++){ const v = i * o.fine; if(o.from != null && (v < o.from - 1e-9 || v > o.from + st + 1e-9)) continue; const fh = u * (o.big ? .5 : .28); h += ln([M.X(v), M.y - fh], [M.X(v), M.y + fh], { c:o.big ? "#64748b" : "#94a3b8", sw:o.big ? 2 : 1.4, op:o.fop == null ? 1 : o.fop }); }
    h += ln([M.l, M.y - u], [M.l, M.y + u], { sw:4 }) + ln([M.l, M.y], [M.r, M.y], { sw:4 });
    h += tx(u * .5, M.y - u * 1.45, q.A, { fs:u * 1.15, ui:true, a:"start", c:C.unit }) + tx(u * .5, M.y + u * 2.25, q.B, { fs:u * 1.15, ui:true, a:"start", c:C.unit });
    h += tx(M.l, M.y - u * 1.55, "0", { fs:u * 1.1, op:o.zero == null ? 1 : o.zero }) + tx(M.l, M.y + u * 2.35, "0", { fs:u * 1.1, op:o.zero == null ? 1 : o.zero });
    return h;
  }
  /* a jump along one of the lines: dir 1 above the top values, −1 under the bottom ones */
  function hop(M, v1, v2, dir, words, e){
    if(e <= .01) return ""; const u = G.u, x1 = M.X(v1), x2 = M.X(v2), y = dir > 0 ? M.y - u * 3 : M.y + u * 3.1, hh = Math.min(u * 3, Math.max(u * 1.4, Math.abs(x2 - x1) * .2)), xe = lerp(x1, x2, e), xm = (x1 + xe) / 2, cy = y - dir * hh * 1.5;
    const vx = xe - xm, vy = y - cy, m = Math.hypot(vx, vy) || 1, a = Math.atan2(vy, vx), L = u * .7;
    let h = pt(`M${at(x1, y)}Q${at(xm, cy)} ${at(xe, y)}`, { c:C.jump, sw:2.8 }) + pt(`M${at(xe, y)}L${at(xe - L * Math.cos(a - .42), y - L * Math.sin(a - .42))}L${at(xe - L * Math.cos(a + .42), y - L * Math.sin(a + .42))}Z`, { f:C.jump });
    return h + tx((x1 + x2) / 2, y - dir * hh * .75 + (dir > 0 ? -u * .5 : u * 1.15), words, { fs:u * 1.05, ui:true, c:"#c2410c", op:part(e, .5, 1) });
  }
  /* straight from one line to the other */
  function link(M, v, words, down, e){
    if(e <= .01) return ""; const u = G.u, x = M.X(v), y1 = M.y + (down ? -1 : 1) * u * 1.02, y2 = -(y1 - M.y) + M.y, b = u * 2.1, o = u * .75, sg = x + b + txW(words, 1.05, true) * u > G.W - 4 ? -1 : 1, d = down ? 1 : -1;
    return `<g opacity="${e.toFixed(2)}">` + pt(`M${at(x + sg * o, y1)}C${at(x + sg * b, y1 + d * u * .5)} ${at(x + sg * b, y2 - d * u * .5)} ${at(x + sg * o, y2)}`, { c:C.link, sw:2.6 }) + pt(`M${at(x + sg * o * .7, y2 + d * u * .1)}l${f1(sg * u * .75)} ${f1(-d * u * .62)}l${f1(-sg * u * .82)} ${f1(-d * u * .1)}Z`, { f:C.link }) + tx(x + sg * (b * .95), M.y + (down ? -u * .6 : u * 1.3), words, { fs:u * 1.05, ui:true, c:"#166534", a:sg > 0 ? "start" : "end" }) + "</g>";
  }
  const eqT = (h, e) => tx(G.W / 2, G.H - G.u * .8, h, { fs:G.u * 1.2, op:e });
  const fineOf = (v, st) => { const fr = round9(v / st - Math.floor(v / st + 1e-9)); if(fr < 1e-9) return null; for(const c of [2, 4, 5, 10, 20]) if(Math.abs(fr * c - Math.round(fr * c)) < 1e-6) return st / c; return st / 10; };
  function conv(V){
    const q = S.q, R = S.R, u = G.u, A = q.A, B = q.B, up = q.blank === "top", ar = q.k === "ar", so = ar ? V("line") : 1, z = R.p === 1 ? 1 : ease(V("scale")), put = V("put"), jump = V("jump"), an = V("ans"), li = V("link"); let h = "";
    if(ar && so < 1) h += `<g opacity="${(1 - so).toFixed(2)}">${bigSquare(V)}</g>`; if(so <= .01) return h;
    /* from what we know (1 on the top line) to the size that shows this amount */
    const m0 = 1.35, m1 = R.max, e1 = R.p === 1 ? put : z, max = m0 * Math.pow(m1 / m0, ease(clamp(e1, 0, 1))), M = geom(max), st = R.p * tickStepFor(max / R.p), stp = R.p === 1 ? tickStepFor(max) : z > .5 ? R.p : 1;
    const fine = put > 0 ? fineOf(q.top, stp) : null, px = (M.r - M.l) / max, K = HIDE("v:K", fmt(q.K)), pK = HIDE("v:pK", fmt(R.pK));
    let g = base(M, { step:max / stp > 30 ? stp * Math.ceil(max / stp / 14) : stp, fine:fine && fine * px >= 9 ? fine : null, from:Math.floor(q.top / stp + 1e-9) * stp, fop:put });
    if(R.p === 1) g += pair(M, 1, { c:C.anc, t:"1", b:K, op:1 });
    else { if(z < 1) g += pair(M, 1, { c:C.anc, t:"1", b:K, op:R.p < 1 ? clamp(1 - z * 1.6, 0, 1) : clamp(1 - z * 2.2, 0, 1) }); g += pair(M, R.p, { c:C.anc, t:fmt(R.p), b:pK, op:part(z, .45, 1) }); }
    if(put > 0){ const aT = HIDE("v:ans", up ? fmt(q.top) : fmt(R.bot)), known = aT !== "?" && (an > .5); g += pair(M, q.top, { c:C.ink, t:up ? known ? aT : "?" : fmt(q.top), b:up ? fmt(R.bot) : known ? aT : "?", box:known ? null : up ? "top" : "bot", op:part(put, .4, 1) }); }
    if(!up){ g += hop(M, R.p, q.top, 1, `× ${fmt(R.j)}`, jump) + hop(M, R.p, q.top, -1, `× ${fmt(R.j)}`, part(jump, .5, 1)) + link(M, q.top, `× ${K}`, true, li); }
    else { const j = HIDE("v:j", fmt(R.j)); g += link(M, q.top, `÷ ${K}`, false, li * (1 - .85 * jump)) + hop(M, R.p, q.top, -1, `× ${j}`, part(jump, 0, .6)) + hop(M, R.p, q.top, 1, `× ${j}`, part(jump, .4, 1)); }
    const a1 = HIDE("v:ans", up ? fmt(q.top) : fmt(R.bot));
    if(an > 0) g += eqT(up ? `${fmt(R.bot)} ÷ ${K} = ${a1} ${A}` : li > .5 ? `${fmt(q.top)} × ${K} = ${a1} ${B}` : `${pK} × ${fmt(R.j)} = ${a1} ${B}`, an);
    return h + (so < 1 ? `<g opacity="${so.toFixed(2)}">${g}</g>` : g);
  }
  function compare(V){
    const q = S.q, R = S.R, one = V("one"), an = V("ans"), max = 1.35 * Math.pow(R.max / 1.35, ease(one)), M = geom(max), same = Math.abs(R.v[0] - R.v[1]) < 1e-9, stp = tickStepFor(max), fine = fineOf(R.v[0], stp) || fineOf(R.v[1], stp);
    let g = base(M, { step:stp, fine:one > .9 && fine && fine * (M.r - M.l) / max >= 9 ? fine : null, fop:one }) + pair(M, 1, { c:C.anc, t:Math.abs(R.v[0] - 1) < .3 || Math.abs(R.v[1] - 1) < .3 && an > 0 ? null : "1", b:HIDE("v:K", fmt(q.K)), op:1 });
    if(one > 0) g += pair(M, R.v[0], { c:C.ink, t:fmt(q.a), op:part(one, .4, 1) });
    if(an > 0) g += pair(M, R.v[1], { c:C.unk, b:fmt(q.b), op:an });
    if(an > 0) g += eqT(`${fmt(q.b)} ÷ ${fmt(q.K)} = ${HIDE("v:b", fmt(R.v[1]))} ${q.A}`, an);
    return g;
  }
  function mixed(V){
    const q = S.q, R = S.R, K = q.K, w = Math.floor(q.top + 1e-9), ex = round9(q.top - w), one = V("one"), two = V("two"), an = V("ans"), max = 1.35 * Math.pow(maxFor(w + 1) / 1.35, ease(one)), M = geom(max), u = G.u;
    let g = base(M, { step:tickStepFor(max), fine:two > 0 && .1 * (M.r - M.l) / max >= 7 ? .1 : null, from:w, fop:two }) + pair(M, 1, { c:C.anc, t:"1", b:w === 1 && one > .5 ? null : HIDE("v:K", fmt(K)), op:1 });
    if(one > 0) g += pair(M, w, { c:C.ink, t:w === 1 ? null : fmt(w), b:HIDE("v:w", fmt(w * K)), op:part(one, .4, 1) * (1 - part(an, 0, .5)) }) + (an > 0 ? ln([M.X(w), M.y - u * .6], [M.X(w), M.y + u * .6], { c:"#94a3b8", sw:2.4 }) : "");
    if(two > 0){ const x1 = M.X(w), x2 = M.X(w + ex * two); g += ln([x1, M.y], [x2, M.y], { c:C.jump, sw:6 }) + ln([M.X(q.top), M.y - u], [M.X(q.top), M.y + u], { c:C.unk, sw:4, op:part(two, .7, 1) }); g += tx((x1 + M.X(q.top)) / 2, M.y + u * 3.8, `+ ${fmt(round9(ex * K))} ${q.B}`, { fs:u, ui:true, c:"#c2410c", op:part(two, .3, 1) }); }
    if(an > 0) g += pair(M, q.top, { c:C.unk, tc:C.ink, t:HIDE("v:ans", fmt(q.top)), b:HIDE("v:ans", fmt(R.bot)), op:part(an, .4, 1) });
    if(an > 0) g += eqT(`${w} ${q.A} ${fmt(round9(ex * K))} ${q.B} = ${HIDE("v:ans", q.want === "A" ? `${fmt(q.top)} ${q.A}` : `${fmt(R.bot)} ${q.B}`)}`, an);
    return g;
  }
  /* ---------- put it on the line ---------- */
  const liveAt = () => S.live && S.live.at != null ? S.live.at : null;
  function placing(V){
    const q = S.q, R = S.R, u = G.u, M = geom(q.n), an = V("ans"), up = q.blank === "top", i = liveAt(), v = i == null ? null : round9(i * q.sub), done = HIDE("v:pl", "ok") !== "?";
    let g = base(M, { step:1, fine:q.sub < 1 ? q.sub : null, big:true });
    /* the whole numbers of the unit we are changing to are on the line; the other line only has what we know */
    for(let k = 1; k < q.n + (G.W > 420 ? 1 : 0); k++){ if(k * (M.r - M.l) / q.n > M.r - M.l + 1) break; g += pair(M, k, { c:k === 1 ? C.anc : "#64748b", t:q.lab === "one" && k > 1 ? null : String(k), b:k === 1 ? fmt(q.K) : null, fs:1.1, op:1 }); }
    if(v != null && !(done && Math.abs(v - q.top) < 1e-9)){ const x = M.X(v); g += flag(x, M, done ? "#dc2626" : C.mark, done ? "" : up ? `${fmt(R.bot)} ${q.B}` : `${fmt(q.top)} ${q.A}`, up); }
    if(done && an <= 0 || an > 0) g += flag(M.X(q.top), M, C.link, up ? `${fmt(R.bot)} ${q.B}` : `${fmt(q.top)} ${q.A}`, up);
    if(an > 0) g += hop(M, 1, q.top, 1, `× ${fmt(q.top)}`, up ? an : an) + eqT(`${fmt(q.K)} × ${fmt(q.top)} = ${fmt(R.bot)} ${q.B}`, an);
    return g;
  }
  function flag(x, M, c, words, under){ const u = G.u, d = under ? 1 : -1, y = M.y + d * u * 3.6, w = txW(words, 1.1) * u + u * .9, xx = clamp(x, w / 2 + 3, G.W - w / 2 - 3); return ln([x, M.y], [x, y - d * u * .2], { c, sw:3 }) + `<circle cx="${f1(x)}" cy="${f1(M.y)}" r="${f1(u * .5)}" fill="${c}" stroke="#fff" stroke-width="2.4"/>` + (words ? pt(`M${at(xx - w / 2, y + d * u * .85 - u * .85)}h${f1(w)}v${f1(u * 1.7)}h${f1(-w)}Z`, { f:"#fff", c, sw:2 }) + tx(xx, y + d * u * .85 + u * .36, words, { fs:u * 1.1, c, b:800, halo:false }) : ""); }
  const boardX = e => { const r = document.getElementById("board").getBoundingClientRect(); return (e.clientX - r.left) * G.W / r.width; };
  function setAt(i){ const q = S.q, n = Math.round(q.n / q.sub); S.live = { at:clamp(i, 0, n) }; HOOK.redraw(); }
  const near = e => { const M = geom(S.q.n); return Math.round((boardX(e) - M.l) / (M.r - M.l) * S.q.n / S.q.sub); };
  let dragging = false;
  HOOK.on("uc", "boardWrap", "pointerdown", e => { if(e.target.closest("button")) return; e.preventDefault(); dragging = true; setAt(near(e)); });
  HOOK.on("uc", "boardWrap", "pointermove", e => { if(dragging && e.buttons) setAt(near(e)); else dragging = false; });
  HOOK.on("uc", "boardWrap", "pointerup", () => { dragging = false; });
  HOOK.on("uc", "boardWrap", "keydown", e => { const D = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key]; if(!D) return; e.preventDefault(); setAt((liveAt() == null ? 0 : liveAt()) + D); });
  /* ---------- a square metre in square centimetres ---------- */
  function bigSquare(V){
    const q = S.q, u = G.u, ed = V("edge"), fi = V("fill"), s = Math.min(G.H - u * 6.4, G.W - u * 11), x = (G.W - s) / 2, y = u * 2.1, n = 10; let h = box(x, y, s, s, { f:"#eff6ff", c:C.anc, sw:3 });
    if(fi > 0){ const k = Math.floor(fi * n + 1e-6); h += box(x, y + s - s * fi, s, s * fi, { f:"#bfdbfe", op:.75 }); for(let i = 1; i < n; i++){ h += ln([x + s * i / n, y + s - s * fi], [x + s * i / n, y + s], { c:"#60a5fa", sw:1.1 }); if(i <= k) h += ln([x, y + s - s * i / n], [x + s, y + s - s * i / n], { c:"#60a5fa", sw:1.1 }); } }
    const a = `1 ${q.a1}`, b = `${fmt(q.K1)} ${q.b1}`;
    h += tx(x + s / 2, y - u * .7, a, { fs:u * 1.2, c:"#1d4ed8", b:800 }) + tx(x - u * .7, y + s / 2 + u * .4, a, { fs:u * 1.2, a:"end", c:"#1d4ed8", b:800 });
    h += tx(x + s / 2, y + s + u * 1.5, b, { fs:u * 1.2, c:"#c2410c", op:ed, b:800 }) + tx(x + s + u * .7, y + s / 2 + u * .4, b, { fs:u * 1.2, a:"start", c:"#c2410c", op:ed, b:800 });
    if(fi > 0) h += eqT(`${fmt(q.K1)} × ${fmt(q.K1)} = ${HIDE("v:K", fmt(q.K))} ${q.B}`, fi);
    return h;
  }
  const DRAW = { ln:conv, ar:conv, cm:compare, mx:mixed, pl:placing };
  const scene = () => { try{ return DRAW[S.q.k](stepAmt(API)); } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); return ""; } };
  const API = { S, G, get ST(){ return ST; }, get IDX(){ return IDX; }, derive, buildSteps, tipOf, scene, layoutBoard:() => boardSize(G, 25), preDraw(){}, renderOverlay(){}, renderBoard:() => putBoard(API, scene()), handTick:() => false, reset(){ G.last = ""; }, FAMILIES, UN, nm, fmt, dp, round9, setAt, liveAt };
  return API;
})(HOOK);
