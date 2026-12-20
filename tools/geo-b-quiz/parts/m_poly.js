/* =====================================================================
   ANGLES IN POLYGONS (scope poly) — All the Way Round (ENG.awr): cut it
   into triangles (tab 1), walk all the way round (tab 2), regular
   polygons (tab 3), and reason it out (tab 4): a chain of angles, each
   with its reason from the tool's bank of NSW reasons.
   The model: the triangle cut at Sweet, the walker from Mild, on request
   at Medium, none at Spicy. A chain asks for an angle AND a reason at
   every step, at every level.
   ===================================================================== */
const AW = ENG.awr;
const { derive:aDerive, polyGen:aGen, angSum:aSum, polyName:aName, aPoly:aAn, RS:A_RS, CONF:A_CONF, reasonText:aWhy, LET:A_LET,
  canNo:aCanNo, REG_FWD:A_FWD, REG_BACK:A_BACK, makeFam:aFam } = AW;
const awSet = (tab, o) => Object.assign({ tab, t1n:"mix", t1other:false, t2n:"mix", t3k:"mix", t4fam:"mix", t4why:false, pred:false }, o || {});
const A_VIEW = { 1:"Cut it into triangles", 2:"Walk all the way round", 3:"A regular polygon", 4:"Reason it out" };
/* the tool's board at one step, drawn small; the walker and its dial are left off a picture */
const aPic = (q, step, o) => ePic("awr", q, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), step, Object.assign({ W:460, H:250, u:13, skip:s => s.k === "walker" || s.k === "dial" }, o || {}));
const aModel = (q, R, stop, start, o) => modelOf("awr", q, R, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), stop, start, A_VIEW[q.tab], o);
const NMP = n => n <= 12 && n !== 11 ? aName(n) : `${n}-sided polygon`;
const anP = n => (/^[aeiou]/.test(NMP(n)) || n === 11 || n === 18 ? "an " : "a ") + NMP(n);
const sumWhy = n => `A polygon with ${n} sides cuts into ${n} − 2 = ${n - 2} triangles from one corner, and the angles of each triangle add to 180°: (${n} − 2) × 180° = ${aSum(n)}°.`;
function polyQ(tab, n, o){
  for(let t = 0; t < 30; t++){ const poly = aGen(n, o); if(poly) return { tab, n, poly }; }
  return null;
}
/* ---------- cut it into triangles ---------- */
function pTri(level){
  const n = level === "sweet" ? pick([4, 5, 6, 6, 7]) : pick([6, 7, 8, 9, 10]);
  const q = polyQ(1, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  const it = MULTI(Object.assign(aModel(q, R, "tri", "cut", { maskV:["S"] }), { cat:"ap-tri", ans:[n - 2, S0], int:true,
    q:`Here is ${anP(n)}. Diagonals from corner A cut it into triangles. How many triangles are there, and what do the angles of the ${NMP(n)} add to?`,
    pic:aPic(q, "cut", { hide:{ maskV:["S"] } }),
    labs:["Number of triangles =", "Angle sum ="], units:["", "°"],
    slips:[[{ x:n, msg:`Count the triangles again: from one corner there are ${n - 3} diagonals, making ${n - 2} triangles.` }, { x:n - 3, msg:`That's the number of diagonals from A. They make one more triangle than that.` }],
      [{ x:n * 180, msg:`That's ${n} × 180°: there are ${n - 2} triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: there are ${n - 2} triangles.` }, { x:360, msg:"That's a quadrilateral's angle sum." }]],
    why:() => sumWhy(n) }));
  return it;
}
function pSum(level){
  const big = level === "spicy" || (level === "medium" && Math.random() < .6) || (level === "mild" && Math.random() < .45);
  const n = level === "sweet" ? pick([5, 6, 7, 8]) : big ? pick([13, 14, 15, 16, 18, 20, 24, 30]) : pick([7, 8, 9, 10, 12]);
  const S0 = aSum(n), slips = [{ x:n * 180, msg:`That's ${n} × 180°. From one corner the ${NMP(n)} cuts into ${n} − 2 triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: it cuts into ${n} − 2 triangles.` },
    { x:360, msg:"360° is what the EXTERIOR angles add to (or a quadrilateral's angles)." }, { x:(n - 2) * 90, msg:"Each triangle's angles add to 180°, not 90°." }];
  const words = n <= 12 && n !== 11 ? `${anP(n)} (${n} sides)` : `a polygon with ${n} sides`;
  let mdl = {};
  if(n <= 12){ const q = polyQ(1, n); if(q){ const R = aDerive(q); mdl = aModel(q, R, "tri", "cut", { maskV:["S"] }); } }
  return ONE(Object.assign(mdl, { cat:"ap-sum", q:`What do the interior angles of ${words} add to?`, pre:"Angle sum =", post:"°", ans:S0, dp:null, int:true, slips, why:() => sumWhy(n) }));
}
/* a missing interior angle: every angle but one given (Spicy: two of them in terms of x) */
function pMiss(level){
  const n = level === "sweet" ? pick([4, 5, 5]) : level === "mild" ? pick([5, 6]) : level === "medium" ? pick([6, 7, 8]) : pick([5, 6, 7]);
  const q = polyQ(1, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), A = R.ang, S0 = R.S;
  const j = rnd(1, n - 1);
  if(level === "spicy"){
    const ks = A.map((v, k) => k).filter(k => k !== j && A[k] - A[j] >= 6 && A[k] - A[j] <= 60);
    if(!ks.length) return null;
    const k = pick(ks), d = A[k] - A[j], others = A.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["a" + j]:"x", ["a" + k]:`x + ${d}°` } };
    return ONE(Object.assign({ cat:"ap-miss", R, pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
      slips:[{ x:S0 - os - d, msg:"That's 2x. Halve it to find x." }, { x:(S0 - os) / 2, msg:`Take the ${d}° away before halving: 2x + ${d}° = ${S0 - os}°.` }, { x:(n * 180 - os - d) / 2, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }],
      why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. So x + (x + ${d}°) + ${others.join("° + ")}° = ${S0}°: 2x + ${d + os}° = ${S0}°, 2x = ${S0 - d - os}°, x = ${A[j]}°.` }));
  }
  const others = A.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["a" + j]:"x" } };
  return ONE(Object.assign(aModel(q, R, "sum", "angles", { mask }), { cat:"ap-miss", pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
    slips:[{ x:n * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°, not ${n} × 180°.` }, { x:(n - 1) * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }, { x:360 - os, msg:`360° is a quadrilateral's angle sum; ${anP(n)}'s is ${S0}°.` }, { x:180 - A[j], msg:"That's the exterior angle at that corner." }],
    why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. x = ${S0}° − (${others.join("° + ")}°) = ${S0}° − ${os}° = ${A[j]}°.` }));
}
/* ---------- exterior angles ---------- */
function pExt360(level){
  const n = pick([5, 6, 7, 8]), q = polyQ(2, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  return MC(Object.assign(aModel(q, R, "def", "def"), { cat:"ap-ext360", q:`What do the exterior angles of ${anP(n)} add to (one at each corner)?`,
    opts:["360°, for any convex polygon", `${S0}°, the same as the interior angles`, `${n * 180}°`, "It depends on the shape"], two:true,
    why:() => `Walk all the way round: at each corner you turn through the exterior angle, and back at the start you have turned once, all the way round: 360°. Every convex polygon's exterior angles add to 360°.` }));
}
function pExtMiss(level){
  const n = level === "mild" ? pick([4, 5, 5, 6]) : pick([5, 6, 7]), q = polyQ(2, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), E = R.ext, j = rnd(0, n - 1);
  if(level === "spicy"){
    const ks = E.map((v, k) => k).filter(k => k !== j && E[k] - E[j] >= 5 && E[k] - E[j] <= 40);
    if(!ks.length) return null;
    const k = pick(ks), d = E[k] - E[j], others = E.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["e" + j]:"x", ["e" + k]:`x + ${d}°` } };
    return ONE({ cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }), q:`The exterior angles of ${anP(n)} are marked. Find x.`, pre:`${XV} =`, post:"°", ans:E[j], int:true,
      slips:[{ x:360 - os - d, msg:"That's 2x. Halve it." }, { x:(360 - os) / 2, msg:`Take the ${d}° away before halving.` }, { x:(aSum(n) - os - d) / 2, msg:"The EXTERIOR angles add to 360°, not the angle sum." }],
      why:() => `The exterior angles add to 360°: 2x + ${d + os}° = 360°, 2x = ${360 - d - os}°, x = ${E[j]}°.` });
  }
  const others = E.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["e" + j]:"a" } };
  const two = level !== "mild" && Math.random() < .55;
  const o = Object.assign(aModel(q, R, "add", "walk", { mask }), { cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }),
    q:`The exterior angles of ${anP(n)} are marked. Find ${two ? `a, and the interior angle at the same corner` : "a"}.`,
    why:() => `The exterior angles of a convex polygon add to 360°: a = 360° − (${others.join("° + ")}°) = 360° − ${os}° = ${E[j]}°.` + (two ? ` The interior angle and the exterior angle make a straight line: 180° − ${E[j]}° = ${180 - E[j]}°.` : "") });
  const sl = [{ x:aSum(n) - os, msg:`That uses the interior angle sum. The EXTERIOR angles add to 360°.` }, { x:180 - E[j], msg:"That's the interior angle. The exterior angle is the turn." }];
  if(!two) return ONE(Object.assign(o, { pre:`${LT("a", "cUnk")} =`, post:"°", ans:E[j], int:true, slips:sl }));
  return MULTI(Object.assign(o, { ans:[E[j], 180 - E[j]], int:true, labs:[`${LT("a", "cUnk")} =`, "Interior angle ="], units:["°", "°"], slips:[sl, [{ x:E[j], msg:"That's the exterior angle again." }]] }));
}
/* ---------- regular polygons ---------- */
const REGN = { mild:[5, 6, 8, 9, 10, 12], medium:[9, 10, 12, 15, 18, 20], spicy:[15, 18, 20, 24, 30, 36] };
function pRegE(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return MULTI(Object.assign(aModel(q, R, "walk", "walk", { maskV:["e", "int"], hideNums:[vsN(e), vsN(i)] }), { cat:"ap-rege",
    q:`A regular ${NMP(n)} has ${n} equal sides and ${n} equal angles. Find each exterior angle and each interior angle.`,
    ans:[e, i], labs:["Each exterior angle =", "Each interior angle ="], units:["°", "°"], dp:null,
    slips:[[{ x:aSum(n) / n, msg:"That's each INTERIOR angle. Each exterior angle is 360° ÷ the number of sides." }, { x:180 / n, msg:`The exterior angles add to 360°: 360° ÷ ${n}.` }], [{ x:e, msg:"That's the exterior angle." }, { x:360 / n * 2, msg:`Interior + exterior = 180°: 180° − ${vsN(e)}°.` }]],
    why:() => `The ${n} exterior angles are equal and add to 360°: each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. (Check: ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.)` }));
}
function pRegI(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return ONE(Object.assign(aModel(q, R, "ext", "walk", { maskV:["int"], hideNums:[vsN(i)] }), { cat:"ap-regi", q:`What is each interior angle of a regular ${NMP(n)}?`,
    pre:"Each interior angle =", post:"°", ans:i, dp:null,
    slips:[{ x:e, msg:"That's each EXTERIOR angle (360° ÷ n). The interior angle is 180° minus it." }, { x:n * 180 / n, msg:"Use (n − 2) × 180°, then share it between the n angles." }, { x:360 / n, msg:"360° ÷ n is the exterior angle." }],
    why:() => `Each exterior angle is 360° ÷ ${n} = ${vsN(e)}°, so each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. Or: the angles add to (${n} − 2) × 180° = ${aSum(n)}°, and ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.` }));
}
function pSides(level){
  const ext = level === "mild" || (level !== "spicy" && Math.random() < .35);
  const n = pick(level === "mild" ? [5, 6, 8, 9, 10, 12] : level === "medium" ? [8, 9, 10, 12, 15, 18, 20] : [15, 18, 20, 24, 30, 36, 40]);
  const q = { tab:3, kind:"back", given:ext ? "ext" : "int", n }, R = aDerive(q), e = R.e, i = R.int;
  const md = aModel(q, R, ext ? "turns" : "ext", ext ? "turns" : "ext", { maskV:["n", "int"], hideNums:[String(n), vsN(i)] });
  if(level === "spicy" && ext) return MULTI(Object.assign({ cat:"ap-n", q:`Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have, and what is each interior angle?`,
    ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
    slips:[[{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }], [{ x:e, msg:"That's the exterior angle." }]],
    why:() => `The exterior angles add to 360°: ${vsN(360)}° ÷ ${vsN(e)}° = ${n} sides. Each interior angle: 180° − ${vsN(e)}° = ${vsN(i)}°.` }));
  return ONE(Object.assign(level === "spicy" ? {} : md, { cat:"ap-n", pre:"Number of sides =", ans:n, int:true,
    q:ext ? `Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have?` : `Each interior angle of a regular polygon is ${vsN(i)}°. How many sides does it have?`,
    slips:ext ? [{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }] : [{ x:360 / i, msg:`That divides 360° by the INTERIOR angle. First find the exterior angle: 180° − ${vsN(i)}° = ${vsN(e)}°.` }, { x:180 / e, msg:"The exterior angles add to 360°, not 180°." }],
    why:() => (ext ? "" : `Each exterior angle is 180° − ${vsN(i)}° = ${vsN(e)}°. `) + `The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n}, so it has ${n} sides.` }));
}
/* can a regular polygon have this interior angle? */
function pCan(level){
  let int, ok;
  if(Math.random() < .45){ const n = pick(A_BACK.concat([4, 36])); int = 180 - 360 / n; ok = true; }
  else { int = 180 - aCanNo(); ok = false; }
  if(!Number.isInteger(int)) return null;
  const q = { tab:3, kind:"can", int }, R = aDerive(q), e = R.e, nf = 360 / e;
  const nfT = Number.isInteger(nf) ? String(nf) : (Math.abs(nf * 100 - Math.round(nf * 100)) < 1e-9 ? vsN(nf) : "about " + vsN(Math.round(nf * 100) / 100));
  const right = ok ? `Yes: it would have ${R.n} sides` : `No: 360° ÷ ${e}° = ${nfT}, not a whole number of sides`;
  const wr = ok ? [`No: 360° ÷ ${int}° isn't a whole number`, "No: an interior angle must divide 180° exactly", `Yes: it would have ${Math.round(360 / int * 10) / 10} sides`]
    : [`Yes: it would have ${Math.round(nf)} sides`, "Yes: any angle less than 180° works", "No: an interior angle must be a multiple of 10°"];
  return MC(Object.assign(level === "spicy" ? {} : aModel(q, R, "ext", "ext", { maskV:["n"], hideNums:[nfT.replace("about ", ""), String(R.n)] }), { cat:"ap-can",
    q:`Can a regular polygon have interior angles of ${int}°?`, opts:[right].concat(wr), two:true,
    why:() => `Each exterior angle would be 180° − ${int}° = ${e}°, and the exterior angles add to 360°: 360° ÷ ${e}° = ${nfT}. ` + (ok ? `A whole number: a regular ${NMP(R.n)} has interior angles of ${int}°.` : `A polygon can't have part of a side, so no regular polygon has interior angles of ${int}°.`) }));
}
/* interior = k × exterior: how many sides? */
function pMulti(level){
  const k = pick([2, 3, 4, 5, 8]), e = 180 / (k + 1), n = 360 / e, i = k * e;
  return ONE({ cat:"ap-n", q:`In a regular polygon, each interior angle is ${k} times each exterior angle. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:e, msg:"That's the exterior angle: now divide 360° by it." }, { x:i, msg:"That's the interior angle: the number of sides is 360° ÷ the exterior angle." }, { x:360 / (180 / k), msg:`Interior + exterior = 180°: ${k}e + e = 180°, so e = 180° ÷ ${k + 1}.` }],
    why:() => `Call the exterior angle e. Interior + exterior = 180°: ${k}e + e = 180°, so ${k + 1}e = 180° and e = ${vsN(e)}°. The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n} sides.` });
}
/* from the angle sum back to the polygon */
function pBack(level){
  const n = pick(level === "medium" ? [7, 8, 9, 10, 12] : [12, 14, 15, 16, 18, 20]), S0 = aSum(n);
  if(level === "spicy" && Math.random() < .55){
    const i = S0 / n;
    if(Math.abs(i * 100 - Math.round(i * 100)) > 1e-9) return null;
    return MULTI({ cat:"ap-back", q:`The interior angles of a regular polygon add to ${S0}°. How many sides does it have, and what is each interior angle?`,
      ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
      slips:[[{ x:S0 / 180, msg:`${S0}° ÷ 180° is the number of triangles: n − 2. Add 2.` }], [{ x:S0 / (S0 / 180), msg:"Share the angle sum between n angles, not n − 2." }]],
      why:() => `(n − 2) × 180° = ${S0}°: n − 2 = ${S0} ÷ 180 = ${n - 2}, so n = ${n}. Each angle: ${S0}° ÷ ${n} = ${vsN(i)}°.` });
  }
  return ONE({ cat:"ap-back", q:`The interior angles of a polygon add to ${S0}°. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:S0 / 180, msg:`${S0}° ÷ 180° = ${n - 2} is the number of triangles, which is n − 2. Add 2.` }, { x:S0 / 180 + 1, msg:"The number of triangles is n − 2: add 2, not 1." }, { x:S0 / 360, msg:"Each triangle is 180°, so divide by 180°." }],
    why:() => `(n − 2) × 180° = ${S0}°, so n − 2 = ${S0} ÷ 180 = ${n - 2}, and n = ${n}.` });
}
/* ---------- reason it out: an angle and a reason for every step ---------- */
function famQ(fam, level){
  if(fam === "poly"){ const n = pick(level === "sweet" ? [5, 5, 6] : [5, 6, 6, 7]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "ext"){ const n = pick([4, 5, 5, 6]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "reg") return { tab:4, fam, n:pick(level === "mild" ? [5, 6, 9, 10] : [5, 6, 9, 10, 12]) };
  if(fam === "two") return { tab:4, fam, n:pick([5, 6, 8]) };
  return aFam(fam);
}
const CHAINF = { sweet:["poly", "quad"], mild:["poly", "ext", "quad", "reg"], medium:["ext", "reg", "two", "iso", "quad"], spicy:["two", "reg", "iso", "par", "ext"] };
function pChain(level, fam0){
  const fam = fam0 || pick(CHAINF[level]);
  let q = null; for(let t = 0; t < 12 && !q; t++) q = famQ(fam, level);
  if(!q) return null;
  const R = aDerive(q), early = LVN[level] <= 1;
  const rows = R.chain.map(c => ({ name:c.side ? "x" : c.name, unit:c.side ? "cm" : "°", ans:c.val, r:c.r, opts:c.opts.slice(), pre:early && c.pre ? c.pre : "" }));
  const line = c => (c.pre ? c.pre + " " : "") + (c.side ? `x = ${vsN(c.val)} cm` : `${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}°`) + ` (${aWhy(c.r, c.p)}).`;
  const it = CHAIN(Object.assign(aModel(q, R, "given", "given"), { cat:"ap-chain", pic:aPic(q, "given", { W:360, H:230, u:13.5 }),
    q:`${R.words} ${R.ask} Work one step at a time: give each angle${R.chain.some(c => c.side) ? " (or side)" : ""} and the reason for it.`,
    rows, why:() => R.chain.map(line).join(" ") }));
  it.chainR = R;
  return it;
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(NAMESP), kinds = level === "sweet" ? ["nx", "quad"] : level === "mild" ? ["nx", "ext", "regInt", "quad"] : ["nx", "ext", "regInt", "sides", "can"];
  const kind = pick(kinds);
  if(kind === "nx"){ const n = pick([6, 7, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the interior angles of ${anP(n)} add to ${n} × 180° = ${n * 180}°. What went wrong?`,
      opts:[`From one corner it cuts into ${n} − 2 = ${n - 2} triangles, not ${n}: ${aSum(n)}°`, `Nothing: each side makes a triangle`, `It should be ${n} × 360°`, `It should be 360°, like every polygon`], two:true,
      why:() => sumWhy(n) }); }
  if(kind === "quad") return MC({ cat:"ap-mis", q:`${who} says: "A quadrilateral's angles add to 360° only if it is a square or a rectangle." What went wrong?`,
    opts:["Every quadrilateral cuts into 2 triangles: its angles always add to 360°", "Nothing: other quadrilaterals add to less", "Only a square's angles add to 360°", "Quadrilaterals' angles add to 180°"], two:true,
    why:() => "A diagonal cuts any quadrilateral into 2 triangles, so its angles add to 2 × 180° = 360°, whatever its shape." });
  if(kind === "ext"){ const n = pick([5, 6, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the exterior angles of ${anP(n)} add to ${aSum(n)}°, the same as its interior angles. What went wrong?`,
      opts:["The exterior angles of any convex polygon add to 360°", "Nothing: they are the same", `They add to ${n} × 180° = ${n * 180}°`, "Exterior angles add to 180°"], two:true,
      why:() => `Walk all the way round: you turn through every exterior angle and end up facing the way you started, one full turn. They add to 360°. (Interior + exterior at the ${n} corners: ${n * 180}° − 360° = ${aSum(n)}°.)` }); }
  if(kind === "regInt"){ const n = pick([8, 9, 10, 12]), e = 360 / n;
    return MC({ cat:"ap-mis", q:`${who} says each interior angle of a regular ${NMP(n)} is 360° ÷ ${n} = ${vsN(e)}°. What went wrong?`,
      opts:[`360° ÷ ${n} is each EXTERIOR angle: each interior angle is 180° − ${vsN(e)}° = ${vsN(180 - e)}°`, "Nothing: that's right", `It should be 180° ÷ ${n}`, `It should be ${n} × 180° ÷ 360°`], two:true,
      why:() => `The exterior angles add to 360°, so each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: ${vsN(180 - e)}°.` }); }
  if(kind === "sides"){ const n = pick([10, 12, 18, 20]), i = 180 - 360 / n;
    return MC({ cat:"ap-mis", q:`Each interior angle of a regular polygon is ${vsN(i)}°. ${who} works out 360° ÷ ${vsN(i)}° and says it can't be a polygon. What went wrong?`,
      opts:[`Divide 360° by the EXTERIOR angle: 180° − ${vsN(i)}° = ${vsN(360 / n)}°, and 360° ÷ ${vsN(360 / n)}° = ${n} sides`, "Nothing: no polygon has that angle", `Divide 180° by ${vsN(i)}°`, `Divide ${vsN(i)}° by 360°`], two:true,
      why:() => `The exterior angles add to 360°. Each exterior angle is 180° − ${vsN(i)}° = ${vsN(360 / n)}°, so there are 360° ÷ ${vsN(360 / n)}° = ${n} sides.` }); }
  const e = aCanNo(), int = 180 - e, nf = 360 / e;
  return MC({ cat:"ap-mis", q:`${who} says there is a regular polygon with interior angles of ${int}°: "360° ÷ ${e}° ≈ ${vsN(Math.round(nf * 10) / 10)}, so about ${Math.round(nf)} sides." What went wrong?`,
    opts:["The number of sides must be a whole number, so there's no such polygon", "Nothing: round it to the nearest whole number", "Divide 180° by the exterior angle instead", "It should be 360° ÷ the interior angle"], two:true,
    why:() => `${Math.round(nf)} sides would need exterior angles of exactly 360° ÷ ${Math.round(nf)} = ${vsN(360 / Math.round(nf))}°, not ${e}°. A polygon can't have part of a side: there is no regular polygon with interior angles of ${int}°.` });
}
