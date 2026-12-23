/* =====================================================================
   MIXED (scope mix) — the three papers in turn, with prisms and
   cylinders from Unroll It and Open It Out (the Area A quizzes' own
   question makers), and questions that ask which solid, or which formula,
   before anything is worked out.
   ===================================================================== */
const XP = { op:() => coQ("sweet", false), cl:() => coQ("sweet", true), sp:() => bQ("sweet", "sp"), he:() => bQ("sweet", "he"), sq:() => pyQ("sweet") };
/* which of these four solids has this working? */
function xSolid(level){
  const K = shuffle(["op", "cl", "sp", "he", "sq"]).slice(0, 4), L = K.map(k => ({ k, q:XP[k]() })); if(L.some(x => !x.q)) return null; const t = L[0], q = t.q, n = sN;
  const R = SH.derive(q), W = { op:() => `π × ${n(q.r)} × ${n(R.l.v)}`, cl:() => `π × ${n(q.r)} × ${n(R.l.v)} + π × ${n(q.r)}²`, sp:() => `4 × π × ${n(q.r)}²`, he:() => `2 × π × ${n(q.r)}² + π × ${n(q.r)}²`, sq:() => `${n(R.w)}² + 4 × ½ × ${n(R.w)} × ${n(R.l1.v)}` }[t.k]();
  const nm = { op:"an open cone", cl:"a closed cone", sp:"a sphere", he:"a closed half sphere", sq:"a square pyramid" };
  /* no lengths on the pictures: it is the shape of the working that counts */
  return MC({ cat:"xs-solid", key:"solid" + t.k, pics:true, q:`The working ${M(W)} gives a surface area. Which solid is it for?`, opts:L.map(x => `<span class="pnm">${cap(nm[x.k])}</span>` + sPic(x.q, "solid", { scn:{ skip:["L*", "V*", "ra*", "O*"] }, v:{ ln:{} }, W:300, H:200, aria:cap(nm[x.k]) })), whys:L.map((x, i) => i ? `That is ${nm[x.k]}.` : null),
    why:() => ({ op:"π × r × l is the curved surface of a cone, and there is no circle, so the cone is open.", cl:"π × r × l is the curved surface of a cone, and π × r² is its circle, so the cone is closed.", sp:"4 × π × r² is four circles: a whole sphere.", he:"2 × π × r² is half of a sphere, and π × r² is its flat face.", sq:"There is a square and four triangles: a square pyramid." })[t.k] });
}
/* which formula does the job need? */
const NEEDF = [
  ["The label that goes once around a tin of soup", "can"], ["The canvas on a cone-shaped tent, without the floor", "cone"], ["The leather on a football", "ball"], ["The glass in a greenhouse that is half of a sphere", "half"], ["The card in a party hat", "cone"], ["The paint on the wall of a round water tank", "can"], ["The skin of a round balloon", "ball"], ["The metal in an open bowl that is half of a sphere", "half"], ["The tiles on the cone-shaped roof of a round tower", "cone"], ["The outside of a pipe", "can"], ["The peel of a round orange", "ball"], ["The wafer in an ice-cream cone", "cone"], ["The bricks inside a dome that is half of a sphere", "half"]
];
function xNeed(level){
  const [t, k] = pick(NEEDF), r = IT("r"), h = IT("h"), l = IT("l"), K = ["can", "cone", "ball", "half"], F = { can:`2 × π × ${r} × ${h}`, cone:`π × ${r} × ${l}`, ball:`4 × π × ${r}²`, half:`2 × π × ${r}²` }, Y = { can:"That is the side of a cylinder.", cone:"That is the curved surface of a cone.", ball:"That is a whole sphere.", half:"That is half of a sphere, without its flat face." };
  return MC({ cat:"xs-need", key:"need" + k + t.length, two:true, keep:true, q:`Which formula gives this area? <b>${t}</b>.`, opts:K.map(x => F[x]), right:K.indexOf(k), whys:K.map(x => x === k ? null : Y[x]), why:() => ({ can:"It goes around a cylinder: 2 × π × radius × height.", cone:"It is the curved surface of a cone: π × radius × slant height.", ball:"It is a whole sphere: 4 × π × radius².", half:"It is the curved surface of half a sphere: 2 × π × radius²." })[k] });
}
const xAsk = level => pick([xSolid, xNeed])(level);
/* cylinders and prisms, from the Area A quizzes */
const xArea = level => pick(level === "sweet" ? [() => nSA("sweet"), () => ySA("sweet", "closed"), () => yCtx("sweet"), () => nCtx("sweet")] : level === "mild" ? [() => nSA("mild"), () => ySA("mild"), () => yCtx("mild"), () => nCtx("mild")] : level === "medium" ? [() => yJoin("medium"), () => ySA("medium"), () => yCtx("medium"), () => nCtx("medium")] : [() => yJoin("spicy"), () => yHole("spicy"), () => yCtx("spicy"), () => nCtx("spicy")])();
