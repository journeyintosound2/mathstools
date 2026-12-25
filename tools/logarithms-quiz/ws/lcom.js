  /* =====================================================================
     THE PAPER, LOGARITHMS (tools/logarithms-quiz/ws/lcom.js): what
     Logarithms: Meaning, Graphs and Scales and Logarithms: Laws and
     Equations share on paper: rulers with boxes to fill in, sentences with
     boxes, and questions made from wide ranges of numbers, so that a long
     section never runs out. The card, the scaffolds and the answer key are
     the linear family's (tools/linear-quiz/ws/common.js) with the functions
     family's tables (tools/functions-quiz/ws/fcom.js).
     ===================================================================== */
  const mH_ = h => `<span class="nw">${h}</span>`, GRN = "#15803d", INKP = "#334155";
  const wLab = t => /[a-z]{3}/i.test(stripT(t).replace(/log/g, "")) ? W_(t) : t, ML = (l0, v, key, tail, lab) => (lab = wLab(l0), key) ? row(lab, `<b class="gK${/[a-z]{3}/i.test(stripT(v).replace(/log/g, "")) ? " wdK" : ""}">${v}</b>`) : `<div class="stp ind">${lab}<span class="ln"></span>${tail || ""}</div>`;
  /* a box in a sentence, or what goes in it */
  const BXK = (v, key, cls) => key ? gK(nH(v)) : `<span class="bx${cls ? " " + cls : ""}"></span>`, SBX = (v, key) => `<sup class="sbx">${key ? gK(nH(v)) : '<span class="bx sm"></span>'}</sup>`, UBX = (v, key) => `<sub class="ubx">${key ? gK(nH(v)) : '<span class="bx sm"></span>'}</sub>`;
  /* the bits of a sentence that stay together */
  const SEN = (...L) => `<div class="stp ind sen">${L.map(h => `<span class="nwf nw eqn">${h}</span>`).join("")}</div>`;
  /* ---------- a ruler to fill in ----------
     b the base · lo, hi in steps · num(v), cnt(v): "p" printed, "b" a box, "" nothing · W, hop, hopT, pins [{ v, t, up }] · mk: the key marks this place { v, t } */
  function RULP(o, key){
    const B = zq(o.b), dec = dcB(o.b), W = o.W || 400, pad = Math.max(o.pad == null ? 24 : o.pad, W > 500 ? 52 : 30), f = o.fs || 15, X = v => pad + (v - o.lo) / (o.hi - o.lo) * (W - 2 * pad), sx = X(1) - X(0), hh = o.hop ? Math.min(26, sx * .4) + 16 : 0, ph = (o.pins || []).length || o.mk ? 27 : 0, y0 = 5 + Math.max(hh, ph), h = 40, num = o.num || (() => "p"), cnt = o.cnt || (() => ""), any = [...Array(Math.round(o.hi - o.lo) + 1)].some((_, i) => cnt(o.lo + i)), H = y0 + h + (any ? 27 : 4); let ov = num(o.lo) === "b" || num(o.hi) === "b" ? Math.min(sx - 6, W > 500 ? 84 : 46) / 2 + 5 : 15, g = `<rect x="${f1q(X(o.lo) - ov)}" y="${y0}" width="${f1q(X(o.hi) - X(o.lo) + 2 * ov)}" height="${h}" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.3"/><path d="M${f1q(X(o.lo) - ov + 3)} ${y0}H${f1q(X(o.hi) + ov - 3)}" stroke="${INKP}" stroke-width="2.2"/>`, last = -1e9;
    for(let i = o.lo; i <= o.hi; i++){ const x = X(i), m = num(i), c = cnt(i), v = powQ(B, i), T = plainT(nH(v, dec)), w = T.length * f * .56, bw = Math.min(sx - 6, W > 500 ? 84 : 46); g += `<path d="M${f1q(x)} ${y0}v9" stroke="${INKP}" stroke-width="2"/>`;
      if(m === "b"){ g += `<rect x="${f1q(x - bw / 2)}" y="${y0 + 13}" width="${f1q(bw)}" height="22" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>`; if(key) g += v.d > 1 && !dec ? nSV(v, x, y0 + 27, 11.5, GRN, dec) : nSV(v, x, y0 + 30, Math.min(f, (bw - 4) / (T.length * .56)), GRN, dec); } else if(m === "p" && x - w / 2 > last + 2){ last = x + w / 2; g += nSV(v, x, y0 + 29.5, f, "#111827", dec); }
      if(c) g += c === "b" ? `<rect x="${f1q(x - 11)}" y="${y0 + h + 4}" width="22" height="19" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>` + (key ? `<text x="${f1q(x)}" y="${y0 + h + 19}" font-size="${f}" text-anchor="middle" fill="${GRN}">${vs(i)}</text>` : "") : `<text x="${f1q(x)}" y="${y0 + h + 19}" font-size="${f}" text-anchor="middle" fill="#475569">${vs(i)}</text>`; }
    if(o.hop){ const d = Math.sign(o.hop); for(let i = 0; i < Math.abs(o.hop); i++){ const a = X(d * i), z = X(d * (i + 1)), y = y0 - 2; g += `<path d="M${f1q(a)} ${y}Q${f1q((a + z) / 2)} ${f1q(y - 2 * (hh - 16))} ${f1q(z)} ${y}" fill="none" stroke="${key && !o.hopP ? GRN : INKP}" stroke-width="1.7"/><path d="M${f1q(z)} ${y}l${-d * 7} -3.500l${d * 2.5} -4z" fill="${key && !o.hopP ? GRN : INKP}"/>${o.hopT ? `<text x="${f1q((a + z) / 2)}" y="${f1q(y - (hh - 16) - 4)}" font-size="${f * .84}" text-anchor="middle" fill="${INKP}">${o.hopT}</text>` : ""}`; } }
    const pin = (v, t, c, up) => { const x = X(v), w = plainT(t).length * f * .54 + 10, bx = clamp(x, w / 2 + 1, W - w / 2 - 1), y = y0 - 25 - (up || 0); g += `<path d="M${f1q(x)} ${y0 - 1}V${f1q(y + 17)}" stroke="${c}" stroke-width="1.6"/><path d="M${f1q(x)} ${y0 - 1}l-4 -7h8z" fill="${c}"/><rect x="${f1q(bx - w / 2)}" y="${f1q(y)}" width="${f1q(w)}" height="18" rx="4" fill="#fff" stroke="${c}" stroke-width="1.2"/><text x="${f1q(bx)}" y="${f1q(y + 13.5)}" font-size="${f * .87}" text-anchor="middle" fill="${c}">${t}</text>`; };
    (o.pins || []).forEach(p => pin(p.v, p.t, INKP, p.up)); if(key && o.mk) [].concat(o.mk).forEach(p => pin(p.v, p.t, GRN, p.up));
    return mmW(`<svg class="pcPic rulW" viewBox="0 0 ${W} ${f1q(H)}" role="img" aria-label="A ruler where every step multiplies">${g}</svg>`, .2 * DK(), o.maxW || (W > 500 ? 166 : 178));
  }
  /* one that isn't on the paper yet. When there are no more, the section stops there */
  const OUTQ = { out:true }, uq = (used, f, key) => { for(let t = 0; t < 700; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } throw OUTQ; };
  const SAFE = f => (...a) => { try{ return f(...a); } catch(e){ if(e === OUTQ) return null; throw e; } };
  /* three for one card, each of a different kind if there is one */
  const three = (used, pre, gen, kind) => { const S = new Set(); return [0, 1, 2].map(() => { let n = 0; const z = uq(used, () => { const y = gen(); return y && (!S.has(kind(y)) || n++ > 200) ? y : null; }, y => pre + y.k); S.add(kind(z)); return z; }); };
  /* ---------- numbers for a question ---------- */
  const EMX = { 2:8, 3:6, 4:5, 5:4, 6:4, 7:3, 8:3, 9:3, 10:6 };
  /* a power that comes out exactly: { b, e, n } */
  function genP(li, o){
    o = o || {}; if(li === 0){ const b = pick([2, 2, 3, 3, 4, 5, 6, 7, 10, 10]), e = rnd(2, Math.min(EMX[b], b === 2 ? 7 : 5)); return { b, e, n:powQ(zq(b), e) }; }
    if(li === 1){ const b = pick([2, 2, 3, 4, 5, 6, 7, 10, 10]), e = Math.random() < .25 ? pick([0, 1]) : -rnd(1, Math.min(EMX[b], b === 2 ? 6 : b === 10 ? 5 : 3)); return { b, e, n:powQ(zq(b), e) }; }
    const neg = li === 3 && Math.random() < .6; if(li === 3 && !o.part && Math.random() < .5){ const d = pick([2, 2, 3, 4, 5]), e = pick([-1, 1]) * rnd(1, d === 2 ? 5 : d === 3 ? 3 : 2); return { b:`1/${d}`, e, n:powQ(QF(1, d), e) }; }
    for(;;){ const r = pick([2, 2, 2, 3, 3, 5, 6, 7, 10]), B = pick(r > 3 ? [2] : r === 3 ? [2, 3] : [2, 3, 4]), N = pick([1, 2, 3, 4, 5]) * (neg ? -1 : 1), b = Math.pow(r, B); if(N % B === 0 || Math.pow(r, Math.abs(N)) > 1000 || b > 125) continue; return { b, e:QF(N, B), n:powQ(zq(r), N), r, B, N }; }
  }
  const kP = z => `${nH(z.b)}|${nH(z.e)}`, eT = z => typeof z.e === "number" ? z.e : z.e.d === 1 ? z.e.n : z.e, eV = z => typeof z.e === "number" ? z.e : qv(z.e), pwZ = z => EQ0(pw0(z.b, eT(z))), lgZ = z => EQ0(lg0(z.b, z.n)), pwF = z => pwS(z.b, eT(z), z.n), lgF = z => lgS(z.b, z.n, eT(z));
  const nD = (v, b) => nH(v, dcB(b)), qT = q => q.d > 1 ? `${q.n}/${q.d}` : q.n;
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
