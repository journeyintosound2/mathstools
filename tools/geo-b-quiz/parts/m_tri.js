/* =====================================================================
   CONGRUENT AND SIMILAR TRIANGLES — what the two papers share: the
   teaching tool Enough to Be Sure (ENG.etb): its question makers, its
   facts, its tests, and its board drawn small for the card.
   ===================================================================== */
const ET = ENG.etb;
const { makeQ1:eQ1, makeQ2:eQ2, gen5:eGen5, derive:eDerive, triForCase:eTriFor, TESTS_C:E_TC, TESTS_S:E_TS, CASE_NAME:E_CN, CASE_NAME_S:E_CNS,
  factsOf:eFacts, LETTERS3:E_L3, sideNm:eSide, angNm:eAng, triFromSides:eTriS, triData:eTriD, RAT:eRAT } = ET;
/* the tool's settings for the model: no class votes */
const etSet = (tab, o) => Object.assign({ tab, t1fig:"tri", t1same:"mix", t1len:true, t2fig:"tri", t2enl:false, t3c:"mix", t4c:"mix", t4k:"mix", t5lay:"apart", t5rel:"cong", t5find:false, pred:false }, o || {});
const ePicT = (q, set, step, o) => ePic("etb", q, set, step, Object.assign({ W:470, H:250, u:15 }, o || {}));
const etModel = (q, set, stop, start, view, o) => modelOf("etb", q, eDerive(q), set, stop, start, view, o);
const CS_WORD = { SSS:"SSS", SAS:"SAS", AAS:"AAS", RHS:"RHS", SSA:"SSA", AAA:"AAA" };
/* a set of facts in words: "AB = 6 cm, AC = 4 cm, ∠A = 50°" */
const factsHTML = (cs, T, N, k) => eFacts(cs, T, N, k).map(f => `<span class="nw fct">${f.t.replace(/([A-Z])([A-Z])\s=/g, (m, a, b) => `${PTN(a + b)} =`).replace(/∠([A-Z])/g, (m, a) => ANGN(a))}${f.note ? ` <span class="fnote">(${f.note})</span>` : ""}</span>`).join(", ");
/* a test's options: the right one and three others */
function testOpts(right, pool){
  const others = shuffle(pool.filter(x => x !== right)).slice(0, 3);
  return [right].concat(others);
}
const NOT_ENOUGH = "Not enough to be sure";
/* the facts as marks on a small triangle (for the pictures that the tool doesn't draw) */
function marksFor(cs, T, N){
  /* sides: c = AB (0), a = BC (1), b = CA (2); angles at A (0), B (1), C (2) */
  const o = { sides:{}, angs:{}, ra:null };
  const L = v => vsN(v);
  if(cs === "SSS"){ o.sides = { 0:L(T.c), 1:L(T.a), 2:L(T.b) }; }
  else if(cs === "SAS"){ o.sides = { 0:L(T.c), 2:L(T.b) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 } }; }
  else if(cs === "AAS"){ o.sides = { 1:L(T.a) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 }, 1:{ lab:`${T.B}°`, n:2 } }; }
  else if(cs === "RHS"){ o.sides = { 0:L(T.c), 1:L(T.a) }; o.ra = 2; }
  else if(cs === "SSA"){ o.sides = { 0:L(T.c), 1:L(T.a) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 } }; }
  else { o.angs = { 0:{ lab:`${T.A}°`, n:1 }, 1:{ lab:`${T.B}°`, n:2 }, 2:{ lab:`${T.C}°`, n:3 } }; }
  return o;
}
/* the triangle a set of facts describes (A at the origin, B along the x-axis, C above), as GB wants it */
function triPts(cs, T){
  if(cs === "SSS") return GB.fromSides(T.a, T.b, T.c);
  if(cs === "SAS") return [[0, 0], [T.c, 0], [T.b * Math.cos(T.A * Math.PI / 180), T.b * Math.sin(T.A * Math.PI / 180)]];
  if(cs === "AAS" || cs === "AAA"){ const C = 180 - T.A - T.B, a = T.a || 6, c = a * Math.sin(C * Math.PI / 180) / Math.sin(T.A * Math.PI / 180), b = a * Math.sin(T.B * Math.PI / 180) / Math.sin(T.A * Math.PI / 180); return GB.fromSides(a, b, c); }
  if(cs === "RHS"){ const h = Math.sqrt(T.c * T.c - T.a * T.a); return GB.fromSides(T.a, h, T.c); }
  if(cs === "SSA"){ const lo = T.c * Math.sin(T.A * Math.PI / 180), dt = Math.sqrt(Math.max(0, T.a * T.a - lo * lo)), t1 = T.c * Math.cos(T.A * Math.PI / 180) + dt; return [[0, 0], [T.c, 0], [t1 * Math.cos(T.A * Math.PI / 180), t1 * Math.sin(T.A * Math.PI / 180)]]; }
  return GB.fromSides(T.a, T.b, T.c);
}
const L3 = () => pick([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"], ["K", "L", "M"]]);
/* a statement's slips: the corners in the order they sit round the figure, or as written */
function stmtSlips(ans, letters, wordFix){
  const sl = [];
  const add = (seq, msg) => { if(seq.join("") !== ans.join("")) sl.push({ seq, msg }); };
  add(letters.slice(0, 3), `Those are the corners in the order they are named, not the order that matches. ${wordFix}`);
  add([ans[0], ans[2], ans[1]], `Two corners are swapped. ${wordFix}`);
  return sl;
}
/* tab 5 (which test?): the two triangles' marks, and what the figure tells us */
const set5 = (q, find) => etSet(5, { t5lay:q.lay, t5rel:q.rel, t5find:!!find });
const pic5 = (g, find) => ePicT(g.q, set5(g.q, find), "look", { W:500, H:250, u:16, aria:"Two triangles with their marks" });
const model5 = (g, stop, find, o) => modelOf("etb", g.q, g.R, set5(g.q, find), stop, "look", "Which test?", Object.assign({ key:"c5:" + JSON.stringify(g.q) }, o || {}));
const impWords = R => R.imp.map(f => f.t === "common" ? `${eSide(f.s)} is a common side` : f.t === "vert" ? `∠${eAng(f.a)} = ∠${eAng(f.b)} (vertically opposite angles)`
  : f.t === "par" || f.t === "par2" ? `∠${eAng(f.a)} = ∠${eAng(f.b)} (${f.word} angles${f.l1 ? `, ${eSide(f.l1)} ∥ ${eSide(f.l2)}` : ""})` : f.t === "shared" ? `∠${eAng(f.a)} is in both triangles` : "");
/* a statement question: the second triangle's letters are not already in matching order, and until it is
   checked the tool's step words call it by its letters in alphabetical order (they name it in matching order) */
function scramble5(g){
  if(!g) return g;
  if(g.q.lay === "apart"){
    const L = g.q.L2.slice(), srt = L.slice().sort().join("");
    for(let t = 0; t < 12; t++){ const p = shuffle(L); if(p.join("") !== srt){ g.q.L2 = p; break; } }
    g.R = eDerive(g.q);
  }
  return g;
}
const swapT2 = R => { const a = "△" + R.T2.join(""), b = "△" + R.T2.slice().sort().join(""); return a === b ? [] : [[a, b]]; };
