/* =====================================================================
   x² = c: READING √10, ±√10 AND x² = 10, and writing them. H is the
   writer of Two Ways Back: "x^2 = 10", "√{10}", "{50|π}".
     rdA(text)  → { V the numbers, E each as typed } for "x = 3 or x = −3",
                  "±√10", "3 or −3"; or { err }, or { nan } for √ of less
                  than 0
     rdP(text)  → { a, b, c } for an equation that says ax² + bx + c = 0
   Typed answers are worked out, so √(9/4), 3/2 and 1.5 are the same.
   ===================================================================== */
const { n9, sqA, nS, rV, rS, isEx } = TWB, HQ = (s, c) => TWB.H(s, c), X2 = () => HQ("x^2"), bothQ = (c, l) => TWB.bothA(c, l), nBR = v => v < 0 ? `(${nS(v)})` : nS(v), sqW = v => HQ(`${nBR(v)}^2 = ${nS(sqA(v))}`), ab2 = (v, d) => (v < 0 ? MINUS : "") + Math.abs(v).toFixed(d);
function evR(src, x, sg, L){
  const S = String(src).replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, ""); let i = 0; const bad = m => { throw { m }; };
  const atom = () => { const c = S[i]; if(c == null) bad("Something is missing at the end."); const m = /^(\d+\.?\d*|\.\d+)/.exec(S.slice(i)); if(m){ i += m[0].length; return +m[0]; } if(c === "π"){ i++; return Math.PI; } if(c === "√"){ i++; if(S[i] !== "("){ const v = atom(); return Math.sqrt(v); } const v = atom(); return Math.sqrt(v); } if(c === "("){ i++; const v = sum(); if(S[i] !== ")") bad("A bracket isn’t closed."); i++; return v; } if(/[a-zA-Z]/.test(c)){ i++; if(x == null) bad(L || "Use numbers only here."); return x; } return bad(`“${c === "-" ? MINUS : c}” doesn’t fit there.`); };
  const pw = () => { let v = atom(); while(S[i] === "^"){ i++; const e = atom(); v = Math.pow(v, e); } return v; }, fac = () => S[i] === "-" ? (i++, -fac()) : S[i] === "+" ? (i++, fac()) : S[i] === "±" ? (i++, sg * fac()) : pw();
  const term = () => { let v = fac(); for(;;){ const c = S[i]; if(c === "*"){ i++; v *= fac(); } else if(c === "/"){ i++; const d = fac(); v /= d; } else if(c && /[\d.(√πa-zA-Z]/.test(c)) v *= pw(); else return v; } };
  function sum(){ let v = term(); for(;;){ const c = S[i]; if(c === "+"){ i++; v += term(); } else if(c === "-"){ i++; v -= term(); } else if(c === "±"){ i++; v += sg * term(); } else return v; } }
  const v = sum(); if(i < S.length) bad(`“${S[i]}” doesn’t fit there.`); return v;
}
const rdA = lt => t => {
  const l = lt || "x"; if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const V = [], E = []; let nan = false;
  for(const p0 of String(t).split(" or ")){
    const p = p0.trim(); if(!p) return { err:"Something is missing next to “or”." }; const q = p.split("="); if(q.length > 2) return { err:"Use “or” between two answers." }; let e = p; if(q.length === 2){ const a = q[0].trim(), b = q[1].trim(); if(a === l) e = b; else if(b === l) e = a; else return { err:`Write what ${LX(l)} is, such as ${LX(l)} = 3.` }; if(!e) return { err:"Something is missing after the = sign." }; }
    try{ for(const s of /±/.test(e) ? [1, -1] : [1]){ const v = evR(e, null, s, `Write what ${LX(l)} is, with numbers only.`); if(Number.isNaN(v)) nan = true; else if(!isFinite(v)) return { err:"You can’t divide by 0." }; else if(!V.some(z => near(z, v))) V.push(v); } } catch(z){ if(z && z.m) return { err:z.m }; throw z; } E.push(e);
  }
  return { V, E, nan };
};
const rdN = t => { if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; try{ const v = evR(t, null, 1); return isFinite(v) ? { v, t } : { err:"Check that number." }; } catch(z){ if(z && z.m) return { err:z.m }; throw z; } };
function rdP(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const q = String(t).split("="); if(q.length < 2) return { err:"An equation needs an = sign." }; if(q.length > 2) return { err:"Use one = sign." }; if(!q[0].trim() || !q[1].trim()) return { err:"Something is missing on one side of the = sign." };
  try{ const f = x => evR(q[0], x, 1) - evR(q[1], x, 1), c = f(0), p1 = f(1), m1 = f(-1), a = (p1 + m1) / 2 - c, b = (p1 - m1) / 2; if(![c, p1, m1].every(isFinite) || ![2, -3, 5].every(x => absI(f(x) - (a * x * x + b * x + c)) < 1e-6 * (1 + absI(a) + absI(b) + absI(c)))) return { err:`Use ${X2()}, numbers and an = sign.` }; return { a:r10(a), b:r10(b), c:r10(c), l:q[0], r:q[1] }; } catch(z){ if(z && z.m) return { err:z.m }; throw z; }
}
/* the box for the answers, with its keys */
const ANSB = (o, lt) => Object.assign({ al:"The answers", letters:lt || "x", root:true, or:true, also:"±π", rd:rdA(lt), keys:[lt || "x", "=", "√", "/", "−", "±", " or "], ask:"Type your answers first.", hint:"Two answers? Put <b>or</b> between them, or use <b>±</b>.<span class=\"kbO\"> The <b>r</b> key makes √.</span>" }, o || {});
/* are they the answers of x² = c? ex: they have to be exact */
const twoC = (c, o) => A => {
  o = o || {}; const l = o.lt || "x", r = c > 0 ? Math.sqrt(c) : 0, V = A.V, has = v => V.some(z => near(z, v)), P = has(r), N = has(-r), X = V.filter(z => !near(z, r) && !near(z, -r)), pf = c > 0 && isEx(c), C = nS(r10(c)); if(A.nan) return "There is no √ of a number less than 0 on the number line. The minus goes in front of the √.";
  if(P && N && !X.length) return pf && A.E.some(e => /√/.test(e)) ? { nudge:`That is right. Now write it without the √.` } : true;
  if(!pf && V.length && V.every(z => absI(absI(z) - r) < .06 * Math.max(1, r / 10)) && A.E.some(e => /\./.test(e))) return { nudge:`That is about right. This time write it exactly, with √.` };
  if((P || N) && !X.length) return `That is one of them. ${HQ(P ? `(${MINUS}${rS(c)})^2` : pf ? `${rS(c)}^2` : `(${rS(c)})^2`)} is ${C} as well.`;
  if(V.some(z => near(absI(z), c / 2))) return `That is half of ${C}. ${X2()} is ${HQ(`${l} × ${l}`)}, not ${HQ(`2 × ${l}`)}.`; if(V.some(z => near(absI(z), c))) return `${C} is the area of the square. ${LX(l)} is its side.`; if(o.c0 && V.some(z => near(absI(z), Math.sqrt(o.c0)))) return `Get ${HQ(`${l}^2`)} by itself first. The square root comes after that.`; const z = X[0]; return z != null && isInt(r10(z * 1000)) ? `Put ${nS(r10(z))} back: ${sqW(r10(z))}, not ${C}.` : "";
};
const solA = (c, l) => { const z = isEx(c) ? String(r10(Math.sqrt(c))) : `√${nS(r10(c))}`; return `${l || "x"}=${z} or ${l || "x"}=-${z}`; };
