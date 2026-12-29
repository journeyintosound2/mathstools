/* =====================================================================
   BRACKETS AND FACTORS, as answers. What a bracket expands to, and what
   an expression factorises to, are always worked out by the kit
   (relate/rows.js, relate/takeout.js), never typed in.
     EXB("3(x + 4) + 2x")    "5x + 12"   expanded and collected
     EXR("3(x + 4) + 2x")    "3x + 12 + 2x"   expanded only
     FZ("12x + 18")          "6(2x + 3)"
     TYX(o, { … })           typed with no brackets left · TYF(o, { … }) typed as a factor and brackets
   An answer that is worth the same and isn’t finished gets a nudge, not a
   cross (Jeff, 29 Dec: “right, but not finished”).
   ===================================================================== */
const { readB, exB, fzE, hcT, dvE, tlT, doneF } = AL;
const EXB = e => poS(colT(exB(readB(e)))), EXR = e => poS(exB(readB(e))), FZ = e => fzE(e).s;
const gwM = (tab, q, o) => Object.assign({ eng:"gw", view:another(VIEW.gw), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), wgM = (tab, q, o) => Object.assign({ eng:"wg", view:another(VIEW.wg), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {});
const nwX = s => `<span class="nw eqn">${s}</span>`, sgT = (a, t) => a < 0 ? `− ${-a}${t || ""}` : `+ ${a}${t || ""}`, cfT = (n, l) => (n === 1 && l ? "" : String(n)) + l;
/* a letter to use, and one of two letters */
const LTB = ["x", "n", "a", "y", "k", "m"];
/* is there a sum in brackets in it? */
const hasBr = A => A.T.some(t => t.F.some(f => f.z.k === "(" && f.z.e.length > 1)), innr = A => [...A.S.replace(/\^\((\d+)\)/g, "^$1").matchAll(/\(([^()]*)\)/g)].map(m => m[1]).filter(s => /.[+−]/.test(s));
function chkX(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(isE(A, z.sol)){ if(hasBr(A)) return { nudge:"That is worth the same, but it still has brackets. Multiply everything inside them." }; const m = longX(A); return m ? { nudge:`That is right so far. ${m}` } : true; }
  const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); return w ? w[1] : tellX(z.sol, A, z.at, z.two, z.w);
}
function chkF(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(!isE(A, z.sol)){ const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); if(w) return w[1]; const t = tellX(z.sol, A, z.at, z.two, "it"); return hasBr(A) ? `Expand yours to check it. ${t}` : t; }
  if(A.T.length > 1 || !hasBr(A)) return { nudge:"That is worth the same, but it isn’t factorised yet. Write what goes into every term once, in front of brackets." };
  const I = innr(A); if(I.length !== 1 || A.T[0].F.some(f => /[÷\/]/.test(f.op) || f.z.k === "(" && f.z.e.length > 1 && f.z.p != null)) return { nudge:"That is worth the same. Write it with one pair of brackets, and what you took out in front." };
  const B = rdX(I[0]), m = longX(A); if(m) return { nudge:`That is right so far. ${m}` }; if(A.T[0].g < 0) return { nudge:"That works. Now take out a positive factor instead." };
  if(B.err || !B.M.every(Boolean) || B.M.some(t => t.q !== 1)) return { nudge:"That is worth the same, but keep whole numbers in the brackets. Take out only what goes into every term exactly." };
  const h = hcT(B.M.map(t => tmN(Math.abs(t.p), 1, t.v))); return h.p === 1 && !Object.keys(h.v).length ? true : { nudge:"That is right, but it isn’t finished. Something still goes into every term in the brackets." };
}
const TYX = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkX(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
const TYF = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkF(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
