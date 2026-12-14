
/* =====================================================================
   READING WHAT IS TYPED — exact fractions, never decimals
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* a number: −7, 7/2, −3.5, 3 1/2, x = 5, $12 */
function readNum(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").replace(/^\$\s*/, "").replace(/\s*(cm|m|weeks?|months?|hours?|years?|dollars?|coins?|tickets?)$/, "").trim();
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

/* an expression in x and y: its value as x·□ + y·□ + □, and how it is written */
function readExp2(src){
  const s = String(src).replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").toLowerCase();
  if(!s) return { err:"empty" };
  let i = 0, br = false, fr = false;
  const peek = () => s[i];
  const Z = { x:ZERO, y:ZERO, n:ZERO };
  const add = (a, b) => ({ x:qa(a.x, b.x), y:qa(a.y, b.y), n:qa(a.n, b.n) });
  const neg = a => ({ x:qng(a.x), y:qng(a.y), n:qng(a.n) });
  const isNum = a => qz(a.x) && qz(a.y);
  const sc = (a, k) => ({ x:qm(a.x, k), y:qm(a.y, k), n:qm(a.n, k) });
  const mul = (f, g) => { if(isNum(f)) return sc(g, f.n); if(isNum(g)) return sc(f, g.n); throw "nl"; };
  function expr(){
    const tops = [term()];
    while(peek() === "+" || peek() === "-"){ const sg = s[i++]; const u = term(); tops.push(sg === "-" ? neg(u) : u); }
    const out = tops.reduce(add, Z); out.tops = tops; return out;
  }
  function term(){
    let f = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; f = mul(f, unary()); }
      else if(c === "/"){ i++; fr = true; const g = unary(); if(!isNum(g)) throw "nl"; if(qz(g.n)) throw "zero"; f = sc(f, qdv(ONE, g.n)); }
      else if(c === "(" || c === "x" || c === "y" || (c && /\d/.test(c) && /[xy)]/.test(s[i - 1] || ""))) f = mul(f, atom());
      else break;
    }
    return f;
  }
  function unary(){ if(peek() === "-"){ i++; return neg(unary()); } if(peek() === "+"){ i++; return unary(); } return atom(); }
  function atom(){
    const c = peek();
    if(c === "("){ i++; br = true; const e = expr(); if(peek() !== ")") throw "close"; i++; return { x:e.x, y:e.y, n:e.n }; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(m){ i += m[0].length; return { x:ZERO, y:ZERO, n:decQ(m[0]) }; }
    if(c === "x"){ i++; return { x:ONE, y:ZERO, n:ZERO }; }
    if(c === "y"){ i++; return { x:ZERO, y:ONE, n:ZERO }; }
    if(c && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  try {
    const e = expr();
    if(i < s.length) throw s[i] === ")" ? "open" : "read";
    const kinds = new Set(e.tops.map(t => !qz(t.x) && qz(t.y) ? "x" : !qz(t.y) && qz(t.x) ? "y" : qz(t.x) && qz(t.y) ? "n" : "xy"));
    return { x:e.x, y:e.y, n:e.n, br, fr, n_t:e.tops.length, collected:kinds.size === e.tops.length, onlyY:e.tops.length === 1 && qeq(e.y, ONE) && qz(e.x) && qz(e.n) };
  } catch(err){ return { err:typeof err === "string" ? err : "read" }; }
}
const EQ2_MSG = { nl:"x × y isn't used here: only numbers times a letter.", zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.",
  letter:"Use only the letters x and y.", end:"Something is missing at the end.", read:"Type it like 2x + 3y = 12 or y = 4 − 2x.", empty:"Type the equation, with = in it.", eq:"Type one = sign, with something on each side." };
function readEq2(raw){
  const s = String(raw == null ? "" : raw).trim();
  if(!s) return { err:"empty" };
  const parts = s.split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { err:"eq" };
  const L = readExp2(parts[0]), R = readExp2(parts[1]);
  if(L.err) return { err:L.err }; if(R.err) return { err:R.err };
  return { L, R, a:qs(L.x, R.x), b:qs(L.y, R.y), c:qs(R.n, L.n) };
}
/* the same line: a, b, c in proportion (and not 0 = 0) */
function sameLine(p, e){
  const r = abc(e);
  if(qz(p.a) && qz(p.b)) return false;
  return qz(qs(qm(p.a, r.b), qm(p.b, r.a))) && qz(qs(qm(p.a, r.c), qm(p.c, r.a))) && qz(qs(qm(p.b, r.c), qm(p.c, r.b)));
}
/* plain text typed, shown back as maths so the student sees what was read */
function prettyLine(raw){
  return esc(String(raw)).replace(/\*/g, " × ").replace(/[-−]/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/÷/g, " ÷ ")
    .replace(/[a-z]/gi, ch => `<i class="lv">${ch}</i>`).replace(/\s+/g, " ").replace(/\(\s*−\s*/g, "(−").trim();
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
const e2H = e => `${side2H(e.L)}<span class="op">=</span>${side2H(e.R)}`;
const e2T = e => eq2T(e);
/* two equations, one under the other, = under =, tagged ① ② in their colours */
function pairH(e1, e2, o){
  o = o || {};
  const row = (e, i) => `<span class="tg t${i}">${TAG[i]}</span><span class="L e${i}">${side2H(e.L)}</span><span class="E">=</span><span class="R e${i}">${side2H(e.R)}</span>`;
  return `<div class="pairEq${o.small ? " small" : ""}">${row(e1, 1)}${row(e2, 2)}</div>`;
}
const xyH = (X, Y) => M(`${LV("x")} = ${numH(X)}, &nbsp;${LV("y")} = ${numH(Y)}`);
/* the working that solves it, for the feedback: the tool's own rows, all at once */
function solH(mq){
  const R = derive(mq); if(!R) return "";
  const rows = R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && !(r.t === "note" && /meth|let/.test(r.cls || "")) && (r.pg || 0) === 0);
  const save = { s:S.step };
  const h = rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("");
  S.step = save.s;
  return `<div class="wg solWg">${h}</div>`;
}
