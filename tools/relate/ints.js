  /* ================= relate/ints.js: integers on a number line that stands up, lies flat, and swings over at zero (the Integers series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the line   lineI(b, r, t, o) the frame: b the room, r = [a, b] the numbers at its ends, t from 0 (upright) to 1 (flat). F.P(v, off) the point beside v: off > 0 is the side the
                  numbers are on (right of an upright line, under a flat one), off < 0 the side for things and cards. F.V(p) the number level with a point. nlI draws it: st the marks,
                  nb the numbers (a step, a list or a function), turning keeps every mark and number on its own place; no, zo and z0 fade the numbers, zero and its number
       on it      armI an arrow from zero (its length is the size, the way it points is the direction) · pinI a number on a card, joined to its place · archI v going over zero to −v
       words      CTX the six situations: temp, sea, lift, bank, golf, time. Each has its zero, its two directions, and how a number (f for the page, ft for the board), a size and a comparison are said
       numbers    symR(m) an even range that holds ±m · stepI(F) how often a number fits beside the line, tickI(F) a mark · zoomR closing in on part of the line · IN a number in the text, never broken from its sign · oppV(v) the opposite */
  const IN = v => `<span class="nw">${vs(v)}</span>`, oppV = v => v === 0 ? 0 : -v, absI = Math.abs, wayW = v => v > 0 ? "positive" : v < 0 ? "negative" : "zero", LTGT = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=", ltgt = (a, b) => a < b ? "<" : a > b ? ">" : "=";
  const plU = (n, one, many) => `${vs(n)}\u00a0${n === 1 ? one : many}`;
  const CTX = {
    temp:{ t:"Temperature", zero:"0°C", z2:"zero", up:"Above zero", dn:"Below zero", u1:"degree", ft:v => vs(v) + "°C", size:n => plU(n, "degree", "degrees"), more:"warmer", less:"colder", mst:"warmest", lst:"coldest", what:"temperature" },
    sea:{ t:"Sea level", zero:"sea level", z2:"sea level", up:"Above sea level", dn:"Below sea level", u1:"m", ft:v => vs(v) + "\u00a0m", size:n => `${vs(n)}\u00a0m`, more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"height" },
    lift:{ t:"In a lift", zero:"the ground floor", z2:"the ground floor", up:"Above the ground floor", dn:"Below the ground floor", u1:"floor", ft:v => "floor\u00a0" + vs(v), size:n => plU(n, "floor", "floors"), more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"floor" },
    bank:{ t:"Money", zero:"$0", z2:"$0", up:"Money to spend", dn:"Money owed", u1:"$1", ft:v => money(v), size:n => `$${vs(n)}`, more:"has more money", less:"has less money", mst:"most money", lst:"least money", what:"balance" },
    golf:{ t:"Golf", zero:"par", z2:"par", up:"Over par", dn:"Under par", u1:"shot", ft:v => vs(v), size:n => plU(n, "shot", "shots"), more:"took more shots", less:"took fewer shots", mst:"most shots", lst:"fewest shots", what:"score" },
    time:{ t:"A rocket launch", zero:"lift-off", z2:"lift-off", up:"After lift-off", dn:"Before lift-off", u1:"second", ft:v => vs(v) + "\u00a0s", size:n => plU(n, "second", "seconds"), more:"later", less:"earlier", mst:"latest", lst:"earliest", what:"time", flat:true }
  };
  Object.values(CTX).forEach(c => { c.f = v => `<span class="nw">${c.ft(v)}</span>`; });
  const symR = m => { const M = [6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200].find(x => x >= m * 1.02) || Math.ceil(m * 1.1 / 100) * 100; return [-M, M]; };
  /* closing in on part of the line: t from 0 (all of it) to 1, at an even rate of zoom */
  function zoomR(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), l = lerp(w0[0], w1[0], (a - w) / (a - z || 1)); return [l, l + w]; }
  const STEPS_I = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

  function lineI(b, r, t, o){
    o = o || {}; const u = G.u, e = t, L0 = Math.max(60, b.h - u * 2.6), L1 = Math.max(60, b.w - u * 3), n = r[1] - r[0], s = lerp(L0 / n, L1 / n, e), th = e * Math.PI / 2, d = [Math.sin(th), -Math.cos(th)], m = [Math.cos(th), Math.sin(th)], c = (r[0] + r[1]) / 2;
    const C0 = [b.x + b.w * (o.fx == null ? .5 : o.fx), b.y + b.h / 2], C1 = [b.x + b.w / 2, b.y + b.h * (o.fy == null ? .56 : o.fy)], C = lerp2(C0, C1, e), Z = [C[0] - d[0] * c * s, C[1] - d[1] * c * s];
    return { Z, d, m, s, t:e, a:r[0], b:r[1], s0:L0 / n, s1:L1 / n, box:b, P:(v, off) => [Z[0] + d[0] * v * s + m[0] * (off || 0), Z[1] + d[1] * v * s + m[1] * (off || 0)], V:p => ((p[0] - Z[0]) * d[0] + (p[1] - Z[1]) * d[1]) / s, off:p => (p[0] - Z[0]) * m[0] + (p[1] - Z[1]) * m[1] };
  }
  /* how often a number fits beside the line: for the way it lies now, or for both ways when it is going to turn */
  function stepI(F, o){ o = o || {}; const fs = o.fs || G.u * .92, w = Math.max(txW(vs(F.a), fs), txW(vs(F.b), fs)), up = F.t < 1 || o.both, fl = F.t > 0 || o.both; return STEPS_I.find(k => (!up || k * F.s0 >= fs * 1.3) && (!fl || k * F.s1 >= w + fs * .55) && (!o.of || k % o.of === 0)) || STEPS_I[STEPS_I.length - 1]; }
  const tickI = (F, k) => [1, 2, 5, 10, 20, 50, 100].find(x => x >= (k || 1) && x * Math.min(F.s0, F.s1) >= 5) || 100;
  /* where the middle of a word goes, so that it clears the line whichever way the line lies */
  const sideI = (F, v, h, fs, off, cls) => { const w = txW(h, fs, cls), g = off < 0 ? -1 : 1, k = absI(off), p = F.P(v, g * lerp(k + w / 2, k + fs * .5, F.t)); return [p[0], p[1] + fs * .34]; };
  function nlI(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, fs = o.fs || u * .92, st = o.st || 1, nb = o.nb == null ? stepI(F) : o.nb, L = [], q = (v, z) => { const a = F.P(v, -z), c = F.P(v, z); return `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; }, e0 = F.P(F.a - u * .85 / F.s), e1 = F.P(F.b + u * .85 / F.s);
    const on = typeof nb === "function" ? nb : Array.isArray(nb) ? v => nb.includes(v) : v => nb > 0 && isInt(v / nb); let mi = "", ma = "";
    for(let i = Math.ceil(F.a / st - 1e-9); i * st <= F.b + 1e-9; i++){ const v = i * st; if(v === 0) continue; if(on(v)){ L.push(v); ma += q(v, u * .46); } else mi += q(v, u * .27); }
    if(Array.isArray(nb)) nb.forEach(v => { if(v && !L.includes(v)){ L.push(v); ma += q(v, u * .46); } });
    const tip = (p, g) => { const h = u * .62, w = u * .34; return `M${f1(p[0] + g * F.d[0] * h)} ${f1(p[1] + g * F.d[1] * h)}L${f1(p[0] + F.m[0] * w)} ${f1(p[1] + F.m[1] * w)}L${f1(p[0] - F.m[0] * w)} ${f1(p[1] - F.m[1] * w)}Z`; };
    sp.push(rawS(key, `<path class="tk" d="${mi || "M0 0"}" stroke="${COL.soft}" stroke-width="1.6" fill="none"/><path class="tk" d="${ma || "M0 0"}" stroke="${COL.line}" stroke-width="2.3" fill="none"/><line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.line}" stroke-width="3"/><path d="${tip(e1, 1)}${tip(e0, -1)}" fill="${COL.line}"/>`, { z:1, o:op, lines:[{ x1:e0[0], y1:e0[1], x2:e1[0], y2:e1[1] }] }));
    const no = o.no == null ? 1 : o.no, lab = o.lab || vs, zo = o.zo == null ? 1 : o.zo;
    const in0 = F.a <= 0 && F.b >= 0; if(in0) sp.push(rawS(key + "z", `<path class="tk" d="${q(0, u * .72)}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`, { z:1, o:op * zo }));
    /* av: [[v, words, opacity], …] cards that sit among the numbers. A number they cover gives way */
    const under = (v, w) => 1 - Math.max(0, ...(o.av || []).map(([x, h, z]) => absI(x - v) * F.s < lerp(fs * 1.55, (txW(h, u * 1.18) + w) / 2 + u * .5, F.t) ? z == null ? 1 : z : 0));
    L.concat(in0 ? [0] : []).forEach(v => { const h = lab(v), z = v === 0, f = z ? fs * 1.12 : fs, p = sideI(F, v, h, f, u * .78), gv = under(v, txW(h, f)); if(gv <= .02) return; sp.push(txS(key + "n" + v, p[0], p[1], h, { fs:f, c:z ? COL.ink : COL.muted, fix:true, own:true, z:2, o:op * gv * (z ? zo * (o.z0 == null ? 1 : o.z0) : no) })); });
  }
  /* an arrow from zero to v, beside the line. part: how much of it is there; lab: what is written beside it */
  function armI(sp, key, F, v, off, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(!v || part <= .01 || op <= .01) return; const a = F.P(0, off), z = F.P(v * part, off);
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.4, G.u * .26), h0:false, z:2, o:op }));
    if(o.lab){ const fs = o.fs || G.u * 1.02, p = sideI(F, v * part / 2, plain(o.lab), fs, off + (off < 0 ? -1 : 1) * G.u * .42, "ui"); sp.push(txS(key + "t", p[0], p[1], o.lab, { fs, c, cls:"ui", fix:!o.alts, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* a number on a card, joined to its place on the line. lv: how far out it sits (0, 1, 2) */
  const pinW = (h, fs, cls) => txW(h, fs, cls) + fs * .9, pinF = o => (o && o.fs) || G.u * 1.18;
  function pinAt(F, v, h, o){ o = o || {}; const fs = pinF(o), w = pinW(h, fs, o.cls), hh = fs * 1.55, g = o.gap == null ? G.u * 1.25 : o.gap, lv = o.lv || 0, st = lerp(w + G.u * .5, hh + G.u * .4, F.t), off = o.at == null ? g + lerp(w, hh, F.t) / 2 + lv * st : o.at; return { p:F.P(v, -off), w, h:hh, fs, off }; }
  function pinI(sp, key, F, v, h, c, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return null; const Q = pinAt(F, v, h, o), p = o.p || Q.p, q = F.P(v), dv = [q[0] - p[0], q[1] - p[1]], k = Math.min(1, Math.min(Q.w / 2 / Math.max(1e-6, absI(dv[0])), Q.h / 2 / Math.max(1e-6, absI(dv[1])))), a = [p[0] + dv[0] * k, p[1] + dv[1] * k];
    if(o.stem !== 0) sp.push(lnS(key + "s", a, q, c, { sw:2.2, z:2, o:op * (o.stem == null ? 1 : o.stem), dash:o.dash }), dotS(key + "d", q, c, G.u * .3, { z:3, o:op * (o.stem == null ? 1 : o.stem) }));
    sp.push(rawS(key + "b", `<rect x="${f1(p[0] - Q.w / 2)}" y="${f1(p[1] - Q.h / 2)}" width="${f1(Q.w)}" height="${f1(Q.h)}" rx="${f1(Q.h * .26)}" fill="${o.f || "#fff"}" stroke="${o.sc || c}" stroke-width="${o.sel ? 3.6 : 2.3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:3, o:op, keep:{ x0:p[0] - Q.w / 2, x1:p[0] + Q.w / 2, y0:p[1] - Q.h / 2, y1:p[1] + Q.h / 2 } }), txS(key + "t", p[0], p[1] + Q.fs * .34, h, { fs:Q.fs, c, cls:o.cls, halo:false, fix:true, own:true, z:4, o:op }));
    return { x:p[0], y:p[1], w:Q.w, h:Q.h, tip:q };
  }
  /* two pins that would touch: the one further out goes to the next row */
  const apartI = (F, a, b, wa, wb, fs) => absI(a - b) * F.s < lerp(fs * 1.8, (wa + wb) / 2 + G.u * .3, F.t);
  /* v goes over zero to −v, a part t of the way. The arch is as wide as the trip and no taller than the room */
  function archP(F, v, t, room){ const A = Math.PI * t, w = absI(v), h = Math.min(w * F.s, room); return F.P(v * Math.cos(A), -h * Math.sin(A)); }
  function archI(sp, key, F, v, t, c, room, o){
    o = o || {}; if(!v || t <= .005) return; const P = []; for(let i = 0; i <= 30; i++) P.push(archP(F, v, t * i / 30, room)); sp.push(plS(key, P, c, { sw:2.4, dash:"7 6", z:1, soft:true, o:o.o == null ? .75 : o.o }));
    if(t < .995) sp.push(dotS(key + "d", P[30], c, G.u * .32, { z:4 })); else sp.push(dotS(key + "e", F.P(-v), c, G.u * .3, { z:3 }));
  }
  const archRoom = F => Math.max(G.u * 2, lerp(Math.min(F.Z[0] - F.box.x, F.box.w * .46), F.Z[1] - F.box.y, F.t) - G.u * .9);
  /* equal jumps along the line, each with what it is worth. part: how many of them are there yet */
  function hopsI(sp, key, F, from, step, n, c, part, lab){
    const h = Math.min(absI(step) * F.s * .5, G.u * 1.5), fs = G.u * .82, T = n * (part == null ? 1 : part); let d = ""; const A = v => { const p = F.P(v); return `${f1(p[0])} ${f1(p[1])}`; };
    for(let i = 0; i < n; i++){ const t = clamp(T - i, 0, 1); if(t <= 0) break; const a = from + i * step, z = a + step * t, m = F.P((a + z) / 2, -h * 1.9 * Math.min(1, t * 1.2)); d += `M${A(a)}Q${f1(m[0])} ${f1(m[1])} ${A(z)}`; if(lab && t >= 1){ const p = sideI(F, a + step / 2, lab, fs, -h - G.u * .2); if(absI(step) * F.s > lerp(fs * 1.15, txW(lab, fs) + 4, F.t)) sp.push(txS(key + "t" + i, p[0], p[1], lab, { fs, c, fix:true, own:true, z:3 })); } }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`, { z:2 }));
  }
  /* from a to b, with how far it is */
  function spanI(sp, key, F, a, b, off, c, lab, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, part = o.part == null ? 1 : o.part; if(op <= .01 || part <= .01) return; const z = lerp(a, b, part), e = G.u * .42, A = F.P(a, off - e), B = F.P(a, off + e), C = F.P(z, off - e), D = F.P(z, off + e);
    sp.push(lnS(key, F.P(a, off), F.P(z, off), c, { sw:2.8, z:2, o:op }), lnS(key + "a", A, B, c, { sw:2.8, z:2, o:op }), lnS(key + "b", C, D, c, { sw:2.8, z:2, o:op }));
    if(lab){ const fs = o.fs || G.u * 1.12, p = sideI(F, (a + z) / 2, plain(lab), fs, off + (off < 0 ? -1 : 1) * G.u * .5, "ui"); sp.push(txS(key + "t", p[0], p[1], lab, { fs, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
