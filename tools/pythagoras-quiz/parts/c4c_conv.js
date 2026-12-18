/* =====================================================================
   RIGHT-ANGLED? — the converse of Pythagoras' theorem ("is it a right-
   angled triangle?") and Pythagorean triads ("justify whether three
   whole numbers are a triad"). The model: the tool's tab 5 for THIS
   triangle (built from compass arcs, the longest side, the squares,
   compare, the angle measured, triad or not), stopping before the
   comparison until the question is checked.
   ===================================================================== */
/* three sides from the tool's own maker: o = { ans:"right"|"not"|"mix", num:"whole"|"dec"|"mix", ctx:"no"|"ctx", max } */
function gen5(o){
  const set = sqSet(5, { ans:o.ans || "mix", num:o.num || "whole", ctx:o.ctx || "no" });
  for(let t = 0; t < 400; t++){
    const q = makeQ(5, set);
    if(!q || !okQ(q).ok) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx !== "ctx" && q.ctx) continue;
    const R = derive(q);
    if(new Set(R.s.map(v => vs(v))).size < 3) continue;
    if(o.max && R.r > o.max) continue;
    if(o.min && R.r < o.min) continue;
    if(o.kind && !o.kind(R)) continue;
    /* an acute triangle needs its angle well clear of 90° to be easy to see on the model */
    return { q, R, set };
  }
  return null;
}
const L3 = s => s.map(v => vs(v));
const andJ = a => a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQS3 = R => `${vs(R.p)}² + ${vs(R.q)}² = ${vs(R.P2)} + ${vs(R.Q2)} = ${vs(R.sum)} and ${vs(R.r)}² = ${vs(R.R2)}`;
const verdictWhy = R => R.cmp === 0 ? `The longest side is ${vs(R.r)}. ${SQS3(R)}: equal, so the triangle <b>is right-angled</b> (the converse of Pythagoras' theorem), with the right angle opposite ${vs(R.r)}.`
  : `The longest side is ${vs(R.r)}. ${SQS3(R)}: not equal, so the triangle <b>isn't right-angled</b>. ${R.cmp > 0 ? "The longest side's square is more, so the angle opposite it is more than 90° (obtuse)." : "The longest side's square is less, so every angle is less than 90° (acute)."}`;
const tMod = (g5, stop) => Object.assign(convModel(g5.R.shown, stop), { key:"t:" + g5.R.s.join(","), mq:g5.q, R:g5.R, hideNums:[vs(g5.R.sum), vs(g5.R.R2)] });
/* ---------- which side to test ---------- */
function cLong(level){
  const g5 = gen5({ num:level === "medium" ? "dec" : "whole", ans:"mix", max:level === "sweet" ? 30 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MC(Object.assign({ cat:"py-clong", q:`To test whether a triangle with sides ${andJ(sh.map(v => v + " " + u))} is right-angled, which side do you square and compare with the other two squares added?`,
    opts:[`${vs(R.r)} ${u}`, `${vs(R.p)} ${u}`, `${vs(R.q)} ${u}`, "Any of them"], row:true,
    why:() => `If there is a right angle, the hypotenuse is opposite it, and the hypotenuse is the longest side. So compare the square on the <b>longest side</b>, ${vs(R.r)}, with the other two squares added.` }, tMod(g5, "join")));
}
/* ---------- square the sides (Sweet and Mild) ---------- */
function cSq(level){
  const g5 = gen5({ num:"whole", ans:"mix", max:level === "sweet" ? 26 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MULTI(Object.assign({ cat:"py-csq", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Square the two shorter sides and add them, then square the longest side.`,
    ans:[R.sum, R.R2], int:true, labs:[`${vs(R.p)}² + ${vs(R.q)}² =`, `${vs(R.r)}² =`], units:["", ""],
    slips:[[{ x:(R.p + R.q) * (R.p + R.q), msg:`Square each side first, then add: ${vs(R.p)}² + ${vs(R.q)}², not (${vs(R.p)} + ${vs(R.q)})².` }, { x:2 * R.p + 2 * R.q, msg:`${vs(R.p)}² means ${vs(R.p)} × ${vs(R.p)}, not ${vs(R.p)} × 2.` }], [{ x:2 * R.r, msg:`${vs(R.r)}² means ${vs(R.r)} × ${vs(R.r)}.` }]],
    why:() => `${SQS3(R)}. ${R.cmp === 0 ? "They're equal, so the triangle is right-angled." : "They aren't equal, so it isn't right-angled."}` }, tMod(g5, level === "sweet" ? "long" : "long")));
}
/* ---------- is it right-angled? ---------- */
function testOpts(R){
  const p = vs(R.p), q = vs(R.q), r = vs(R.r);
  if(R.cmp === 0) return [`Yes: ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `Yes: ${p} + ${q} is more than ${r}`, `No: ${r} isn't ${p} + ${q}`];
  return [`No: ${p}² + ${q}² = ${vs(R.sum)}, but ${r}² = ${vs(R.R2)}`, `Yes: ${p}² + ${q}² = ${r}²`, `Yes: ${p} + ${q} is more than ${r}`, `Yes: ${r} is the longest side`];
}
function cTest(level){
  const num = level === "sweet" ? "whole" : level === "mild" ? "whole" : pick(["dec", "whole"]);
  const g5 = gen5({ num, ans:"mix", max:level === "sweet" ? 30 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MC(Object.assign({ cat:"py-ctest", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Is it right-angled?`, opts:testOpts(R), two:true, why:() => verdictWhy(R) },
    tMod(g5, level === "sweet" ? "square" : "long")));
}
/* ---------- right, acute or obtuse (Medium and Spicy) ---------- */
function cKind(level){
  const want = pick(["right", "more", "less"]);
  const g5 = gen5({ num:level === "spicy" ? pick(["whole", "dec"]) : "whole", ans:want === "right" ? "right" : "not", max:60, kind:R => want === "right" ? R.cmp === 0 : want === "more" ? R.cmp > 0 : R.cmp < 0 }), R = g5.R, sh = L3(R.shown), u = R.u;
  const opts = ["Right-angled", "Acute-angled (every angle less than 90°)", "Obtuse-angled (one angle more than 90°)"];
  return MC(Object.assign({ cat:"py-ckind", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Is it right-angled, acute-angled or obtuse-angled?`, opts, keep:true,
    right:R.cmp === 0 ? 0 : R.cmp < 0 ? 1 : 2, two:false, why:() => verdictWhy(R) }, tMod(g5, "long")));
}
/* ---------- which angle is the right angle? ---------- */
function cAngle(level){
  const g5 = gen5({ num:"whole", ans:level === "spicy" ? "mix" : "right", max:60 }), R = g5.R, u = R.u;
  const Ls = pick(LETTERS).split(""), [X, Y, Z] = shuffle(Ls);
  /* the longest side is XZ, so the angle opposite it is at Y */
  const nm = (a, b) => [a, b].sort().join("");
  const sides = shuffle([[nm(X, Z), R.r], [nm(X, Y), R.p], [nm(Y, Z), R.q]]);
  const opts = [`∠${Y}`, `∠${X}`, `∠${Z}`, "None of them"];
  return MC(Object.assign({ cat:"py-cang", q:`In triangle ${Ls.join("")}, ${sides.map(([n, v]) => `${n} = ${vs(v)} ${u}`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Which angle is a right angle?`,
    opts, keep:true, right:R.cmp === 0 ? 0 : 3, row:true,
    why:() => R.cmp === 0 ? `The longest side is ${nm(X, Z)}. ${SQS3(R)}, so there is a right angle, and it's opposite the longest side: <b>∠${Y}</b>.` : `${SQS3(R)}: not equal, so <b>none</b> of the angles is a right angle.` }, tMod(g5, "long")));
}
/* ---------- a Pythagorean triad? ---------- */
function cTriad(level){
  const kind = level === "sweet" ? pick(["yes", "no", "yes"]) : level === "mild" ? pick(["yes", "no", "mult"]) : pick(["yes", "no", "dec", "mult"]);
  let g5;
  if(kind === "dec") g5 = gen5({ num:"dec", ans:"right", max:12 });
  else g5 = gen5({ num:"whole", ans:kind === "no" ? "not" : "right", max:level === "sweet" ? 30 : 100, kind:R => kind === "mult" ? (R.fam && R.fam.g > 1) : kind === "yes" ? true : true });
  const R = g5.R, sh = L3(R.shown), p = vs(R.p), q = vs(R.q), r = vs(R.r);
  let opts;
  if(R.triad) opts = [`Yes: they are whole numbers and ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `No: ${r} isn't ${p} + ${q}`, `No: a triad has to be 3, 4 and 5`];
  else if(R.cmp === 0) opts = [`No: ${p}² + ${q}² = ${r}², but they aren't all whole numbers`, `Yes: ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `Yes: they make a right-angled triangle`];
  else opts = [`No: ${p}² + ${q}² = ${vs(R.sum)}, not ${r}² = ${vs(R.R2)}`, `Yes: they are three whole numbers`, `Yes: ${p}² + ${q}² = ${r}²`, `No: ${r} isn't ${p} + ${q}`];
  const famW = R.triad && R.fam && R.fam.g > 1 ? ` (They are ${R.fam.base.join(", ")} made ${R.fam.g} times as big.)` : "";
  return MC(Object.assign({ cat:"py-triad", q:`Are ${andJ(sh)} a Pythagorean triad?`, opts, two:true,
    why:() => `A Pythagorean triad is three <b>whole numbers</b> that fit a² + b² = c². ${SQS3(R)}${R.cmp === 0 ? ": they fit." : ": they don't fit."}${R.cmp === 0 && !R.whole ? " But they aren't all whole numbers, so they aren't a triad." : ""}${famW}` }, tMod(g5, "long")));
}
/* ---------- complete a triad ---------- */
const BIGT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]];
function cComplete(level){
  if(level === "mild" && Math.random() < .5){
    const t = pick(BIGT.slice(0, 3)), k = rnd(2, level === "mild" ? 6 : 12), s = t.map(v => v * k), hide = pick([0, 1, 2]);
    const shown = s.map((v, i) => i === hide ? "?" : String(v));
    return ONE({ cat:"py-tcomp", q:`${t.join(", ")} is a Pythagorean triad. Each number is multiplied by ${k}: ${shown.join(", ")}. What is the missing number?`, ans:s[hide], int:true, pre:"? =",
      slips:[{ x:t[hide] + k, msg:`Multiply by ${k}, don't add.` }],
      why:() => `Multiplying every side by ${k} makes a triangle the same shape, still right-angled: ${t[hide]} × ${k} = <b>${s[hide]}</b>. (${s[0]}² + ${s[1]}² = ${s[0] * s[0]} + ${s[1] * s[1]} = ${s[2] * s[2]} = ${s[2]}².)` });
  }
  const pool = level === "mild" ? BIGT.slice(0, 4) : level === "medium" ? BIGT.slice(0, 6) : BIGT;
  const t = pick(pool), k = level === "spicy" && Math.random() < .3 ? 2 : 1, s = t.map(v => v * k), hide = level === "mild" ? 2 : pick([0, 1, 2]);
  const shown = s.map((v, i) => i === hide ? "?" : String(v));
  const [a, b, c] = s;
  const sq = hide === 2 ? `${a}² + ${b}² = ${a * a + b * b}` : `${c}² − ${s[1 - hide]}² = ${c * c - s[1 - hide] ** 2}`;
  return ONE({ cat:"py-tcomp", q:`Find the missing whole number so that ${shown.join(", ")} is a Pythagorean triad${hide === 2 ? " (the missing number is the biggest)" : ""}.`, ans:s[hide], int:true, pre:"? =",
    slips:[{ x:hide === 2 ? a + b : c - s[1 - hide], msg:"A triad fits a² + b² = c²: use the squares, not the numbers." }, { x:hide === 2 ? a * a + b * b : c * c - s[1 - hide] ** 2, msg:"That's the square of the missing number. Take the square root." }],
    why:() => `${sq}, and √${hide === 2 ? a * a + b * b : c * c - s[1 - hide] ** 2} = <b>${s[hide]}</b>. So ${s.join(", ")} is a triad: ${a}² + ${b}² = ${c}².` });
}
/* ---------- in context (Medium and Spicy) ---------- */
function cCtx(level){
  const g5 = gen5({ num:pick(["whole", "dec"]), ans:"mix", ctx:"ctx" }), R = g5.R, sh = L3(R.shown);
  return MC(Object.assign({ cat:"py-cctx", q:`${R.ctx.txt(...sh)} ${R.ctx.ask}`, opts:testOpts(R), two:true, ctx:"c5:" + R.ctx.id, why:() => verdictWhy(R) }, tMod(g5, "long")));
}
/* ---------- spot the mistake ---------- */
function cMis(level){
  const n = pick(NAMESP), kind = pick(level === "mild" ? ["longest", "nosq", "dbl"] : ["longest", "nosq", "triad", "obtuse"]);
  if(kind === "longest"){
    const t = pick(SMALLT), [a, b, c] = t;
    return MC({ cat:"py-cmis", q:`${n} tests a triangle with sides ${a}, ${c} and ${b}: “${a}² + ${c}² = ${a * a + c * c} and ${b}² = ${b * b}. They aren't equal, so it isn't right-angled.” What went wrong?`,
      opts:[`The longest side, ${c}, is the one to square on its own: ${a}² + ${b}² = ${c * c} = ${c}², so it is right-angled.`, `${n} should have added the sides.`, `Nothing: it isn't right-angled.`, `${n} should have squared ${a} on its own.`], two:false,
      why:() => `Compare the square on the <b>longest</b> side with the other two: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}². So it is right-angled.` });
  }
  if(kind === "nosq" || kind === "dbl"){
    const t = pick(SMALLT), [a, b, c] = t;
    if(kind === "dbl") return MC({ cat:"py-cmis", q:`${n} tests sides ${a}, ${b} and ${c}: “${a}² + ${b}² = ${2 * a} + ${2 * b} = ${2 * a + 2 * b} and ${c}² = ${2 * c}. Not equal, so no right angle.” What went wrong?`,
      opts:[`Squaring isn't doubling: ${a}² = ${a * a}, ${b}² = ${b * b} and ${c}² = ${c * c}, and ${a * a} + ${b * b} = ${c * c}.`, `${n} should have used the shortest side on its own.`, "Nothing: it has no right angle.", `${n} should have halved the sides.`], two:false,
      why:() => `${a}² means ${a} × ${a}. ${a * a} + ${b * b} = ${c * c} = ${c}², so it <b>is</b> right-angled.` });
    return MC({ cat:"py-cmis", q:`${n} tests sides ${a}, ${b} and ${c}: “${a} + ${b} = ${a + b}, which isn't ${c}, so it isn't right-angled.” What went wrong?`,
      opts:[`${n} added the sides, not their squares: ${a}² + ${b}² = ${c * c} = ${c}², so it is right-angled.`, `${n} should have taken ${a} from ${b}.`, "Nothing: it isn't right-angled.", `${n} should have used ${a} as the longest side.`], two:false,
      why:() => `The converse uses the <b>squares</b>: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}². So it is right-angled.` });
  }
  if(kind === "triad"){
    const t = pick([[1.5, 2, 2.5], [0.6, 0.8, 1], [0.5, 1.2, 1.3], [2.5, 6, 6.5]]);
    return MC({ cat:"py-cmis", q:`${n} says ${t.map(vs).join(", ")} is a Pythagorean triad, because ${vs(t[0])}² + ${vs(t[1])}² = ${vs(t[2])}². What went wrong?`,
      opts:["A Pythagorean triad has to be three whole numbers. (These do make a right-angled triangle.)", `${vs(t[0])}² + ${vs(t[1])}² isn't ${vs(t[2])}².`, "Nothing: it is a triad.", `${vs(t[2])} isn't the longest side.`], two:false,
      why:() => `${vs(t[0] * t[0])} + ${vs(t[1] * t[1])} = ${vs(t[2] * t[2])}, so they do make a right-angled triangle. But a triad is three <b>whole numbers</b>; ${t.map(v => vs(v * (t.every(x => isInt(x * 2)) && !t.every(isInt) ? 2 : 10))).join(", ")} would be one.` });
  }
  const s = pick([[5, 6, 9], [4, 5, 8], [6, 7, 11], [3, 4, 6]]);
  return MC({ cat:"py-cmis", q:`${n} says a triangle with sides ${s.join(", ")} has a right angle, because ${s[2]} is the longest side. What went wrong?`,
    opts:[`The longest side only says which angle to check: ${s[0]}² + ${s[1]}² = ${s[0] * s[0] + s[1] * s[1]}, less than ${s[2]}² = ${s[2] * s[2]}, so it's obtuse.`, `${n} should have checked the shortest side.`, "Nothing: it has a right angle.", `${n} should have added the sides.`], two:false,
    why:() => `Every triangle has a longest side. Compare the squares: ${s[0] * s[0]} + ${s[1] * s[1]} = ${s[0] * s[0] + s[1] * s[1]}, but ${s[2]}² = ${s[2] * s[2]}: more, so the angle opposite ${s[2]} is more than 90° (obtuse).` });
}
