
/* =====================================================================
   READING WHAT IS TYPED — exact fractions, never decimals
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* a number: −7, 7/2, −3.5, 3 1/2, x = 5, 5% (when a percentage is asked for) */
function readNum(raw, o){
  o = o || {};
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").replace(/^\$\s*/, "").replace(/\s*(cm|m\/s²|m\/s|m|s|°c|°f|years?|weeks?|days?|dollars?)$/, "").trim();
  let pct = false;
  if(/%$/.test(s)){ pct = true; s = s.slice(0, -1).trim(); }
  let m, v = null, frac = false, simp = true, dec = false;
  if((m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s))){ const d = +m[4]; if(!d) return { err:"zero" }; v = Q((+m[2] * d + +m[3]) * (m[1] ? -1 : 1), d); frac = true; simp = gcd(+m[3], d) === 1; }
  else if((m = /^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/.exec(s))){ const n = +m[2], d = +m[3]; if(!d) return { err:"zero" }; v = Q(n * (m[1] ? -1 : 1), d); frac = true; simp = gcd(n, d) === 1 && d > 0; if(d < 0) return { err:"negbot", v }; }
  else if(/^-?\d+(\.\d+)?$/.test(s)){ v = s[0] === "-" ? qng(decQ(s.slice(1))) : decQ(s); dec = s.includes("."); }
  else if(/^-?\.\d+$/.test(s)){ v = decQ(s.replace(".", "0.")); dec = true; }
  else return { err:"read" };
  if(pct && !o.pct) return { err:"pct" };
  if(pct) v = qdv(v, Q(100));
  return { v, frac, simp, dec, pct };
}
const NUM_MSG = { read:"Type a number, like 7, −3 or a fraction like 7/2.", zero:"The bottom of a fraction can't be 0.", pct:"Type it as a number, without %.",
  negbot:"Put the − on the top of the fraction, not the bottom.", empty:"Type your answer first." };

/* a side of an equation: its value as a × letter + b, and how it is written */
function readLin(src, v){
  const s = String(src).replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").toLowerCase();
  if(!s) return { err:"empty" };
  let i = 0, br = false, fr = false;
  const peek = () => s[i];
  const add = (a, b) => ({ a:qa(a.a, b.a), b:qa(a.b, b.b) });
  const neg = a => ({ a:qng(a.a), b:qng(a.b) });
  const mul = (f, g) => { if(!qz(f.a) && !qz(g.a)) throw "nl"; return { a:qa(qm(f.a, g.b), qm(g.a, f.b)), b:qm(f.b, g.b) }; };
  function expr(){
    const tops = [term()];
    while(peek() === "+" || peek() === "-"){ const sg = s[i++]; const u = term(); tops.push(sg === "-" ? neg(u) : u); }
    const out = tops.reduce(add, { a:ZERO, b:ZERO });
    out.tops = tops; return out;
  }
  function term(){
    let f = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; f = mul(f, unary()); }
      else if(c === "/"){ i++; fr = true; const g = unary(); if(!qz(g.a)) throw "nl"; if(qz(g.b)) throw "zero"; f = { a:qdv(f.a, g.b), b:qdv(f.b, g.b) }; }
      else if(c === "(" || (c && /[a-z]/.test(c)) || (c && /\d/.test(c) && /[a-z)]/.test(s[i - 1] || ""))){ f = mul(f, atom()); }
      else break;
    }
    return f;
  }
  function unary(){ if(peek() === "-"){ i++; return neg(unary()); } if(peek() === "+"){ i++; return unary(); } return atom(); }
  function atom(){
    const c = peek();
    if(c === "("){ i++; br = true; const e = expr(); if(peek() !== ")") throw "close"; i++; return { a:e.a, b:e.b }; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(m){ i += m[0].length; return { a:ZERO, b:decQ(m[0]) }; }
    if(c === v){ i++; return { a:ONE, b:ZERO }; }
    if(c && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  try {
    const e = expr();
    if(i < s.length) throw s[i] === ")" ? "open" : "read";
    const nx = e.tops.filter(t => !qz(t.a)).length, nn = e.tops.filter(t => qz(t.a) && !qz(t.b)).length;
    return { a:e.a, b:e.b, br, fr, nx, nn, n:e.tops.length };
  } catch(err){ return { err:typeof err === "string" ? err : "read" }; }
}
const LIN_MSG = { nl:"Only one letter at a time: x × x isn't used here.", zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.",
  letter:"Use the letter in the question.", end:"Something is missing at the end.", read:"Type it like 3x + 4 = 19, using the letter in the question.", empty:"Type the whole line, with = in it." };
function readEq(raw, v){
  const s = String(raw == null ? "" : raw).trim();
  if(!s) return { err:"empty" };
  const parts = s.split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { err:"eq" };
  const L = readLin(parts[0], v), R = readLin(parts[1], v);
  if(L.err) return { err:L.err }; if(R.err) return { err:R.err };
  return { L, R };
}
LIN_MSG.eq = "Type one = sign, with something on each side.";
const linEq = (p, ts) => { const l = lin(ts); return qeq(p.a, l.a) && qeq(p.b, l.b); };
/* plain text typed into a line, shown back as maths so the student sees what was read */
function prettyLine(raw, v){
  return esc(String(raw)).replace(/\*/g, " × ").replace(/[-−]/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/÷/g, " ÷ ")
    .replace(/[a-z]/gi, ch => `<i class="lv">${ch}</i>`).replace(/\s+/g, " ").replace(/\(\s*−\s*/g, "(−").trim();
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const fmt = q => { FMT.v = q.v || "x"; FMT.dec = !!q.dec; };
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const BIG = h => `<div class="bigEq">${h}</div>`;
/* the working as the tool writes it: = under =, each move a pill under both sides */
function workGrid(lines, moves, o){
  o = o || {};
  const rows = [], nc = o.num ? `<div class="cN"></div>` : "";
  lines.forEach((e, i) => {
    if(i > 0){
      const mv = moves[i - 1], blank = o.blank === i - 1;
      const c = mv ? changedSides(lines[i - 1], e, mv) : { L:true, R:true };
      const pill = blank ? `<span class="pl blank">?</span>` : mv ? pillH(mv) : "";
      rows.push(`${nc}<div class="cL mvR">${c.L || blank ? pill : ""}</div><div class="cE mvR">${c.E && !blank ? pill : ""}</div><div class="cR mvR">${c.R || blank ? pill : ""}</div>`);
    }
    const tag = o.num ? `<div class="cN">${o.label ? o.label(i) : i + 1}</div>` : "";
    const cls = o.hl === i ? " hl" : o.bad === i ? " bad" : "", turn = i > 0 && e.rel && lines[i - 1].rel && e.rel !== lines[i - 1].rel ? " flipR" : "";
    rows.push(`${tag}<div class="cL${cls}">${sideH(e.L)}</div><div class="cE${cls}${turn}">${relH(e)}</div><div class="cR${cls}">${sideH(e.R)}</div>`);
  });
  return `<div class="wgrid${o.num ? " num" : ""}${o.small ? " small" : ""}">${rows.join("")}</div>`;
}
/* the working that solves it, for the feedback */
function solHTML(q, o){
  fmt(q);
  const P = pathOf(q.eq, null);
  return `<div class="sol">${workGrid(P.lines, P.moves, Object.assign({ small:true }, o || {}))}</div>`;
}

/* =====================================================================
   FORMULAS (Change the subject): the working = under =, and a formula typed
   ===================================================================== */
const LOs = s => ({ s, sc:SUBJC, dec:FMT.dec });
const lhE = (e, s) => lH(e, LOs(s));
const litEq = (e, s) => `${lhE(e.L, s)}<span class="op">=</span>${lhE(e.R, s)}`;
function litGrid(lines, moves, s, o){
  o = o || {};
  const rows = [], nc = o.num ? `<div class="cN"></div>` : "";
  lines.forEach((e, i) => {
    if(i > 0){
      const mv = moves[i - 1], c = changedSides5(lines[i - 1], e, mv), blank = o.blank === i - 1;
      const pill = blank ? `<span class="pl blank">?</span>` : `<span class="pl${lisRewrite(mv) ? " rw" : ""}">${lmoveH(mv, o.twin)}</span>`;
      rows.push(`${nc}<div class="cL mvR">${c.L || blank ? pill : ""}</div><div class="cE mvR">${c.E && !blank ? pill : ""}</div><div class="cR mvR">${c.R || blank ? pill : ""}</div>`);
    }
    const tag = o.num ? `<div class="cN">${i + 1}</div>` : "";
    const cls = o.hl === i ? " hl" : o.bad === i ? " bad" : "";
    rows.push(`${tag}<div class="cL${cls}">${lhE(e.L, s)}</div><div class="cE${cls}">=</div><div class="cR${cls}">${lhE(e.R, s)}</div>`);
  });
  return `<div class="wgrid${o.num ? " num" : ""}${o.small ? " small" : ""}">${rows.join("")}</div>`;
}
/* a formula typed for the subject: "(v − u)/t", or "a = (v − u)/t" either way round */
function readLitAns(raw, s){
  const t = String(raw == null ? "" : raw).trim();
  if(!t) return { err:"Type the formula for " + s + "." };
  if(/±|\+-|\+\/-/.test(t)) return { pm:true };
  const r = parseLit(t.includes("=") ? t : s + " = " + t);
  if(r.err) return { err:r.err };
  const e = r.eq;
  if(e.L.t === "v" && e.L.s === s && t.includes("=")) return { E:e.R };
  if(e.R.t === "v" && e.R.s === s) return { E:e.L };
  if(!t.includes("=")) return { E:e.R };
  return { err:`Write it as ${s} = …, with ${s} on its own.` };
}
