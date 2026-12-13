  /* =====================================================================
     THE POWERS LADDER — THE WORKSHEET'S BANK (2026-12-13)
     The picture is the teaching tool's: a ladder whose rungs are the powers
     of one base. Up a rung is × b, down a rung is ÷ b, b⁰ = 1 is the ground
     rung, and the rungs below the ground are the negative indices. Lined up
     by value, the ladder of 4 lands on every second rung of the ladder of 2.
     Cut each rung into n equal small steps and the index counts small steps:
     b^(1/n) is the number that, multiplied by itself n times, makes b.
     Every value here is an exact fraction p/q of whole numbers; every
     question carries its answer, and the test harness re-derives each one
     from the question alone.
     ===================================================================== */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] != null ? WORD[n] : String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* the whole-number n-th root, or null */
  function iroot(b, n){ const r = Math.round(Math.pow(b, 1 / n)); for(const c of [r - 1, r, r + 1]) if(c > 0 && Math.pow(c, n) === b) return c; return null; }
  /* b = r^k for the smallest r: [r, k] */
  function rootBase(b){ for(let k = 6; k >= 2; k--){ const r = iroot(b, k); if(r && r > 1) { const [r2, k2] = rootBase(r); return [r2, k * k2]; } } return [b, 1]; }
  const thou = s => { const t = String(s); return t.replace(/^-/, "").length > 4 ? t.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : t; };

  /* ---------------- exact values: p/q, q > 0, lowest terms ---------------- */
  function R(p, q){ q = q == null ? 1 : q; if(q < 0){ p = -p; q = -q; } const g = gcd(p, q) || 1; return { p:p / g, q:q / g }; }
  const rMul = (a, b) => R(a.p * b.p, a.q * b.q);
  const rEq = (a, b) => a.p === b.p && a.q === b.q;
  const rNum = a => a.p / a.q;
  /* b^n for a whole-number base (or a fraction base {p, q}) and a whole-number index */
  function pw(b, n){
    const B = typeof b === "number" ? R(b) : b;
    const P = Math.pow(B.p, Math.abs(n)), Q = Math.pow(B.q, Math.abs(n));
    return n >= 0 ? R(P, Q) : R(Q, P);
  }
  /* b^(m/n) when it is exact */
  function pwF(b, m, n){ const r = iroot(b, n); return r == null ? null : pw(r, m); }
  /* a terminating decimal written exactly (only for q a power of 10 or 2·5 mix) */
  function decS(a){
    let q = a.q, k = 0; while(q % 2 === 0){ q /= 2; k++; } let j = 0; while(q % 5 === 0){ q /= 5; j++; }
    if(q !== 1) return null;
    const d = Math.max(k, j), scaled = a.p * Math.pow(10, d) / a.q;
    if(!d) return thou(scaled);
    const s = String(Math.abs(scaled)).padStart(d + 1, "0");
    return (scaled < 0 ? "−" : "") + s.slice(0, -d) + "." + s.slice(-d);
  }

  /* =====================================================================
     THE MATHS AS HTML (on the paper)
     ===================================================================== */
  const LV = l => `<i class="lv">${l}</i>`;
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const neg = s => String(s).replace(/^-/, "−");
  const OP = s => `<span class="opS">${s}</span>`;
  const EQ = `<span class="eqS">=</span>`;
  const TIMES = OP("×");
  const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
  const RT = (x, n) => `<span class="rad">${n && n > 2 ? `<span class="rix">${n}</span>` : ""}${RSV}<span class="rx">${x}</span></span>`;
  /* a value: a whole number, a fraction, or (dec) a decimal when it terminates */
  const vH = (a, dec) => { if(a.q === 1) return neg(thou(a.p)); if(dec){ const d = decS(a); if(d) return d; } return (a.p < 0 ? "−" : "") + hf(thou(Math.abs(a.p)), thou(a.q)); };
  const baseH = b => typeof b === "number" ? thou(b) : typeof b === "string" ? b : `(${hf(b.p, b.q)})`;
  /* b^n, and b^(m/n) with the index a small stacked fraction (never a mixed number: the tool's rule) */
  const PW = (b, n) => `<span class="nw">${baseH(b)}<sup>${neg(n)}</sup></span>`;
  const SFR = (m, n) => `<span class="sfr"><span>${m}</span><span>${n}</span></span>`;
  function PF(b, m, n){
    const g = gcd(m, n), M = m / g, N = n / g;
    if(N === 1) return PW(b, M);
    return `<span class="nw">${baseH(b)}<sup class="fi">${M < 0 ? "−" : ""}${SFR(Math.abs(M), N)}</sup></span>`;
  }
  /* boxes: a term, an index (raised), a fractional index (two raised boxes) */
  const bx = (cls, v) => `<span class="bx${cls ? " " + cls : ""}${v != null ? " k" : ""}">${v != null ? v : ""}</span>`;
  const pwB = v => `<sup class="pb${v != null ? " k" : ""}">${v != null ? neg(v) : ""}</sup>`;
  const fiB = (m, n) => `<sup class="fi"><span class="sfr bxf"><span>${pwBox(m)}</span><span>${pwBox(n)}</span></span></sup>`;
  const pwBox = v => `<span class="pbx${v != null ? " k" : ""}">${v != null ? neg(v) : ""}</span>`;
  const MQ = h => `<span class="mq">${h}</span>`;
  const LN = `<span class="ln"></span>`;

  /* =====================================================================
     TEXT IN SVG (the ladders): estimated widths, powers with raised
     indices, stacked fractions. Sizes are in mm.
     ===================================================================== */
  const CW = ch => /[0-9]/.test(ch) ? .52 : ch === " " || ch === " " ? .22 : /[+−×=]/.test(ch) ? .78 : /[()]/.test(ch) ? .36 : ch === "." ? .28 : /[a-z]/i.test(ch) ? .52 : .55;
  const tw = (s, fs) => [...String(s)].reduce((w, ch) => w + CW(ch) * fs, 0);
  const XE = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svgOpen = (W, H, cls) => `<svg class="${cls || "pic"}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm" viewBox="0 0 ${W.toFixed(2)} ${H.toFixed(2)}" aria-hidden="true">`;
  const T = (x, y, s, fs, o) => { o = o || {}; return `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${fs.toFixed(2)}" class="${o.cls || "svT"}" fill="${o.fill || "#111827"}"${o.anchor ? ` text-anchor="${o.anchor}"` : ""}${o.it ? ' font-style="italic"' : ""}>${XE(s)}</text>`; };
  /* width of an index: whole (n) or a stacked fraction {m, n} */
  function idxW(idx, fs){
    if(idx == null) return 2.6 * fs / 3.4;
    if(idx.box) return idx.frac ? 2.6 * fs / 3.4 : 2.9 * fs / 3.4;
    if(idx.m == null) return tw(neg(idx.n), fs * .62);
    return (idx.m < 0 ? tw("−", fs * .58) : 0) + Math.max(tw(Math.abs(idx.m), fs * .58), tw(idx.n, fs * .58)) + .1 * fs;
  }
  const powW = (base, idx, fs) => tw(base, fs) + .08 * fs + idxW(idx, fs);
  /* base with a raised index at (x, y) baseline; anchor "start" or "end" */
  function svPow(x, y, base, idx, fs, o){
    o = o || {};
    const W = powW(base, idx, fs), fill = o.fill || "#111827";
    let cx = o.anchor === "end" ? x - W : o.anchor === "middle" ? x - W / 2 : x, s = "";
    s += T(cx, y, base, fs, { fill, it:o.it });
    cx += tw(base, fs) + .08 * fs;
    if(idx && idx.box){
      const bw = idxW(idx, fs), bh = idx.frac ? fs * .5 : fs * .62;
      if(idx.frac){
        s += `<rect x="${cx.toFixed(2)}" y="${(y - fs * 1.3).toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx=".35" fill="#fff" stroke="#111827" stroke-width=".22"/>`;
        s += `<rect x="${cx.toFixed(2)}" y="${(y - fs * .72).toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx=".35" fill="#fff" stroke="#111827" stroke-width=".22"/>`;
      } else s += `<rect x="${cx.toFixed(2)}" y="${(y - fs * 1.12).toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx=".4" fill="#fff" stroke="#111827" stroke-width=".25"/>`;
      return s;
    }
    if(idx.m == null){ s += T(cx, y - fs * .44, neg(idx.n), fs * .62, { fill:o.idxFill || fill }); return s; }
    const f2 = fs * .58, ifill = o.idxFill || fill;
    if(idx.m < 0){ s += T(cx, y - fs * .62, "−", f2, { fill:ifill }); cx += tw("−", f2); }
    const fw = Math.max(tw(Math.abs(idx.m), f2), tw(idx.n, f2)) + .1 * fs, mid = cx + fw / 2;
    s += T(mid, y - fs * .98, String(Math.abs(idx.m)), f2, { fill:ifill, anchor:"middle" });
    s += `<line x1="${(cx + .1).toFixed(2)}" y1="${(y - fs * .84).toFixed(2)}" x2="${(cx + fw - .1).toFixed(2)}" y2="${(y - fs * .84).toFixed(2)}" stroke="${ifill}" stroke-width="${(fs * .05).toFixed(3)}"/>`;
    s += T(mid, y - fs * .34, String(idx.n), f2, { fill:ifill, anchor:"middle" });
    return s;
  }
  /* a value on the ladder: a pill with the number (or a fraction, or a decimal), or a blank box to write in */
  const valW = (v, fs) => v == null ? 11 : v.s != null ? Math.max(8, tw(v.s, fs) + 3) : Math.max(8, Math.max(tw(v.n, fs * .74), tw(v.d, fs * .74)) + 3);
  function svVal(cx, cy, v, fs, o){
    o = o || {};
    const W = o.w || valW(v, fs), H = v && v.d != null ? fs * 1.9 : fs * 1.5;
    if(v == null) return `<rect x="${(cx - W / 2).toFixed(2)}" y="${(cy - H / 2).toFixed(2)}" width="${W.toFixed(2)}" height="${H.toFixed(2)}" rx="1" fill="#fff" stroke="#111827" stroke-width=".3"/>`;
    const fill = o.key ? "#15803d" : "#14532d", bg = o.key ? "#f0fdf4" : "#f8fafc", bd = o.key ? "#86efac" : "#cbd5e1";
    let s = `<rect x="${(cx - W / 2).toFixed(2)}" y="${(cy - H / 2).toFixed(2)}" width="${W.toFixed(2)}" height="${H.toFixed(2)}" rx="1" fill="${bg}" stroke="${bd}" stroke-width=".3"/>`;
    if(v.s != null) return s + T(cx, cy + fs * .34, v.s, fs, { fill, anchor:"middle" });
    const f2 = fs * .74, fw = Math.max(tw(v.n, f2), tw(v.d, f2)) + .6;
    s += T(cx, cy - fs * .16, v.n, f2, { fill, anchor:"middle" });
    s += `<line x1="${(cx - fw / 2).toFixed(2)}" y1="${(cy - .05).toFixed(2)}" x2="${(cx + fw / 2).toFixed(2)}" y2="${(cy - .05).toFixed(2)}" stroke="${fill}" stroke-width=".22"/>`;
    s += T(cx, cy + fs * .74, v.d, f2, { fill, anchor:"middle" });
    return s;
  }
  /* a value for the ladder from an exact value */
  const svV = (a, dec) => { if(a.q === 1) return { s:thou(a.p) }; if(dec){ const d = decS(a); if(d) return { s:d }; } return { n:thou(a.p), d:thou(a.q) }; };

  /* =====================================================================
     THE LADDERS IN MM
     ===================================================================== */
  const C_RAIL = "#92400e", C_RUNG = "#b45309", C_GROUND = "#16a34a", C_SOIL = "#f7efe3";
  /* one ladder of base b from rung lo to rung hi.
     o.lab(j) → index object for the label ({n}, {m, n}, {box:true} or null = no label);
     o.val(j) → a value object, null (a blank box) or undefined (none);
     o.sub = n cuts each rung into n small steps (j then counts small steps: j/n of a rung);
     o.base = the base's text ("a" for an unknown base, set in italics);
     o.hl = j to mark with a dashed band. */
  function ladderSVG(o){
    const fs = o.fs || 3.4, sub = o.sub || 1, lo = o.lo, hi = o.hi;
    const vals = [], labs = [];
    for(let j = lo; j <= hi; j++){ labs.push([j, o.lab(j)]); vals.push([j, o.val ? o.val(j) : undefined]); }
    const anyFrac = vals.some(([, v]) => v && v.d != null) || (sub > 1 && labs.some(([, l]) => l && l.m != null));
    const g = o.g || (anyFrac ? 8.6 : 6.6);
    const labW = Math.max(9, ...labs.map(([, l]) => l ? powW(o.base, l, fs) : 0)) + 1.5;
    const pillW = Math.max(11, ...vals.map(([, v]) => v === undefined ? 0 : valW(v, fs)));
    const x1 = labW + 1.8, x2 = x1 + 8, px = x2 + 3.4 + pillW / 2;
    const top = 4.2, rows = hi - lo, H = top + rows * g + (lo < 0 ? 5.5 : 4), W = px + pillW / 2 + (o.brace ? 13 : 1.5);
    const y = j => top + (hi - j) * g;
    let s = svgOpen(W, H, "pic lad");
    const y0 = lo <= 0 && hi >= 0 ? y(0) : null;
    if(y0 != null && lo < 0) s += `<rect x="0" y="${(y0 + .4).toFixed(2)}" width="${W.toFixed(2)}" height="${(H - y0 - .4).toFixed(2)}" fill="${C_SOIL}"/>`;
    if(o.hl != null) s += `<rect x=".4" y="${(y(o.hl) - g * .46).toFixed(2)}" width="${(W - .8).toFixed(2)}" height="${(g * .92).toFixed(2)}" rx="1.2" fill="#eff6ff" stroke="#93c5fd" stroke-width=".3" stroke-dasharray="1 .7"/>`;
    s += `<line x1="${x1}" y1="${(y(hi) - 2.6).toFixed(2)}" x2="${x1}" y2="${(y(lo) + (lo < 0 ? 2.6 : .6)).toFixed(2)}" stroke="${C_RAIL}" stroke-width=".9"/>`;
    s += `<line x1="${x2}" y1="${(y(hi) - 2.6).toFixed(2)}" x2="${x2}" y2="${(y(lo) + (lo < 0 ? 2.6 : .6)).toFixed(2)}" stroke="${C_RAIL}" stroke-width=".9"/>`;
    for(let j = lo; j <= hi; j++){
      const whole = j % sub === 0, yy = y(j);
      if(whole) s += `<line x1="${x1}" y1="${yy.toFixed(2)}" x2="${x2}" y2="${yy.toFixed(2)}" stroke="${j === 0 ? C_GROUND : C_RUNG}" stroke-width="${j === 0 ? .9 : .65}"/>`;
      else s += `<line x1="${x1}" y1="${yy.toFixed(2)}" x2="${x2}" y2="${yy.toFixed(2)}" stroke="#d6a76b" stroke-width=".35" stroke-dasharray=".9 .6"/>`;
    }
    if(y0 != null) s += `<line x1="${(x1 - 2.2).toFixed(2)}" y1="${(y0 + .5).toFixed(2)}" x2="${W.toFixed(2)}" y2="${(y0 + .5).toFixed(2)}" stroke="${C_GROUND}" stroke-width=".35"/>`
      + (lo < 0 ? T(.6, y0 + 2.9, "ground", 2.1, { cls:"svL", fill:"#4d7c0f" }) : "");
    labs.forEach(([j, l]) => { if(l) s += svPow(labW, y(j) + fs * .36, o.base, l, j % sub ? fs * .86 : fs, { anchor:"end", it:o.italic, fill:l.key ? "#15803d" : null, idxFill:l.key ? "#15803d" : null }); });
    vals.forEach(([j, v]) => { if(v !== undefined) s += svVal(px, y(j), v, j % sub ? fs * .9 : fs, { key:v && v.key, w:pillW }); });
    if(o.brace){
      const [ja, jb, txt] = o.brace, ya = y(jb), yb = y(ja), bx0 = px + pillW / 2 + 1.2;
      s += `<path d="M${bx0} ${ya.toFixed(2)} q1.4 0 1.4 1.4 v${(yb - ya - 2.8).toFixed(2)} q0 1.4 -1.4 1.4" fill="none" stroke="#7c3aed" stroke-width=".3"/>`;
      s += T(bx0 + 2.1, (ya + yb) / 2 + 1.1, txt, 2.9, { cls:"svL", fill:"#6d28d9" });
    }
    return s + `</svg>`;
  }
  /* two ladders lined up by value: the ladder of r and the ladder of B = r^k beside it.
     The B-ladder's rungs land on every k-th rung of the r-ladder. o.hl = the r-rung to mark;
     o.labB(i) → index object for the B label at r-rung k·i; o.val(j) → the value at r-rung j. */
  function twoLadderSVG(o){
    const fs = o.fs || 3.3, r = o.r, k = o.k, lo = o.lo, hi = o.hi, g = o.g || (lo < 0 ? 8.2 : 6.1), labA = o.labA || (j => ({ n:j }));
    const Bs = String(Math.pow(r, k));
    const labW = Math.max(...Array.from({ length:hi - lo + 1 }, (_, t) => powW(String(r), labA(lo + t), fs))) + 1.4;
    const vals = Array.from({ length:hi - lo + 1 }, (_, t) => o.val(lo + t)), pillW = Math.max(11, ...vals.map(v => v === undefined ? 0 : valW(v, fs)));
    const labBW = Math.max(...Array.from({ length:hi - lo + 1 }, (_, t) => (lo + t) % k ? 0 : powW(Bs, o.labB((lo + t) / k) || { n:9 }, fs))) + 1.4;
    const a1 = labW + 1.6, a2 = a1 + 6.5, b1 = a2 + 7, b2 = b1 + 6.5, lbx = b2 + 1.6, px = lbx + labBW + 2.6 + pillW / 2;
    const top = 7.2, H = top + (hi - lo) * g + (lo < 0 ? 5.4 : 3.6), W = Math.max(px + pillW / 2 + 1.2, b1 + tw("ladder of " + Bs, 2.1) + .6);
    const y = j => top + (hi - j) * g;
    let s = svgOpen(W, H, "pic lad");
    const y0 = lo <= 0 && hi >= 0 ? y(0) : null;
    if(y0 != null && lo < 0) s += `<rect x="0" y="${(y0 + .4).toFixed(2)}" width="${W.toFixed(2)}" height="${(H - y0 - .4).toFixed(2)}" fill="${C_SOIL}"/>`;
    if(o.hl != null) s += `<rect x=".4" y="${(y(o.hl) - g * .46).toFixed(2)}" width="${(W - .8).toFixed(2)}" height="${(g * .92).toFixed(2)}" rx="1.2" fill="#eff6ff" stroke="#93c5fd" stroke-width=".3" stroke-dasharray="1 .7"/>`;
    const yT = y(hi) - 2.4, yB = y(lo) + (lo < 0 ? 2.4 : .6);
    [a1, a2, b1, b2].forEach(x => { s += `<line x1="${x}" y1="${yT.toFixed(2)}" x2="${x}" y2="${yB.toFixed(2)}" stroke="${C_RAIL}" stroke-width=".8"/>`; });
    for(let j = lo; j <= hi; j++){
      const yy = y(j), col = j === 0 ? C_GROUND : C_RUNG;
      s += `<line x1="${a1}" y1="${yy.toFixed(2)}" x2="${a2}" y2="${yy.toFixed(2)}" stroke="${col}" stroke-width="${j === 0 ? .85 : .6}"/>`;
      if(j % k === 0) s += `<line x1="${b1}" y1="${yy.toFixed(2)}" x2="${b2}" y2="${yy.toFixed(2)}" stroke="${col}" stroke-width="${j === 0 ? .85 : .6}"/>`;
      { const la = labA(j); s += svPow(labW, yy + fs * .36, String(r), la, fs, { anchor:"end", fill:la.key ? "#15803d" : null }); }
      if(j % k === 0){ const l = o.labB(j / k); if(l) s += svPow(lbx, yy + fs * .36, Bs, l, fs, { fill:l.key ? "#15803d" : null }); }
      const v = vals[j - lo]; if(v !== undefined) s += svVal(px, yy, v, fs, { key:v && v.key, w:pillW });
    }
    if(y0 != null) s += `<line x1="${(a1 - 2).toFixed(2)}" y1="${(y0 + .5).toFixed(2)}" x2="${W.toFixed(2)}" y2="${(y0 + .5).toFixed(2)}" stroke="${C_GROUND}" stroke-width=".35"/>`
      + (lo < 0 ? T(.6, y0 + 2.9, "ground", 2.1, { cls:"svL", fill:"#4d7c0f" }) : "");
    s += T(a2 + .6, 2.6, "ladder of " + r, 2.1, { cls:"svL", fill:"#78350f", anchor:"end" });
    s += T(b1 - .6, 2.6, "ladder of " + Bs, 2.1, { cls:"svL", fill:"#78350f" });
    return s + `</svg>`;
  }

  /* =====================================================================
     QUESTIONS — one maker per section. Each returns the question's own
     numbers and its exact answer(s).
     ===================================================================== */
  const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan"];
  function fresh(used, make, keyOf){
    let q = null;
    for(let t = 0; t < 40; t++){ q = make(); if(!q) continue; const k = keyOf(q); if(!used.has(k)){ used.add(k); return q; } }
    return q;
  }
  const inP = (o, k) => o.work.includes(k);
  /* a negative-index question's base and depth, by level: the value 1/bⁿ stays readable */
  const NEG_POOL = {
    sweet:[[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [5, 2], [10, 1], [10, 2]],
    mild:[[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [10, 2], [10, 3]],
    medium:[[2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [11, 2], [12, 2], [10, 3], [10, 4]],
    spicy:[[2, 7], [2, 8], [3, 4], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3], [12, 2], [15, 2], [10, 4], [10, 5]]
  };

  /* ---------- A: fill in the ladder ---------- */
  function qLadder(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      const b = pick([[2, 3, 10, 5], [2, 3, 4, 5, 10], [3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 7]][L]);
      let lo = [-2, -3, -3, -3][L], hi = [3, 3, 4, 3][L];
      while(Math.pow(b, hi) > 10000) hi--;
      while(Math.pow(b, -lo) > 1000) lo++;
      const dec = b === 10 && L >= 1;
      const rungs = []; for(let j = lo; j <= hi; j++) rungs.push(j);
      const gv = new Set(), gl = new Set(rungs);
      if(L === 0){ rungs.forEach(j => { if(j > 0) gv.add(j); }); }
      else if(L === 1){ const pos = rungs.filter(j => j > 0); const drop = pick(pos.slice(0, -1)); pos.forEach(j => { if(j !== drop) gv.add(j); }); gl.delete(pick(rungs.filter(j => j < 0))); gl.delete(hi); }
      else if(L === 2){ gv.add(hi); gv.add(hi - 1); gl.delete(lo); gl.delete(pick(rungs.filter(j => j > 0 && j < hi - 1))); }
      else { gv.add(2); gv.add(3); }
      return { b, lo, hi, gv, gl, dec, unknown:L === 3 };
    }, q => "lad" + q.b);
  }
  /* ---------- B: the zero index and negative indices ---------- */
  function qNeg(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      const subs = [["neg", "neg", "zero", "neg"], ["neg", "neg", "zero", "dec"], ["neg", "dec", "coef", "neg"], ["neg", "frac", "dec", "frac"]][L];
      const sub = subs[i % subs.length];
      if(sub === "zero"){ const b = L === 1 && Math.random() < .5 ? pick(["x", "a", "y"]) : rnd(2, 99); return { sub, b, n:0, ans:R(1) }; }
      if(sub === "frac"){ const [p, q] = pick([[2, 3], [1, 2], [3, 4], [2, 5], [1, 3], [3, 2], [5, 2], [4, 3]]); const n = p === 1 ? pick([2, 3]) : pick([1, 2, 2]); return { sub, b:{ p, q }, n:-n, ans:pw({ p, q }, -n) }; }
      if(sub === "dec"){ const n = [1, rnd(2, 3), rnd(3, 4), rnd(4, 5)][L]; return { sub, b:10, n:-n, ans:pw(10, -n), dec:true }; }
      if(sub === "coef"){ const [b, n] = pick([[2, 2], [2, 3], [3, 2], [5, 2], [4, 2], [10, 2]]); const c = pick([3, 5, 7].filter(c => c % b)); return { sub, b, n:-n, c, ans:R(c, Math.pow(b, n)) }; }
      const [b, n] = pick(NEG_POOL[level].filter(([b]) => b !== 10 || L === 0));
      return { sub, b, n:-n, ans:pw(b, -n), dec:false };
    }, q => q.sub + JSON.stringify(q.b) + q.n);
  }
  /* ---------- C: write as a power ---------- */
  function qToPow(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      const subs = [["neg", "pos", "neg", "one"], ["neg", "dec", "pos", "neg"], ["neg", "dec", "neg", "one"], ["two", "neg", "dec", "two"]][L];
      const sub = subs[i % subs.length];
      if(sub === "one"){ const b = rnd(2, 12); return { sub, b, v:R(1), e:0 }; }
      if(sub === "pos"){ const [b, e] = pick([[2, 5], [3, 4], [2, 6], [5, 3], [3, 3], [4, 3], [7, 2], [6, 3]]); return { sub, b, v:pw(b, e), e }; }
      if(sub === "dec"){ const e = -[1, 2, rnd(2, 4), rnd(3, 5)][L]; return { sub, b:10, v:pw(10, e), e, dec:true }; }
      if(sub === "two"){ const [r, k, E] = pick([[2, 2, 4], [2, 2, 3], [2, 3, 2], [3, 2, 2], [2, 4, 2], [2, 2, 5]]); const B = Math.pow(r, k); return { sub, b:r, B, v:pw(r, -k * E), e:-k * E, e2:-E }; }
      const [b, n] = pick(NEG_POOL[level].filter(([b]) => b !== 10));
      return { sub, b, v:pw(b, -n), e:-n };
    }, q => "v" + q.v.p + "/" + q.v.q);
  }
  /* ---------- D: one number, many ladders (changing the base) ---------- */
  function qChange(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      if(L === 0){ const [r, k, E] = pick([[2, 2, 3], [2, 3, 2], [3, 2, 2], [2, 2, 2], [3, 2, 3]]); return { sub:"same", r, k, E, B:Math.pow(r, k), e:k * E }; }
      if(L === 3 && i % 2 === 0){
        const [r, a, b, x] = pick([[2, 4, 3, 3], [2, 4, 3, 6], [2, 2, 3, 3], [3, 2, 3, 3], [5, 2, 3, 3], [2, 3, 4, 4], [2, 4, 3, -3], [3, 4, 2, 1]]);
        /* (r^a)^x = (r^b)^y, y = a·x / b */
        const y = a * x / b; if(!Number.isInteger(y)) return null;
        return { sub:"cross", r, A:Math.pow(r, a), Bb:Math.pow(r, b), x, y };
      }
      const up = i % 2 === 0;
      const [r, k] = pick([[2, 2], [3, 2], [2, 3], [5, 2], [10, 2], [2, 4], [10, 3]]);
      let x = rnd(2, [0, 4, 4, 5][L]); if(L >= 2 && Math.random() < .4) x = -x;
      if(Math.abs(k * x) > 12 || Math.pow(r, Math.abs(k * x)) > 1e9) return null;
      if(up) return { sub:"up", r, k, B:Math.pow(r, k), x, e:k * x };            /* B^x = r^□ */
      return { sub:"down", r, k, B:Math.pow(r, k), x, e:k * x };                  /* r^(kx) = B^□ */
    }, q => q.sub + q.r + "/" + (q.k || q.A) + "/" + (q.x || q.E));
  }
  /* ---------- E: up and down the ladder ---------- */
  function qMove(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      if(L === 3 && i % 2 === 1){
        const [r, a, m, b, n] = pick([[3, 2, 2, 1, -3], [2, 2, 3, 3, -2], [2, 3, 2, 1, -5], [5, 2, 2, 1, -3], [2, 2, -2, 3, 1], [3, 2, 3, 3, -1]]);
        const e = a * m + b * n, A = Math.pow(r, a), Bb = Math.pow(r, b);
        const op = "×"; return { sub:"mix", r, A, m, Bb, n, e, op };
      }
      const b = pick([2, 3, 5, 10, 2, 3]);
      const m = rnd(L === 0 ? 2 : 1, 4), k = rnd(2, [4, 5, 6, 6][L]);
      if(L === 0 && i % 3 === 2) return { sub:"walk", b, m, k, e:m - k };
      const op = pick(["×", "÷"]), kk = op === "×" ? -k : k;
      let mm = m; if(L >= 2 && Math.random() < .5) mm = -m;
      const e = op === "×" ? mm + kk : mm - kk;
      if(e === mm || Math.abs(e) > 6) return null;
      const val = L >= 2 && Math.abs(e) <= 3 && b !== 10 ? pw(b, e) : null;
      return { sub:"op", b, m:mm, k:kk, op, e, val };
    }, q => q.sub + q.b + q.m + q.op + q.k + (q.A || ""));
  }
  /* ---------- F: which is bigger? ---------- */
  function qCmp(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      if(L <= 1){
        const pool = L === 0 ? [[[2, 3], [3, 2]], [[3, 4], [4, 3]], [[2, 5], [5, 2]], [[3, 3], [5, 2]], [[2, 1], [3, 0]], [[10, 2], [2, 6]], [[2, -1], [3, -1]], [[4, 0], [2, -1]]]
          : [[[2, -3], [3, -2]], [[2, -2], [5, -1]], [[3, -1], [2, -2]], [[10, -1], [3, -2]], [[2, -6], [4, -2]], [[5, 0], [2, -1]], [[2, -5], [3, -3]], [[6, -1], [2, -3]]];
        const pairs = shuffle(pool).slice(0, 3).map(p => shuffle(p));
        return { sub:"pairs", pairs };
      }
      const pool = L === 2 ? [[10, -2], [2, -5], [3, -3], [6, -2], [5, -2], [2, -3], [4, -1], [3, -2]] : [[2, -6], [3, -4], [4, -3], [5, 0], [2, 0], [10, -2], [7, -2], [9, -1], [8, -2]];
      let list = shuffle(pool).slice(0, 4);
      const vals = list.map(([b, n]) => rNum(pw(b, n)));
      if(new Set(vals).size < 4) return null;
      return { sub:"order", list };
    }, q => JSON.stringify(q.pairs || q.list.slice().sort()));
  }
  /* ---------- G: a root as an index ---------- */
  const ROOT_POOL = { sweet:[[4, 2], [9, 2], [16, 2], [25, 2], [8, 3], [27, 3], [100, 2], [36, 2]], mild:[[49, 2], [64, 2], [81, 2], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]],
    medium:[[121, 2], [144, 2], [216, 3], [343, 3], [625, 4], [243, 5], [64, 6], [1000, 3]], spicy:[[169, 2], [512, 3], [729, 3], [1296, 4], [3125, 5], [729, 6], [196, 2]] };
  const ROOTW = n => n === 2 ? "square root" : n === 3 ? "cube root" : n === 4 ? "fourth root" : n === 5 ? "fifth root" : "sixth root";
  const timesW = n => n === 2 ? "twice" : word(n) + " times";
  function qRoot(level, i, o, used){
    return fresh(used, () => { const [b, n] = pick(ROOT_POOL[level]); return { b, n, r:iroot(b, n) }; }, q => "rt" + q.b + "/" + q.n);
  }
  /* ---------- H: m over n ---------- */
  const MN_POOL = { sweet:[[8, 2, 3], [4, 3, 2], [9, 3, 2], [27, 2, 3], [16, 3, 2], [25, 3, 2], [8, 3, 3]].filter(([, m, n]) => m !== n), mild:[[64, 2, 3], [16, 3, 4], [36, 3, 2], [125, 2, 3], [32, 2, 5], [100, 3, 2], [81, 3, 4], [27, 4, 3]],
    medium:[[1000, 2, 3], [49, 3, 2], [216, 2, 3], [625, 3, 4], [243, 3, 5], [64, 5, 6], [8, 5, 3], [16, 5, 4]], spicy:[[343, 2, 3], [128, 3, 7], [729, 5, 6], [512, 4, 3], [121, 3, 2], [1296, 3, 4]] };
  function qMN(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      const [b, m, n] = pick(MN_POOL[level]);
      const ng = L >= 2 && i % 2 === 1;
      const v = pwF(b, ng ? -m : m, n);
      if(!v || (v.q === 1 && v.p > 100000) || v.q > 100000) return null;
      return { b, m:ng ? -m : m, n, r:iroot(b, n), v };
    }, q => "mn" + q.b + "/" + q.m + "/" + q.n);
  }
  /* ---------- I: surd form and index form ---------- */
  function qForm(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      const toIdx = i % 2 === 0;
      if(L === 0){ const b = pick([2, 3, 5, 6, 7, 10, 11]), n = pick([2, 2, 3]); return { sub:toIdx ? "toIdx" : "toRoot", b, m:1, n }; }
      if(L === 3 && toIdx){ const [b, m, n] = pick([[2, 2, 3], [2, 3, 2], [3, 1, 2], [5, 2, 3], [2, 1, 3], [3, 3, 2]]); return { sub:"recip", b, m:-m, n }; }
      if(L === 2 && toIdx){ const [b, m, n] = pick([[2, 5, 2], [3, 3, 2], [2, 3, 2], [5, 3, 2], [2, 2, 3], [3, 4, 3]]); return { sub:"inside", b, m, n }; }
      const b = pick([2, 3, 5, 6, 7, 10]), n = pick([2, 3, 3, 4]); let m = rnd(2, 3); if(m % n === 0 || gcd(m, n) > 1) m = 1;
      if(m === 1 && L >= 1) m = n === 2 ? 3 : 2;
      if(gcd(m, n) > 1) return null;
      return { sub:toIdx ? "toIdx" : "toRoot", b, m, n };
    }, q => q.sub + q.b + "/" + q.m + "/" + q.n);
  }
  /* ---------- J: between two whole numbers ---------- */
  function qNear(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => {
      let b, m, n;
      if(L === 0){ b = pick([2, 3, 5, 7, 8, 10, 12, 15, 20, 30, 40, 50]); m = 1; n = 2; }
      else if(L === 1){ b = pick([2, 3, 5, 10, 20, 30, 50, 100]); m = 1; n = 3; }
      else if(L === 2){ [b, m, n] = pick([[2, 3, 2], [5, 3, 2], [3, 3, 2], [10, 2, 3], [5, 2, 3], [2, 5, 2], [7, 3, 2]]); }
      else { [b, m, n] = pick([[10, 3, 2], [10, 5, 3], [3, 5, 2], [2, 7, 2], [5, 4, 3], [20, 3, 2], [6, 5, 3]]); }
      const N = Math.pow(b, m), lo = Math.floor(Math.pow(N, 1 / n) + 1e-9);
      if(Math.pow(lo, n) === N || Math.pow(lo + 1, n) === N) return null;
      return { b, m, n, N, lo };
    }, q => "nr" + q.b);
  }
  /* ---------- K: work backwards: find x ---------- */
  function qBack(level, i, o, used){
    const L = LVI[level], parts = [inP(o, "form") ? "form" : null, inP(o, "frac") ? "frac" : null].filter(Boolean);
    return fresh(used, () => {
      const part = parts[i % parts.length];
      if(part === "form"){
        const sub = [["neg", "one", "neg"], ["neg", "dec", "neg"], ["neg", "dec", "neg"], ["neg", "dec", "two"]][L][i % 3];
        if(sub === "one"){ const b = rnd(2, 9); return { part, sub, b, rhs:R(1), x:R(0), r:b, k:1, j:0 }; }
        if(sub === "dec"){ const e = -rnd(2, [3, 3, 4, 5][L]); return { part, sub, b:10, rhs:pw(10, e), x:R(e), dec:true, r:10, k:1, j:e }; }
        if(sub === "two"){ const [r, k, E] = pick([[2, 2, -3], [3, 2, -2], [2, 3, -2], [2, 2, -4]]); return { part, sub, b:Math.pow(r, k), rhs:pw(r, k * E), x:R(E), r, k, j:k * E }; }
        const [b, n] = pick(NEG_POOL[level].filter(([b]) => b !== 10)); return { part, sub, b, rhs:pw(b, -n), x:R(-n), r:b, k:1, j:-n };
      }
      /* fractional: b^x = c with b = r^k and c = r^j: x = j/k */
      const pool = [[[4, 2, 2, 1], [9, 3, 2, 1], [8, 2, 3, 1], [25, 5, 2, 1], [27, 3, 3, 1], [16, 2, 4, 1]],
        [[9, 3, 2, 3], [4, 2, 2, 3], [8, 2, 3, 2], [16, 2, 4, 3], [27, 3, 3, 2], [25, 5, 2, 3]],
        [[8, 2, 3, -1], [9, 3, 2, -1], [16, 2, 4, 3], [4, 2, 2, -1], [27, 3, 3, 4], [32, 2, 5, 2]],
        [[8, 2, 3, -2], [16, 2, 4, -3], [9, 3, 2, -3], [27, 3, 3, -2], [32, 2, 5, -3], [4, 2, 2, -5]]][L];
      const [b, r, k, j] = pick(pool);
      return { part, sub:"frac", b, rhs:pw(r, j), x:R(j, k), r, k, j };
    }, q => "bk" + q.b + "/" + q.x.p + "/" + q.x.q);
  }
  /* ---------- L: spot the mistake ---------- */
  function misPool(L, o){
    const out = [];
    if(inP(o, "form")){
      const b = pick([2, 3, 4, 5]), n = rnd(2, 3), P = Math.pow(b, n);
      out.push({ said:`${PW(b, -n)} = −${P}`, what:`A negative index doesn't make a negative number: it is ${word(n)} rungs below the ground, ÷ ${b} each time from 1.`, right:`${PW(b, -n)} = ${hf(1, PW(b, n))} = ${hf(1, P)}` });
      const c = rnd(3, 9);
      out.push({ said:`${PW(c, 0)} = 0`, what:`The ground rung is 1: ${PW(c, 1)} ÷ ${c} = 1. There are no factors of ${c} at all, and that leaves 1, not 0.`, right:`${PW(c, 0)} = 1` });
      const e = rnd(3, 4);
      out.push({ said:`${PW(10, -e)} = 0.${"0".repeat(e)}1`, what:`${PW(10, -e)} is ${word(e)} rungs below the ground: ${word(e)} ÷ 10s from 1. That puts the 1 in the ${["", "tenths", "hundredths", "thousandths", "ten-thousandths"][e]} place, so ${e - 1} zeros after the point, not ${e}.`, right:`${PW(10, -e)} = ${decS(pw(10, -e))}` });
      const [r, k, x] = pick([[2, 3, 2], [2, 2, 3], [3, 2, 3], [5, 2, 3], [2, 3, 3]]), B = Math.pow(r, k);
      out.push({ said:`${PW(B, x)} = ${PW(r, k + x)}, because ${B} = ${PW(r, k)}`, what:`Each rung of the ${B}-ladder is ${word(k)} rungs of the ${r}-ladder, so ${word(x)} rungs up is ${word(x)} × ${word(k)} = ${k * x} rungs: multiply the indices, don't add them.`, right:`${PW(B, x)} = ${PW(r, k * x)}` });
      if(L >= 1){ const bb = pick([2, 3, 5]), m = rnd(4, 6), kk = rnd(m + 1, m + 3);
        out.push({ said:`${PW(bb, m)} ÷ ${PW(bb, kk)} = ${PW(bb, kk - m)}`, what:`Start on rung ${m} and go down ${kk} rungs: ${m} − ${kk} = ${m - kk}. The answer is below the ground, not above it.`, right:`${PW(bb, m)} ÷ ${PW(bb, kk)} = ${PW(bb, m - kk)} = ${hf(1, PW(bb, kk - m))}` }); }
    }
    if(inP(o, "frac")){
      const [b, n] = pick([[9, 2], [16, 2], [25, 2], [36, 2], [8, 3], [27, 3]]), r = iroot(b, n);
      out.push({ said:`${PF(b, 1, n)} = ${b % n === 0 ? b / n : (b / n).toFixed(1).replace(/\.0$/, "")}`, what:`An index of ${hf(1, n)} isn't dividing by ${n}. ${word(n)} small steps make one rung, so one small step is the number that, multiplied by itself ${timesW(n)}, makes ${b}: the ${ROOTW(n)}.`, right:`${PF(b, 1, n)} = ${RT(b, n)} = ${r}` });
      const [b2, m2, n2] = pick([[8, 2, 3], [27, 2, 3], [4, 3, 2], [16, 3, 4]]), r2 = iroot(b2, n2), v2 = Math.pow(r2, m2);
      out.push({ said:`${PF(b2, m2, n2)} = ${b2} × ${hf(m2, n2)} = ${vH(R(b2 * m2, n2))}`, what:`The index isn't multiplied by the base. It counts small steps: ${word(m2)} small steps of × ${r2}, because ${RT(b2, n2)} = ${r2}.`, right:`${PF(b2, m2, n2)} = (${RT(b2, n2)})<sup>${m2}</sup> = ${r2}<sup>${m2}</sup> = ${v2}` });
      if(L >= 1){ const [b3, n3] = pick([[4, 2], [9, 2], [8, 3], [25, 2]]), r3 = iroot(b3, n3);
        out.push({ said:`${PF(b3, -1, n3)} = −${r3}`, what:`A negative index doesn't make the value negative: it goes below the ground, so it is 1 over ${PF(b3, 1, n3)}.`, right:`${PF(b3, -1, n3)} = ${hf(1, PF(b3, 1, n3))} = ${hf(1, r3)}` }); }
      const b4 = pick([3, 5, 7]);
      out.push({ said:`${RT(b4)} = ${PW(b4, 2)}`, what:`${PW(b4, 2)} is a rung up, ${b4 * b4}. ${RT(b4)} is half a rung: two of them multiply to ${b4}.`, right:`${RT(b4)} = ${PF(b4, 1, 2)}` });
    }
    return out;
  }
  function qMis(level, i, o, used){
    const L = LVI[level];
    return fresh(used, () => { const it = pick(misPool(L, o)); it.who = pick(NAMES); return it; }, q => q.said.replace(/<[^>]+>/g, "").replace(/\d+/g, "#"));
  }
  /* ---------- M: in context ---------- */
  function qCtx(level, i, o, used){
    const L = LVI[level], parts = [inP(o, "form") ? "form" : null, inP(o, "frac") ? "frac" : null].filter(Boolean);
    return fresh(used, () => {
      const part = parts[i % parts.length];
      if(part === "form"){
        const c = pick([
          { k:"paper", b:2, n:rnd(4, 6), t:n => `A square of paper is cut in half. One of the halves is cut in half again, and so on. After ${word(n)} cuts, what part of the square is the smallest piece?` },
          { k:"photo", b:10, n:rnd(3, 4), t:n => `A photo is shrunk to a tenth of its size. That copy is shrunk to a tenth again, and so on. After ${word(n)} shrinks, how big is the last copy compared with the photo?` },
          { k:"game", b:2, n:rnd(4, 5), t:n => `In a puzzle game, round 1 lasts 1 minute, and every round after that lasts half as long as the one before. How long is round ${n + 1}, in minutes?` }]);
        return { part, k:c.k, b:c.b, e:-c.n, v:pw(c.b, -c.n), dec:c.b === 10, tx:c.t(c.n) };
      }
      const [g, m, n] = pick([[4, 1, 2], [9, 1, 2], [8, 1, 3], [8, 2, 3], [4, 3, 2], [27, 1, 3], [27, 2, 3], [16, 3, 4], [16, 1, 4], [9, 3, 2]].filter(([g, m]) => L >= 2 || m === 1 || g === 4));
      const time = n === 2 ? (m === 1 ? "half an hour" : `${hf(m, 2)} hours (an hour and a half)`) : n === 3 ? (m === 1 ? "20 minutes" : "40 minutes") : (m === 1 ? "15 minutes" : "45 minutes");
      const tx = `A culture of bacteria grows to ${g} times as many every hour, at a steady rate. How many times as many are there after ${time}?`;
      const tplain = n === 2 ? (m === 1 ? "half an hour" : "an hour and a half") : time;
      return { part, k:"bact", b:g, m, n, v:pwF(g, m, n), tx, time, tplain };
    }, q => q.k + q.b + "/" + (q.e || q.m + "/" + q.n));
  }
  /* ---------- N: fluency ---------- */
  function qFlu(level, i, o, used){
    const L = LVI[level], parts = [inP(o, "form") ? "form" : null, inP(o, "frac") ? "frac" : null].filter(Boolean);
    return fresh(used, () => {
      const part = parts[(i + rnd(0, 1)) % parts.length];
      if(part === "form"){
        if(i % 5 === 4) { const b = rnd(2, 20); return { E:PW(b, 0), v:R(1), dec:false }; }
        const [b, n] = pick(NEG_POOL[level]); return { E:PW(b, -n), v:pw(b, -n), dec:b === 10 && L >= 1 };
      }
      if(i % 2 === 0){ const [b, n] = pick(ROOT_POOL[level]); return { E:PF(b, 1, n), v:R(iroot(b, n)) }; }
      const [b, m, n] = pick(MN_POOL[level]), v = pwF(b, L >= 2 && i % 4 === 1 ? -m : m, n);
      return { E:PF(b, L >= 2 && i % 4 === 1 ? -m : m, n), v };
    }, q => q.E);
  }
