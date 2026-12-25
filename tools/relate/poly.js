  /* ================= relate/poly.js: polynomials, exactly (the Polynomials series) =================
     After util.js, bits.js and rule.js, and before stage.js. A polynomial is a list of its coefficients, THE ONES FIRST: 3x² + 2x + 5 is [5, 2, 3].
       sums       degP · cfAt(c, n) · valP(c, x) · linP(a, P, b, Q) = aP + bQ · mulP · divP(P, D) → { q, r, rounds } long division, a round at a time · sameP · terms(c) → [[coefficient, power], …]
       writing    polT / polH a polynomial on the board / on the page ({ col:true } colours it by power, { ord } the order of its terms) · terT / terH one term · cfT a coefficient (½, √2, π) · nu a value, exactly ·
                  brS, prodS brackets that never break inside · PX("P", 3) is P(3) · defH · putParts, wortH the working when a number is put in
       reading    polyOf(tree) its coefficients or null · EX("x²/3 − x") is it a polynomial, and if not, why not (bad) · readP(id) what was typed in a box
       questions  optsL and askD: choices from [words, reason] pairs, the right one first; no two may say the same, by what they show · polyAdd(add, q) wraps the kit's add: italics for x, P, Q and R, short equations on one line, choices mixed ================= */
  const z0 = v => Math.abs(v) < 1e-9 ? 0 : v;
  const trimP = c => { const a = c.map(v => z0(r6(v))); while(a.length > 1 && a[a.length - 1] === 0) a.pop(); return a; };
  const degP = c => trimP(c).length - 1, cfAt = (c, n) => c[n] || 0, valP = (c, x) => z0(r6(c.reduceRight((s, a) => s * x + a, 0)));
  const linP = (a, p, b, q) => trimP([...Array(Math.max(p.length, q.length)).keys()].map(i => a * cfAt(p, i) + b * cfAt(q, i)));
  const mulP = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return trimP(r); };
  const sameP = (a, b) => { const p = trimP(a), q = trimP(b); return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < 1e-6); };
  const powsOf = d => [...Array(d + 1).keys()].reverse();   // [3, 2, 1, 0]
  /* a value, exactly: ⅞, 1⅝, or every decimal place it needs (never rounded after an equals sign) */
  function nu(v){ const b = Math.abs(v); if(isInt(b)) return nv(v); for(const d of [2, 3, 4, 6, 8]) if(isInt(r6(b * d))){ const w = Math.floor(b + 1e-9), f = VF[`${Math.round((b - w) * d)}/${d}`]; if(f) return (v < 0 ? MINUS : "") + (w ? vs(w) : "") + f; } const [i, f] = String(r6(b)).split("."); return (v < 0 ? MINUS : "") + vs(+i) + (f ? "." + f : ""); }
  /* a coefficient as it is written: 3, −4, ½, 1.5, √2, 2√3, π */
  function cfT(v){
    const a = Math.abs(v), s = v < -1e-9 ? MINUS : ""; if(!isInt(a)) for(const d of [2, 3, 4, 5, 6, 8]) if(isInt(r6(a * d))){ const w = Math.floor(a + 1e-9), f = VF[`${Math.round((a - w) * d)}/${d}`]; if(f) return s + (w || "") + f; }
    if(isInt(a * 100) || FRX.some(f => Math.abs(a - Math.floor(a + 1e-9) - f[0]) < 1e-6)) return nu(v);
    const q = a * a; if(Math.abs(q - Math.round(q)) < 2e-5 * Math.max(1, a) && q < 400){ let n = Math.round(q), k = 1; for(let i = 19; i > 1; i--) if(n % (i * i) === 0){ k = i; n /= i * i; break; } return s + (k > 1 ? k : "") + "√" + n; }
    const p = a / Math.PI; if(isInt(r6(p * 4))) return s + (Math.abs(p - 1) < 1e-6 ? "" : nu(p)) + "π"; return nu(v);
  }
  /* the same on the page, with the root drawn */
  const cfH = v => cfT(v).replace(/√(\d+)/, (m, n) => RAD(n)), nbp = v => v < 0 || !isInt(v) ? `(${nu(v)})` : nu(v);
  /* one term, on the board (~x~, ^{2}) or on the page. lead: it comes first, so a plus is not written */
  const PCC = ["o", "b", "p", "t", "w", "k"], pcc = n => n < 0 ? "e" : PCC[Math.min(n, 5)];
  const X_ = LV("x"), supT = n => n < 0 ? `^{${MINUS}${-n}}` : `^{${n}}`, powT = n => n === 0 ? "1" : n === 1 ? "~x~" : `~x~${supT(n)}`, powH = n => n === 0 ? "1" : n === 1 ? X_ : `${X_}<sup>${n < 0 ? MINUS + -n : n}</sup>`;
  const magT = (v, n) => { const a = Math.abs(v); return n && Math.abs(a - 1) < 1e-9 ? "" : cfT(a); };
  const terB = (v, n, H) => (H ? magT(v, n).replace(/√(\d+)/, (m, z) => RAD(z)) : magT(v, n)) + (n ? (H ? powH(n) : powT(n)) : ""), signO = (v, lead) => v < 0 ? lead ? MINUS : `\u2009${MINUS}\u2009` : lead ? "" : "\u2009+\u2009", signHO = (v, lead) => v < 0 ? lead ? MINUS : ` ${MINUS} ` : lead ? "" : " + ";
  /* the terms that are there, highest power first (or in the order given) */
  const terms = (c, ord) => (ord || powsOf(c.length - 1)).filter(n => Math.abs(cfAt(c, n)) > 1e-9).map(n => [c[n], n]);
  const polT = (c, o) => { o = o || {}; const T = terms(c, o.ord); return !T.length ? "0" : T.map(([v, n], i) => signO(v, !i) + (o.col ? `[${pcc(n)}]${terB(v, n)}[/]` : terB(v, n))).join(""); };
  const polH = (c, o) => { o = o || {}; const T = terms(c, o.ord); return EQ0(!T.length ? "0" : T.map(([v, n], i) => signHO(v, !i) + (o.col ? `<b class="pc${Math.max(0, Math.min(n, 5))}">${terB(v, n, 1)}</b>` : terB(v, n, 1))).join("")); };
  const terH = (v, n) => EQ0((v < 0 ? MINUS : "") + (v ? terB(v, n, 1) : "0")), terT = (v, n) => (v < 0 ? MINUS : "") + (v ? terB(v, n) : "0");
  /* a bracket on the page never breaks in the middle */
  const stay = h => h.replace(/ ([+−]) /g, "&nbsp;$1&nbsp;"), brH = c => terms(c).length > 1 ? `(${stay(polH(c))})` : polH(c), brT = c => terms(c).length > 1 ? `(${polT(c)})` : polT(c);
  /* the same, and it never breaks in the middle: two brackets can break only between them */
  const brS = c => `<span class="nw eqn sn">${brH(c)}</span>`, prodS = (a, b) => `${brS(a)}<wbr>${brS(b)}`;
  const PX = (f, v) => `${LV(f || "P")}(${v == null ? X_ : v})`, defH = (f, h) => EQ0(`${PX(f)} = ${h}`), COLN = ["ones", X_, powH(2), powH(3), powH(4), powH(5), powH(6)], colN = n => n ? `${powH(n)} column` : "ones column";
  /* 3 × 64 + 2 × 8 + 5: a value put in, a column at a time.  sq: the powers still written, 3 × 8² */
  const putParts = (c, x, sq) => terms(c).map(([v, n], i) => { const a = Math.abs(v), w = sq && n ? `${n > 1 ? nbp(x) : nb(x)}${n > 1 ? `<sup>${n}</sup>` : ""}` : n ? nb(valP([...Array(n).fill(0), 1], x)) : ""; return signHO(v, !i) + (n === 0 ? cfT(a) : Math.abs(a - 1) < 1e-9 ? w : `${cfT(a)} × ${w}`); }).join("");
  const wortH = (c, x) => terms(c).map(([v, n], i) => { const z = z0(r6(v * Math.pow(x, n))); return signHO(z, !i) + nu(Math.abs(z)); }).join("");
  const big = n => vs(n);

  /* ---------------- is it a polynomial? The grapher's reader takes it apart; this says what each part is ----------------
     polyOf(a) → its coefficients, or null · partsX(a) → the terms that have a column, and the ones that don't (each with its reason) */
  const hasX = a => a[0] === "v" || a.some((b, i) => i && Array.isArray(b) && hasX(b));
  const fixPi = a => a[0] === "pi" ? ["n", null, "π"] : a.map((b, i) => i && Array.isArray(b) ? fixPi(b) : b);
  const numOf = a => { if(hasX(a)) return null; const v = GRM.fnOf(a, {})(0); return isFinite(v) ? v : null; };
  function polyOf(a){
    if(!hasX(a)){ const v = numOf(a); return v == null ? null : [v]; }
    switch(a[0]){
      case "v": return [0, 1]; case "()": return polyOf(a[1]); case "neg": { const p = polyOf(a[1]); return p && p.map(v => -v); }
      case "+": case "-": { const p = polyOf(a[1]), q = p && polyOf(a[2]); return q && linP(1, p, a[0] === "-" ? -1 : 1, q); }
      case "*": { const p = polyOf(a[1]), q = p && polyOf(a[2]); return q && mulP(p, q); }
      case "/": { const p = polyOf(a[1]), d = numOf(a[2]); return p && d ? p.map(v => v / d) : null; }
      case "^": { const p = polyOf(a[1]), n = numOf(a[2]); if(!p || n == null || !isInt(n) || n < 0 || n > 8) return null; let r = [1]; for(let i = 0; i < Math.round(n); i++) r = mulP(r, p); return r; }
    }
    return null;
  }
  const bare = a => a[0] === "()" ? bare(a[1]) : a, sumOf = (a, s, L) => { const b = a[0] === "()" && (bare(a)[0] === "+" || bare(a)[0] === "-") ? a : a; if(b[0] === "+" || b[0] === "-"){ sumOf(b[1], s, L); sumOf(b[2], b[0] === "-" ? -s : s, L); } else if(b[0] === "neg") sumOf(b[1], -s, L); else L.push([s, b]); return L; };
  /* why a part has no column: { t on the board, h a sentence } */
  function whyNot(a){
    a = bare(a);
    if(a[0] === "/" && hasX(a[2])){ const n = polyOf(a[1]), d = polyOf(a[2]); if(n && d && degP(n) === 0 && terms(d).length === 1){ const m = degP(d), k = r6(n[0] / d[m]); return { t:`${Math.abs(k) === 1 ? "" : cfT(Math.abs(k))}~x~${supT(-m)}`, h:`${EQ0(exH(fixPi(a)))} is ${EQ0(`${Math.abs(k) === 1 ? "" : cfT(Math.abs(k))}${powH(-m)}`)}: the power is ${MINUS}${m}.` }; } return { t:"~x~ on the bottom", h:`${EQ0(exH(fixPi(a)))} divides by something with an x in it.` }; }
    if(a[0] === "^" && hasX(a[2])) return { t:"the power is ~x~", h:`In ${EQ0(exH(fixPi(a)))} the x is up in the power.` };
    if(a[0] === "^"){ const n = numOf(a[2]); return bare(a[1])[0] === "v" ? { t:`the power is ${cfT(n)}`, h:`In ${EQ0(exH(fixPi(a)))} the power is ${cfT(n)}, not a whole number like 0, 1, 2 or 3.`.replace(/(power is −\d+), not a whole number like 0, 1, 2 or 3/, "$1, and powers here start at 0") } : { t:`the power is ${cfT(n)}`, h:`In ${EQ0(exH(fixPi(a)))} the power is ${cfT(n)}.` }; }
    if(a[0] === "sqrt"){ const p = polyOf(a[1]); return p && terms(p).length === 1 && degP(p) === 1 ? { t:"the power is ½", h:`${EQ0(exH(fixPi(a)))} has x to the power of ½.` } : { t:"~x~ inside a root", h:`${EQ0(exH(fixPi(a)))} has its x inside a root.` }; }
    if(a[0] === "abs") return { t:"~x~ inside | |", h:`${EQ0(exH(a))} is not a power of x.` };
    const L = a.slice(1).filter(b => Array.isArray(b) && hasX(b) && !polyOf(b)); return L.length ? whyNot(L[0]) : { t:"no column", h:"It is not a sum of powers of x." };
  }
  function partsX(a){ const c = polyOf(a); if(c) return { ok:true, c:trimP(c), bad:[] }; const S0 = sumOf(a, 1, []); let g = [0]; const bad = []; S0.forEach(([s, b]) => { const p = polyOf(b); if(p) g = linP(1, g, s, p); else bad.push(whyNot(b)); }); return { ok:false, c:g, bad }; }
  /* one expression to sort, ready to use */
  const XS = new Map();
  function EX(s){ let r = XS.get(s); if(r) return r; const a = GRM.parseExpr(GRM.lex(GRM.norm(s))), p = partsX(a); r = { s, a:fixPi(a), ok:p.ok, c:p.c, bad:p.bad }; r.h = EQ0(exH(r.a)); XS.set(s, r); return r; }
  /* a sentence about one that is a polynomial */
  function whyYes(z){ const c = z.c, T = terms(c), P = T.map(t => t[1]), odd = T.find(([v, n]) => n && !isInt(v)); if(!P.length || P[0] === 0) return `${z.h} is just a number: it goes in the ones column.`; const form = /[()]|\/2/.test(z.s) && z.a[0] !== "+" && z.a[0] !== "-" || /\)\^|\)\(|\)\//.test(z.s); const pw = P.length > 1 ? `The powers are ${listAnd(P.map(String))}` : `The power is ${P[0]}`; if(form && z.s.indexOf("√") < 0) return `${z.h} is the same as ${polH(c)}. ${pw}.`; return odd ? `The ${EQ0(cfH(Math.abs(odd[0])))} is only a number in front. ${pw}.` : `${z.h}: ${pw.charAt(0).toLowerCase() + pw.slice(1)}.`; }
  /* long division: each round takes the leading term that is left, and gives { n the power, t the number on top, prod t × D, was before, left after } */
  function divP(P, D){
    const d = degP(D), dc = trimP(D), rounds = []; let left = trimP(P); const top = degP(left), q = Array(Math.max(1, top - d + 1)).fill(0);
    for(let n = top - d; n >= 0; n--){ const t = r6(cfAt(left, n + d) / dc[d]), prod = trimP([...Array(n).fill(0), ...dc.map(v => v * t)]), was = left; left = linP(1, left, -1, prod); q[n] = t; rounds.push({ n, t, prod, was, left }); }
    return { q:trimP(q), r:left, rounds };
  }

  /* ---------------- words for the steps ---------------- */
  /* choices from [words, reason] pairs: the first is right, and no two may say the same */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why] = z, key = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push([id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  /* x, P, Q and R in a sentence are in italics (but not when they are part of a word) */
  const itP = t => { let d = 0; return t.split(/(<[^>]+>)/).map(s => { if(s[0] === "<"){ if(/^<i class="lv/.test(s)) d++; else if(s === "</i>" && d) d--; return s; } return d ? s : s.replace(/(^|[^A-Za-z’'&])([xPQR])(?![A-Za-z-])/g, (m, a, c) => a + LV(c)); }).join(""); };
  /* a short equation stays on one line */
  const shortE = t => {
    if(t.indexOf("eqn") < 0) return t; const d = document.createElement("div"); d.innerHTML = t;
    [...d.querySelectorAll(".eqn")].filter(e => !e.parentElement.closest(".eqn") && e.textContent.length <= 21).forEach(e => {
      e.classList.add("sn"); const n = e.nextSibling; if(n && n.nodeType === 3 && /^[.,?:]/.test(n.data)){ e.append(n.data[0]); n.data = n.data.slice(1); }   // the full stop stays with it
      if(e.textContent.length > 12) e.innerHTML = e.innerHTML.replace(/(?: |&nbsp;)=(?: |&nbsp;)/g, "&nbsp;<wbr>=&nbsp;"); }); return d.innerHTML;                                // too wide even on its own line: it breaks at the equals sign
  };
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {});
  const Yes = t => `Yes: ${t}`;
  /* the kit's add, for steps about polynomials */
  function polyAdd(add0, q){
    const hy = t => typeof t === "string" ? shortE(itP(t)) : t;
    return (id, t, tip, o) => { t = hy(t); tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1]), ...z.slice(2)]); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(!o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } if(o && o.w) o.w = o.w.map(z => z.sent && typeof z.sent === "string" ? Object.assign({}, z, { sent:hy(z.sent) }) : z); add0(id, t, tip, o); };
  }

  /* ---------------- reading what is typed ---------------- */
  /* a polynomial that was typed: its coefficients, and the order its terms were in */
  function readP(id, o){
    o = o || {}; const s0 = $(id).value.trim(), s = s0.replace(/^\s*(?:[A-Za-z]\s*\(\s*x\s*\)|y)\s*=\s*/, ""); if(!s) return { err:"Type a polynomial, such as x² + 3x − 2." }; if(/=/.test(s)) return { err:"Type only the polynomial, with no equals sign." };
    let a; try { a = GRM.parseExpr(GRM.lex(GRM.norm(s))); } catch(x){ return { err:x && x.message ? x.message : "That can’t be read." }; }
    if([...GRM.letters(a)].some(l => l !== "x")) return { err:"Use only x and numbers." }; const c = polyOf(a); if(!c) return o.any ? { a, s } : { err:typeof NOT_P === "string" ? NOT_P : "That isn’t a polynomial." };
    const t = trimP(c), d = degP(t); if(o.any) return { a, s, c:t }; if(d > (o.max || 4)) return { err:`Use powers up to ${powT(o.max || 4).replace(/~|\^\{|\}/g, "").replace(/x(\d)/, (m, n) => "x" + "⁰¹²³⁴⁵⁶"[n])}.` };
    if(t.some(v => Math.abs(v) > (o.lim || 99))) return { err:`Use ${o.lim ? "smaller numbers" : "numbers up to 99"}.` }; if(t.some(v => !isInt(v * 4) && !isInt(v * 100) && !FRX.some(f => Math.abs(Math.abs(v) - Math.floor(Math.abs(v)) - f[0]) < 1e-6))) return { err:"Use whole numbers, simple fractions or decimals in front." };
    /* the order the terms were typed in, if each power is there once */
    const L = sumOf(a, 1, []).map(([k, b]) => polyOf(b)).filter(Boolean), pw = L.map(p => terms(p)).filter(z => z.length === 1).map(z => z[0][1]), ord = pw.length === L.length && new Set(pw).size === pw.length ? pw : null; return { a, s, c:t, d, ord };
  }
  /* too big to draw, or divided by 0: say so, and never call it "not a polynomial" */
  function tooFar(a){
    if(a[0] === "/"){ const d = numOf(a[2]), z = polyOf(a[2]); if(d === 0 || (!hasX(a[2]) && d == null) || z && sameP(z, [0])) return "You can’t divide by 0."; }
    if(a[0] === "^" && hasX(a[1])){ const n = numOf(a[2]); if(n != null && Math.abs(n) > 6) return "Use powers up to x⁶."; }
    for(const b of a.slice(1)) if(Array.isArray(b)){ const w = tooFar(b); if(w) return w; } return "";
  }
