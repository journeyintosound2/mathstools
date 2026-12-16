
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
  s = s.replace(/\b[a-z]\s*[=≈]\s*/g, "").replace(/≈/g, "");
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
const SET_MSG = { empty:"Type the answer (or answers), or choose No answer.", read:"Type it like −5 or 2, ±4, 3/2 or 2 ± √5. Separate answers with “or”.",
  zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.",
  negroot:"A square root of a negative number isn't a real number." };

/* what was typed, set out as maths (roots drawn, never typed) */
function prettySet(raw){
  let s = esc(String(raw)).replace(/sqrt/gi, "√").replace(/cbrt/gi, "∛").replace(/\+\s*\/?\s*-/g, "±");
  const R = [];
  const put = (sym, body) => { R.push([sym, body]); return "\u0001" + (R.length - 1) + "\u0002"; };
  for(let g = 0; g < 8 && /[√∛]/.test(s); g++) s = s.replace(/([√∛])\s*\(([^()]*)\)/g, (_, sym, b) => put(sym, b.trim())).replace(/([√∛])\s*(\d+(?:\.\d+)?|\u0001\d+\u0002)/g, (_, sym, b) => put(sym, b));
  s = s.replace(/[√∛]/g, sym => put(sym, "&#8202;&nbsp;"));
  s = s.replace(new RegExp("(^|[^a-z])" + VX + "\\s*=", "gi"), (m, a) => `${a}\u0003 =`).replace(/\bor\b/gi, "\u0004").replace(/\band\b/gi, "\u0005")
    .replace(/\s*-\s*/g, " − ").replace(/\s*\+\s*/g, " + ").replace(/\s*±\s*/g, " ± ").replace(/\s+/g, " ").trim().replace(/^([−±]) /, "$1").replace(/([(,±=]|\u0004|\u0005) ([−±]) /g, "$1 $2");
  const back = t => t.replace(/\u0001(\d+)\u0002/g, (_, i) => RAD(back(R[+i][1]), R[+i][0] === "∛" ? 3 : 0));
  return back(s).replace(/\u0003/g, '<i class="lv">' + VX + '</i>').replace(/\u0004/g, '<span class="orW">or</span>').replace(/\u0005/g, '<span class="orW">and</span>');
}


/* =====================================================================
   READING AN EXPRESSION: "(x + 2)(x − 5)", "2x(x − 3)", "(x − 4)²", "x² + 3x − 10"
   Returns { c:[c0, c1, c2, …] (the polynomial), fact (it is a product of factors of degree ≤ 1 and at
   least one bracket), fully (no linear factor has a common number left in it), frac (a fraction or a
   decimal inside a factor) } or { err }.
   ===================================================================== */
function readPoly(raw, v){
  v = v || VX || "x";
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/[×·*]/g, "*").replace(/\s+/g, "");
  if(!s) return { err:"empty" };
  s = s.replace(/\^\(?2\)?/g, "²").replace(/\^\(?3\)?/g, "³").replace(/\^\(?4\)?/g, "⁴");
  let i = 0;
  const peek = () => s[i];
  const startsF = c => c != null && (/[0-9.(]/.test(c) || c === v);
  function expr(){
    const terms = [{ sg:1, t:term() }];
    for(;;){ const c = peek(); if(c === "+"){ i++; terms.push({ sg:1, t:term() }); } else if(c === "-"){ i++; terms.push({ sg:-1, t:term() }); } else break; }
    return terms.length === 1 && terms[0].sg === 1 ? terms[0].t : { k:"add", a:terms };
  }
  function term(){
    const f = [unary()];
    for(;;){ const c = peek(); if(c === "*"){ i++; f.push(unary()); } else if(startsF(c)) f.push(unary()); else break; }
    return f.length === 1 ? f[0] : { k:"mul", f };
  }
  function unary(){
    const c = peek();
    if(c === "-"){ i++; return { k:"neg", a:unary() }; }
    if(c === "+"){ i++; return unary(); }
    return power();
  }
  function power(){
    let b = atom();
    const c = peek();
    if(c === "²"){ i++; b = { k:"pow", b, e:2 }; } else if(c === "³"){ i++; b = { k:"pow", b, e:3 }; } else if(c === "⁴"){ i++; b = { k:"pow", b, e:4 }; }
    return b;
  }
  function atom(){
    const c = peek();
    if(c === "("){ i++; const e = expr(); if(peek() !== ")") throw "close"; i++; return { k:"br", a:e }; }
    if(c === v){ i++; return { k:"var" }; }
    const m = /^\d+\/\d+|^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i));
    if(m){ i += m[0].length; const t = m[0]; if(t.includes("/")){ const [a, b] = t.split("/").map(Number); if(!b) throw "zero"; return { k:"num", v:a / b, frac:true }; } return { k:"num", v:parseFloat(t), frac:t.includes(".") }; }
    if(c != null && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  let ast;
  try { ast = expr(); if(i < s.length) throw s[i] === ")" ? "open" : "read"; }
  catch(e){ return { err:typeof e === "string" ? e : "read" }; }
  const padd = (A, B, sg) => { const o = []; for(let j = 0; j < Math.max(A.length, B.length); j++) o[j] = (A[j] || 0) + sg * (B[j] || 0); return o; };
  const pmul = (A, B) => { const o = []; A.forEach((a, j) => B.forEach((b, k) => { o[j + k] = (o[j + k] || 0) + a * b; })); return o; };
  const ev = n => n.k === "num" ? [n.v] : n.k === "var" ? [0, 1] : n.k === "br" ? ev(n.a) : n.k === "neg" ? ev(n.a).map(x => -x)
    : n.k === "add" ? n.a.reduce((A, t) => padd(A, ev(t.t), t.sg), [0]) : n.k === "mul" ? n.f.reduce((A, f) => pmul(A, ev(f)), [1])
    : n.k === "pow" ? Array.from({ length:n.e }).reduce(A => pmul(A, ev(n.b)), [1]) : [0];
  const c = ev(ast).map(x => Math.abs(x) < 1e-12 ? 0 : x);
  while(c.length > 1 && !c[c.length - 1]) c.pop();
  /* the form: a product of factors, each of degree ≤ 1 */
  const deg = n => { const p = ev(n); let d = p.length - 1; while(d > 0 && !p[d]) d--; return d; };
  const fs = [];
  let hasBr = false;
  (function flat(n){
    if(n.k === "neg") return flat(n.a);
    if(n.k === "mul") return n.f.forEach(flat);
    if(n.k === "pow"){ for(let j = 0; j < n.e; j++) flat(n.b); return; }
    if(n.k === "br"){ hasBr = true; if(n.a.k === "br" || n.a.k === "mul" || n.a.k === "pow" || n.a.k === "neg") return flat(n.a); }
    fs.push(n);
  })(ast);
  const top = ast.k === "neg" ? ast.a : ast;
  const isProd = top.k === "mul" || top.k === "pow" || (top.k === "br");
  const lin = fs.filter(f => deg(f) >= 1);
  const fact = isProd && hasBr && lin.length >= 1 && lin.every(f => deg(f) === 1) && fs.every(f => deg(f) <= 1);
  const hasFrac = n => n.k === "num" ? !!n.frac : n.k === "var" ? false : n.k === "br" || n.k === "neg" ? hasFrac(n.a) : n.k === "add" ? n.a.some(t => hasFrac(t.t)) : n.k === "mul" ? n.f.some(hasFrac) : n.k === "pow" ? hasFrac(n.b) : false;
  const frac = lin.some(hasFrac);
  const fully = lin.every(f => { const p = ev(f); if(p.some(x => !Number.isInteger(x))) return true; return gcd(Math.abs(p[0] || 0), Math.abs(p[1] || 0)) <= 1; });
  return { c, fact, fully, frac, lin:lin.length };
}
const POLY_MSG = { empty:"Type your answer first.", read:"Type it like (x + 2)(x − 5) or 2x(x − 3). Use ² (or ^2) for squared.",
  close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.", zero:"You can't divide by 0.",
  letter:"Use the letter in the question." };
/* what was typed, set out as maths */
function prettyPoly(raw, v){
  v = v || VX || "x";
  let s = esc(String(raw)).replace(/[−–—]/g, "-").replace(/\^\(?([234])\)?/g, (m, d) => "²³⁴"[d - 2]).replace(/\s+/g, "");
  s = s.replace(/[*×·]/g, "×").replace(/-/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/^ − /, "−").replace(/\( − /g, "(−").replace(/= − /g, "= −");
  s = s.replace(new RegExp(v, "g"), `<i class="lv">${v}</i>`).replace(/²/g, "<sup>2</sup>").replace(/³/g, "<sup>3</sup>").replace(/⁴/g, "<sup>4</sup>");
  return s.trim();
}
