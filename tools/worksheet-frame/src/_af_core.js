  /* =====================================================================
     ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR: the question bank (2026-12-08)
     MA5-ALG-C-01, idea `fractions-numerical`: apply the 4 operations to simplify algebraic
     fractions with numerical denominators (here: adding and subtracting). Built beside the
     teaching tool (interactive-tools/stage-5/algebra/algebraic-fractions/) and its Student Quiz.

     The tool's idea runs through the paper: x is a length that can be anything, x/3 is one of
     3 equal pieces of it, and adding is joining pieces. Pieces of different sizes are renamed
     into the same size (D-ths of x, D the lowest common denominator), counted, then grouped
     (simplest form). The count does not depend on how long x is, so the answer is true for
     EVERY value of x: section H checks it with numbers, the way the tool's panel does.

     A question is a list of terms { c, l, d, s }: c/d of the letter l, with s = +1 or −1.
     combine() renames, counts and simplifies any number of terms and letters; steps() writes
     the working the tool writes (question = renamed = counted = simplest form). Every key
     chain is wrapped in <span class="eqn">: the automated check reads each one back as
     algebra and evaluates both sides at several values of the letters.
     ===================================================================== */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const MINUS = "−", TIMES = "×";
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  const lcm = (a, b) => a / gcd(a, b) * b;
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }
  const ORD = { 1:"whole", 2:"half", 3:"third", 4:"quarter", 5:"fifth", 6:"sixth", 7:"seventh", 8:"eighth", 9:"ninth", 10:"tenth", 11:"eleventh", 12:"twelfth",
    14:"fourteenth", 15:"fifteenth", 16:"sixteenth", 18:"eighteenth", 20:"twentieth", 21:"twenty-first", 24:"twenty-fourth" };
  const ord = d => ORD[d] || d + "th";
  const ordPl = d => d === 2 ? "halves" : ord(d) + "s";

  /* ---------------------------------------------------------- maths in HTML */
  const LV = l => `<i>${l}</i>`;
  const cf = c => c === 1 ? "" : String(c);
  const fr = (n, d) => `<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`;
  const mono = (c, l) => l ? cf(c) + LV(l) : String(c);                 /* c ≥ 0 */
  const opS = s => `<span class="op">${s < 0 ? MINUS : "+"}</span>`;
  const tBody = T => T.d === 1 ? mono(T.c, T.l) : fr(mono(T.c, T.l), T.d);
  const T_ = (c, l, d, s) => ({ c, l, d, s:s || 1 });
  /* a sum of terms, written the way a student writes it */
  const sumHTML = ts => ts.map((T, i) => (i ? opS(T.s) : T.s < 0 ? MINUS : "") + tBody(T)).join("");
  /* a top with one term for each letter, in the order the letters first appear */
  function polyHTML(tops, order){
    const ks = order.filter(l => tops[l]);
    if(!ks.length) return "0";
    return ks.map((l, i) => { const n = tops[l]; return (i ? opS(n) : n < 0 ? MINUS : "") + mono(Math.abs(n), l); }).join("");
  }
  /* one fraction: a single term keeps its sign in front (−x/3), two terms go over one line */
  function pfHTML(tops, den, order){
    const ks = order.filter(l => tops[l]);
    if(ks.length === 1){ const n = tops[ks[0]], b = mono(Math.abs(n), ks[0]); return (n < 0 ? MINUS : "") + (den === 1 ? b : fr(b, den)); }
    return den === 1 ? polyHTML(tops, order) : fr(polyHTML(tops, order), den);
  }
  const eqn = s => `<span class="eqn">${s}</span>`;
  const numS = v => { const a = Math.abs(v), t = Number.isInteger(a) ? String(a) : String(+a.toFixed(4)); return (v < 0 ? MINUS : "") + t; };

  /* ---------------------------------------------------------- rename, count, simplify */
  function combine(ts){
    const order = []; ts.forEach(T => { if(!order.includes(T.l)) order.push(T.l); });
    const D = ts.reduce((a, T) => lcm(a, T.d), 1);
    const ren = ts.map(T => ({ c:T.c * D / T.d, l:T.l, d:D, s:T.s, k:D / T.d }));
    const tops = {}; order.forEach(l => { tops[l] = 0; });
    ren.forEach(T => { tops[T.l] += T.s * T.c; });
    let g = D; order.forEach(l => { g = gcd(g, tops[l]); });
    if(!g) g = 1;
    const st = {}; order.forEach(l => { st[l] = tops[l] / g; });
    return { order, D, ren, tops, g, st, sd:D / g, anyRen:ren.some(T => T.k !== 1), two:order.length > 1, zero:order.every(l => !tops[l]) };
  }
  /* the working: question = renamed = counted = simplest form (a step is left out when it changes nothing) */
  function steps(ts){
    const c = combine(ts), out = [sumHTML(ts)];
    if(c.anyRen && ts.length > 1) out.push(sumHTML(c.ren));
    if(ts.length > 1) out.push(pfHTML(c.tops, c.D, c.order));
    if(c.g > 1) out.push(pfHTML(c.st, c.sd, c.order));
    return { out, c };
  }
  const ansOf = c => pfHTML(c.st, c.sd, c.order);
  const restOf = ts => steps(ts).out.slice(1).join(" = ");
  const chainOf = ts => eqn(steps(ts).out.join(" = "));
  const sig = ts => ts.map(T => `${T.s}${T.c}${T.l}/${T.d}`).join("");
  /* the value of the terms for numbers put in for the letters, exactly: [top, bottom] */
  function valAt(ts, vals){
    let n = 0, d = 1;
    ts.forEach(T => { const tn = T.s * T.c * vals[T.l], td = T.d; n = n * td + tn * d; d = d * td; const g = gcd(n, d) || 1; n /= g; d /= g; });
    return [n, d];
  }
  const valC = (c, vals) => { let n = 0; c.order.forEach(l => { n += c.st[l] * vals[l]; }); const g = gcd(n, c.sd) || 1; return [n / g, c.sd / g]; };

  /* ---------------------------------------------------------- the questions' numbers */
  const COPR = d => { const a = []; for(let c = 1; c < d; c++) if(gcd(c, d) === 1) a.push(c); return a; };
  const REL = [[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [5, 10], [2, 10], [3, 12], [4, 12], [6, 12]];
  const COP = [[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [2, 9], [3, 8], [5, 4], [5, 3]];
  const SHARED = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [10, 4], [12, 8], [9, 6], [6, 4], [8, 6]];
  const TRIPLES = [[2, 3, 4], [3, 4, 6], [2, 5, 10], [4, 6, 8], [3, 6, 8], [2, 3, 8], [2, 4, 6], [3, 4, 12], [2, 3, 6], [4, 6, 12]];
  const ord2 = p => Math.random() < .5 ? p.slice() : p.slice().reverse();
  const L1 = o => o.letters === "x" ? "x" : Math.random() < .5 ? "x" : pick(["a", "m", "n", "p", "t", "k", "w", "b"]);
  const L2 = o => o.letters === "x" ? ["x", "y"] : Math.random() < .5 ? ["x", "y"] : pick([["a", "b"], ["m", "n"], ["p", "q"]]);
  const opFor = (o, i) => o.op === "add" ? 1 : o.op === "sub" ? -1 : i % 2 ? -1 : 1;
  const coef = (d, big) => { const a = COPR(d).filter(c => big ? c > 1 && c <= 7 : c <= 3); return a.length ? pick(a) : 1; };
  /* subtracting: the bigger one first unless a negative answer is wanted */
  function order2(A, B, sgn, neg){
    if(sgn > 0) return [T_(A.c, A.l, A.d), T_(B.c, B.l, B.d)];
    const big = A.c / A.d > B.c / B.d;
    const [P, Q] = big !== !!neg ? [A, B] : [B, A];
    return [T_(P.c, P.l, P.d), T_(Q.c, Q.l, Q.d, -1)];
  }
  /* the usual limits: pieces no smaller than twenty-fourths, nothing past two wholes for one letter */
  function fits(ts, c, o){
    o = o || {};
    if(c.D > (o.maxD || 24) || c.zero) return false;
    if(ts.some(T => T.c <= 0 || (T.d > 1 && T.c > 2 * T.d))) return false;
    if(c.order.some(l => Math.abs(c.tops[l]) > (o.maxTop || 40))) return false;
    if(!c.two && Math.abs(c.st[c.order[0]] / c.sd) > (o.maxV || 2)) return false;
    return true;
  }
  /* a known wrong method that lands on the right answer would teach the wrong thing: those are never asked */
  function lucky(ts, c){
    if(ts.length !== 2 || c.two) return false;
    const [A, B] = ts, l = c.order[0], want = c.st[l] / c.sd;
    if(A.d > 1 && B.d > 1 && (A.c + B.s * B.c) / (A.d + B.d) === want && A.d !== B.d) return true;    /* tops and bottoms added */
    if(c.anyRen && (A.c + B.s * B.c) / c.D === want) return true;                                  /* tops not renamed */
    return false;
  }
  function find(gen, ok, used, o){
    let last = null;
    for(let t = 0; t < 500; t++){
      const ts = gen(); if(!ts) continue;
      const c = combine(ts);
      if(!fits(ts, c, o) || (ok && !ok(ts, c))) continue;
      last = { ts, c };
      if(used.has("q:" + sig(ts)) || lucky(ts, c)) continue;
      used.add("q:" + sig(ts));
      return last;
    }
    if(last) return last;
    throw new Error("no question found");
  }
  /* the pickers */
  const gSame = (o, sgn, opt) => () => { opt = opt || {}; const d = pick(opt.dens || [3, 4, 5, 6, 7, 8, 9, 10, 12]), l = L1(o), P = COPR(d);
    return order2(T_(pick(P), l, d), T_(pick(P), l, d), sgn, opt.neg); };
  const gPair = (o, pairs, sgn, cmode, opt) => () => { opt = opt || {};
    const p = ord2(pick(pairs)), l = L1(o);
    let c1 = 1, c2 = 1;
    if(cmode === "small"){ c1 = coef(p[0]); c2 = coef(p[1]); }
    else if(cmode === "one"){ if(Math.random() < .5) c1 = coef(p[0], true); else c2 = coef(p[1], true); }
    else if(cmode === "both"){ c1 = coef(p[0], true); c2 = coef(p[1], true); }
    return order2(T_(c1, l, p[0]), T_(c2, l, p[1]), sgn, opt.neg); };
  const gWhole = (o, sgn, w, first) => () => { const l = L1(o), d = pick([2, 3, 4, 5, 6, 8]), c = Math.random() < .55 ? 1 : coef(d, true), ww = Array.isArray(w) ? pick(w) : w || 1;
    return first ? [T_(c, l, d), T_(ww, l, 1, sgn)] : [T_(ww, l, 1), T_(c, l, d, sgn)]; };
  const WH = { maxV:4 };
  const gTwo = (o, pairs, sgn, cmode) => () => { const L = L2(o), p = ord2(pick(pairs));
    const c1 = cmode ? coef(p[0], cmode === "big") : 1, c2 = cmode ? coef(p[1], cmode === "big") : 1;
    return [T_(c1, L[0], p[0]), T_(c2, L[1], p[1], sgn)]; };
  const gThree = (o, sgns, coefs) => () => { const t = shuffle(pick(TRIPLES)), l = L1(o);
    return t.map((d, i) => T_(coefs ? coef(d) : 1, l, d, i ? sgns[i - 1] : 1)); };
  const noSim = (ts, c) => c.g === 1;
  const pos = (ts, c) => c.two || c.st[c.order[0]] > 0;
  const proper = (ts, c) => !c.two && Math.abs(c.st[c.order[0]]) < c.sd;

  /* ---------------------------------------------------------- the bar model (the tool's bars, in mm) */
  let svgN = 0;
  const C_ = (bw) => bw
    ? { a:"#d1d5db", aS:"#111827", b:"url(#HB)", bS:"#111827", t:"url(#HT)", tS:"#111827", lab:["#111827", "#111827", "#111827"], cut:"#6b7280", ink:"#111827" }
    : { a:"#c4b5fd", aS:"#7c3aed", b:"#93c5fd", bS:"#2563eb", t:"url(#HT)", tS:"#db2777", lab:["#6d28d9", "#1d4ed8", "#be185d"], cut:"#94a3b8", ink:"#111827" };
  const n2 = v => v.toFixed(2);
  function svgFrac(x, y, T, col, size){
    const top = `${cf(T.c)}<tspan font-style="italic">${T.l}</tspan>`;
    if(T.d === 1) return `<text x="${n2(x)}" y="${n2(y)}" font-size="${size}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="700">${top}</text>`;
    const w = Math.max(String(T.c === 1 ? "" : T.c).length + 1, String(T.d).length) * size * .52 + .6;
    return `<text x="${n2(x)}" y="${n2(y - size * .58)}" font-size="${size}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="700">${top}</text>`
      + `<line x1="${n2(x - w / 2)}" x2="${n2(x + w / 2)}" y1="${n2(y)}" y2="${n2(y)}" stroke="${col}" stroke-width=".32"/>`
      + `<text x="${n2(x)}" y="${n2(y + size * .62)}" font-size="${size}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="700">${T.d}</text>`;
  }
  function braceP(x1, x2, y, h, col){
    const m = (x1 + x2) / 2, q = Math.min(h, (x2 - x1) / 4), hy = y + h * .5;
    return `<path d="M${n2(x1)},${n2(y)} Q${n2(x1)},${n2(hy)} ${n2(x1 + q)},${n2(hy)} L${n2(m - q)},${n2(hy)} Q${n2(m)},${n2(hy)} ${n2(m)},${n2(y + h)} Q${n2(m)},${n2(hy)} ${n2(m + q)},${n2(hy)} L${n2(x2 - q)},${n2(hy)} Q${n2(x2)},${n2(hy)} ${n2(x2)},${n2(y)}" fill="none" stroke="${col}" stroke-width=".3"/>`;
  }
  const itl = (x, y, s, col, size, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${size || 3.4}" fill="${col}" text-anchor="${anchor || "middle"}" dominant-baseline="central" font-family="Georgia, serif" font-style="italic" font-weight="700">${s}</text>`;
  /* m: { ts:[A, B] (proper, one letter), D: the pieces the joined bar is cut into, len: how many x's long the joined bar is }
     shade: draw the join on the bottom bar (the key, and the worked example) */
  function modelSVG(m, opts, shade, wmm){
    const id = ++svgN, C = C_(opts.bw), W = Math.min(wmm || 92, 96), labW = 12, x0 = labW + 1.5;
    const Lx = (W - x0 - 4) / m.len, h = 5.6, gapR = 9.6;
    const l = m.ts[0].l, sub = m.ts[1].s < 0;
    const fills = [C.a, sub ? C.t : C.b], strokes = [C.aS, sub ? C.tS : C.bS], labs = [C.lab[0], sub ? C.lab[2] : C.lab[1]];
    let g = `<defs><pattern id="HB${id}" width="1.5" height="1.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.5" height="1.5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="1.5" stroke="#111827" stroke-width=".5"/></pattern>`
      + `<pattern id="HT${id}" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="1.4" height="1.4" fill="${opts.bw ? "#fff" : "#fce7f3"}"/><line x1="0" y1="0" x2="0" y2="1.4" stroke="${opts.bw ? "#111827" : "#db2777"}" stroke-width=".45"/></pattern></defs>`;
    const fixId = s => s.replace("url(#HB)", `url(#HB${id})`).replace("url(#HT)", `url(#HT${id})`);
    let y = 1.2;
    m.ts.forEach((T, i) => {
      const fill = fixId(fills[i]);
      g += svgFrac(labW / 2, y + h / 2, T, labs[i], 3.3);
      g += `<rect x="${n2(x0)}" y="${n2(y)}" width="${n2(Lx)}" height="${h}" fill="#fff" stroke="#111827" stroke-width=".35" rx=".6"/>`;
      g += `<rect x="${n2(x0)}" y="${n2(y)}" width="${n2(Lx * T.c / T.d)}" height="${h}" fill="${fill}" stroke="${strokes[i]}" stroke-width=".35" rx=".6"/>`;
      for(let k = 1; k < T.d; k++){ const x = x0 + Lx * k / T.d; g += `<line x1="${n2(x)}" x2="${n2(x)}" y1="${n2(y)}" y2="${n2(y + h)}" stroke="${k <= T.c - 1 ? strokes[i] : C.cut}" stroke-width=".3"/>`; }
      g += braceP(x0, x0 + Lx, y + h + .5, 2.2, "#64748b") + itl(x0 + Lx / 2, y + h + 4.3, l, C.ink, 3);
      y += h + gapR;
    });
    /* the joined bar: cut into D pieces of each x; thick ticks at 0, x, 2x */
    y += .6;
    const H2 = h + .6, tot = x0 + Lx * m.len;
    g += `<rect x="${n2(x0)}" y="${n2(y)}" width="${n2(Lx * m.len)}" height="${H2}" fill="#fff" stroke="#111827" stroke-width=".4"/>`;
    const [A, B] = m.ts, N1 = A.c * m.D / A.d, N2 = B.c * m.D / B.d, pw = Lx / m.D;
    if(shade){
      g += `<rect x="${n2(x0)}" y="${n2(y)}" width="${n2(pw * N1)}" height="${H2}" fill="${fixId(fills[0])}" stroke="${strokes[0]}" stroke-width=".35"/>`;
      if(!sub) g += `<rect x="${n2(x0 + pw * N1)}" y="${n2(y)}" width="${n2(pw * N2)}" height="${H2}" fill="${fixId(fills[1])}" stroke="${strokes[1]}" stroke-width=".35"/>`;
      else g += `<rect x="${n2(x0 + pw * (N1 - N2))}" y="${n2(y)}" width="${n2(pw * N2)}" height="${H2}" fill="${fixId(fills[1])}" stroke="${strokes[1]}" stroke-width=".45"/>`;
    }
    for(let k = 1; k < m.D * m.len; k++){ if(k % m.D) { const x = x0 + pw * k; g += `<line x1="${n2(x)}" x2="${n2(x)}" y1="${n2(y)}" y2="${n2(y + H2)}" stroke="${C.cut}" stroke-width=".28"/>`; } }
    for(let j = 0; j <= m.len; j++){
      const x = x0 + Lx * j;
      g += `<line x1="${n2(x)}" x2="${n2(x)}" y1="${n2(y - .9)}" y2="${n2(y + H2 + 1.1)}" stroke="#111827" stroke-width=".55"/>`;
      g += j === 0 ? `<text x="${n2(x)}" y="${n2(y + H2 + 3.4)}" font-size="3.1" fill="${C.ink}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="700">0</text>`
        : itl(x, y + H2 + 3.4, (j === 1 ? "" : j) + l, C.ink, 3.1);
    }
    const H = y + H2 + 5.6;
    return `<svg class="model" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }

  /* ---------------------------------------------------------- parts (the Compound Interest creator's shape)
     a part: { lab, ask, ansLab, pre, unit, work, lines, ans, why, val, vk, mline } — vk "f" (a fraction: val { tops, den }),
     "n" (a number), "t" (words). mline(key): a line of maths with boxes in it, printed on the paper and filled in the key */
  const labs = "abcdefg";
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = `(${labs[i]})`; }); else parts[0].lab = ""; return parts; }
  const PF = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"=", fa:true, ans:ansOf(c), why, val:{ tops:c.st, den:c.sd, order:c.order }, vk:"f", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${numS(v)}${unit ? " " + unit : ""}`, why, val:v, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const PM = (lab, ask, mline, why, o) => Object.assign({ lab, ask, ansLab:null, mline, ans:"", why, vk:"m", work:0 }, o || {});
  /* a box: top over a printed (or boxed) bottom. s: { top, den, wide, denBox } — top/den are the key's answers */
  function slot(s, key){
    const bx = (a, cls) => key ? `<span class="bx k${cls}">${a}</span>` : `<span class="bx${cls}"></span>`;
    const top = s.topPrint != null ? `<span class="tp">${s.topPrint}</span>` : bx(s.top, s.wide ? " w" : "");
    const den = s.denBox ? bx(s.den, " sm") : `<span class="dn">${s.den}</span>`;
    return `<span class="slot">${top}<span class="br"></span>${den}</span>`;
  }
  const box = (a, key, cls) => key ? `<span class="bx k${cls || ""}">${a}</span>` : `<span class="bx${cls || ""}"></span>`;
  const EQ = `<span class="eqS">=</span>`;
  /* T = □/D, the box over the printed (or boxed) bottom */
  const renameSlot = (T, D, denBox) => ({ top:mono(T.c * D / T.d, T.l), den:D, denBox });

  /* an equation that holds only at a solution (the automated check puts these values in, not random ones) */
  const eqnAt = (s, vals) => `<span class="eqn" data-at='${JSON.stringify(vals)}'>${s}</span>`;
  /* an expression card (sections B, D, E, F, G): the question, then boxes or working lines, then the answer */
  function exQ(f, extra){
    const st = steps(f.ts);
    return Object.assign({ kind:"ex", ts:f.ts, c:f.c, mq:st.out[0], rest:st.out.slice(1).join(" = "), ans:ansOf(f.c),
      val:{ tops:f.c.st, den:f.c.sd, order:f.c.order }, simp:f.c.g > 1 }, extra || {});
  }

  /* =====================================================================
     A — THE BAR MODEL: the tool's bars. The two fractions are drawn; the bottom bar is x long
     (2x on Spicy) and already cut into the common pieces. Shade the join, count, rename.
     ===================================================================== */
  function qModel(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    const small = p => lcm(p[0], p[1]) <= 12;
    let f, len = 1;
    if(lv === 0) f = find(gSame(o, sgn, { dens:[3, 4, 5, 6, 8] }), (ts, c) => noSim(ts, c) && proper(ts, c) && pos(ts, c), used);
    else if(lv === 1) f = find(gPair(o, REL.concat(COP).filter(small), sgn, false), (ts, c) => noSim(ts, c) && proper(ts, c) && pos(ts, c), used);
    else if(lv === 2) f = find(gPair(o, REL.concat(COP, SHARED).filter(small), sgn, "small"),
      (ts, c) => (i % 2 ? true : c.g > 1) && proper(ts, c) && pos(ts, c) && ts.every(T => T.c < T.d), used);
    else {
      f = find(gPair(o, COP.concat(SHARED).filter(small), sgn, "one"), (ts, c) => pos(ts, c) && ts.every(T => T.c < T.d) && (sgn < 0 || c.st[c.order[0]] > c.sd), used);
      len = sgn > 0 ? 2 : 1;
    }
    const { ts, c } = f, [A, B] = ts, l = c.order[0], D = c.D, X = LV(l), Q = sumHTML(ts), sub = B.s < 0;
    const N1 = A.c * D / A.d, N2 = B.c * D / B.d, S = N1 + B.s * N2;
    const parts = [];
    parts.push(PT("", sub ? `On the bottom bar, shade ${tBody(A)}. Then cross out ${tBody(B)} from the end of it.` : `On the bottom bar, shade ${tBody(A)}. Then join ${tBody(B)} on to the end of it.`,
      sub ? `${N1} pieces shaded, then ${N2} crossed out: ${eqn(`${N1} ${MINUS} ${N2} = ${S}`)} left.` : `${eqn(`${N1} + ${N2} = ${S}`)} pieces shaded.`, "", { lines:0 }));
    if(!c.anyRen) parts.push(PN("", `How many ${ordPl(D)} of ${X} are ${sub ? "left" : "shaded altogether"}?`, S, "", eqn(`${N1} ${sub ? MINUS : "+"} ${N2} = ${S}`), { work:0 }));
    else {
      const need = ts.filter(T => D / T.d !== 1);
      parts.push(PM("", `Each piece of the bottom bar is ${fr(X, D)}. Rename ${need.length > 1 ? "both fractions" : tBody(need[0])} in ${ordPl(D)}.`,
        key => need.map(T => `${tBody(T)}${EQ}${slot(renameSlot(T, D), key)}`).join('<span class="gap"></span>'),
        need.map(T => eqn(`${tBody(T)} = ${tBody(T_(T.c * D / T.d, l, D))}`)).join("; ")));
    }
    const grp = c.g > 1 ? ` Every ${c.g} pieces of ${fr(X, D)} make one piece of ${c.sd === 1 ? X : fr(X, c.sd)}.` : "";
    parts.push(PF("", `Write ${Q} as a single fraction${lv ? " in simplest form" : ""}.`, c, chainOf(ts) + "." + grp, { work:0 }));
    if(len === 2){
      const n = c.st[l], w = Math.floor(n / c.sd), r = n - w * c.sd;
      parts.push(PT("", `Write your answer as a whole ${X} and a fraction of ${X}.`, `${mono(w, l)} + ${fr(mono(r, l), c.sd)}`,
        eqn(`${ansOf(c)} = ${mono(w, l)} + ${fr(mono(r, l), c.sd)}`), { ansLab:"", pre:"=", lines:0, fa:true }));
    } else if(lv >= 1 && i % 2 === 1){
      parts.push(PT("", `If ${X} were twice as long, would your answer change? Explain.`,
        `No. Every piece would be twice as long, but there would still be ${S} ${S === 1 ? "piece" : "pieces"} of ${fr(X, D)}, so the answer is still ${ansOf(c)}.`, "", { lines:1 }));
    }
    return { text:`Each bar is ${X} long, and ${X} can be any length. The bottom bar is cut into ${ordPl(D)} of ${X}. Use the bars to work out ${Q}.`,
      parts:withLabs(parts), side:true, full:true, ts, c, model:{ ts, D, len },
      fig:(opts, key) => modelSVG({ ts, D, len }, opts, key, 92) };
  }

  /* =====================================================================
     B — SAME DENOMINATORS: the pieces are the same size already, so count them.
     ===================================================================== */
  const gSame3 = (o, sgns) => () => { const d = pick([5, 7, 8, 9, 10, 12]), l = L1(o), P = shuffle(COPR(d)); if(P.length < 3) return null;
    return [T_(P[0], l, d), T_(P[1], l, d, sgns[0]), T_(P[2], l, d, sgns[1])]; };
  const sgn3 = (o, i) => o.op === "add" ? [1, 1] : o.op === "sub" ? [-1, -1] : i % 4 < 2 ? [1, -1] : [-1, 1];
  function qSame(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    let f;
    if(lv === 0) f = find(gSame(o, sgn), (ts, c) => noSim(ts, c) && proper(ts, c) && pos(ts, c), used);
    else if(lv === 1) f = find(gSame(o, sgn), (ts, c) => pos(ts, c) && (sgn < 0 ? c.g > 1 : (i % 4 < 2 ? !proper(ts, c) : c.g > 1)), used);
    else if(lv === 2) f = i % 2 === 0 || o.op === "add"
      ? find(gSame3(o, sgn3(o, i)), (ts, c) => pos(ts, c), used)
      : find(gSame(o, -1, { neg:true }), (ts, c) => !pos(ts, c), used);
    else f = i % 2 === 0
      ? find(() => { const d = pick([3, 4, 5, 7, 8, 9]), Lt = L2(o), P = COPR(d); return [T_(pick(P), Lt[0], d), T_(pick(P), Lt[1], d, sgn)]; }, (ts, c) => c.two, used)
      : find(gSame3(o, sgn3(o, i)), (ts, c) => pos(ts, c) && c.g > 1, used);
    return exQ(f);
  }

  /* =====================================================================
     C — EQUIVALENT FRACTIONS AND THE COMMON DENOMINATOR
     ===================================================================== */
  function qRename(L, i, o, used){
    const lv = LVI[L];
    if(lv === 0){
      const mk1 = () => { const d = pick([2, 3, 4, 5, 6]), k = pick([2, 3, 4].filter(k => d * k <= 24)), l = L1(o); return { T:T_(coef(d), l, d), D:d * k }; };
      const a = mk1(); let b = mk1(), g = 0; while(g++ < 50 && b.T.d === a.T.d){ b = mk1(); }
      const part = r => PM("", "", key => `${tBody(r.T)}${EQ}${slot(renameSlot(r.T, r.D), key)}`,
        eqn(`${tBody(r.T)} = ${fr(`${mono(r.T.c, r.T.l)} ${TIMES} ${r.D / r.T.d}`, `${r.T.d} ${TIMES} ${r.D / r.T.d}`)} = ${tBody(T_(r.T.c * r.D / r.T.d, r.T.l, r.D))}`));
      return { text:"Fill in the box.", parts:withLabs([part(a), part(b)]) };
    }
    const lcdWhy = (ds, D) => { const big = Math.max(...ds), m = []; for(let k = 1; k * big <= D; k++) m.push(k * big);
      return `Multiples of ${big}: ${m.join(", ")}. The first one that ${ds.filter(d => d !== big).join(" and ")} ${ds.length > 2 ? "both divide" : "divides"} into is ${D}.`; };
    const renPart = (ts, D, lab) => PM("", lab, key => ts.map(T => `${tBody(T)}${EQ}${slot(renameSlot(T, D, true), key)}`).join('<span class="gap"></span>'),
      ts.map(T => eqn(`${tBody(T)} = ${tBody(T_(T.c * D / T.d, T.l, D))}`)).join("; "));
    if(lv === 1 || (lv === 2 && i % 2 === 0)){
      const f = find(gPair(o, lv === 1 ? COP.concat(SHARED.slice(0, 4)) : SHARED, 1, lv === 2 ? "both" : false), null, used);
      const ts = f.ts, ds = ts.map(T => T.d);
      return { text:`To add ${sumHTML(ts)}, both fractions need the same denominator.`,
        parts:withLabs([PN("", `What is the lowest common denominator of ${tBody(ts[0])} and ${tBody(ts[1])}?`, f.c.D, "", lcdWhy(ds, f.c.D), { work:0, pre:"" }),
          renPart(ts, f.c.D, "Rename both fractions with that denominator.")]) };
    }
    if(lv === 2){
      /* which is bigger: rename both to compare */
      const f = find(gPair(o, COP.concat(SHARED), -1, "both"), (ts, c) => c.st[c.order[0]] > 0, used);
      const [P, Qt] = f.ts, big = T_(P.c, P.l, P.d), sm = T_(Qt.c, Qt.l, Qt.d), shown = Math.random() < .5 ? [big, sm] : [sm, big];
      return { text:`Which is bigger, ${tBody(shown[0])} or ${tBody(shown[1])}? Rename them to find out.`,
        parts:withLabs([renPart(shown, f.c.D, "Rename both fractions with the same denominator."),
          PT("", "Which is bigger, and by how much?", `${tBody(big)} is bigger, by ${ansOf(f.c)}`, chainOf(f.ts), { ansLab:"", lines:0 })]) };
    }
    if(i % 2 === 0){
      const t = pick(TRIPLES), l = L1(o), ts = t.map(d => T_(coef(d), l, d)), D = t.reduce(lcm, 1);
      return { text:`To work out ${sumHTML([ts[0], ts[1], T_(ts[2].c, l, ts[2].d, -1)])}, all three fractions need the same denominator.`,
        parts:withLabs([PN("", "What is the lowest common denominator?", D, "", lcdWhy(t, D), { work:0, pre:"" }), renPart(ts, D, "Rename all three fractions with that denominator.")]) };
    }
    /* the missing numbers in an equivalence */
    const l = L1(o), mkE = () => { const d = pick([2, 3, 4, 5, 6, 8]), k = pick([2, 3, 4, 5].filter(k => d * k <= 30)); return { T:T_(coef(d, Math.random() < .5), l, d), k }; };
    const e = [mkE(), mkE(), mkE()], R2 = r => T_(r.T.c * r.k, l, r.T.d * r.k);
    const lines = [
      [key => `${fr(mono(e[0].T.c, l), box(e[0].T.d, key, " sm"))}${EQ}${tBody(R2(e[0]))}`, e[0]],
      [key => `${fr(box(e[1].T.c === 1 ? "1" : e[1].T.c, key, " sm") + LV(l), e[1].T.d)}${EQ}${tBody(R2(e[1]))}`, e[1]],
      [key => `${tBody(e[2].T)}${EQ}${fr(mono(R2(e[2]).c, l), box(R2(e[2]).d, key, " sm"))}`, e[2]]];
    return { text:"Fill in the missing numbers so that the two fractions are equal.",
      parts:withLabs(lines.map(([fn, r]) => PM("", "", fn, eqn(`${tBody(r.T)} = ${tBody(R2(r))}`)))) };
  }

  /* =====================================================================
     D — DIFFERENT DENOMINATORS: rename, then count.
     ===================================================================== */
  function qDiff(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    let f;
    if(lv === 0) f = find(gPair(o, REL, sgn, i % 2 ? "small" : false), (ts, c) => noSim(ts, c) && pos(ts, c), used);
    else if(lv === 1) f = find(gPair(o, COP, sgn, i % 2 ? "one" : false), (ts, c) => pos(ts, c), used);
    else if(lv === 2) f = sgn < 0 && i % 4 === 3
      ? find(gPair(o, COP.concat(REL), -1, "one", { neg:true }), (ts, c) => !pos(ts, c), used)
      : find(gPair(o, SHARED, sgn, "both"), (ts, c) => pos(ts, c), used);
    else f = i % 2 === 0
      ? find(gThree(o, sgn3(o, i), true), (ts, c) => pos(ts, c), used)
      : find(gPair(o, SHARED.concat(COP), sgn, "both"), (ts, c) => pos(ts, c) && (sgn < 0 || c.g > 1 || c.st[c.order[0]] > c.sd), used);
    return exQ(f);
  }

  /* =====================================================================
     E — A WHOLE AND A FRACTION: a whole x is D pieces of x/D.
     ===================================================================== */
  function qWhole(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    let f;
    if(lv === 0) f = find(gWhole(o, sgn, 1), (ts, c) => pos(ts, c) && ts[1].c === 1, used, WH);
    else if(lv === 1) f = find(gWhole(o, sgn, [1, 2], sgn > 0 && i % 2 === 1), (ts, c) => pos(ts, c), used, WH);
    else if(lv === 2) f = sgn < 0 && i % 2 === 1
      ? find(gWhole(o, -1, 1, true), (ts, c) => !pos(ts, c), used, WH)
      : find(gWhole(o, sgn, [2, 3]), (ts, c) => pos(ts, c), used, WH);
    else f = find(() => { const l = L1(o), t = pick([[3, 4], [2, 3], [2, 5], [3, 6], [4, 6], [2, 4]]), w = pick([1, 2]), s = sgn3(o, i);
      return [T_(w, l, 1), T_(coef(t[0]), l, t[0], s[0]), T_(coef(t[1]), l, t[1], s[1])]; }, (ts, c) => pos(ts, c), used, WH);
    return exQ(f);
  }

  /* =====================================================================
     F — SIMPLEST FORM: group the pieces.
     ===================================================================== */
  function qSimp(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    let f;
    if(lv === 0){
      f = find(() => { const d = pick([2, 3, 4, 5, 6]), k = pick([2, 3, 4]), l = L1(o), c = coef(d); return [T_(c * k, l, d * k)]; }, null, used, { maxD:24 });
      return exQ(f, { single:true });
    }
    if(lv === 1) f = find(i % 2 ? gSame(o, sgn) : gPair(o, REL, sgn, false), (ts, c) => pos(ts, c) && c.g > 1, used);
    else if(lv === 2) f = find(gPair(o, REL.concat(SHARED), sgn, "one"), (ts, c) => pos(ts, c) && c.g > 1 && (i % 2 && sgn > 0 ? c.sd === 1 || !proper(ts, c) : true), used);
    else if(i % 2 === 0){
      /* a fraction with two terms on top that share a factor with the bottom */
      f = find(() => { const Lt = L2(o), d = pick([2, 3, 4, 5]), k = pick([2, 3, 4]), a = COPR(d), c1 = pick(a.concat([d + 1])), c2 = pick(a.concat([d - 1 || 1]));
        return [T_(c1 * k, Lt[0], d * k), T_(c2 * k, Lt[1], d * k, sgn)]; }, (ts, c) => c.two && c.g > 1, used, { maxD:24, maxTop:40 });
      return exQ(f, { given:true, mq:fr(polyHTML(f.c.tops, f.c.order), f.c.D), rest:ansOf(f.c) });
    } else f = find(gPair(o, SHARED.concat(REL), sgn, "both"), (ts, c) => pos(ts, c) && c.g > 1, used);
    return exQ(f);
  }

  /* =====================================================================
     G — TWO PRONUMERALS: x pieces and y pieces are different sizes, so the top keeps both.
     ===================================================================== */
  function qTwo(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    let f;
    if(lv === 0) f = find(() => { const d = pick([3, 4, 5, 6, 7, 8]), Lt = L2(o); return [T_(coef(d), Lt[0], d), T_(coef(d), Lt[1], d, sgn)]; }, null, used);
    else if(lv === 1) f = find(gTwo(o, REL, sgn), null, used);
    else if(lv === 2) f = find(gTwo(o, COP.filter(p => p[0] * p[1] <= 20), sgn, i % 2 ? "small" : false), null, used);
    else f = i % 2 === 0
      ? find(gTwo(o, COP.concat(SHARED).filter(p => lcm(p[0], p[1]) <= 24), sgn, "big"), (ts, c) => ts.every(T => T.c > 1), used)
      : find(() => { const Lt = L2(o), d = pick([2, 3, 4, 6]), m = pick([2, 3, 4].filter(m => d * m <= 12)), s = sgn3(o, i);
          return [T_(coef(d * m), Lt[0], d * m), T_(coef(d), Lt[1], d, s[0]), T_(coef(d * m), Lt[0], d * m, s[1])]; }, (ts, c) => c.two && c.g > 1 && c.order.every(l => c.st[l]) && c.st[c.order[0]] > 0, used);
    return exQ(f);
  }

  /* =====================================================================
     H — TRUE FOR EVERY VALUE: the tool's "test it with numbers", as a table.
     ===================================================================== */
  const Bk = ans => ({ blank:true, ans });
  function tableHTML(rows, opts, key, cls){
    return `<table class="tbl ${cls || ""}">` + rows.map((r, ri) => "<tr>" + r.map(c => {
      const tag = ri === 0 ? "th" : "td";
      if(c && c.blank) return key ? `<td class="k">${c.ans}</td>` : '<td class="b"></td>';
      return `<${tag}>${c == null ? "" : c}</${tag}>`;
    }).join("") + "</tr>").join("") + "</table>";
  }
  const vS = r => r[1] === 1 ? numS(r[0]) : numS(r[0] / r[1]);
  const okDec = r => [1, 2, 4, 5, 10, 20, 25, 50, 100].includes(r[1]);
  function qEvery(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i), twoL = lv === 2 && i % 2 === 1, N = person(used);
    let f;
    if(twoL) f = find(gTwo(o, [[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6]], sgn), null, used);
    else if(lv === 0) f = find(gPair(o, REL, sgn, false), (ts, c) => noSim(ts, c) && pos(ts, c) && c.D <= 12, used);
    else if(lv === 3) f = find(gPair(o, COP, sgn, sgn < 0 ? "one" : false), (ts, c) => pos(ts, c) && noSim(ts, c) && c.D <= 12 && samOf(ts, c).ok, used);
    else f = find(gPair(o, COP, sgn, lv === 2 ? "one" : false), (ts, c) => pos(ts, c) && c.D <= 12, used);
    const { ts, c } = f, [A, B] = ts, Q = sumHTML(ts), Ans = ansOf(c), ls = c.order, X = LV(ls[0]);
    let vals;
    if(twoL){ vals = []; let g = 0; while(vals.length < 3 && g++ < 200){ const v = { [A.l]:A.d * R(1, 5), [B.l]:B.d * R(1, 5) }; if(!vals.some(w => w[A.l] === v[A.l] && w[B.l] === v[B.l])) vals.push(v); } }
    else if(lv <= 1) vals = [1, 2, 3].map(k => ({ [ls[0]]:c.D * k }));
    else if(lv === 2){ const odd = []; for(let v = 1; v < 3 * c.D; v++) if(v % c.D && ts.every(T => okDec(valAt([T], { [ls[0]]:v })))) odd.push(v);
      vals = [c.D, 2 * c.D, odd.length ? pick(odd) : 3 * c.D].sort((a, b) => a - b).map(v => ({ [ls[0]]:v })); }
    else { const sam = samOf(ts, c); vals = [0, sam.V, 2 * sam.V].map(v => ({ [ls[0]]:v })); }
    const sam = lv === 3 ? samOf(ts, c) : null;
    const head = ls.map(LV).concat([tBody(A), tBody(B), Q, Ans]).concat(sam ? [`${N}: ${sam.html}`] : []);
    const rows = [head].concat(vals.map((v, ri) => {
      const given = lv === 0 && ri === 0;
      const cell = r => given ? vS(r) : Bk(vS(r));
      return ls.map(l => numS(v[l])).concat([cell(valAt([T_(A.c, A.l, A.d)], v)), cell(valAt([T_(B.c, B.l, B.d)], v)), cell(valAt(ts, v)), cell(valC(c, v))])
        .concat(sam ? [Bk(vS([sam.n * v[ls[0]], sam.d]))] : []);
    }));
    const parts = [];
    if(sam){
      parts.push(PT("", `Explain why checking with ${X} = 0 is not enough.`,
        `Any fraction of 0 is 0, so ${X} = 0 makes every column 0, right or wrong. The table shows ${N}'s answer is wrong: with ${X} = ${sam.V} it gives ${vS([sam.n * sam.V, sam.d])}, not ${vS(valAt(ts, { [ls[0]]:sam.V }))}.`, "", { lines:2 }));
      parts.push(PF("", `Write ${Q} as a single fraction.`, c, chainOf(ts)));
    } else {
      parts.push(PT("", "What do you notice about the last two columns?", `They are equal in every row: ${Q} and ${Ans} are the same for every value of ${twoL ? `${X} and ${LV(ls[1])}` : X}.`, "", { lines:1 }));
      if(lv >= 1){ const w = twoL ? { [A.l]:A.d * 6, [B.l]:B.d * 2 } : { [ls[0]]:c.D * 5 };
        parts.push(PT("", `Choose your own value${twoL ? "s" : ""} of ${twoL ? `${X} and ${LV(ls[1])}` : X} and check again.`,
          `Any value works. For example, ${ls.map(l => `${LV(l)} = ${w[l]}`).join(", ")}: ${eqnAt(`${Q} = ${vS(valAt(ts, w))}`, w)} and ${eqnAt(`${Ans} = ${vS(valC(c, w))}`, w)}.`, "", { lines:1 })); }
    }
    return { text:sam ? `${N} says that ${Q} = ${sam.html}, and checked it by putting in ${X} = 0: both sides came to 0. Complete the table, including ${N}'s answer.`
        : `Put each value of ${twoL ? `${X} and ${LV(ls[1])}` : X} into the question and into its answer. Complete the table.${lv === 0 ? " The first row is done for you." : ""}`,
      parts:withLabs(parts), full:true, side:true, ts, c, rowsData:vals, sam,
      fig:(opts, key) => tableHTML(rows, opts, key, "every") };
  }
  /* Sam's answer: the tops and the bottoms added (or the tops not renamed, when subtracting) */
  function samOf(ts, c){
    const [A, B] = ts, add = B.s > 0;
    let n = add ? A.c + B.c : A.c - B.c, d = add ? A.d + B.d : c.D;
    const g = gcd(n, d) || 1; n /= g; d /= g;
    const V = lcm(c.D, d), right = c.st[c.order[0]] / c.sd;
    return { n, d, V, ok:n > 0 && n / d !== right && V <= 150, html:pfHTML({ [A.l]:n }, d, [A.l]) };
  }

  /* =====================================================================
     I — WORK BACKWARDS: a missing top, a missing fraction, a missing denominator, solve.
     ===================================================================== */
  function qBack(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i);
    if(lv === 0){
      const f = find(gSame(o, sgn), (ts, c) => noSim(ts, c) && pos(ts, c) && proper(ts, c), used), [A, B] = f.ts, l = A.l;
      const back = B.s > 0 ? chainOf([T_(f.c.st[l], l, f.c.sd), T_(A.c, l, A.d, -1)]) : chainOf([A, T_(f.c.st[l], l, f.c.sd, -1)]);
      return { text:"Fill in the box.", parts:withLabs([PM("", "", key => `${tBody(A)}${opS(B.s)}${slot({ top:mono(B.c, l), den:B.d }, key)}${EQ}${ansOf(f.c)}`, back)]) };
    }
    if(lv <= 2){
      const f = find(gPair(o, lv === 1 ? REL.concat(COP) : SHARED.concat(COP), sgn, lv === 2 ? "one" : false), (ts, c) => pos(ts, c), used), [A, B] = f.ts, l = A.l;
      const M = T_(B.c, l, B.d), mc = combine([M]);
      const back = B.s > 0 ? chainOf([T_(f.c.st[l], l, f.c.sd), T_(A.c, l, A.d, -1)]) : chainOf([A, T_(f.c.st[l], l, f.c.sd, -1)]);
      return { text:"Find the missing fraction. Write it in simplest form.",
        parts:withLabs([PM("", "", key => `${tBody(A)}${opS(B.s)}${key ? `<span class="kf">${tBody(M)}</span>` : '<span class="bigBox"></span>'}${EQ}${ansOf(f.c)}`,
          `${back}. Check: ${chainOf([A, B])}.`, { val:{ tops:mc.st, den:mc.sd, order:mc.order }, vk:"f", work:lv === 2 ? 1 : 0 })]) };
    }
    const l = L1(o);
    if(i % 2 === 0){
      /* a missing denominator: K + x/□ = Total */
      for(let t = 0; t < 400; t++){
        const dK = pick([2, 3, 4, 5, 6]), dM = pick([2, 3, 4, 5, 6, 8].filter(d => d !== dK)), K = T_(1, l, dK), M = T_(1, l, dM);
        const c = combine([K, M]); if(c.sd === 1 || c.D > 24 || used.has("md:" + dK + dM)) continue;
        used.add("md:" + dK + dM);
        const Tot = T_(c.st[l], l, c.sd);
        return { text:"What number goes in the box?",
          parts:withLabs([PM("", "", key => `${tBody(K)}${opS(1)}${fr(LV(l), box(dM, key, " sm"))}${EQ}${tBody(Tot)}`,
            `${chainOf([Tot, T_(1, l, dK, -1)])}, so the box is ${dM}. Check: ${chainOf([K, M])}.`, { work:1 })]) };
      }
    }
    /* solve: the single fraction equals a number */
    const f = find(gPair(o, COP, sgn, false), (ts, c) => pos(ts, c) && noSim(ts, c) && c.D <= 12, used), c = f.c, lq = c.order[0], n = c.st[lq], m = pick([1, 2, 3]);
    return solveQ(f, lq, n, m);
  }
  function solveQ(f, l, n, m){
    const c = f.c;
    const x = c.sd * m, tot = n * m, at = { [l]:x };
    return { text:`Find the value of ${LV(l)}.<div class="mline qEq">${sumHTML(f.ts)}${EQ}${tot}</div>`, sol:x,
      parts:withLabs([PN("", "", x, "", `${eqn(`${sumHTML(f.ts)} = ${ansOf(c)}`)}, so ${eqnAt(`${ansOf(c)} = ${tot}`, at)}. Then ${eqnAt(`${mono(n, l)} = ${tot} ${TIMES} ${c.sd} = ${tot * c.sd}`, at)}`
          + (n === 1 ? "." : `, so ${eqnAt(`${LV(l)} = ${tot * c.sd} ÷ ${n} = ${x}`, at)}.`) + ` Check: ${eqnAt(`${sumHTML(f.ts)} = ${tot}`, at)}.`, { pre:`${LV(l)} =`, work:2 })]) };
  }

  /* =====================================================================
     J — WORDED QUESTIONS
     ===================================================================== */
  const PER = { track:1, paint:1, run2:1, triangle:1, ribbon:-1, tank:-1, movie:-1, wages:-1 };
  function qWord(L, i, o, used){
    const lv = LVI[L], N = person(used);
    let pool = [["track", "ribbon"], ["track", "ribbon", "paint", "tank"], ["tank", "run2", "ribbon", "paint"], ["movie", "triangle", "wages", "run2"]][lv];
    if(o.op === "add") pool = pool.filter(k => PER[k] > 0); else if(o.op === "sub") pool = pool.filter(k => PER[k] < 0);
    if(!pool.length) pool = o.op === "add" ? ["track", "paint"] : ["ribbon", "tank"];
    if(!used.wk || !used.wk.length) used.wk = shuffle(pool);
    const k = used.wk.pop() || pick(pool);
    const pairs = [REL, COP, SHARED.concat(COP), COP][lv], X = LV("x");
    const ox = Object.assign({}, o, { letters:"x" });
    const valQ = (ts, c, v) => vS(valAt(ts, v));
    if(k === "run2"){
      const f = find(gTwo(ox, [[2, 3], [3, 4], [2, 5], [4, 5], [3, 5]], 1), null, used), [A, B] = f.ts, v = { x:A.d * R(2, 4), y:B.d * R(2, 4) };
      return { text:`A running loop is ${X} km long and a bike track is ${LV("y")} km long. ${N} runs ${tBody(A)} km and then cycles ${tBody(B)} km.`, full:true, ts:f.ts, c:f.c,
        parts:withLabs([PF("", "Write the total distance as a single fraction.", f.c, chainOf(f.ts), { unit:"km" }),
          PN("", `The loop is ${v.x} km and the track is ${v.y} km. How far does ${N} go altogether?`, valAt(f.ts, v)[0] / valAt(f.ts, v)[1], "km", eqnAt(`${ansOf(f.c)} = ${valQ(f.ts, f.c, v)}`, v))]) };
    }
    if(k === "triangle"){
      const f = find(gThree(ox, [1, 1], false), null, used), [A, B, C] = f.ts, v = { x:f.c.D * R(1, 3) };
      const big = f.ts.slice().sort((p, q) => q.c / q.d - p.c / p.d)[0];
      return { text:`A triangle has sides ${tBody(A)} cm, ${tBody(B)} cm and ${tBody(C)} cm.`, full:true, ts:f.ts, c:f.c, pc:2,
        parts:withLabs([PF("", "Write the perimeter as a single fraction.", f.c, chainOf(f.ts), { unit:"cm" }),
          PN("", `What is the perimeter when ${X} = ${v.x}?`, valAt(f.ts, v)[0] / valAt(f.ts, v)[1], "cm", eqnAt(`${ansOf(f.c)} = ${valQ(f.ts, f.c, v)}`, v)),
          PT("", `Which side is the longest? Does that depend on ${X}?`, `${tBody(big)} cm, for every value of ${X}: it is the biggest fraction of ${X}.`, "", { lines:1 })]) };
    }
    if(k === "movie" || k === "wages"){
      const f = find(gPair(ox, COP.concat(REL), 1, "one"), (ts, c) => proper(ts, c), used), [A, B] = f.ts;
      const left = combine([T_(1, "x", 1), T_(A.c, "x", A.d, -1), T_(B.c, "x", B.d, -1)]), lts = [T_(1, "x", 1), T_(A.c, "x", A.d, -1), T_(B.c, "x", B.d, -1)];
      const v = { x:f.c.D * (k === "movie" ? pick([1, 2]) * (f.c.D >= 60 ? 1 : Math.ceil(60 / f.c.D)) : pick([10, 20, 25, 50])) };
      const u = k === "movie" ? "minutes" : "dollars";
      return { text:k === "movie" ? `A movie is ${X} minutes long. ${N} watches ${tBody(A)} minutes of it on Friday and ${tBody(B)} minutes on Saturday.`
          : `${N} earns ${X} dollars a week, then spends ${tBody(A)} dollars on rent and ${tBody(B)} dollars on food.`, full:true, pc:2, ts:f.ts, c:f.c,
        parts:withLabs([PF("", k === "movie" ? "How much has been watched? Write it as a single fraction." : "How much is spent? Write it as a single fraction.", f.c, chainOf(f.ts), { unit:u }),
          PF("", k === "movie" ? "How much is left to watch? Write it as a single fraction." : "How much is left? Write it as a single fraction.", left, chainOf(lts), { unit:u }),
          PN("", k === "movie" ? `The movie is ${v.x} minutes long. How many minutes are left?` : `${N} earns $${v.x}. How much is left?`,
            valC(left, v)[0] / valC(left, v)[1], u, eqnAt(`${ansOf(left)} = ${vS(valC(left, v))}`, v))]) };
    }
    const sgn = PER[k];
    const f = find(gPair(ox, pairs, sgn, lv >= 2 ? "one" : false), (ts, c) => pos(ts, c) && proper(ts, c), used), [A, B] = f.ts;
    const v = { x:f.c.D * (k === "tank" ? pick([10, 20]) : k === "paint" ? pick([1, 2]) : pick([1, 2, 3])) };
    const BB = tBody(T_(B.c, "x", B.d)), u = { track:"km", paint:"L", ribbon:"m", tank:"L" }[k];
    const T = { track:`A walking track is ${X} km long. ${N} walks ${tBody(A)} km of it before lunch and another ${BB} km after lunch.`,
      paint:`A tin holds ${X} litres of paint. ${N} uses ${tBody(A)} L on the walls and ${BB} L on the doors.`,
      ribbon:`A roll of ribbon is ${X} m long. The red piece cut from it is ${tBody(A)} m long and the blue piece is ${BB} m long.`,
      tank:`A rainwater tank holds ${X} litres when it is full. It has ${tBody(A)} litres in it, then ${BB} litres are used on the garden.` }[k];
    const ask = { track:`How far does ${N} walk altogether?`, paint:"How much paint is used altogether?", ribbon:"How much longer is the red piece?", tank:"How many litres are left in the tank?" }[k];
    const whole = { track:`The track is ${v.x} km long.`, paint:`The tin holds ${v.x} L.`, ribbon:`The roll is ${v.x} m long.`, tank:`The tank holds ${v.x} L.` }[k];
    return { text:T, full:true, pc:2, ts:f.ts, c:f.c,
      parts:withLabs([PT("", `${ask} Write an expression.`, sumHTML(f.ts), "", { ansLab:"", lines:0, fa:true }),
        PF("", "Write your expression as a single fraction.", f.c, chainOf(f.ts), { unit:u }),
        PN("", `${whole} ${ask}`, valAt(f.ts, v)[0] / valAt(f.ts, v)[1], u, eqnAt(`${ansOf(f.c)} = ${vS(valAt(f.ts, v))}`, v))]) };
  }

  /* =====================================================================
     K — SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["bottoms", 0], ["square", 0], ["unrenamed", 1], ["addAll", 1], ["whole", 1], ["unlike", 2], ["sign", 2], ["cancel", 3], ["zero", 3], ["wholeN", 3]];
  function qMistake(L, i, o, used){
    const N = person(used), lv = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lv).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lv).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let f, work, fix, intro = `${N} worked out ${"Q"} like this:`;
    const W = (...a) => a.join(" = ");
    if(k === "bottoms" || k === "square"){
      f = find(gSame(o, 1, { dens:[3, 4, 5, 7, 8] }), (ts, c) => noSim(ts, c) && proper(ts, c), used); const [A, B] = f.ts, l = A.l, d = A.d;
      if(k === "bottoms"){ work = W(sumHTML(f.ts), fr(mono(A.c + B.c, l), 2 * d)); fix = `The bottoms were added. ${tBody(A)} and ${tBody(B)} are both ${ordPl(d)} of ${LV(l)}: count the ${ordPl(d)}, and they stay ${ordPl(d)}.`; }
      else { work = W(sumHTML(f.ts), fr(mono(A.c + B.c, l) + "²", d)); fix = `${LV(l)} pieces joined to ${LV(l)} pieces make more ${LV(l)}, not ${LV(l)}². Adding counts the pieces; nothing is multiplied.`; }
    } else if(k === "unrenamed" || k === "addAll"){
      f = find(gPair(o, COP, 1, false), (ts, c) => noSim(ts, c), used); const [A, B] = f.ts, l = A.l, D = f.c.D;
      if(k === "unrenamed"){ const g = gcd(2, D); work = W(sumHTML(f.ts), sumHTML([T_(1, l, D), T_(1, l, D)]), fr(mono(2, l), D)) + (g > 1 ? ` = ${fr(LV(l), D / 2)}` : "");
        fix = `The bottoms were changed to ${D}, but the tops were not. ${tBody(A)} is ${A.c * D / A.d} pieces of ${fr(LV(l), D)}, not 1: multiply the top by the same number as the bottom.`; }
      else { work = W(sumHTML(f.ts), fr(mono(A.c + B.c, l), A.d + B.d)); fix = `The tops and the bottoms were added. ${ordPl(A.d)} and ${ordPl(B.d)} of ${LV(l)} are different sizes: rename both in ${ordPl(D)} first.`.replace(/^./, s => s.toUpperCase()); }
    } else if(k === "whole"){
      f = find(gWhole(o, 1, 1), (ts, c) => ts[1].c === 1, used, WH); const [W0, F0] = f.ts, l = W0.l;
      work = W(sumHTML(f.ts), fr(mono(2, l), F0.d)); fix = `The whole ${LV(l)} was counted as one ${ord(F0.d)}. A whole ${LV(l)} is ${F0.d} ${ordPl(F0.d)}: ${LV(l)} = ${fr(mono(F0.d, l), F0.d)}.`;
    } else if(k === "unlike"){
      f = find(gTwo(o, COP.filter(p => p[0] * p[1] <= 15), 1), null, used); const c = f.c, [A, B] = f.ts;
      work = W(sumHTML(f.ts), sumHTML(c.ren), fr(`${c.tops[A.l] + c.tops[B.l]}${LV(A.l)}${LV(B.l)}`, c.D));
      fix = `${cf(c.tops[A.l])}${LV(A.l)} and ${cf(c.tops[B.l])}${LV(B.l)} are not like terms: a ${ord(c.D)} of ${LV(A.l)} and a ${ord(c.D)} of ${LV(B.l)} are different sizes, so the top keeps both terms.`;
    } else if(k === "sign"){
      f = find(gPair(o, COP, -1, false, { neg:true }), (ts, c) => !pos(ts, c) && noSim(ts, c), used); const c = f.c, l = c.order[0];
      work = W(sumHTML(f.ts), sumHTML(c.ren), fr(mono(-c.tops[l], l), c.D)); fix = `${tBody(f.ts[0])} is smaller than ${tBody(T_(f.ts[1].c, l, f.ts[1].d))}, so taking it away leaves less than nothing: ${c.ren[0].c} ${MINUS} ${c.ren[1].c} = ${MINUS}${-c.tops[l]}, not ${-c.tops[l]}.`;
    } else if(k === "cancel"){
      const Lt = L2(o), p = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5]]), ts = [T_(1, Lt[0], p[0]), T_(1, Lt[1], p[1])], c = combine(ts), a = p[0], b = p[1];
      f = { ts, c }; used.add("q:" + sig(ts));
      work = W(sumHTML(ts), fr(`${cf(b)}${LV(Lt[0])} + ${cf(a)}${LV(Lt[1])}`, a * b), fr(`${LV(Lt[0])} + ${cf(a)}${LV(Lt[1])}`, a));
      fix = `Only the ${cf(b)}${LV(Lt[0])} was divided by ${b}. To divide a fraction's top by ${b}, every term on the top must be divided, and ${cf(a)}${LV(Lt[1])} can't be. ${fr(`${cf(b)}${LV(Lt[0])} + ${cf(a)}${LV(Lt[1])}`, a * b)} is already in simplest form.`;
    } else if(k === "zero"){
      const l = "x", p = pick([[2, 3], [2, 5], [3, 4], [3, 5]]), ts = [T_(1, l, p[0]), T_(1, l, p[1])], c = combine(ts), s = p[0] + p[1], v = lcm(c.D, s);
      f = { ts, c }; used.add("q:" + sig(ts));
      intro = `${N} says that ${sumHTML(ts)} = ${fr("2" + LV(l), s)}, and checked it like this:`;
      work = `When ${LV(l)} = 0: ${fr("0", p[0])} + ${fr("0", p[1])} = 0 and ${fr("2 × 0", s)} = 0. Both are 0, so it is right.`;
      fix = `Any fraction of 0 is 0, so ${LV(l)} = 0 can't tell a right answer from a wrong one. With ${LV(l)} = ${v}: ${eqnAt(`${sumHTML(ts)} = ${v / p[0] + v / p[1]}`, { x:v })}, but ${eqnAt(`${fr("2" + LV(l), s)} = ${2 * v / s}`, { x:v })}.`;
    } else {
      f = find(gWhole(o, -1, [2, 3]), (ts, c) => pos(ts, c) && ts[1].c > 1, used, WH); const [W0, F0] = f.ts, l = W0.l;
      work = W(sumHTML(f.ts), F0.c - W0.c > 0 ? fr(mono(F0.c - W0.c, l), F0.d) : (F0.c - W0.c < 0 ? MINUS : "") + fr(mono(Math.abs(F0.c - W0.c), l), F0.d));
      fix = `${mono(W0.c, l)} was treated as ${W0.c} ${ordPl(F0.d)}. ${mono(W0.c, l)} is ${W0.c * F0.d} ${ordPl(F0.d)} of ${LV(l)}: ${mono(W0.c, l)} = ${fr(mono(W0.c * F0.d, l), F0.d)}.`;
    }
    if(intro.includes("Q")) intro = intro.replace("Q", sumHTML(f.ts));
    return { said:{ intro, work }, full:true, pc:2, ts:f.ts, c:f.c, mk:k,
      parts:withLabs([PT("", "What went wrong?", fix, "", { lines:2 }), PF("", `Find the correct answer${k === "zero" ? ` for ${sumHTML(f.ts)}` : ""}.`, f.c, chainOf(f.ts))]) };
  }

  /* =====================================================================
     L — FLUENCY
     ===================================================================== */
  function qFluency(L, i, o, used){
    const lv = LVI[L], sgn = opFor(o, i), j = i % 4;
    const G = [
      [gSame(o, sgn), gPair(o, REL, sgn, false), gSame(o, sgn), gWhole(o, sgn, 1)],
      [gPair(o, COP, sgn, false), gWhole(o, sgn, [1, 2]), gPair(o, REL, sgn, "small"), gSame(o, sgn)],
      [gPair(o, SHARED, sgn, "one"), gTwo(o, COP.filter(p => p[0] * p[1] <= 20), sgn), gPair(o, COP, sgn, "one"), gWhole(o, sgn, 2)],
      [gThree(o, sgn3(o, i), false), gTwo(o, COP, sgn, "small"), gPair(o, SHARED, sgn, "both"), gWhole(o, -1, [2, 3])]][lv][j];
    const f = find(G, (ts, c) => pos(ts, c), used, WH);
    return { expr:sumHTML(f.ts), ans:ansOf(f.c), ts:f.ts, c:f.c, val:{ tops:f.c.st, den:f.c.sd, order:f.c.order }, why:chainOf(f.ts) };
  }
