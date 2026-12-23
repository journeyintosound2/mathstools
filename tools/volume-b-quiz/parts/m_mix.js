/* =====================================================================
   MIXED (scope mix) — both papers in turn, with questions that ask first
   "cover or fill?" (Jeff, 23 Dec 2026): what a job needs, a formula with
   its height, and the same solid covered or filled (the unit isn't
   given); and surface areas of the same solids (the Area B quizzes' own
   question makers, with Slant Heights' model). A pyramid or a cone here
   asks for the slant height when it is covered and the perpendicular
   height when it is filled.
   ===================================================================== */
const XJOB = [
  ["pyr", "the canvas on a tent that is a square pyramid", "c", "l"], ["pyr", "the air inside a tent that is a square pyramid", "f", "h"], ["pyr", "the wax in a candle that is a square pyramid", "f", "h"], ["pyr", "the glass in a solid paperweight that is a square pyramid", "f", "h"], ["pyr", "the tiles on a roof that is a square pyramid", "c", "l"],
  ["cone", "the card in a party hat", "c", "l"], ["cone", "the sand in a pile that is a cone", "f", "h"], ["cone", "the water that a cone-shaped cup holds", "f", "h"], ["cone", "the paint on a cone-shaped roof", "c", "l"], ["cone", "the wafer in an ice-cream cone", "c", "l"], ["cone", "the chocolate in a solid cone", "f", "h"]
];
/* cover or fill, and which height? */
function mNeed(level){
  const [s, t, j, h] = pick(XJOB), co = s === "cone", f = j === "f", O = ["Area, with the slant height", "Area, with the perpendicular height", "Volume, with the slant height", "Volume, with the perpendicular height"], r = f ? 3 : 0;
  const q = tQ(2, "sweet", { set:{ s2:co ? "co" : "sq", slg:"b" }, ok:x => x.sl === "b" }); if(!q) return null; const scn = { skip:["V*", "Lw*", "Ld*", "Lr*"] };
  return MC({ cat:"vx-need", key:"need:" + s + j, two:true, keep:true, q:`You have to find <b>${t}</b>. What do you work out, and which height do you use?`, pic:tPic(q, "solid", { scn, H:230 }), opts:O, right:r, whys:O.map((x, i) => i === r ? null : f ? i === 2 ? "It is a volume, but a volume needs the height straight up inside." : null : i === 1 ? "It is an area, but the surface slopes." : null),
    why:() => f ? `${cap(t)}: it fills a space, so it is a volume, ⅓ × area of the base × perpendicular height.` : `${cap(t)}: it covers a sloping surface, so it is an area, and it needs the slant height.` });
}
/* which formula? */
const XFOR = [["the leather on a ball", "S"], ["the air in a ball", "V"], ["the water in a full bowl that is half of a sphere", "H"], ["the glass in a dome that is half of a sphere", "D"], ["the skin of a round balloon", "S"], ["the chocolate in a solid round sweet", "V"], ["the soup in a bowl that is half of a sphere", "H"], ["the paint on the outside of a dome that is half of a sphere", "D"]];
function mForm(level){
  const [t, k] = pick(XFOR), r = IV("r"), K = ["S", "V", "D", "H"], F = { S:`4 × π × ${r}²`, V:`4/3 × π × ${r}³`, D:`½ × 4 × π × ${r}²`, H:`½ × 4/3 × π × ${r}³` }, Y = { S:"That is the surface of a whole sphere.", V:"That is the volume of a whole sphere.", D:"That is the curved surface of half a sphere.", H:"That is the volume of half a sphere." };
  return MC({ cat:"vx-need", key:"form:" + k, two:true, keep:true, q:`Which formula finds <b>${t}</b>?`, opts:K.map(x => F[x]), right:K.indexOf(k), whys:K.map(x => x === k ? null : Y[x]), why:() => `${cap(t)}: ${{ S:"it covers a whole sphere, so it is an area, with the radius squared.", V:"it fills a whole sphere, so it is a volume, with the radius cubed.", D:"it covers half of a sphere, so it is an area, with the radius squared.", H:"it fills half of a sphere, so it is a volume, with the radius cubed." }[k]}` });
}
/* the same solid, covered or filled */
const MJOBS = {
  sq:{ c:["This box is a square pyramid, closed all over. How much card does it take, with no overlaps?", "This block is a square pyramid. All of it is painted, even the bottom. How much has to be covered?"], f:["How much sand fits inside this box? It is a square pyramid.", "This candle is a square pyramid. How much wax is in it?"] },
  co:{ c:["This closed cone is made of card. How much card is in it, with no overlaps?", "This solid cone is painted all over, even the bottom. How much has to be covered?"], f:["This solid cone is made of chocolate. How much chocolate is in it?", "How much water does it take to fill this hollow cone?"] },
  sp:{ c:["This ball is painted all over. How much has to be covered?", "How much leather covers this ball?"], f:["How much air is inside this ball?", "This ball is solid rubber. How much rubber is in it?"] }
};
function mBoth(level, k0, j0){
  const k = k0 || pick(["sq", "co", "sp", "co", "sq"]), j = j0 || pick(["c", "f"]), text = pick(MJOBS[k][j]) + " Decide first: does it cover, or fill?", early = tEarly(level), sl = level === "medium" ? "h" : level === "spicy" ? "l" : "b";
  let q; for(let t = 0; t < 200 && !q; t++){ q = k === "sp" ? oQ(level, "sp", { u:"cm" }) : tQ(2, level, { u:"cm", set:{ s2:k, slg:sl }, ok:x => x.sl === sl && !x.lg }); if(q && k !== "sp" && !OT.derive(q).l.ex) q = null; } if(!q) return null;
  const R = OT.derive(q), qs = k === "sp" ? { tab:4, k:"sp", r:q.r, giv:q.giv, u:q.u } : k === "co" ? { tab:3, cl:true, r:q.r, h:q.h, sl:sl === "b" ? "l" : sl, giv:q.giv, u:q.u } : { tab:2, k:"sq", w:q.w, d:q.w, h:q.h, sl:sl === "b" ? "l" : sl, u:q.u }; if(!SH.okQ(qs).ok) return null; const Rs = SH.derive(qs);
  const eS = Rs.V || (Rs.sur ? null : EXq(Rs.val, 0)); if(!eS) return null; const V0 = exV(R.V), S0 = exV(eS); if( Math.abs(V0 - S0) < .3) return null; const cv = j === "c", e = cv ? eS : R.V;
  const hf = early && k !== "sp" ? cv ? { asks:tAsk("Cover or fill? Click the height it needs", "The slant height"), hf:{ want:"l", ask:"Does this job cover, or fill? Click the <b>height</b> that it needs.", ok:`It covers, so it is an area, and the sloping ${k === "co" ? "surface needs" : "faces need"} the slant height.`, no:{ h:"That is the perpendicular height, inside. This job covers the outside.", e:k === "co" ? "That is the radius. Which other length does the job need?" : "That is a slant edge. The height of a face goes down its middle." } }, keepLive:["lineq"], start:"lineq" }
    : tHf(q, "Does this job cover, or fill? Click the <b>height</b> that it needs.", "Cover or fill? Click the height it needs") : {};
  if(!cv && hf.hf){ hf.hf.ok = "It fills, so it is a volume, and it needs the perpendicular height."; hf.hf.no = Object.assign({}, hf.hf.no, { l:"That is the slant height. It is for covering the outside. This job fills the inside." }); }
  const o = Object.assign({ cat:"vx-both", key:"both:" + k + j, level, unit:"", unitW:q.u + (cv ? "²" : "³"), pre:"Answer =", e, exact0:true, view:"The model", after:k === "sp" && early, q:text, pic:tPic(q), slips:(cv ? [{ e:R.V, msg:"That is what fills it. This job covers it." }] : [{ e:eS, msg:"That is what covers it. This job fills it." }]).concat(cv ? k === "sq" ? pSlips(qs, Rs) : k === "co" ? cSlips(qs, Rs) : bSlips(qs, Rs) : k === "sp" ? oSlips(q, R) : tSlips(q, R)),
    why:() => cv ? `It covers, so it is an area. ${k === "sq" ? pWork(qs, Rs) : k === "co" ? cWork(qs, Rs) : bWork(qs, Rs)}` : `It fills, so it is a volume. ${k === "sp" ? oWork(q, R) : tWork(q, R)}` }, hf);
  const it = AREA(cv ? k === "sp" ? bModel(qs, Rs, "four", o) : sModel(qs, Rs, "<ans", "solid", Object.assign(k === "co" ? { only:["solid", "lineq", "rad", "tri", "sl", "open", "cur", "ans", "dec"] } : {}, o)) : k === "sp" ? oModel(q, R, "ball", o) : tModel(q, R, "<ans", "solid", o));
  it.view = "The model"; return it;
}
const mAsk = level => pick([mNeed, mNeed, mForm])(level);
/* surface areas of the same solids, from the Area B quizzes */
const mArea = level => pick(level === "sweet" ? [() => pSA("sweet"), () => cCur("sweet"), () => bSA("sweet"), () => cSA("sweet"), () => bHalf("sweet"), () => pCtx("sweet", "tent")] : level === "mild" ? [() => pSA("mild"), () => cCur("mild"), () => cSA("mild"), () => bHalf("mild", "he"), () => bAdd("mild", "silo"), () => pCtx("mild", "tent")] : level === "medium" ? [() => pSA("medium", "any"), () => cSA("medium"), () => bHalf("medium", "he"), () => bAdd("medium", "buoy"), () => bAdd("medium", "gas")] : [() => cSA("spicy"), () => bAdd("spicy", "silo"), () => bAdd("spicy", "buoy"), () => bBack("spicy"), () => pBack("spicy")])();
