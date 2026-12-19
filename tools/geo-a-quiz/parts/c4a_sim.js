
/* ---------- the tool's settings for the model: no class votes or tempting mistakes unless asked ---------- */
const ssSet = (tab, o) => Object.assign({ tab, t1k:"whole", pic:true, t2sh:"mix", t2k:"whole", rays:true, t3sh:"tri", t3clue:"mix", t4fig:"tri", t4ctx:"mix", t4k:"mix", t4unk:"mix",
  t5q:"mix", t5plan:"mix", t6q:"area", pred:false, mis:false, ang:true }, o || {});
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
/* a multiplier as written: exact if it ends (2, 1.5), else ≈ to 2 decimal places */
const mulW = (a, b) => { const n0 = Math.round(b * 100), d0 = Math.round(a * 100), g = gcd(n0, d0), n = n0 / g, d = d0 / g;
  return d === 1 ? String(n) : termin(d) ? vs(n / d) : FRH(n, d); };

/* =====================================================================
   SIMILAR FIGURES (scope sim) — tab 1 (same shape?), tab 2 (enlarge it)
   and tab 3 (match the corners) of the teaching tool
   ===================================================================== */
/* ---------- tab 1: a photo and three copies ---------- */
function gen1(level){
  for(let t = 0; t < 60; t++){
    const q = makeQ1({ t1k:level === "sweet" ? "whole" : "dec" });
    if(level === "sweet" && q.k !== 2 && q.k !== 3) continue;
    return { q, R:derive(q) };
  }
  const q = DEFQ[1](); return { q, R:derive(q) };
}
const pic1 = (q, pic) => ePic(q, ssSet(1, { pic }), "copies", { W:470, H:230, u:13, aria:"A photo and three copies of it, with their sizes" });
const model1 = (g, pic, o) => Object.assign({ mq:g.q, R:g.R, set:ssSet(1, { pic }), stop:"copies", start:"copies", same:true, view:"Same shape?", key:"p1:" + g.q.w + "," + g.q.h + "," + g.q.k }, o || {});
const dimsOf = c => `${vs(c.W)} cm by ${vs(c.H)} cm`;
const copyWhy = (R, c) => {
  const kw = mulW(R.w, c.W), kh = mulW(R.h, c.H);
  if(c.kind === "mul") return `Copy ${c.L} is ${dimsOf(c)}: width × ${kw} and height × ${kh}. The same scale factor both ways keeps the shape.`;
  if(c.kind === "add") return `Copy ${c.L} added ${vs(R.n)} cm to both sides: width × ${kw} but height × ${kh}. Adding changes the shape.`;
  return `Copy ${c.L} was stretched one way only: width × ${kw}, height × ${kh}.`;
};
/* which copy is the same shape (Sweet: the pictures show it; Mild: the numbers only) */
function sPick(level){
  const g = gen1(level), R = g.R, pic = level === "sweet";
  const opts = R.copies.map(c => `Copy ${c.L}`), right = R.right;
  return MC(Object.assign(model1(g, pic), { cat:"sf-same", q:`A photo is ${vs(R.w)} cm wide and ${vs(R.h)} cm tall. Which copy is the <b>same shape</b> as the photo?`,
    pic:pic1(g.q, pic), opts, right, keep:true, row:true, whys:R.copies.map(c => copyWhy(R, c)),
    why:() => copyWhy(R, R.copies[R.right]) + (pic ? " Look at the sun: it is still round." : "") }));
}
/* the two multipliers for one copy */
function sMult(level){
  const g = gen1(level), R = g.R;
  const i = level === "sweet" ? R.right : rnd(0, 2), c = R.copies[i];
  const kw = c.W / R.w, kh = c.H / R.h;
  const f = (a, b) => { const gg = gcd(Math.round(b * 10), Math.round(a * 10)); return { n:Math.round(b * 10) / gg, d:Math.round(a * 10) / gg }; };
  return MULTI(Object.assign(model1(g, level === "sweet"), { cat:"sf-mult",
    q:`The photo is ${vs(R.w)} cm by ${vs(R.h)} cm. Copy ${c.L} is ${dimsOf(c)}. How many times as wide is copy ${c.L}, and how many times as tall?`,
    pic:pic1(g.q, level === "sweet"), ans:[kw, kh], labs:["width ×", "height ×"], frac:true, round2:true, kf:[f(R.w, c.W), f(R.h, c.H)], noSwap:false,
    slips:[[{ x:c.W - R.w, msg:`That's how much wider it is (${vs(c.W)} − ${vs(R.w)}). How many TIMES as wide: ${vs(c.W)} ÷ ${vs(R.w)}.` }], [{ x:c.H - R.h, msg:`That's how much taller it is. How many TIMES as tall: ${vs(c.H)} ÷ ${vs(R.h)}.` }]],
    why:() => `Width: ${vs(c.W)} ÷ ${vs(R.w)} = ${mulW(R.w, c.W)}. Height: ${vs(c.H)} ÷ ${vs(R.h)} = ${mulW(R.h, c.H)}. ` + (c.kind === "mul" ? "The same both ways, so copy " + c.L + " is similar to the photo." : "Not the same, so copy " + c.L + " is not similar to the photo.") }));
}
/* is this copy similar? with the reason */
function sSimYN(level){
  const g = gen1(level), R = g.R, i = rnd(0, 2), c = R.copies[i], yes = c.kind === "mul";
  const kw = mulW(R.w, c.W), kh = mulW(R.h, c.H), dw = vs(c.W - R.w), dh = vs(c.H - R.h);
  const right = yes ? `Yes: the width and the height are both × ${kw}` : `No: the width is × ${kw}, but the height is × ${kh}`;
  const wrongs = yes ? [`No: it is bigger, so it can't be the same shape`, `No: the width grew by ${dw} cm and the height by ${dh} cm`, `Yes: the width and the height both grew`]
    : [c.kind === "add" ? `Yes: both sides grew by ${vs(R.n)} cm` : `Yes: one side stayed the same`, `Yes: it is a rectangle too`, `No: it is bigger than the photo`];
  return MC(Object.assign(model1(g, false), { cat:"sf-same", q:`The photo is ${vs(R.w)} cm by ${vs(R.h)} cm. Copy ${c.L} is ${dimsOf(c)}. Is copy ${c.L} similar to the photo?`,
    pic:pic1(g.q, false), opts:[right].concat(wrongs), why:() => copyWhy(R, c) }));
}
/* ---------- always similar? ---------- */
const FAM_BY = { sweet:["sq", "circ", "rect", "eq"], mild:["sq", "circ", "rect", "eq", "rhom", "rt"], medium:["rhom", "iso", "hex", "rti", "rt", "rect"], spicy:["rhom", "iso", "hex", "rti", "rt", "rect", "circ", "eq"] };
function sAlways(level){
  if(level === "spicy"){
    const notA = pick(FAMS.filter(f => !f.always)), al = shuffle(FAMS.filter(f => f.always)).slice(0, 3);
    const pr = famPair(notA.id);
    return MC({ cat:"sf-always", q:`Three of these families are <b>always</b> similar: any two of them are the same shape. Which one is <b>not</b>?`,
      opts:[cap(notA.name)].concat(al.map(f => cap(f.name))), two:true, why:() => `Not all ${notA.name} are similar. ${SS.famWhy({ id:notA.id, pair:pr })} The others always are: only their size can change.` });
  }
  const f = FAMI[pick(FAM_BY[level])], pr = famPair(f.id);
  const yes = `Yes, always`, no = `No, not always`;
  return MC({ cat:"sf-always", q:`Are all <b>${f.name}</b> similar to each other?`, opts:f.always ? [yes, no] : [no, yes], keep:true, row:true,
    why:() => (f.always ? `All ${f.name} are similar. ` : `Not all ${f.name} are similar. `) + SS.famWhy({ id:f.id, pair:pr }) });
}

/* ---------- tab 2: enlarge a shape on a grid ---------- */
function gen2(level, o){
  o = o || {};
  const set = { t2sh:o.sh || (level === "sweet" ? "tri" : "mix"), t2k:level === "sweet" ? "whole" : level === "mild" ? "half" : "mix" };
  for(let t = 0; t < 80; t++){
    const q = makeQ2(set);
    if(!q || !q.v) continue;
    const kv = q.k.v;
    if(level === "sweet" && kv !== 2) continue;
    if(level === "mild" && !(kv === 3 || kv === .5)) continue;
    if(level === "medium" && !(kv === 1.5 || kv === 2.5 || kv === .5)) continue;
    if(o.test && !o.test(q)) continue;
    return { q, R:derive(q) };
  }
  const q = DEFQ[2](); return { q, R:derive(q) };
}
const grid2 = (R, o) => GF.grid(Object.assign({ P:R.P, L:R.L, k:R.k, W:470, H:300 }, o || {}));
const model2 = (g, stop, o) => Object.assign({ mq:g.q, R:g.R, set:ssSet(2, { rays:true, ang:true }), stop:stop || "rays", view:"Enlarge it", key:"g2:" + JSON.stringify(g.q.v) + g.q.k.v }, o || {});
const stepsW = v => stepsText(v);
/* where does a corner go? click the grid */
function sEnlPt(level){
  const inside = level === "spicy" && Math.random() < .5;
  const g = inside ? null : gen2(level, { test:q => { const R0 = derive(q); return R0.P.every(p => Math.hypot(p[0], p[1]) > 1.5); } });
  let gg = g;
  if(inside){
    for(let t = 0; t < 60 && !gg; t++){ const sh = pick(["rect", "i556", "rtrap"]), k = pick([RAT(2), RAT(3)]), P = latShape(sh, rnd(0, 7)); const v = placeOnGrid(P, k, { inside:true }); if(v){ const q = { tab:2, sh, ori:0, k, v }; gg = { q, R:derive(q) }; } }
    if(!gg) gg = gen2(level);
  }
  const R = gg.R, i = rnd(0, R.n - 1), v = R.P[i], k = R.k.v, ans = [v[0] * k, v[1] * k];
  const sl = [];
  const addS = (p, msg) => { if(p.every(Number.isInteger) && !(p[0] === ans[0] && p[1] === ans[1])) sl.push({ p, msg }); };
  const L = R.L[i];
  addS([v[0] * (k + 1), v[1] * (k + 1)], `That's ${kPlain(R.k)} times the steps counted on from ${L}, not from O. Count the steps from O to ${L} (${stepsW(v)}), multiply them by ${kPlain(R.k)}, and count them from O.`);
  addS([v[0] + Math.sign(v[0]) * k, v[1] + Math.sign(v[1]) * k], `You added ${kPlain(R.k)} to each step. An enlargement multiplies: ${stepsW(v)}, × ${kPlain(R.k)}, is ${stepsW(ans)}.`);
  addS([v[0] * k, v[1]], `Multiply the steps up as well as the steps across.`);
  addS([v[0], v[1] * k], `Multiply the steps across as well as the steps up.`);
  addS([-v[0] * k, -v[1] * k], `Go from O through ${L}: ${L}′ is on the same side of O as ${L}.`);
  if(k < 1) addS([v[0] * 2, v[1] * 2], `A scale factor of ½ makes it smaller: ${L}′ is half as far from O as ${L}, not twice as far.`);
  const rays = LVN[level] <= 1;
  const done = level === "sweet" ? R.P.map((_, j) => j).filter(j => j !== i).slice(0, 1) : [];
  const gO = { P:R.P, L:R.L, k:R.k, rays, ask:i, pick:true, done, W:470, H:310 };
  return PT(Object.assign(model2(gg, rays ? "rays" : "start"), { cat:"sf-enl", grid:gO,
    q:`Enlarge the shape ${R.L.join("")} from the centre O with a scale factor of ${KS(R.k)}. Click where <b>${L}′</b> goes.`,
    ans, slips:sl, why:() => `${L} is ${stepsW(v)} from O. Multiply both by ${kPlain(R.k)}: ${L}′ is ${stepsW(ans)} from O, ${k > 1 ? (k === 2 ? "twice as far" : `${kPlain(R.k)} times as far`) : "half as far"} along the ray from O through ${L}.` }));
}
/* the scale factor of an enlargement drawn on the grid */
function sEnlK(level){
  const g = gen2(level), R = g.R;
  /* a side along the grid to count */
  const ix = R.sides.findIndex((s, j) => { const a = R.P[j], b = R.P[(j + 1) % R.n]; return (a[0] === b[0] || a[1] === b[1]) && s >= 2; });
  const j = ix < 0 ? 0 : ix, a0 = R.L[j], b0 = R.L[(j + 1) % R.n], s1 = R.sides[j], s2 = R.isides[j];
  const rays = LVN[level] <= 1;
  return ONE(Object.assign(model2(g, rays ? "rays" : "start", { maskV:["k"] }), { cat:"sf-enlk",
    q:`The shape ${R.L.join("")} has been enlarged from O to make ${R.L.map(l => l + "′").join("")}. What is the scale factor?`,
    pic:grid2(R, { rays, image:true }).svg, ans:R.k.v, frac:true, kf:R.k, pre:`${KV} =`,
    slips:[{ x:s2 - s1, msg:`That's how much longer ${a0}′${b0}′ is than ${a0}${b0}. The scale factor is how many TIMES as long: ${vs(s2)} ÷ ${vs(s1)}.` },
      { x:s1 / s2, msg:`That's the scale factor from the image back to the shape. k = image ÷ shape = ${vs(s2)} ÷ ${vs(s1)}.` }],
    why:() => `Count the squares: ${a0}${b0} = ${vs(s1)} and ${a0}′${b0}′ = ${vs(s2)}. k = ${vs(s2)} ÷ ${vs(s1)} = ${kPlain(R.k)}` + (R.k.v < 1 ? ": less than 1, so the image is smaller (a reduction)." : ".") }));
}
/* a side of the image */
function sEnlSide(level){
  const g = gen2(level), R = g.R;
  const j = R.sides.findIndex(s => isInt(s) && s >= 2), jj = j < 0 ? 0 : j, a0 = R.L[jj], b0 = R.L[(jj + 1) % R.n], s1 = R.sides[jj], s2 = R.isides[jj], u = "cm";
  return ONE(Object.assign(model2(g, "join"), { cat:"sf-enls",
    q:`The shape ${R.L.join("")} is enlarged from O with a scale factor of ${KS(R.k)}. On the grid each square is 1 cm, and ${a0}${b0} = ${vs(s1)} cm. How long is ${a0}′${b0}′?`,
    pic:grid2(R, { rays:true }).svg, ans:s2, unit:u, pre:`${a0}′${b0}′ =`,
    slips:[{ x:s1 + R.k.v, msg:`You added ${kPlain(R.k)}. Every length is MULTIPLIED by the scale factor: ${vs(s1)} × ${kPlain(R.k)}.` }, { x:s1 / R.k.v, msg:`You divided. The image's sides are the shape's × k: ${vs(s1)} × ${kPlain(R.k)}.` }],
    why:() => `Every side of the image is the matching side × k: ${vs(s1)} × ${kPlain(R.k)} = ${vs(s2)} cm.` }));
}
/* the angles stay the same: an enlargement on the grid (Sweet), or a statement and two angles */
function sAngle(level){
  if(LVN[level] >= 1){
    const L1 = pick([["A", "B", "C"], ["D", "E", "F"]]), L2 = pick([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"]]);
    let perm; do { perm = shuffle([0, 1, 2]); } while(perm[0] === 0 && perm[1] === 1);
    const lab = perm.map(i => L2[i]);
    let A, B; do { A = rnd(35, 95); B = rnd(30, 95); } while(180 - A - B < 25 || Math.abs(A - B) < 6 || Math.abs(180 - A - B - A) < 6 || Math.abs(180 - A - B - B) < 6);
    const angs = [A, B, 180 - A - B];
    const ask = LVN[level] >= 2 ? 2 : rnd(0, 1), ans = angs[ask], T = lab[ask];
    return ONE({ cat:"sf-ang", q:`${TRI(L1.join(""))} ~ ${TRI(lab.join(""))}. ∠${L1[0]} = ${A}° and ∠${L1[1]} = ${B}°. What is the size of ∠${T}?`,
      ans, int:true, post:"°", pre:`∠${T} =`,
      slips:[{ x:angs[L2.indexOf(T)] === ans ? -999 : angs[L2.indexOf(T)], msg:`Match by the order of the statement, not the alphabet: ${T} is in the same place as ${L1[ask]}.` }],
      why:() => `${T} is in the same place in the statement as ${L1[ask]}, so ∠${T} = ∠${L1[ask]}` + (ask === 2 ? ` = 180° − ${A}° − ${B}° = ${ans}° (the angle sum of a triangle).` : ` = ${ans}°: matching angles of similar figures are equal.`) });
  }
  const g = gen2(level, { test:q => { const R0 = derive(q); return R0.angs.some(a => Math.abs(a - 90) > 1); } }), R = g.R;
  const i = R.angs.findIndex(a => Math.abs(a - 90) > 1), A = Math.round(R.angs[i]), L = R.L[i];
  return ONE(Object.assign(model2(g, "join"), { cat:"sf-ang",
    q:`The shape ${R.L.join("")} is enlarged from O with a scale factor of ${KS(R.k)}. ∠${L} = ${A}° (to the nearest degree). What is the size of ∠${L}′?`,
    pic:grid2(R, { rays:true, image:true }).svg, ans:A, int:true, post:"°", pre:`∠${L}′ =`,
    slips:[{ x:A * R.k.v, msg:`The angles don't change in an enlargement: only the lengths are multiplied by k.` }, { x:A + R.k.v, msg:`The angles don't change in an enlargement.` }],
    why:() => `An enlargement multiplies every length by k, but the angles stay the same: the image is the same shape. ∠${L}′ = ∠${L} = ${A}°.` }));
}

/* ---------- tab 3: two similar figures, turned and flipped ---------- */
function gen3(level, o){
  o = o || {};
  const n = o.n || (level === "medium" || level === "spicy" ? (Math.random() < .5 ? 4 : 3) : 3);
  const clue = n === 4 ? "ang" : (o.clue || "ang");
  for(let t = 0; t < 80; t++){
    const q = makeQ3({ t3sh:n === 4 ? "quad" : "tri", t3clue:clue });
    if(!q) continue;
    if(level === "sweet" && q.ori.m) continue;
    if(o.k && !o.k(q.k)) continue;
    return { q, R:derive(q) };
  }
  const q = DEFQ[3](); return { q, R:derive(q) };
}
const pic3 = g => ePic(g.q, ssSet(3, { t3sh:g.q.n === 4 ? "quad" : "tri", t3clue:g.q.clue }), "two", { W:440, H:250, u:15, aria:"Two similar figures, the second turned" + (g.q.ori.m ? " and flipped" : "") });
const model3 = (g, stop, o) => Object.assign({ mq:g.q, R:g.R, set:ssSet(3, { t3sh:g.q.n === 4 ? "quad" : "tri", t3clue:g.q.clue }), stop:stop || "two", start:"two", same:true, view:"Match the corners", key:"g3:" + g.q.base.join(",") + g.q.k }, o || {});
const figW = R => R.n === 3 ? "triangle" : "quadrilateral";
const nameF = (R, w) => R.n === 3 ? TRI(w) : w;
/* which corner matches? */
function sMatch(level){
  const g = gen3(level), R = g.R, i = level === "sweet" ? 0 : rnd(0, R.n - 1);
  const ans = R.lab[i], opts = [ans].concat(R.Lset.filter(l => l !== ans));
  return MC(Object.assign(model3(g, "two"), { cat:"sf-match",
    q:`The two ${figW(R)}s are similar. Which corner of ${nameF(R, R.Lset.join(""))} matches <b>${R.L[i]}</b>?`, pic:pic3(g), opts, row:true,
    why:() => R.clue === "ang" ? `∠${R.L[i]} = ${R.angs[i]}° and ∠${ans} = ${R.angs[i]}°: matching corners of similar figures have equal angles.` : `${R.L[i]} matches ${ans}: the corner between the matching sides.` }));
}
/* the similarity statement */
function sStmt(level){
  const g = gen3(level), R = g.R, first = R.L.join(""), ans = R.lab.slice(), sym = R.n === 3 ? "△" : "";
  const why = () => `Match each corner of ${first} by its angle: ${R.L.map((l, i) => `${l} ↔ ${ans[i]}`).join(", ")}. Write them in that order: ${sym}${first} ~ ${sym}${ans.join("")}.`;
  if(level === "sweet"){
    const alpha = R.Lset.slice(), rot = ans.slice(1).concat(ans[0]), rev = ans.slice().reverse();
    const opts = distinct([ans.join(""), alpha.join(""), rot.join(""), rev.join(""), ans.slice(0, 1).concat(ans.slice(1).reverse()).join("")]).filter((x, j) => j === 0 || x !== ans.join("")).slice(0, 4);
    return MC(Object.assign(model3(g, "two"), { cat:"sf-stmt", q:`The two triangles are similar. Which similarity statement has the corners in matching order?`, pic:pic3(g),
      opts:opts.map(x => M(`${sym}${first} ~ ${sym}${x}`)), two:true, why }));
  }
  const alpha = R.Lset.join("");
  const slips = alpha !== ans.join("") ? [{ seq:R.Lset.slice(), msg:`Those are in alphabetical order. The corners must follow the matching angles: ${R.L[0]} matches ${ans[0]}, so ${ans[0]} goes first.` }] : [];
  return STMT(Object.assign(model3(g, "two"), { cat:"sf-stmt", q:`The two ${figW(R)}s are similar. Complete the similarity statement, with the corners in matching order.`, pic:pic3(g),
    first, letters:R.Lset.slice(), ans, tri:R.n === 3, slips, why }));
}
/* which side matches? */
function sSide(level){
  const g = gen3(level), R = g.R, n = R.n, i = rnd(0, n - 1), j = (i + 1) % n;
  const side = R.L[i] + R.L[j], ans = R.lab[i] + R.lab[j];
  const all = []; for(let a = 0; a < n; a++){ const s = R.Lset[a] + R.Lset[(a + 1) % n]; all.push(s); }
  const norm = s => s.split("").sort().join("");
  const opts = [ans].concat(all.filter(s => norm(s) !== norm(ans))).slice(0, 4);
  return MC(Object.assign(model3(g, "ang"), { cat:"sf-mside", q:`The two ${figW(R)}s are similar. Which side of ${nameF(R, R.Lset.join(""))} matches <b>${side}</b>?`, pic:pic3(g), opts, row:true,
    why:() => `Matching sides join matching corners: ${R.L[i]} ↔ ${R.lab[i]} and ${R.L[j]} ↔ ${R.lab[j]}, so ${side} matches ${ans}.` }));
}
/* the scale factor from the sides (tab 3, sides marked) */
function sK3(level){
  const g = gen3(level, { clue:"side", n:3, k:k => level === "sweet" ? [2, 3].includes(k) : level === "spicy" ? [.5, 1.5, 2.5].includes(k) : true }), R = g.R;
  const k = g.q.k, kf = k === .5 ? RAT(1, 2) : k === 1.5 ? RAT(3, 2) : k === 2.5 ? RAT(5, 2) : RAT(k);
  const ord = [0, 1, 2].sort((a, b) => R.sides[a] - R.sides[b]), i = ord[2];
  return ONE(Object.assign(model3(g, "two"), { cat:"sf-k", q:`The two triangles are similar. What is the scale factor from ${TRI(R.L.join(""))} to ${TRI(R.Lset.join(""))}?`, pic:pic3(g),
    ans:k, frac:true, kf, pre:`${KV} =`,
    slips:[{ x:1 / k, msg:`That's the scale factor the other way. From ${R.L.join("")} to ${R.Lset.join("")}: the second triangle's side ÷ the first's.` },
      { x:R.isides[i] - R.sides[i], msg:`That's a difference. The scale factor is how many TIMES as long: ${vs(R.isides[i])} ÷ ${vs(R.sides[i])}.` }],
    why:() => `Match the sides by size: the longest with the longest, ${vs(R.sides[i])} and ${vs(R.isides[i])}. k = ${vs(R.isides[i])} ÷ ${vs(R.sides[i])} = ${kPlain(kf)}` + (k < 1 ? ": a reduction." : ". Every other pair gives the same k.") }));
}
/* read a statement: which angle or side matches (no picture) */
function sRead(level){
  const L1 = pick([["A", "B", "C"], ["D", "E", "F"]]), L2 = pick([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"]]);
  let perm; do { perm = shuffle([0, 1, 2]); } while(perm[0] === 0 && perm[1] === 1);
  const lab = perm.map(i => L2[i]), stmt = `${TRI(L1.join(""))} ~ ${TRI(lab.join(""))}`;
  if(Math.random() < .5){
    const i = rnd(0, 2), ans = `∠${lab[i]}`;
    return MC({ cat:"sf-read", q:`${stmt}. Which angle is equal to ∠${L1[i]}?`, opts:[ans].concat(L2.filter(l => l !== lab[i]).map(l => `∠${l}`)), row:true,
      why:() => `In a similarity statement the corners are in matching order: ${L1[i]} is ${["first", "second", "third"][i]}, and so is ${lab[i]}. So ∠${L1[i]} = ∠${lab[i]}.` });
  }
  const i = rnd(0, 2), j = (i + 1) % 3, side = L1[i] + L1[j], ans = lab[i] + lab[j];
  const others = [lab[j] + lab[(j + 1) % 3], lab[(j + 1) % 3] + lab[i]];
  return MC({ cat:"sf-read", q:`${stmt}. Which side matches <b>${side}</b>?`, opts:[ans].concat(others), row:true,
    why:() => `${L1[i]} matches ${lab[i]} and ${L1[j]} matches ${lab[j]} (the same places in the statement), so ${side} matches ${ans}.` });
}
/* are they similar? two triangles from their sides, or two rectangles */
function sTest(level){
  for(let t = 0; t < 60; t++){
    if(Math.random() < .35){
      const w = rnd(2, 6), h = rnd(2, 6); if(w === h) continue;
      const k = pick([1.5, 2, 2.5, 3]), yes = Math.random() < .5;
      const W = w * k, H = yes ? h * k : h * k + pick([-1, 1, 2]); if(H <= 0 || !isInt(H * 2) || H === W) continue;
      const kw = mulW(w, W), kh = mulW(h, H);
      return MC({ cat:"sf-test", q:`A rectangle is ${vs(w)} cm by ${vs(h)} cm. Another rectangle is ${vs(W)} cm by ${vs(H)} cm. Are they similar?`,
        opts:yes ? [`Yes: both sides are × ${kw}`, `No: the sides grew by different amounts`, `No: rectangles are never similar`] : [`No: the width is × ${kw} but the height is × ${kh}`, `Yes: all rectangles are similar`, `Yes: both are bigger by the same scale`],
        why:() => `${vs(W)} ÷ ${vs(w)} = ${kw} and ${vs(H)} ÷ ${vs(h)} = ${kh}: ` + (yes ? "the same, so they are similar." : "not the same, so they are not similar.") });
    }
    const a = rnd(3, 9), b = rnd(3, 9), c = rnd(3, 9), s = [a, b, c].sort((x, y) => x - y);
    if(s[0] + s[1] <= s[2] + 1 || s[0] === s[1] || s[1] === s[2]) continue;
    const k = pick(LVN[level] >= 3 ? [1.5, 2.5, .5] : [2, 3, 1.5]), yes = Math.random() < .5;
    const B = s.map(v => v * k); if(!B.every(v => isInt(v * 2))) continue;
    if(!yes){ const m = rnd(0, 2); B[m] += pick([1, -1, 2]); if(B[m] <= 0 || new Set(B).size < 3) continue; const sb = B.slice().sort((x, y) => x - y); if(sb[0] + sb[1] <= sb[2]) continue; }
    const Bs = shuffle(B.slice()), sb = Bs.slice().sort((x, y) => x - y), r = sb.map((v, j) => mulW(s[j], v));
    const same = r.every(x => x === r[0]);
    if(same !== yes) continue;
    const A3 = shuffle([s[0], s[1], s[2]]);
    return MC({ cat:"sf-test", q:`Are these two triangles similar? Match the sides by size first.`, pic:GF.tris(A3, Bs),
      opts:yes ? [`Yes: every side is × ${r[0]}`, `No: the sides aren't in the same order`, `No: the second triangle is bigger`] : [`No: ${vs(sb[0])} ÷ ${vs(s[0])} = ${r[0]}, but ${vs(sb[2])} ÷ ${vs(s[2])} = ${r[2]}`, `Yes: every side is bigger`, `Yes: they are both triangles`],
      why:() => `Smallest with smallest, middle with middle, longest with longest: ${s.map((v, j) => `${vs(sb[j])} ÷ ${vs(v)} = ${r[j]}`).join(", ")}. ` + (yes ? "The same scale factor every time: similar." : "Not the same scale factor: not similar.") });
  }
  return sAlways(level);
}
/* spot the mistake */
function sMis(level){
  const nm = pick(NAMESP), kind = pick(level === "spicy" ? ["add", "stmt", "ang", "kinv"] : ["add", "ang", "stmt"]);
  if(kind === "add"){
    const w = rnd(3, 6), h = rnd(3, 8), d = rnd(2, 4); if(w === h) return sMis(level);
    return MC({ cat:"sf-mis", q:`${nm} made a bigger copy of a ${w} cm by ${h} cm photo by adding ${d} cm to each side: ${w + d} cm by ${h + d} cm. ${nm} says the copy is similar to the photo. What went wrong?`,
      opts:[`Adding changes the shape: the width is × ${mulW(w, w + d)} but the height is × ${mulW(h, h + d)}`, `Nothing: both sides grew by the same amount`, `The copy should be ${w * d} cm by ${h * d} cm`, `A copy can't be similar if it is bigger`], two:true,
      why:() => `Similar figures MULTIPLY every length by the same scale factor. Adding ${d} cm to both sides changes the shape: ${w + d} ÷ ${w} isn't ${h + d} ÷ ${h}.` });
  }
  if(kind === "ang"){
    const A = rnd(35, 80), k = pick([2, 3]);
    return MC({ cat:"sf-mis", q:`${nm} enlarged a triangle with a scale factor of ${k}. One angle was ${A}°, so ${nm} says the matching angle of the image is ${A * k}°. What went wrong?`,
      opts:[`Angles don't change in an enlargement: it is still ${A}°`, `It should be ${A + k}°`, `Nothing: every measurement is × ${k}`, `It should be ${A}° ÷ ${k}`], two:true,
      why:() => `An enlargement multiplies the LENGTHS by k. The angles stay the same, or it wouldn't be the same shape (and ${A * k}°${A * k >= 180 ? " couldn't even fit in a triangle" : " would change the shape"}).` });
  }
  if(kind === "kinv"){
    const s1 = rnd(3, 8), k = pick([2, 3, 4]), s2 = s1 * k;
    return MC({ cat:"sf-mis", q:`A side of a shape is ${s1} cm and the matching side of its enlargement is ${s2} cm. ${nm} says the scale factor is ${s1}/${s2} = ${kPlain(RAT(1, k))}. What went wrong?`,
      opts:[`It's upside down: k = image ÷ shape = ${s2} ÷ ${s1} = ${k}`, `It should be ${s2} − ${s1} = ${s2 - s1}`, `Nothing: that's the scale factor`, `It should be ${s1} × ${s2}`], two:true,
      why:() => `The scale factor is image ÷ original. It is more than 1 for an enlargement: ${s2} ÷ ${s1} = ${k}.` });
  }
  const g = gen3(level === "sweet" ? "mild" : level, { n:3 }), R = g.R, ans = R.lab.join(""), alpha = R.Lset.join("");
  const wrong = alpha !== ans ? alpha : R.lab.slice(1).concat(R.lab[0]).join("");
  return MC({ cat:"sf-mis", q:`${nm} wrote ${TRI(R.L.join(""))} ~ ${TRI(wrong)} for these two similar triangles. What went wrong?`, pic:pic3(g),
    opts:[`The corners aren't in matching order: it should be ${TRI(R.L.join(""))} ~ ${TRI(ans)}`, `Nothing: any order is fine`, `The ~ should be =`, `The second triangle should be named first`], two:true,
    why:() => `The corners of a similarity statement go in matching order: ${R.L.map((l, i) => `${l} ↔ ${R.lab[i]}`).join(", ")}, so ${TRI(R.L.join(""))} ~ ${TRI(ans)}.` });
}
