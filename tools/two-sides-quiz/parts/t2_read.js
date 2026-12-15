
/* =====================================================================
   READING WHAT IS TYPED — exact numbers, and every answer of an equation
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* one number: −7, 7/2, −3.5, 3 1/2, x = 5 */
function readNum(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").trim();
  let m, v = null, frac = false, simp = true, dec = false;
  if((m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s))){ const d = +m[4]; if(!d) return { err:"zero" }; v = Q((+m[2] * d + +m[3]) * (m[1] ? -1 : 1), d); frac = true; simp = gcd(+m[3], d) === 1; }
  else if((m = /^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/.exec(s))){ const n = +m[2], d = +m[3]; if(!d) return { err:"zero" }; v = Q(n * (m[1] ? -1 : 1), d); frac = true; simp = gcd(n, d) === 1 && d > 0; if(d < 0) return { err:"negbot", v }; }
  else if(/^-?\d+(\.\d+)?$/.test(s)){ v = s[0] === "-" ? qng(decQ(s.slice(1))) : decQ(s); dec = s.includes("."); }
  else if(/^-?\.\d+$/.test(s)){ v = s[0] === "-" ? qng(decQ("0" + s.slice(1))) : decQ("0" + s); dec = true; }
  else return { err:"read" };
  return { v, frac, simp, dec };
}
const NUM_MSG = { read:"Type a number, like 7, −3 or a fraction like 7/2.", zero:"The bottom of a fraction can't be 0.",
  negbot:"Put the − on the top of the fraction, not the bottom.", empty:"Type your answer first." };

/* every answer of an equation, in one box: "3 or −3", "±3", "−3, 3", "2 ± √5", "∛10", "4 − 2√3", "2.65", "no solution".
   Returns { vals:[numbers], none, all, dec (a decimal point was typed), dp (most decimal places), rad (a root was typed) }. */
function readSet(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/sqrt/g, "√").replace(/cbrt/g, "∛")
    .replace(/[×·*]/g, "").replace(/\s+/g, " ").trim();
  if(!s) return { err:"empty" };
  if(/^(there (is|are) )?(no( real)? (solutions?|answers?)|none|nothing|no x|impossible)\.?$/.test(s)) return { vals:[], none:true };
  if(/^(every|all|any)( real)?( numbers?| values?| x)?\.?$|^infinitely many/.test(s)) return { vals:[], all:true };
  s = s.replace(/\bx\s*=\s*/g, "").replace(/\bx\s*≈\s*/g, "").replace(/≈/g, "");
  const parts = s.split(/\s*(?:,|;|\bor\b|\band\b|&)\s*/).filter(p => p.trim() !== "");
  if(!parts.length) return { err:"read" };
  let dec = false, dp = 0, rad = false;
  const vals = [];
  for(const part of parts){
    const p = part.replace(/\s+/g, "");
    let i = 0;
    const peek = () => p[i];
    const comb = (A, B, f) => { const o = []; A.forEach(a => B.forEach(b => o.push(f(a, b)))); return o; };
    function expr(){
      let v = term();
      for(;;){
        const c = peek();
        if(c === "+"){ i++; v = comb(v, term(), (a, b) => a + b); }
        else if(c === "-"){ i++; v = comb(v, term(), (a, b) => a - b); }
        else if(c === "±"){ i++; const w = term(); v = comb(v, w, (a, b) => a + b).concat(comb(v, w, (a, b) => a - b)); }
        else break;
      }
      return v;
    }
    function term(){
      const c = peek();
      if(c === "-"){ i++; return term().map(v => -v); }
      if(c === "+"){ i++; return term(); }
      if(c === "±"){ i++; const v = term(); return v.concat(v.map(x => -x)); }
      let v = factor();
      while(peek() === "/"){ i++; const d = factor(); v = comb(v, d, (a, b) => { if(Math.abs(b) < 1e-12) throw "zero"; return a / b; }); }
      return v;
    }
    function factor(){
      const c = peek();
      if(c === "(" ){ i++; const v = expr(); if(peek() !== ")") throw "close"; i++; return v; }
      if(c === "√" || c === "∛"){ i++; rad = true; const n = c === "√" ? 2 : 3; let u; if(peek() === "-"){ i++; u = factor().map(x => -x); } else u = factor(); return u.map(x => { if(n === 2 && x < -1e-12) throw "negroot"; return n === 2 ? Math.sqrt(Math.max(0, x)) : Math.cbrt(x); }); }
      const m = /^\d+(?:\.\d+)?|^\.\d+/.exec(p.slice(i));
      if(m){
        i += m[0].length;
        if(m[0].includes(".")){ dec = true; dp = Math.max(dp, m[0].split(".")[1].length); }
        let v = [parseFloat(m[0])];
        if(peek() === "√" || peek() === "∛" || peek() === "("){ const r = factor(); v = comb(v, r, (a, b) => a * b); }
        return v;
      }
      throw c == null ? "end" : "read";
    }
    try {
      const v = expr();
      if(i < p.length) throw p[i] === ")" ? "open" : "read";
      vals.push(...v);
    } catch(e){ return { err:typeof e === "string" ? e : "read" }; }
  }
  /* the same answer twice counts once */
  const uniq = [];
  vals.forEach(v => { if(!uniq.some(u => Math.abs(u - v) < 1e-9)) uniq.push(v); });
  return { vals:uniq, dec, dp, rad };
}
const SET_MSG = { empty:"Type the answer (or answers), or choose No solution.", read:"Type it like 3 or −3, ±4, 2 ± √5 or ∛10. Separate answers with “or”.",
  zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.",
  negroot:"A square root of a negative number isn't a real number." };

/* what was typed, set out as maths (roots drawn, never typed) */
function prettySet(raw){
  let s = esc(String(raw)).replace(/sqrt/gi, "√").replace(/cbrt/gi, "∛").replace(/\+\s*\/?\s*-/g, "±");
  const R = [];
  const put = (sym, body) => { R.push([sym, body]); return "\u0001" + (R.length - 1) + "\u0002"; };
  for(let g = 0; g < 8 && /[√∛]/.test(s); g++) s = s.replace(/([√∛])\s*\(([^()]*)\)/g, (_, sym, b) => put(sym, b.trim())).replace(/([√∛])\s*(\d+(?:\.\d+)?|\u0001\d+\u0002)/g, (_, sym, b) => put(sym, b));
  s = s.replace(/[√∛]/g, sym => put(sym, "&#8202;&nbsp;"));
  s = s.replace(/(^|[^a-z])x\s*=/gi, (m, a) => `${a}\u0003 =`).replace(/\bor\b/gi, "\u0004").replace(/\band\b/gi, "\u0005")
    .replace(/\s*-\s*/g, " − ").replace(/\s*\+\s*/g, " + ").replace(/\s*±\s*/g, " ± ").replace(/\s+/g, " ").trim().replace(/^([−±]) /, "$1").replace(/([(,±=]|\u0004|\u0005) ([−±]) /g, "$1 $2");
  const back = t => t.replace(/\u0001(\d+)\u0002/g, (_, i) => RAD(back(R[+i][1]), R[+i][0] === "∛" ? 3 : 0));
  return back(s).replace(/\u0003/g, '<i class="lv">x</i>').replace(/\u0004/g, '<span class="orW">or</span>').replace(/\u0005/g, '<span class="orW">and</span>');
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
/* an equation with its left side blue and its right side green, as on the board */
const eqC = (L, rel, R) => `<span class="eqC"><span class="sL">${L}</span><span class="op">${rel || "="}</span><span class="sR">${R}</span></span>`;
const linC = eq => eqC(sideH(eq.L), relH(eq), sideH(eq.R));
const powC = p => eqC(pwH(p), "=", numH(toQ(p.k)));
const quadC = p => eqC(qdH(p), "=", numH(toQ(p.k)));
const eqOf = q => q.tab === 2 ? powC(q.p) : q.tab === 4 ? quadC(q.p) : linC(q.eq);
/* the answers of a power equation a(x − h)ⁿ + c = k, exactly (HTML) and as numbers */
function powAns(p){
  const sol = powSol(p), t = sol.t, tI = isInt(t) ? qv(t) : null, h = toQ(p.h);
  const H = [];
  if(p.n === 3){
    if(tI != null){ const r = rootH(tI, 3); H.push(qz(h) ? r : isCube(tI) ? numH(Q(Math.round(sol.xs[0]))) : cubeAt(h, tI)); }
    else H.push(dec2(sol.xs[0]));
  } else if(sol.n === 2){
    if(tI != null && isSq(tI)) sol.xs.forEach(x => H.push(numH(Q(Math.round(x)))));
    else if(tI != null){ const r = rootH(tI, 2); H.push(qz(h) ? `−${r}` : `${numH(h)}<span class="op">−</span>${r}`, qz(h) ? r : `${numH(h)}<span class="op">+</span>${r}`); }
    else sol.xs.forEach(x => H.push(dec2(x)));
  } else if(sol.n === 1) H.push(numH(h));
  const whole = sol.xs.every(x => Math.abs(x - Math.round(x)) < 1e-9);
  const pm = p.n === 2 && sol.n === 2 && tI != null && !isSq(tI) ? (qz(h) ? `±${rootH(tI, 2)}` : `${numH(h)}<span class="op">±</span>${rootH(tI, 2)}`) : null;
  return { xs:sol.xs, n:sol.n, t, tI, H, pm, whole, h };
}
const ansList = (H, w) => H.length ? H.map(s => `${LV("x")} = ${s}`).join(` <span class="orW">${w || "or"}</span> `) : "no solution";
const decList = xs => xs.map(x => `${LV("x")} ≈ ${dec2(x)}`).join(` <span class="orW">or</span> `);
/* the working that solves it, for the feedback: the tool's own rows, all at once */
function solH(R){
  if(!R || (typeof QZ !== "undefined" && QZ.levelKey !== "spicy")) return "";     /* with a model, the board shows the working */
  const rows = R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /spec|disc/.test(r.cls || "")));
  const i = rows.findIndex(r => r.t === "note" && /meth/.test(r.cls || ""));
  const use = i >= 0 ? rows.slice(i + 1) : rows;
  return `<div class="wg solWg">${use.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("")}</div>`;
}
