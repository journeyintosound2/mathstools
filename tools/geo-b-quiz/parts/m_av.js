/* =====================================================================
   AREAS AND VOLUMES OF SIMILAR FIGURES (scope av) — the Areas and
   volumes tab of Same Shape, Any Size (ENG.ss, tab 6): a square or a
   cube enlarged and filled with copies of itself; lengths × k, areas ×
   k², volumes × k³; and backwards with a square root or a cube root.
   ===================================================================== */
const SV = ENG.ss;
const { derive:sDerive, RAT:sRAT } = SV;
const avSet = q => ({ tab:6, t6q:q.kind === "areaF" || q.kind === "areaB" ? "area" : "vol", pred:false, mis:false, ang:true, pic:true, t1k:"whole", t2sh:"mix", t2k:"whole", rays:true,
  t3sh:"tri", t3clue:"mix", t4fig:"tri", t4ctx:"mix", t4k:"mix", t4unk:"mix", t5q:"mix", t5plan:"mix" });
const avModel = (q, stop, o) => modelOf("ss", q, sDerive(q), avSet(q), stop, q.kind === "areaF" || q.kind === "areaB" ? "sq" : "cube", "Areas and volumes", Object.assign({ same:false, key:"av:" + JSON.stringify(q) }, o || {}));
const kW = k => k.d === 1 ? String(k.n) : FRH(k.n, k.d);
const kT = k => k.d === 1 ? String(k.n) : `${k.n}/${k.d}`;
const KAV = { sweet:[sRAT(2), sRAT(3)], mild:[sRAT(2), sRAT(3), sRAT(4), sRAT(5)], medium:[sRAT(3, 2), sRAT(5, 2), sRAT(1, 2), sRAT(4), sRAT(10)], spicy:[sRAT(3, 2), sRAT(2, 3), sRAT(5, 2), sRAT(1, 3), sRAT(10)] };
const sq = v => v * v, cu = v => v * v * v;
/* ---------- lengths × k: areas × ?, volumes × ? ---------- */
function vKK(level, kind0){
  const kind = kind0 || (level === "sweet" ? "area" : pick(["area", "vol"])), k = pick(KAV[level === "spicy" ? "medium" : level]);
  const area = kind === "area", ans = area ? sq(k.v) : cu(k.v);
  const q = area ? { tab:6, kind:"areaF", k, A1:6 * k.d * k.d, A2:6 * k.d * k.d * sq(k.v), ctx:"tri", mia:false } : { tab:6, kind:"volF", k, V1:4 * cu(k.d), V2:4 * cu(k.d) * cu(k.v), ctx:"box" };
  const what = area ? `a shape` : `a solid`;
  return ONE(Object.assign(avModel(q, area ? "sq" : "cube", { hideNums:[vsN(ans)] }), { cat:"av-kk", frac:true, kf:{ n:area ? k.n * k.n : cu(k.n), d:area ? k.d * k.d : cu(k.d) },
    q:`Every length of ${what} is multiplied by ${kW(k)}. Its ${area ? "area" : "volume"} is multiplied by…`, pre:"×", ans, dp:null,
    slips:[{ x:k.v, msg:`That's what the lengths are multiplied by. ${area ? "An area has two lengths (length × width), so it is × k twice: k²." : "A volume has three lengths, so it is × k three times: k³."}` },
      { x:area ? 2 * k.v : 3 * k.v, msg:`That's ${area ? "2" : "3"} × k. ${area ? "Areas are × k², k times k" : "Volumes are × k³, k times k times k"}.` }].concat(area ? [] : [{ x:sq(k.v), msg:"That's k²: the AREAS are × k². A volume has a third length, so it is × k³." }]),
    why:() => `Lengths × ${kT(k)}, so ${area ? `areas × ${kT(k)}² = ${vsN(ans)}` : `volumes × ${kT(k)}³ = ${vsN(ans)}`}.` + (k.d === 1 && k.n <= 3 ? (area ? ` A square with sides × ${k.n} holds ${k.n} rows of ${k.n}: ${k.n * k.n} small squares.` : ` A cube with edges × ${k.n} holds ${k.n} layers of ${k.n} rows of ${k.n}: ${cu(k.n)} small cubes.`) : "") }));
}
/* ---------- an area or a volume of the enlargement ---------- */
const AREA_CTX = [["photo", "A photo", "cm²"], ["tri", "A triangle", "cm²"], ["garden", "A garden bed on a plan", "cm²"], ["flag", "A flag", "cm²"]];
function vArea(level){
  for(let t = 0; t < 60; t++){
    const k = pick(KAV[level === "spicy" ? "medium" : level]), A1 = rnd(2, 12) * k.d * k.d, A2 = A1 * sq(k.v);
    if(!Number.isInteger(Math.round(A2 * 100) / 100 * 1) && level === "sweet") continue;
    if(Math.abs(A2 * 10 - Math.round(A2 * 10)) > 1e-9) continue;
    const c = pick(AREA_CTX), q = { tab:6, kind:"areaF", k, A1, A2, ctx:c[0], mia:false };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(A2)] }), { cat:"av-area", unit:c[2], post:c[2], pre:"Area =", ans:A2, dp:null,
      q:`${c[1]} has an area of ${vsN(A1)} ${c[2]}. It is ${k.v > 1 ? "enlarged" : "reduced"} with a scale factor of ${kW(k)}. What is the area of the ${k.v > 1 ? "enlargement" : "reduction"}?`,
      slips:[{ x:A1 * k.v, msg:`That multiplies the area by k. The lengths are × ${kT(k)}, so the area is × ${kT(k)}² = ${vsN(sq(k.v))}.` }, { x:A1 * 2 * k.v, msg:"That's × 2k. The area is × k², k times k." }],
      why:() => `Lengths × ${kT(k)}, so the area is × ${kT(k)}² = ${vsN(sq(k.v))}: ${vsN(A1)} × ${vsN(sq(k.v))} = ${vsN(A2)} ${c[2]}.` }));
  }
  return null;
}
/* what holds or fills a volume, with sizes that make sense: the volume must share exactly into d³ parts (k = n/d) */
const VOL_CTX = [["box", "A box", "cm³", [24, 30, 40, 48, 64, 80, 96, 120, 160, 200, 240]], ["cup", "A cup", "mL", [150, 200, 240, 250, 300]],
  ["tank", "A fish tank", "L", [12, 15, 16, 20, 24, 30, 40]], ["block", "A wooden block", "cm³", [8, 12, 16, 24, 32, 40, 48, 64]]];
function vVol(level){
  for(let t = 0; t < 60; t++){
    const k = pick(level === "sweet" ? [sRAT(2), sRAT(3)] : level === "mild" ? [sRAT(2), sRAT(3), sRAT(4)] : [sRAT(3, 2), sRAT(2), sRAT(1, 2), sRAT(5, 2)]);
    const c = pick(VOL_CTX), V1 = pick(c[3].filter(v => v % cu(k.d) === 0)), V2 = V1 * cu(k.v);
    if(V1 == null || Math.abs(V2 * 10 - Math.round(V2 * 10)) > 1e-9) continue;
    const verb = c[2] === "cm³" ? "has a volume of" : "holds", q = { tab:6, kind:"volF", k, V1, V2, ctx:"box" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(V2)] }), { cat:"av-vol", unit:c[2], post:c[2], pre:c[2] === "cm³" ? "Volume =" : "It holds", ans:V2, dp:null,
      q:`${c[1]} ${verb} ${vsN(V1)} ${c[2]}. A similar ${c[1].replace(/^An? /, "").toLowerCase()} has every length ${kW(k)} times as long. ${c[2] === "cm³" ? "What is its volume?" : "How much does it hold?"}`,
      slips:[{ x:V1 * k.v, msg:`That's × k. A volume has three lengths: × ${kT(k)}³ = ${vsN(cu(k.v))}.` }, { x:V1 * sq(k.v), msg:`That's × k², which is for areas. A volume is × k³ = ${vsN(cu(k.v))}.` }],
      why:() => `Lengths × ${kT(k)}, so the volume is × ${kT(k)}³ = ${vsN(cu(k.v))}: ${vsN(V1)} × ${vsN(cu(k.v))} = ${vsN(V2)} ${c[2]}.` }));
  }
  return null;
}
/* ---------- the ratios a : b, a² : b², a³ : b³ ---------- */
function vRatio(level){
  for(let t = 0; t < 40; t++){
    const a = rnd(1, 4), b = rnd(2, 6); if(a >= b || gcdN(a, b) !== 1) continue;
    const kind = level === "sweet" ? "LA" : level === "mild" ? pick(["LA", "LV"]) : level === "medium" ? pick(["LV", "AL", "LA"]) : pick(["VA", "AV", "VL"]);
    const R = { L:[a, b], A:[a * a, b * b], V:[cu(a), cu(b)] }, W = { L:"lengths", A:"surface areas", V:"volumes" };
    const from = kind[0], to = kind[1], g = R[from], ans = R[to];
    if(to === "V" && ans[1] > 343) continue;
    const ctx = pick(["two similar jugs", "two similar statues", "two similar boxes", "two similar cones"]);
    const fw = W[from], tw = W[to];
    return MULTI({ cat:"av-ratio", line:`<span class="eqx">${cap(tw)}:</span> @F0@ <span class="ratC">:</span> @F1@`, ans:ans, labs:["", ""], int:true,
      q:`The ${fw} of ${ctx} are in the ratio ${g[0]} : ${g[1]}. What is the ratio of their ${tw}?`,
      slips:[[{ x:g[0], msg:`That's the ratio of the ${fw}. Change it to ${tw} first.` }], [{ x:g[1], msg:`That's the ratio of the ${fw}.` }]],
      why:() => `Lengths ${a} : ${b}, areas ${a}² : ${b}² = ${a * a} : ${b * b}, volumes ${a}³ : ${b}³ = ${cu(a)} : ${cu(b)}. ` + (from === "L" ? "" : `From the ${fw} back to the lengths: ${from === "A" ? "the square root" : "the cube root"} of each, ${a} : ${b}.`) });
  }
  return null;
}
/* ---------- backwards: k from two areas or two volumes, then a length ---------- */
function vBackA(level){
  for(let t = 0; t < 80; t++){
    const a = rnd(1, 4), b = rnd(2, 7); if(a >= b || gcdN(a, b) !== 1 || (level === "mild" && a !== 1)) continue;
    const m = rnd(1, 4), s1 = a * pick([1, 2, 3]), A1 = a * a * m, A2 = b * b * m, s2 = s1 * b / a;
    if(Math.abs(s2 * 10 - Math.round(s2 * 10)) > 1e-9 || s2 === A1 || s2 === A2) continue;
    const c = pick([["triangles", "cm", "cm²"], ["lawns", "m", "m²"], ["shade sails", "m", "m²"]]);
    const q = { tab:6, kind:"areaB", a, b, A1, A2, s1, s2, k:sRAT(b, a), ctx:"tri" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(s2)] }), { cat:"av-back-area", unit:c[1], post:c[1], pre:"Side =", ans:s2, dp:null,
      q:`Two similar ${c[0]} have areas of ${vsN(A1)} ${c[2]} and ${vsN(A2)} ${c[2]}. A side of the smaller one is ${vsN(s1)} ${c[1]}. How long is the matching side of the larger one?`,
      slips:[{ x:s1 * A2 / A1, msg:`That uses the area ratio as the scale factor. The areas are × k², so k is the square root: √(${vsN(A2)} ÷ ${vsN(A1)}) = ${b}/${a}.` }, { x:s1 + Math.sqrt(A2) - Math.sqrt(A1), msg:"Similar figures multiply: find k, then multiply." }],
      why:() => `k² = ${vsN(A2)} ÷ ${vsN(A1)} = ${b * b}/${a * a}, so k = √(${b * b}/${a * a}) = ${b}/${a}. The side: ${vsN(s1)} × ${b}/${a} = ${vsN(s2)} ${c[1]}.` }));
  }
  return null;
}
function vBackV(level){
  for(let t = 0; t < 80; t++){
    const a = rnd(1, 3), b = rnd(2, 5); if(a >= b || gcdN(a, b) !== 1 || (level !== "spicy" && a !== 1)) continue;
    const m = rnd(1, 3), V1 = cu(a) * m, V2 = cu(b) * m, h1 = a * pick([2, 3, 4, 5]), h2 = h1 * b / a;
    if(V2 > 2000 || Math.abs(h2 * 10 - Math.round(h2 * 10)) > 1e-9 || h2 === V1) continue;
    const c = pick([["jars", "cm³", "tall"], ["statues", "cm³", "tall"], ["boxes", "cm³", "high"]]);
    const q = { tab:6, kind:"volB", a, b, V1, V2, h1, h2, k:sRAT(b, a), ctx:"jar" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(h2)] }), { cat:"av-back-vol", unit:"cm", post:"cm", pre:"Height =", ans:h2, dp:null,
      q:`Two similar ${c[0]} have volumes of ${vsN(V1)} ${c[1]} and ${vsN(V2)} ${c[1]}. The smaller one is ${vsN(h1)} cm ${c[2]}. How ${c[2]} is the larger one?`,
      slips:[{ x:h1 * V2 / V1, msg:`That uses the volume ratio as the scale factor. The volumes are × k³, so k is the cube root of ${vsN(V2)} ÷ ${vsN(V1)}.` }, { x:h1 * Math.sqrt(V2 / V1), msg:"That's a square root. Volumes are × k³: take the CUBE root (∛) to find k." }],
      why:() => `k³ = ${vsN(V2)} ÷ ${vsN(V1)} = ${cu(b)}/${cu(a)}, so k = ∛(${cu(b)}/${cu(a)}) = ${b}/${a}. The height: ${vsN(h1)} × ${b}/${a} = ${vsN(h2)} cm.` }));
  }
  return null;
}
/* ---------- in context: paint (an area), capacity and mass (a volume), pizza ---------- */
function vCtx(level){
  const kind = pick(LVN[level] <= 1 ? ["paint", "jug", "pizza"] : ["paint", "jug", "mass", "pizza", "model"]);
  if(kind === "paint"){
    const k = pick([2, 3, 4]), p = pick([150, 200, 250, 300, 400]), ans = p * k * k;
    return ONE({ cat:"av-ctx", unit:"mL", post:"mL", pre:"Paint =", ans, dp:null,
      q:`A small garden shed needs ${p} mL of paint. A similar shed has every length ${k} times as long. How much paint does it need?`,
      slips:[{ x:p * k, msg:`Paint covers the surface: an area. The lengths are × ${k}, so the area is × ${k}² = ${k * k}.` }, { x:p * k ** 3, msg:`That's × k³, for a volume. Paint covers an area: × k².` }],
      why:() => `Paint covers the surface, which is an area: × ${k}² = ${k * k}. ${p} × ${k * k} = ${ans} mL.` });
  }
  if(kind === "jug"){
    const k = pick([2, 3]), v = pick([125, 150, 200, 250]), ans = v * k ** 3;
    return ONE({ cat:"av-ctx", unit:"mL", post:"mL", pre:"It holds", ans, dp:null,
      q:`A small jug holds ${v} mL. A similar jug is ${k === 2 ? "twice" : "three times"} as tall. How much does it hold?`,
      slips:[{ x:v * k, msg:`What it holds is a volume: × ${k}³ = ${k ** 3}, not × ${k}.` }, { x:v * k * k, msg:`That's × k², for an area. What it holds is a volume: × k³.` }],
      why:() => `What a jug holds (its capacity) is a volume: × ${k}³ = ${k ** 3}. ${v} × ${k ** 3} = ${ans} mL.` });
  }
  if(kind === "mass"){
    const k = pick([2, 3]), m = pick([1.5, 2, 2.5, 3]), ans = m * k ** 3;
    return ONE({ cat:"av-ctx", unit:"kg", post:"kg", pre:"Mass =", ans, dp:null,
      q:`A solid bronze statue 20 cm tall has a mass of ${vsN(m)} kg. A similar statue of the same bronze is ${20 * k} cm tall. What is its mass?`,
      slips:[{ x:m * k, msg:`The mass depends on the volume (the amount of bronze): × ${k}³, not × ${k}.` }, { x:m * k * k, msg:"That's × k², for a surface. The bronze fills a volume: × k³." }],
      why:() => `k = ${20 * k} ÷ 20 = ${k}. The same material, so the mass goes with the volume: × ${k}³ = ${k ** 3}. ${vsN(m)} × ${k ** 3} = ${vsN(ans)} kg.` });
  }
  if(kind === "model"){
    const n = pick([10, 20, 25, 50]), area = pick([12, 15, 20, 30]), ans = area * n * n / 10000;
    return ONE({ cat:"av-ctx", unit:"m²", post:"m²", pre:"Real deck =", ans, dp:null,
      q:`A model of a house is built to a scale of 1 : ${n}. The model's deck has an area of ${area} cm². What is the area of the real deck, in m²? (1 m² = 10 000 cm²)`,
      slips:[{ x:area * n / 10000, msg:`That's × ${n}. Lengths are × ${n}, so areas are × ${n}² = ${n * n}.` }, { x:area * n * n, msg:"That's in cm²: divide by 10 000 for m²." }],
      why:() => `Lengths × ${n}, so areas × ${n}² = ${n * n}: ${area} × ${n * n} = ${area * n * n} cm² = ${vsN(ans)} m².` });
  }
  const d1 = pick([20, 24, 30]), d2 = d1 === 20 ? 30 : d1 === 24 ? 36 : 45, ans = sq(d2 / d1);
  return ONE({ cat:"av-ctx", pre:"×", ans, dp:null, frac:true, kf:{ n:d2 * d2 / gcdN(d1 * d1, d2 * d2), d:d1 * d1 / gcdN(d1 * d1, d2 * d2) }, round2:true,
    q:`Two round pizzas are the same thickness. One is ${d1} cm across and the other ${d2} cm. How many times as much pizza is in the bigger one?`,
    slips:[{ x:d2 / d1, msg:`That's how many times as wide. The amount of pizza goes with the area: × k².` }],
    why:() => `k = ${d2} ÷ ${d1} = ${vsN(d2 / d1)}. The amount of pizza goes with the area: × ${vsN(d2 / d1)}² = ${vsN(ans)}.` });
}
/* ---------- which is true? and spot the mistake ---------- */
function vWhich(level){
  const k = pick(level === "sweet" ? [2, 3] : [2, 3, 4, 5]), sh = pick(["cube", "box", "cone"]);
  return MC({ cat:"av-which", q:`Every length of a ${sh} is multiplied by ${k}. Which is true?`,
    opts:[`Its surface area is × ${k * k} and its volume is × ${k ** 3}`, `Its surface area is × ${k} and its volume is × ${k}`, `Its surface area is × ${2 * k} and its volume is × ${3 * k}`, `Its surface area is × ${k ** 3} and its volume is × ${k * k}`], two:true,
    why:() => `Surface area is an area: × ${k}² = ${k * k}. Volume: × ${k}³ = ${k ** 3}. The volume grows much faster than the surface.` });
}
function vMis(level){
  const who = pick(NAMESP), kind = pick(["area", "vol", "back"]);
  if(kind === "area"){ const k = pick([2, 3]), A = pick([8, 10, 12, 15]);
    return MC({ cat:"av-mis", q:`A rectangle has an area of ${A} cm². ${who} enlarges it with a scale factor of ${k} and says the new area is ${A * k} cm². What went wrong?`,
      opts:[`The area is × ${k}² = ${k * k}, not × ${k}: it is ${A * k * k} cm²`, "Nothing: × k is right", `The area is × ${2 * k}`, "Areas don't change in an enlargement"], two:true,
      why:() => `Both the length and the width are × ${k}, so the area is × ${k} × ${k} = ${k * k}: ${A} × ${k * k} = ${A * k * k} cm².` }); }
  if(kind === "vol"){ const k = pick([2, 3]), V = pick([50, 60, 80, 100]);
    return MC({ cat:"av-mis", q:`A box holds ${V} cm³. ${who} says a similar box with every edge ${k} times as long holds ${V * k * k} cm³. What went wrong?`,
      opts:[`That's × k² (for areas): a volume is × ${k}³ = ${k ** 3}, so ${V * k ** 3} cm³`, "Nothing: × k² is right for a box", `It should be × ${k}, so ${V * k} cm³`, "You can't tell without the box's height"], two:true,
      why:() => `Length, width and height are all × ${k}: the volume is × ${k}³ = ${k ** 3}. ${V} × ${k ** 3} = ${V * k ** 3} cm³.` }); }
  const a = 2, b = 3, A1 = 8, A2 = 18;
  return MC({ cat:"av-mis", q:`Two similar triangles have areas of ${A1} cm² and ${A2} cm². ${who} says the scale factor is ${A2} ÷ ${A1} = ${vsN(A2 / A1)}. What went wrong?`,
    opts:[`${vsN(A2 / A1)} is k², the area scale factor: k = √${vsN(A2 / A1)} = ${vsN(b / a)}`, "Nothing: that's the scale factor", `It should be ${A2} − ${A1} = ${A2 - A1}`, `k = ${vsN(A2 / A1)}² = ${vsN(sq(A2 / A1))}`], two:true,
    why:() => `Areas are × k², so ${A2} ÷ ${A1} = ${vsN(A2 / A1)} is k². The scale factor for lengths is its square root: √${vsN(A2 / A1)} = ${vsN(b / a)}.` });
}
