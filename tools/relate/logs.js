  /* ================= relate/logs.js: a ruler where equal steps multiply, and what is written about it (25 Dec 2026, the Logarithms series) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, steps.js and polypic.js (not with poly.js: some names are the same).
     Colours everywhere: the base is purple, the power (the logarithm) is orange, the number is blue.
       numbers   Q(n, d) a fraction in lowest terms, with d above 0 · toQ("1/8" | "0.3" | 32) · qv its value · powQ(b, k) b to a whole power, exactly · exLog(b, n) the logarithm as a fraction when it is exact, else null · rootQ(b, m) the mth root of b, when that is exact · logV(b, n) its value · decOf(b) powers of 10 are written as decimals
       writing   a number or a letter: tH as HTML, tT on the board, eT a power on the board · PW(b, e) 2⁵ · LG(b, n) log₂ 32 · eqPW, eqLG the whole sentence · each as HTML, with { c:1 } in colours · sT a base inside board text
                 bigW 2 500 000 → "2.5 million" · sfT 3 or 4 significant figures · EQ0, askD, Yes, optsL, logAdd as in poly.js
       ruler     rulF(x0, x1, v0, v1) where each power is · rulS the ruler: the numbers on it, how many steps from 1 under it · hopS one jump, hopsS several, one after the other · bandS a part of the ruler that is shaded · pinS a mark that points down at it
       sentence  rowP(parts, size) where each part of a sentence goes, so that the numbers can move from 2⁵ = 32 to log₂ 32 = 5 (sentS)
       graphs    expS(sp, key, F, a, o) y = a^x; o.fold from 0 to 1 turns it over the line y = x, and then it is y = log_a x · foldP(p, t) the same for a point ================= */
  const gcdL = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b) [a, b] = [b, a % b]; return a || 1; };
  const Q = (n, d) => { d = d == null ? 1 : d; if(d < 0){ n = -n; d = -d; } const g = gcdL(n, d); return { n:n / g || 0, d:d / g }; };
  function toQ(v){
    if(v && typeof v === "object") return v; if(typeof v === "string"){ const m = v.split("/"); if(m.length === 2) return Q(+m[0], +m[1]); const z = toQ(+v); if(/\./.test(v)) z.dc = true; return z; }
    let d = 1; while(d < 1e9 && Math.abs(v * d - Math.round(v * d)) > 1e-9 * Math.max(1, Math.abs(v * d))) d *= 10; return Q(Math.round(v * d), d);
  }
  const qv = q => q.n / q.d, sameQ = (a, b) => a.n === b.n && a.d === b.d, mulQ = (a, b) => { const z = Q(a.n * b.n, a.d * b.d); if((a.dc || b.dc) && z.d > 1) z.dc = true; return z; }, negQ = q => Q(-q.n, q.d), Q1 = Q(1);
  const powQ = (b, k) => { let r = Q1; const f = k < 0 ? Q(b.d, b.n) : b; for(let i = 0; i < Math.abs(k); i++) r = mulQ(r, f); return r; };
  function facN(n, s, M){ for(let p = 2; p * p <= n; p++) while(n % p === 0){ M.set(p, (M.get(p) || 0) + s); n /= p; } if(n > 1) M.set(n, (M.get(n) || 0) + s); return M; }
  const facQ = q => { const M = facN(q.d, -1, facN(q.n, 1, new Map())); return M; };
  function exLog(b, n){ if(n.n <= 0 || b.n <= 0 || sameQ(b, Q1)) return null; if(sameQ(n, Q1)) return Q(0); const B = facQ(b), N = facQ(n); if(B.size !== N.size) return null; let r = null; for(const [p, e] of B){ if(!N.has(p)) return null; const z = Q(N.get(p), e); if(r && !sameQ(r, z)) return null; r = z; } return r; }
  function rootQ(b, m){ let n = 1, d = 1; for(const [p, e] of facQ(b)){ if(e % m) return null; if(e > 0) n *= Math.pow(p, e / m); else d *= Math.pow(p, -e / m); } return Q(n, d); }
  const logV = (b, n) => Math.log(typeof n === "number" ? n : qv(n)) / Math.log(typeof b === "number" ? b : qv(b)), decOf = b => b.n % 10 === 0 && b.d === 1 || b.n === 1 && b.d === 10;

  /* ---------------- writing ---------------- */
  const EQ0 = t => `<span class="nw eqn">${t}</span>`;
  /* 1/8 is written as a fraction, but one that was given as a decimal (dc), or with base 10 (dec), stays a decimal */
  const isTen = d => { while(d % 10 === 0) d /= 10; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; }, decQ = q => vs(q.n / q.d, 9);
  /* on the board: 32, 1/8 (small numbers, with a slanted line), 0.01, or a letter */
  const tT = (v, dec) => typeof v === "string" ? `~${v}~` : v.d === 1 ? vs(v.n) : (dec || v.dc) && isTen(v.d) ? decQ(v) : (v.n < 0 ? MINUS : "") + `^{${Math.abs(v.n)}}\u2044_{${v.d}}`;
  const tH = (v, dec) => typeof v === "string" ? LV(v) : v.d === 1 ? vs(v.n) : (dec || v.dc) && isTen(v.d) ? decQ(v) : (v.n < 0 ? MINUS : "") + FR(vs(Math.abs(v.n)), vs(v.d));
  const eH = e => tH(e), col1 = (c, cls, h) => c ? `<b class="${cls}">${h}</b>` : h, brQ = (b, h) => typeof b !== "string" && b.d !== 1 && !b.dc ? `(${h})` : h;
  const PW0 = (b, e, o) => `${col1(o && o.c, "cTimes", brQ(b, tH(b, o && o.dec)))}<sup>${col1(o && o.c, "cStep", e == null ? "?" : eH(e))}</sup>`, LG0 = (b, n, o) => `<span class="lg">log</span><sub>${col1(o && o.c, "cTimes", tH(b, o && o.dec))}</sub>\u202f${n && typeof n !== "string" && n.n < 0 ? `(${tH(n, o && o.dec)})` : col1(o && o.c, "cStart", n == null ? "?" : tH(n, o && o.dec))}`;
  const PW = (b, e, o) => EQ0(PW0(b, e, o)), LG = (b, n, o) => EQ0(LG0(b, n, o));
  const eqPW = (b, e, n, o) => EQ0(`${PW0(b, e, o)} = ${col1(o && o.c, "cStart", n == null ? "?" : tH(n, o && o.dec))}`), eqLG = (b, e, n, o) => EQ0(`${LG0(b, n, o)} ${o && o.ap ? "≈" : "="} ${col1(o && o.c, "cStep", e == null ? "?" : typeof e === "number" ? vs(e) : tH(e))}`);
  /* a base inside a longer piece of board text: ½, or 1/6 */
  const sT = v => typeof v === "string" ? `~${v}~` : v.d === 1 ? vs(v.n) : VF[v.n + "/" + v.d] || `${v.n}/${v.d}`;
  const bigW = v => v >= 1e12 ? vs(v / 1e12, 1) + " trillion" : v >= 1e9 ? vs(v / 1e9, 1) + " billion" : v >= 1e6 ? vs(v / 1e6, 1) + " million" : vs(v, 3);
  const sfT = (v, n) => { const a = Math.abs(v); if(!a) return "0"; const k = Math.floor(Math.log10(a) + 1e-9), dp = Math.max(0, n - 1 - k), r = +a.toFixed(dp); return (v < 0 ? MINUS : "") + (k >= n ? vs(Math.round(a / Math.pow(10, k - n + 1)) * Math.pow(10, k - n + 1)) : dp ? r.toFixed(dp) : vs(r)); };

  /* ---------------- questions: the first choice is the right one, then up to two wrong ones, each with its reason ---------------- */
  /* a choice with two or more logarithms in it may go onto a second line, after a sign and never inside a logarithm */
  const brkL = h => (h.match(/class="lg"/g) || []).length > 1 || h.replace(/<[^>]+>/g, "").length > 17 && /class="lg"/.test(h) ? h.replace(/ ([=≈×÷+\u2212]) /g, "\u00a0$1 ") : h;
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<sup>/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push([id, brkL(String(h))]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a short piece of maths stays on one line */
  const shortE = t => { if(typeof t !== "string" || t.indexOf("eqn") < 0) return t; const d = document.createElement("div"); d.innerHTML = t; [...d.querySelectorAll(".eqn")].forEach(e => { e.classList.add("sn"); const n = e.nextSibling; if(n && n.nodeType === 3 && /^[.,?:]/.test(n.data)){ e.append(n.data[0]); n.data = n.data.slice(1); } if(e.textContent.length > 12) e.innerHTML = e.innerHTML.replace(/(?: |&nbsp;)([=≈])(?: |&nbsp;)/g, "&nbsp;<wbr>$1&nbsp;"); }); return d.innerHTML; };
  /* the full stop after a fraction stays with it */
  const frE = t => typeof t !== "string" ? t : t.replace(/(<span class="fr"><span class="fn">[^<]*<\/span><span class="fd">[^<]*<\/span><\/span>(?:<\/b>)?)([.,?:])/g, '<span class="nw">$1$2</span>');
  function logAdd(add0, q){ const hy = t => shortE(frE(t)); return (id, t, tip, o) => { t = hy(t); tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1]), ...z.slice(2)]); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(!o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } if(o && o.w) o.w = o.w.map(z => z.sent && typeof z.sent === "string" ? Object.assign({}, z, { sent:hy(z.sent) }) : z); add0(id, t, tip, o); }; }

  /* ---------------- the ruler ---------------- */
  const rulF = (x0, x1, v0, v1) => ({ x:x0, R:x1, v0, v1, s:(x1 - x0) / (v1 - v0), X:v => x0 + (v - v0) / (v1 - v0) * (x1 - x0), V:x => v0 + (x - x0) / (x1 - x0) * (v1 - v0) });
  /* o = { b the base, h how tall, lev 0 whole steps, 1 tenths, 2 hundredths · num(v), cnt(v): how much of the number on the ruler, and of the step under it, is there (0 to 1) · must: steps whose numbers are always written · hot(v) a step to pick out
           part { m, o } each step cut into m equal smaller ones · cap the words under it · dec, o, cntO, words: millions in words } → the y under everything */
  function rulS(sp, key, F, y, o){
    const u = G.u, h = o.h || u * 2.1, op = o.o == null ? 1 : o.o, lev = o.lev || 0, st = Math.pow(10, -lev), pad = u * .55, i0 = Math.ceil((F.v0 - 1e-6) / st), i1 = Math.floor((F.v1 + 1e-6) / st), fN = o.fs || u * .98, fC = fN * 1.02, px = F.s * st; let t = "";
    for(let i = i0; i <= i1; i++){ const x = F.X(i * st), big = lev === 0 || i % 10 === 0 || i % 5 === 0; if(lev === 0 || px > 3) t += `M${f1(x)} ${f1(y)}v${f1(big ? h * .24 : h * .15)}`; }
    let p = ""; if(o.part && o.part.o > 0) for(let i = Math.ceil(F.v0 * o.part.m - 1e-6); i <= F.v1 * o.part.m + 1e-6; i++) if(i % o.part.m) p += `M${f1(F.X(i / o.part.m))} ${f1(y)}v${f1(h * .2)}`;
    sp.push(rawS(key, `${rect(F.x - pad, y, F.R - F.x + 2 * pad, h, u * .35, "#fefce8", "#e3d8a3", 1.6)}<path d="M${f1(F.x - pad + u * .2)} ${f1(y)}H${f1(F.R + pad - u * .2)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/><path d="${t}" stroke="${COL.line}" stroke-width="2"/>${p ? `<path d="${p}" stroke="${COL.tealD}" stroke-width="2" opacity="${o.part.o.toFixed(2)}"/>` : ""}`, { z:1, o:op }));
    /* the numbers: 1 first, then the ones that are needed, then the others where there is room */
    const L = [], cand1 = []; for(let i = i0; i <= i1; i++) cand1.push(r6(i * st)); if(o.part && o.part.o > 0) for(let i = Math.ceil(F.v0 * o.part.m - 1e-6); i <= F.v1 * o.part.m + 1e-6; i++) if(i % o.part.m) cand1.push(i / o.part.m);
    const mu = (o.must || []).map(r6), rank = v => mu.includes(r6(v)) ? 0 : Math.abs(v) < 1e-9 ? 1 : lev && !isInt(v / st / 10) ? isInt(v / st / 5) ? 3 : 4 : isInt(v) ? 2 : 3;
    const nT = v => o.nT ? o.nT(v) : isInt(v) ? (w => o.words && qv(w) >= 1e6 ? bigW(qv(w)) : tT(w, decOf(o.b)))(powQ(o.b, Math.round(v))) : o.part && lev === 0 ? tT(powQ(o.part.r, Math.round(v * o.part.m))) : sfT(Math.pow(qv(o.b), v), lev + 2);
    cand1.sort((a, b) => rank(a) - rank(b) || Math.abs(a) - Math.abs(b)); const put = (row, v, w) => { const x = F.X(v), r = row.some(z => Math.abs(z.x - x) < (z.w + w) / 2 + u * .34); if(r) return false; row.push({ x, w }); return true; }, rN = [], rC = [];
    const part0 = v => o.part && !isInt(v);
    cand1.forEach(v => {
      const T = nT(v), fr = /^\^\{(\d+)\}\u2044_\{(\d+)\}$/.exec(T), two = fr ? [fr[1], fr[2]] : / /.test(T) ? T.split(" ") : [T], f = two.length > 1 || part0(v) ? fN : fN * clamp((px * .97 - u * .34) / txW(T, fN), .7, 1), w = Math.max(...two.map(z => txW(z, two.length > 1 ? f * .8 : f))), a = o.num ? o.num(v) : 1, hot = o.hot && o.hot(v), id = key + "n" + Math.round(v * 1e4), part = o.part && !isInt(v);
      if(a > .01 && (part ? o.part.o > 0 : 1) && put(rN, v, w)){ const c = part ? COL.tealD : COL.start, oo = op * a * (part ? o.part.o : 1); if(two.length > 1) two.forEach((z, j) => txc(sp, id + j, F.X(v), y + h * (.42 + j * .37), z, f * .8, { c, o:oo })), fr ? sp.push(rawS(id + "f", `<path d="M${f1(F.X(v) - w * .56)} ${f1(y + h * .605)}h${f1(w * 1.12)}" stroke="${c}" stroke-width="1.5"/>`, { z:3, o:oo })) : 0; else txc(sp, id, F.X(v), y + h * .62, T, f, { c, o:oo }); if(hot) ringB(sp, id + "r", F.X(v) - w / 2 - u * .3, y + h * .3, w + u * .6, h * .64, COL.start, { o:oo }); }
      const b = o.cnt ? o.cnt(v) : 0; if(b > .01){ const s = o.cT ? o.cT(v) : lev ? vs(v, lev) : isInt(v) ? vs(v) : tT(Q(Math.round(v * o.part.m), o.part.m)), fs = lev || isInt(v) ? fC : fC * 1.16; if(put(rC, v, txW(s, fs) + u * .16)) txc(sp, key + "c" + Math.round(v * 1e4), F.X(v), y + h + fC * .82, s, fs, { c:COL.step, o:op * b }); }
    });
    let yb = y + h + (o.cnt ? fC * 1.5 : 0); if(o.cap){ const f = fitF(o.cap, F.R - F.x + pad * 2, u * .84, "ui"); txc(sp, key + "cap", (F.x + F.R) / 2, yb + f * .62, o.cap, f, { cls:"ui", c:COL.step, o:op * (o.capO == null ? 1 : o.capO) }); yb += f * 1.3; } return yb;
  }
  /* a jump from step a to step b, above the ruler. o = { t how much of it is drawn, lab, c, hh, o, z } */
  function hopS(sp, key, F, y, a, b, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= .01) return; const u = G.u, xa = F.X(a), xb = F.X(b), w = Math.abs(xb - xa), hh = o.hh || clamp(w * .42, u * .85, u * 2.4), c = o.c || COL.step, op = o.o == null ? 1 : o.o, P = [], n = 22, y0 = y - u * .16;
    for(let i = 0; i <= n; i++){ const s = i / n * t; P.push([lerp(xa, xb, s), y0 - hh * 4 * s * (1 - s)]); } const e = P[n], q = P[n - 2], z = Math.min(u * .58, w * .36);
    if(z > 1.5){ const d = unit2(q, e), m = [-d[1], d[0]]; sp.push(rawS(key + "h", `<path d="M${f1(e[0])} ${f1(e[1])}L${f1(e[0] - d[0] * z + m[0] * z * .5)} ${f1(e[1] - d[1] * z + m[1] * z * .5)}L${f1(e[0] - d[0] * z - m[0] * z * .5)} ${f1(e[1] - d[1] * z - m[1] * z * .5)}Z" fill="${c}"/>`, { z:o.z || 2, o:op, fi:[0, .01] })); P.splice(n - 1, 2, [e[0] - d[0] * z * .6, e[1] - d[1] * z * .6]); }
    sp.push(plS(key, P, c, { sw:Math.max(2.4, u * .16), z:o.z || 2, o:op, soft:true, fi:[0, .01] }));
    if(o.lab && t > .5) txc(sp, key + "t", (xa + xb) / 2, y0 - hh - u * .62, o.lab, o.fs || u * .92, { c, o:op * seg(t, .5, .9) });
  }
  /* n jumps from step a, forwards or backwards, one after the other as t goes from 0 to 1 */
  function hopsS(sp, key, F, y, a, n, t, o){
    o = o || {}; const N = Math.abs(n), d = Math.sign(n) * (o.by || 1), w = F.s * Math.abs(d), one = o.lab && txW(o.lab, o.fs || G.u * .92) > w - 3;
    for(let i = 0; i < N; i++){ const z = clamp(t * N - i, 0, 1); hopS(sp, key + i, F, y, a + i * d, a + (i + 1) * d, Object.assign({}, o, { t:z, lab:one ? "" : o.lab })); }
    if(one && t > 0) txc(sp, key + "all", clamp(F.X(a + n * (o.by || 1) / 2), F.x + G.u * 2, F.R - G.u * 2), y - clamp(w * .42, G.u * .85, G.u * 2.4) - G.u * .85, `${o.lab} each time`, G.u * .92, { c:o.c || COL.step, o:seg(t, 0, .3) * (o.o == null ? 1 : o.o) });
  }
  const bandS = (sp, key, F, y, h, a, b, o) => sp.push(rawS(key, rect(F.X(a), y, F.X(b) - F.X(a), h, 3, (o && o.c) || "#fbcfe8"), { z:(o && o.z) || 1, o:(o && o.o != null ? o.o : .7) }));
  /* a mark over the ruler: words in a box, and a point on the edge */
  function pinS(sp, key, F, y, v, words, o){
    o = o || {}; const u = G.u, c = o.c || COL.unk, fs = o.fs || u * 1.08, w = txW(words, fs, o.cls) + fs * .9, x = F.X(v), hh = o.up || u * .9, bx = clamp(x, (o.x0 == null ? 3 : o.x0) + w / 2, (o.x1 == null ? G.W - 3 : o.x1) - w / 2), op = o.o == null ? 1 : o.o, yb = y - hh, H = fs * 1.5, a = clamp(x, bx - w / 2 + u * .5, bx + w / 2 - u * .5);
    sp.push(rawS(key, `<path d="M${f1(a - u * .3)} ${f1(yb - 1)}L${f1(x)} ${f1(y - 1)}L${f1(a + u * .3)} ${f1(yb - 1)}Z" fill="${c}"/>${rect(bx - w / 2, yb - H, w, H, H * .3, o.fill || c)}`, { z:3, o:op })); txc(sp, key + "t", bx, yb - H / 2, words, fs, { c:o.tc || "#fff", o:op, z:4, cls:o.cls || "mt" }); return { x0:bx - w / 2, x1:bx + w / 2, y0:yb - H, y1:y };
  }

  /* ---------------- a sentence in parts: { k its name, h the words, c the colour, up 1 for a power, −1 for a base below the line } ---------------- */
  function rowP(L, fs){ let x = 0; const P = L.map(p => { const f = p.up ? fs * .66 : fs, w = txW(p.h, f), q = { k:p.k, h:p.h, c:p.c, x:x + w / 2, dy:p.up === 1 ? -.42 * fs : p.up === -1 ? .16 * fs : 0, fs:f, w }; x += w + (p.gap || 0) * fs; return q; }); P.w = x; return P; }
  const pwP = (b, e, n, dec) => { const f = typeof b !== "string" && b.d !== 1 && !((dec || b.dc) && isTen(b.d)); return [...(f ? [{ k:"(", h:"(", c:COL.line }] : []), { k:"b", h:tT(b, dec), c:COL.times }, ...(f ? [{ k:")", h:")", c:COL.line }] : []), { k:"e", h:e == null ? "?" : tT(e), c:COL.step, up:1 }, { k:"=", h:"\u2009=\u2009", c:COL.line }, { k:"n", h:n == null ? "?" : tT(n, dec), c:COL.start }]; };
  const lgP = (b, e, n, dec) => [{ k:"log", h:"log", c:COL.ink }, { k:"b", h:tT(b, dec), c:COL.times, up:-1, gap:.12 }, { k:"n", h:n == null ? "?" : typeof n !== "string" && n.n < 0 ? `(${tT(n, dec)})` : tT(n, dec), c:COL.start }, { k:"=", h:"\u2009=\u2009", c:COL.line }, { k:"e", h:e == null ? "?" : tT(e), c:COL.step }];
  /* o = { show(part) 0 to 1, from: { part: { x, y, fs } }, t } → where each part is */
  function sentS(sp, key, xc, y, fs, L, o){
    o = o || {}; const P = rowP(L, fs), x0 = xc - P.w / 2, at = {}; P.forEach(p => { const a = { x:x0 + p.x, y:y + p.dy, fs:p.fs, w:p.w }; at[p.k] = a; const s = o.show ? o.show(p.k) : 1; if(s <= .01) return; const f = o.from && o.from[p.k], t = f ? ease(clamp(o.t, 0, 1)) : 1; txc(sp, key + p.k, f ? lerp(f.x, a.x, t) : a.x, f ? lerp(f.y, a.y, t) - Math.sin(t * Math.PI) * G.u * .8 : a.y, p.h, f ? lerp(f.fs, a.fs, t) : a.fs, { c:p.c, o:s * (o.o == null ? 1 : o.o), z:4 }); }); at.w = P.w; return at;
  }

  /* ---------------- y = a^x, turned over the line y = x ---------------- */
  const foldP = (p, t) => { const m = (p[0] + p[1]) / 2, k = Math.cos(Math.PI * clamp(t, 0, 1)); return [m + (p[0] - m) * k, m + (p[1] - m) * k]; };
  /* o = { fold, c, o, d how much is drawn, from its left-hand end, dash, sw, go:false no arrowheads } */
  function expS(sp, key, F, a, o){
    o = o || {}; const u = G.u, la = Math.log(a), T = [], lo = Math.min(F.x0, F.y0), hi = Math.max(F.x1, F.y1), n = 130, c = o.c || COL.tealD, op = o.o == null ? 1 : o.o, fold = o.fold || 0; for(let i = 0; i <= n; i++) T.push(lerp(lo, hi, i / n)); if(Math.abs(la) > .02) for(let i = 1; i <= n; i++){ const t = Math.log(hi * i / n) / la; if(t > lo && t < hi) T.push(t); }
    T.sort((p, q) => p - q); const P = [], pad = .02; T.forEach(t => { const y = Math.exp(la * t); if(y > hi * 1.6) return; const p = foldP([t, y], fold); if(p[0] >= F.x0 + pad && p[0] <= F.x1 - pad && p[1] >= F.y0 + pad && p[1] <= F.y1 - pad) P.push(F.P(p)); }); if(P.length < 3) return;
    if(fold > .5 && P[0][0] > P[P.length - 1][0]) P.reverse(); const d = o.d == null ? 1 : o.d, m = Math.max(2, Math.round(P.length * d)), R = P.slice(0, m); sp.push(plS(key, R, c, { sw:o.sw || Math.max(3, u * .22), o:op, z:o.z || 2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null }));
    if(o.go === false) return; const hd = (p, q) => { const g = unit2(p, q), k = [-g[1], g[0]], s = u * .66; return `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - g[0] * s + k[0] * s * .5)} ${f1(q[1] - g[1] * s + k[1] * s * .5)}L${f1(q[0] - g[0] * s - k[0] * s * .5)} ${f1(q[1] - g[1] * s - k[1] * s * .5)}Z" fill="${c}"/>`; }, bk = (i, s) => { let j = i; while(P[j + s] && dist(P[j], P[i]) < u * .5) j += s; return P[j]; }; sp.push(rawS(key + "go", hd(bk(0, 1), P[0]) + (d >= 1 ? hd(bk(P.length - 1, -1), P[P.length - 1]) : ""), { z:o.z || 2, o:op }));
  }
