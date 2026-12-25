/* =====================================================================
   ONE MORE KIND OF ANSWER
     eqn    the equation of a variation, any way round: y = 24/x, xy = 24
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
/* reads an equation in x and y: { F:(x, y) => left − right, big:(x, y) => how big the sides are } or { err } */
function readV(raw){
  const t = lowT(raw).replace(/²/g, "^2").replace(/\$/g, "").replace(/\)\(/g, ")*(");
  if(!t) return { err:PARSE_MSG.empty };
  if(/∝/.test(t)) return { err:"That says how they vary. Now write the equation: an equals sign, and the number in place of k." };
  if(!t.includes("=")) return { err:/[xy]/.test(t) ? "An equation has an equals sign, with something on each side." : PARSE_MSG.eqn };
  const S = t.split("="); if(S.length !== 2 || !S[0] || !S[1]) return { err:"Write one equals sign, with something on each side." };
  if(/k/.test(t)) return { err:"Put the number in place of k." };
  if(/[^xy\d.+\-*/^()=]/.test(t)) return { err:PARSE_MSG.eqn };
  if(!/x/.test(t) || !/y/.test(t)) return { err:"It needs both x and y." };
  const P = str => { let i = 0; const at = () => str[i], fail = () => { throw 1; };
    const expr = () => { let a = term(); while(at() === "+" || at() === "-"){ const s = str[i++], b = term(), l = a; a = s === "+" ? (x, y) => l(x, y) + b(x, y) : (x, y) => l(x, y) - b(x, y); } return a; };
    const term = () => { let a = fac(); while(at() != null && /[*/xy\d(.]/.test(at())){ const s = at() === "*" || at() === "/" ? str[i++] : "*", b = fac(), l = a; a = s === "*" ? (x, y) => l(x, y) * b(x, y) : (x, y) => l(x, y) / b(x, y); } return a; };
    const fac = () => { if(at() === "-"){ i++; const a = fac(); return (x, y) => -a(x, y); } if(at() === "+"){ i++; return fac(); } const a = base(); if(at() === "^"){ i++; const e = at() === "-" ? fac() : base(); return (x, y) => Math.pow(a(x, y), e(x, y)); } return a; };
    const base = () => { const c = at(); if(c === "x"){ i++; return x => x; } if(c === "y"){ i++; return (x, y) => y; } if(c === "("){ i++; const a = expr(); if(str[i++] !== ")") fail(); return a; } const m = str.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/); if(!m) fail(); i += m[0].length; const v = +m[0]; return () => v; };
    const r = expr(); if(i < str.length) fail(); return r; };
  try { const L = P(S[0]), R = P(S[1]); return { F:(x, y) => L(x, y) - R(x, y), big:(x, y) => Math.max(1e-3, Math.abs(L(x, y)), Math.abs(R(x, y))) }; } catch(e){ return { err:"I can’t read that. " + PARSE_MSG.eqn }; }
}
/* is it true for every point of y = f(x), and false for the others? */
const XSV = [.5, 1, 1.7, 2, 3, 4.4, 6, 9, 15];
const sameV = (r, f) => XSV.every(x => { const y = f(x), a = r.F(x, y), b = r.F(x, y * 1.3 + 1); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(x, y) && !(Math.abs(b) < 1e-6 * r.big(x, y * 1.3 + 1)); });
const onV = (r, p) => { const a = r.F(p[0], p[1]); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(p[0], p[1]); };
/* R the variation · thru a point it has to go through · slips [[f, message]] */
const VARQ = (o, R, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ R, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:Math.abs(R.p) === 2 ? ["/", "²"] : ["/"], thru:null }, spec || {})));
const prettyV = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^2|²/g, "⟦2⟧").replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?|\(?[xy](?:⟦2⟧)?\)?)/gi, (m, a, b) => FR(a, b.replace(/[()]/g, ""))).replace(/([xy])\s*\/\s*([xy])/gi, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/\s*=\s*/g, " = ").replace(/([\w>)])\s*([+−])\s*(?=[\w(<])/g, "$1 $2 ").replace(/⟦2⟧/g, "<sup>2</sup>"));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readV(s.vals[0]); return r.err ? "" : `That reads ${prettyV(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any way round is right. Type / to divide.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2(?!\d)/g, "²").replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readV(raw); if(r.err) return { invalid:r.err };
  const { R, thru:T } = s, is = f => sameV(r, f); if(is(x => vrV(R, x))) return { ok:true, marks:[true] };
  const sl = s.slips.find(([f]) => is(f)); let msg = sl ? sl[1] : "";
  if(!msg && T){ const a = T[0], b = T[1];
    const L = [[x => a / b * x, R.p === 1 ? `${K_} is ${NW(`${Y_} ÷ ${X_}`)}, not ${NW(`${X_} ÷ ${Y_}`)}.` : `That is a direct variation. Here ${MULH} stays the same.`], [x => b / a * x, `That is a direct variation. ${R.p === -1 ? `Here ${MULH} stays the same.` : ""}`], [x => a * b / x, `That is an inverse variation. ${R.p === 1 ? `Here ${DIVH} stays the same.` : ""}`], [x => a * b * x, R.p === 1 ? `Divide: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}.` : `The number is right. In an inverse variation it is divided by ${X_}.`], [x => b / a / x, R.p === -1 ? `Multiply: ${K_} is ${NW(`${X_} × ${Y_}`)}.` : `The number is right. In a direct variation it is multiplied by ${X_}.`], [x => a / b / x, `Check how you worked out ${K_}.`], [x => x + b - a, `That adds the same number every time. In a variation you multiply or divide.`]];
    const z = L.find(([f]) => is(f)); msg = z ? z[1] : onV(r, T) ? `Yours goes through ${PTH(T)}, but it isn’t ${R.p < 0 ? "an inverse" : "a direct"} variation.` : `Try ${EQ0(`${X_} = ${vs(a)}`)} in yours: ${Y_} should be ${kN(b)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* this family has no line that meets a curve */
const mtHTML = () => "", bindMt = () => {}, mtCount = () => {}, markMt = () => ({ ok:false }), mtSays = () => false;
/* boxes in a table. cells: values, or F(…) where there is a box; one row of boxes, or both rows */
function TABQ(o, w, xs, ys, spec){
  const fields = [], cell = v => { if(v && typeof v === "object"){ fields.push(v); return `@${fields.length - 1}@`; } return null; }, m = w && w.$ ? money : kN;
  const row = (h, L, f) => `<tr><th>${h}</th>${L.map(v => `<td>${cell(v) || f(v)}</td>`).join("")}</tr>`, h = `<table class="tq bw">${row(w ? w.xt : X_, xs, v => vs(v))}${row(w ? w.yt : Y_, ys, m)}</table>`;
  const it = NUMQ(o, fields, `${(spec || {}).pre ? spec.pre(cell) + "|" : ""}${h}`); it.wideTab = true; return it;
}
