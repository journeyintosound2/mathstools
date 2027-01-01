/* =====================================================================
   THE SQUARE: one whole, cut into d columns by c/d and into b rows by a/b.
   q = { a, b, c, d } is a/b of c/d. p says how much of each thing is there,
   from 0 to 1, so that one picture can turn into the next:
     ac  c/d shaded, across       dn  a/b of it, down
     ex  the rows go right across the square (0: only the blue part is cut)
     nm  every piece has its name   an  the answer on the dark part
     si  the dark pieces in bigger groups   sw  turned over (a/b across)
     fc  so much of the square is dark, in whole columns
     w   “1 whole”                  bd  the rows of a/b are blue right across, as in the tool
                                    (0: only c/d is blue, for a part of a part)
   ===================================================================== */
const SQC = { lt:"#dbeafe", dk:"#7fb4fb", cut:"#2563eb", deep:"#1e3a8a", ink:"#334155", soft:"#94a3b8", ok:"#bbf7d0", okD:"#4ade80", okL:"#15803d", bad:"#fee2e2", badD:"#fca5a5", badL:"#b91c1c" };
const f2 = v => (Math.round(v * 100) / 100).toString(), easeM = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, lpM = (a, b, t) => a + (b - a) * t;
const dvM = q => { const pn = q.a * q.c, pd = q.b * q.d, g = gcdF(pn, pd); return { acrN:q.c, acrD:q.d, dwnN:q.a, dwnD:q.b, pn, pd, g, sn:pn / g, sd:pd / g }; };
/*@GROUPS@*/
const P0M = { ac:0, dn:0, ex:1, nm:0, an:0, si:0, sw:0, fc:0, w:0, lb:1, bd:1 };
/* the picture: the square’s corner at (x0, y0), S wide. o: { col (other colours), names:false } */
function sqG(q, p, x0, y0, S, o){
  o = o || {}; p = Object.assign({}, P0M, p); const { a, b, c, d } = q, v = dvM(q), C = Object.assign({}, SQC, o.col || {}), sw = p.sw, P = (u, w) => [x0 + S * lpM(u, w, sw), y0 + S * lpM(w, u, sw)];
  const poly = (u1, w1, u2, w2, fill, op) => u2 - u1 < 1e-6 || w2 - w1 < 1e-6 || op != null && op < .01 ? "" : `<path d="M${[[u1, w1], [u2, w1], [u2, w2], [u1, w2]].map(z => P(...z).map(f2).join(" ")).join("L")}Z" fill="${fill}"${op != null && op < .995 ? ` opacity="${f2(op)}"` : ""}/>`;
  const line = (u1, w1, u2, w2, c1, k, op) => op < .01 ? "" : `<path d="M${P(u1, w1).map(f2).join(" ")}L${P(u2, w2).map(f2).join(" ")}" stroke="${c1}" stroke-width="${f2(k)}" stroke-linecap="butt"${op < .995 ? ` opacity="${f2(op)}"` : ""}/>`;
  const cu = c / d, aw = a / b, band = 1 - clamp(p.si * 3, 0, 1), xe = lpM(cu, 1, p.ex), K = Math.max(1.1, S / 230); let h = poly(0, 0, 1, 1, "#fff");
  h += poly(0, 0, p.ac * cu, 1, C.lt, band);
  if(p.dn > 0){ h += poly(cu, 0, xe, p.dn * aw, C.lt, band * p.bd) + (p.si > 0 ? "" : poly(0, 0, cu, p.dn * aw, C.dk)); }
  if(p.fc > 0) h += poly(0, 0, p.fc, 1, C.dk);
  if(p.si > 0){ const B = blockSplit(v), cw = 1 / d, ch = 1 / b; for(let k = 0; k < v.pn; k++){ const s0 = sourceCell(k, v), t0 = targetCell(k, v, B), e = easeM(clamp((p.si * 1.55 - .1) - k / v.pn * .45, 0, 1)), u = lpM(s0.col, t0.col, e) * cw, w = lpM(s0.row, t0.row, e) * ch; h += poly(u, w, u + cw, w + ch, C.dk); } }
  /* the cuts */
  const co = p.si > 0 ? lpM(.62, .3, clamp(p.si * 2, 0, 1)) : .62;
  for(let i = 1; i < d; i++) h += line(i / d, 0, i / d, 1, C.cut, K * 1.35, co * clamp(p.ac * 1.6, 0, 1));
  for(let j = 1; j < b; j++) h += line(0, j / b, xe * clamp(p.dn * 1.5, 0, 1), j / b, C.cut, K * 1.35, p.dn > 0 ? co : 0);
  /* bigger parts */
  if(p.si > 0){ const B = blockSplit(v), z = clamp((p.si - .72) / .28, 0, 1); for(let i = 1; i < B.x; i++) h += line(i / B.x, 0, i / B.x, 1, C.deep, K * 3, z); for(let j = 1; j < B.y; j++) h += line(0, j / B.y, 1, j / B.y, C.deep, K * 3, z); }
  h += `<path d="M${[[0, 0], [1, 0], [1, 1], [0, 1]].map(z => P(...z).map(f2).join(" ")).join("L")}Z" fill="none" stroke="${C.ink}" stroke-width="${f2(K * 2.4)}"/>`;
  /* the dark part has an edge of its own, for a printer or a pale projector */
  if(p.dn > .98 && p.si === 0 && !o.noEdge) h += `<path d="M${[[0, 0], [cu, 0], [cu, aw], [0, aw]].map(z => P(...z).map(f2).join(" ")).join("L")}Z" fill="none" stroke="${C.deep}" stroke-width="${f2(K * 2.2)}"/>`;
  if(p.fc > 0) h += `<path d="M${[[0, 0], [p.fc, 0], [p.fc, 1], [0, 1]].map(z => P(...z).map(f2).join(" ")).join("L")}Z" fill="none" stroke="${C.deep}" stroke-width="${f2(K * 2.2)}"/>`;
  const G1 = (op, t) => op < .01 ? "" : op < .995 ? `<g opacity="${f2(op)}">${t}</g>` : t;
  if(p.nm > 0){ const fs = clamp(Math.min(S / d, S / b) * .33, 7, 21); let t = ""; for(let j = 0; j < b; j++) for(let i = 0; i < d; i++){ const [x, y] = P((i + .5) / d, (j + .5) / b), dk = i < c && j < a; t += numG(x, y, FN(1, b * d), fs, dk ? C.deep : "#8aa0c0"); } h += G1(p.nm, t); }
  /* what is measured along the edges */
  const lf = o.fs || clamp(S * .085, 15, 25), off = S > 230 ? 11 : 8, br = (e, op, across) => { const w0 = across ? 0 : 1, A = lpM(w0, 1 - w0, sw), ox = -off * A, oy = -off * (1 - A), tx = [6 * A, 6 * (1 - A)], a0 = across ? P(0, 0) : P(0, 0), a1 = across ? P(e, 0) : P(0, e), z = v0 => v0.map(f2).join(" "); return `<path d="M${z([a0[0] + ox + tx[0], a0[1] + oy + tx[1]])}L${z([a0[0] + ox, a0[1] + oy])}L${z([a1[0] + ox, a1[1] + oy])}L${z([a1[0] + ox + tx[0], a1[1] + oy + tx[1]])}" fill="none" stroke="${C.cut}" stroke-width="${f2(K * 1.7)}" stroke-linejoin="round"/>` + numG((a0[0] + a1[0]) / 2 - A * (off + lf * .95), (a0[1] + a1[1]) / 2 - (1 - A) * (off + lf * 1.12), across ? FN(c, d) : FN(a, b), lf, C.cut); };
  if(p.lb > 0){ const tn = clamp(Math.abs(1 - 2 * sw) * 1.6 - .6, 0, 1); p.lb *= tn; h += G1(clamp(p.ac * 2 - 1, 0, 1) * band * p.lb, br(cu, 1, true)) + G1(p.dn > 0 ? clamp(p.dn * 2 - 1, 0, 1) * band * p.lb : 0, br(aw, 1, false)); }
  if(p.w > 0) h += G1(p.w, `<path d="M${f2(x0)} ${f2(y0 - 7)}v-6H${f2(x0 + S)}v6" fill="none" stroke="${C.soft}" stroke-width="2" stroke-linejoin="round"/>` + txG(x0 + S / 2, y0 - 21, "1 whole", clamp(S * .06, 13, 17), "#64748b", "middle", "ui"));
  if((p.an > 0 || p.si > .6) && !o.noPlate){ const fs = clamp(S * .1, 16, 27), one = [FN(v.pn, v.pd)], two = v.g > 1 && p.si > .6, L = two ? one.concat([FN(v.sn, v.sd)]) : one, ws = L.map(z => numW(z, fs)), W = ws.reduce((x, y) => x + y, 0) + (L.length - 1) * fs * 1.1 + fs * .8, H = fs * 2.1, m = p.fc > 0 ? P(p.fc / 2, .5) : p.si > .6 ? [x0 + S / 2, y0 + S / 2] : P(cu / 2, aw / 2), cx = clamp(m[0], x0 + W / 2 + 4, x0 + S - W / 2 - 4), cy = clamp(m[1], y0 + H / 2 + 4, y0 + S - H / 2 - 4); let t = `<rect x="${f2(cx - W / 2)}" y="${f2(cy - H / 2)}" width="${f2(W)}" height="${f2(H)}" rx="${f2(fs * .4)}" fill="#fff" stroke="${C.deep}" stroke-width="2.2"/>`, x = cx - W / 2 + fs * .4; L.forEach((z, i) => { if(i){ t += txG(x + fs * .55, cy + fs * .32, "=", fs * .85, C.deep); x += fs * 1.1; } t += numG(x + ws[i] / 2, cy, z, fs, C.deep); x += ws[i]; }); h += G1(p.si > .6 ? clamp((p.si - .6) / .4, 0, 1) : p.an, t); }
  return h;
}
/* only the c/d is blue: the picture of a part of a part */
const nbQ = o => { o.mq.nb = true; if(o.mq2) o.mq2.nb = true; return o; };
/* a picture for a card. p as above; o: { S, lab (the fractions along the edges), aria, cls } */
const FULL = { ac:1, dn:1 };
function sqP(q, p, o){ o = Object.assign({ S:200 }, o || {}); const lab = !!o.lab, fs = clamp(o.S * .085, 15, 25), l = lab ? fs * 1.5 + 18 : 5, t = lab ? fs * 2.1 + 16 : p.w ? 32 : 5; return svgQ(l + o.S + 5 + (lab ? fs * .4 : 0), t + o.S + 5, sqG(q, Object.assign({ lb:lab ? 1 : 0 }, p), l, t, o.S, { fs }), "mfP " + (o.cls || ""), o.aria || "A square that is one whole, cut and shaded", ` style="--gw:${Math.round((l + o.S + 10) * (o.up || 1))}px"`); }
/* two squares side by side, each with a name under it */
function sqP2(L, o){ o = Object.assign({ S:168, gap:34 }, o || {}); const { S, gap } = o; let h = ""; L.forEach((z, i) => { const x = 5 + i * (S + gap); h += sqG(z.q, Object.assign({ lb:0 }, z.p), x, 5, S, z.o || {}); if(z.lab) h += txG(x + S / 2, S + 27, z.lab, 16, "#475569", "middle", "ui"); }); return svgQ(10 + L.length * S + (L.length - 1) * gap, S + (L.some(z => z.lab) ? 38 : 10), h, "mfP two", o.aria || "Two squares of the same size, cut and shaded"); }

/* ---------- the model ---------- */
const pcs = n => `${n} ${n === 1 ? "piece" : "pieces"}`, OFH = (a, b, c, d) => `<span class="nw">${fH(a, b)} <span class="tw">of</span> ${fH(c, d)}</span>`, XH = (a, b, c, d) => j3(fH(a, b), "×", fH(c, d)), OFq = q => OFH(q.a, q.b, q.c, q.d), Xq = q => XH(q.a, q.b, q.c, q.d), rowsN = n => `${n} ${n === 1 ? "row" : "rows"}`, colsN = n => `${n} ${n === 1 ? "column" : "columns"}`;
const vP = q => rat(q.a * q.c, q.b * q.d), sameP = (p, q) => q.a / q.b === p.a / p.b && q.c / q.d === p.c / p.d || q.a / q.b === p.c / p.d && q.c / q.d === p.a / p.b;
const EQS = (n, d) => { const g = gcdF(n, d); return g > 1 ? `<span class="nw">${fH(n, d)} = ${fH(n / g, d / g)}</span>` : fH(n, d); };
ENG.mf = mkEng({
  derive:q => Object.assign({ q }, dvM(q)),
  steps(R, q){
    const { a, b, c, d } = q, v = R, pn = v.pn, pd = v.pd, D = {
      whole:() => ({ t:"One whole", tip:"The square is one whole.", sc:{ w:1 } }),
      across:() => ({ t:`Shade ${wordF(c, d)}`, tip:`Cut it into ${colsN(d)}. ${c === 1 ? "One is" : `${cap(wordN(c))} are`} blue: ${fH(c, d)} of the square.`, sc:{ ac:1 } }),
      down:() => ({ t:`${cap(wordF(a, b))} of that`, tip:`Cut it into ${rowsN(b)}. The dark part is ${OFq(q)}.`, sc:{ ac:1, dn:1 } }),
      part:() => ({ t:`${cap(wordF(a, b))} of that`, tip:`Cut only the blue part into ${rowsN(b)}. The dark part is ${OFq(q)}.`, sc:{ ac:1, dn:1, ex:0 } }),
      carry:() => ({ t:"Cut right across", tip:"Take the cuts right across the square. Now every piece is the same size.", sc:{ ac:1, dn:1, ex:1 } }),
      name:() => ({ t:"Name the pieces", tip:`${rowsN(b)} of ${d} make ${pd} pieces. Each one is ${fH(1, pd)} of the square.`, sc:{ ac:1, dn:1, nm:1 } }),
      ans:() => ({ t:"Count the dark pieces", tip:`${rowsN(a)} of ${c} ${isA(a)} dark: ${pcs(pn)} out of ${pd}. ${Xq(q)} = ${fH(pn, pd)}.`, sc:{ ac:1, dn:1, an:1 } }),
      simp:() => v.g > 1 ? { t:"Bigger parts", dur:2100, tip:`Every ${v.g} small pieces make ${aW(v.sd)}. The dark pieces fill ${v.sn} of them: ${EQS(pn, pd)}.`, sc:{ ac:1, dn:1, si:1 } } : null,
      turn:() => ({ t:"Turn it over", dur:1900, tip:`Now it is ${OFH(c, d, a, b)}. It is the same dark part.`, sc:{ ac:1, dn:1, sw:1 } }),
      grp:() => ({ t:`${cap(wordF(a, b))} of that`, tip:`The blue part is ${wordN(c)} ${partN(d, c)}. ${cap(wordF(a, b))} of ${wordN(c)} is ${wordN(a * c / b)}, so ${OFq(q)} is ${fH(a * c / b, d)}. No new cuts.`, sc:{ ac:1, fc:a * c / b / d } })
    };
    (q.ch || []).forEach(([n, m], i) => { D["g" + i] = () => ({ t:`${cap(wordF(n, m))} of that`, tip:`${cap(wordF(n, m))} of ${wordN(chN(q, i))} ${partN(d, chN(q, i))} is ${wordF(chN(q, i + 1), d)}: ${fH(chN(q, i + 1), d)}.`, sc:{ ac:1, fc:chN(q, i + 1) / d } }); });
    return q.seq.map(k => { const z = D[k](); if(!z) return null; z.id = k; if(q.nb) z.sc.bd = 0; if(q.say && q.say[k]) z.tip = q.say[k]; return z; }).filter(Boolean);
  },
  draw(R, cur, prev, pr, G){
    const q = R.q, lf = clamp(Math.min(G.W, G.H) * .07, 15, 25), l = lf * 1.5 + 20, t = lf * 2.1 + 18, S = Math.max(90, Math.min(G.W - l - 14, G.H - t - 10)), x = (G.W - S - l) / 2 + l * .82, y = t + (G.H - t - 10 - S) / 2, B = Object.assign({}, P0M, cur.sc); let p = B;
    if(pr < 1 && prev){ const A = Object.assign({}, P0M, prev.sc), e = easeM(clamp(pr, 0, 1)); if(!A.dn) A.ex = B.ex; if(!B.dn) B.ex = A.ex; p = {}; Object.keys(P0M).forEach(k => { p[k] = k === "si" ? lpM(A[k], B[k], pr) : lpM(A[k], B[k], e); }); }
    return sqG(q, p, x, y, S, { fs:lf });
  }
});
/* how many columns are left after so many of the fractions in a chain */
const chN = (q, i) => (q.ch || []).slice(0, i).reduce((n, z) => n * z[0] / z[1], q.c);
const WF_ = { 2:["half", "halves"], 3:["third", "thirds"], 4:["quarter", "quarters"], 5:["fifth", "fifths"], 6:["sixth", "sixths"], 7:["seventh", "sevenths"], 8:["eighth", "eighths"], 9:["ninth", "ninths"], 10:["tenth", "tenths"], 11:["eleventh", "elevenths"], 12:["twelfth", "twelfths"] };
function wordF(n, d){ const w = WF_[d]; return w ? `${wordN(n)} ${w[n === 1 ? 0 : 1]}` : `${wordN(n)} ${partN(d, n)}`; }
/* a sixth, an eighth */
const aW = d => `${an(d)} ${partN(d, 1)}`;
const SEQ = ["whole", "across", "down", "name", "ans"], seqS = q => dvM(q).g > 1 ? SEQ.concat(["simp"]) : SEQ;
const mfQ = (q, seq, o) => Object.assign({ eng:"mf", view:"The square" , mq:Object.assign({ tab:1, seq }, q) }, o || {});
/* the model of this question, up to the step where the answer would be */
const ownM = (q, stop, o) => mfQ(q, seqS(q), Object.assign({ start:"across", stop:stop || "down", land:"ans" }, o || {}));
