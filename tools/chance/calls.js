  /* ================= chance/calls.js: a class with number cards, and the calls that say who is in (the Stage 4 Probability series) =================
     After chance.js and crowd.js. Everyone holds a card with one of the numbers 1 to N, so the class is the sample space and a call is an event: the people whose numbers fit are in.
       CL(id) → { id, vp “is a multiple of 4”, lab “Multiple of 4”, pl “multiples of 4”, t(v) is v in?, y(v) and n(v) why it is, or why it isn’t }
              ids: ev od pr sq cu d2 (two digits) · m:4 multiple · f:24 factor · g:20 more than · l:8 less than · h:2 has a 2 in it · e:5 ends in 5 · s:5 its digits add up to 5 · r:4 leaves 1 over when divided by 4 · d:3 exactly 3 factors · wh any whole number · fi a factor of itself (both are certain)
       inC(id, N) the numbers that are in · cnC how many · lsT(list) a list in words, with … in a long one · slips(id, N) wrong counts, each with its reason
       pictures   kidH(x, y, h, v, o) one person with card v: o = { up: 0 sitting to 1 standing, c: a colour from KC, c2: another colour for the right half, ring: a colour, dim }
                  classF(box, N, max) a block of the class, F.at(i) the middle of person i (0 to N − 1), F.hit(point) who is there · classS(sp, key, F, o(i)) all of them
     ================= */
  const facL = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; }, dgS = v => String(v).split("").reduce((a, c) => a + +c, 0), rootI = (v, p) => Math.round(Math.pow(v, 1 / p)), powI = (v, p) => Math.pow(rootI(v, p), p) === v;
  const CLD = {
    ev:{ vp:"is even", lab:"Even", pl:"even numbers", t:v => v % 2 === 0, y:v => `${v} = 2 × ${v / 2}`, n:v => `${v} is odd` },
    od:{ vp:"is odd", lab:"Odd", pl:"odd numbers", t:v => v % 2 === 1, y:v => `${v} ÷ 2 leaves 1 over`, n:v => `${v} is even` },
    pr:{ vp:"is prime", lab:"Prime", pl:"prime numbers", t:v => facL(v).length === 2, y:v => `${v} has exactly two factors, 1 and ${v}`, n:v => v === 1 ? "1 has only one factor" : `${v} = ${facL(v)[1]} × ${v / facL(v)[1]}` },
    sq:{ vp:"is a square number", lab:"Square number", pl:"square numbers", t:v => powI(v, 2), y:v => `${v} = ${rootI(v, 2)} × ${rootI(v, 2)}`, n:v => { const r = Math.floor(Math.sqrt(v)); return `${v} is between ${r} × ${r} and ${r + 1} × ${r + 1}`; } },
    cu:{ vp:"is a cube number", lab:"Cube number", pl:"cube numbers", t:v => powI(v, 3), y:v => { const r = rootI(v, 3); return `${v} = ${r} × ${r} × ${r}`; }, n:v => { const r = Math.floor(Math.cbrt(v) + 1e-9), z = r + 1; return `${v} is between ${r} × ${r} × ${r} and ${z} × ${z} × ${z}`; } },
    d2:{ vp:"has two digits", lab:"Two digits", pl:"numbers with two digits", t:v => v > 9, y:v => `${v} has two digits`, n:v => `${v} has one digit` },
    wh:{ vp:"is a whole number", lab:"Whole number", pl:"whole numbers", t:() => true, y:v => `${v} is a whole number`, n:() => "" },
    fi:{ vp:"is a factor of itself", lab:"Factor of itself", pl:"numbers that are factors of themselves", t:() => true, y:v => `${v} = ${v} × 1`, n:() => "" },
    m:k => ({ vp:`is a multiple of ${k}`, lab:`Multiple of ${k}`, pl:`multiples of ${k}`, t:v => v % k === 0, y:v => `${v} = ${k} × ${v / k}`, n:v => v < k ? `${v} is less than ${k}` : `${v} ÷ ${k} leaves ${v % k} over` }),
    f:k => ({ vp:`is a factor of ${k}`, lab:`Factor of ${k}`, pl:`factors of ${k}`, t:v => k % v === 0, y:v => `${k} = ${v} × ${k / v}`, n:v => v > k ? `${v} is bigger than ${k}` : `${k} ÷ ${v} leaves ${k % v} over` }),
    g:k => ({ vp:`is more than ${k}`, lab:`More than ${k}`, pl:`numbers more than ${k}`, t:v => v > k, y:v => `${v} is more than ${k}`, n:v => v === k ? `${k} isn’t more than ${k}` : `${v} is less than ${k}` }),
    l:k => ({ vp:`is less than ${k}`, lab:`Less than ${k}`, pl:`numbers less than ${k}`, t:v => v < k, y:v => `${v} is less than ${k}`, n:v => v === k ? `${k} isn’t less than ${k}` : `${v} is more than ${k}` }),
    h:k => ({ vp:`has a ${k} in it`, lab:`Has a ${k} in it`, pl:`numbers with a ${k} in them`, t:v => String(v).includes(k), y:v => `there is a ${k} in ${v}`, n:v => `there is no ${k} in ${v}` }),
    e:k => ({ vp:`ends in ${k}`, lab:`Ends in ${k}`, pl:`numbers that end in ${k}`, t:v => v % 10 === k, y:v => `${v} ends in ${k}`, n:v => `${v} ends in ${v % 10}` }),
    s:k => ({ vp:`has digits that add up to ${k}`, lab:`Digits add up to ${k}`, pl:`numbers with digits that add up to ${k}`, t:v => dgS(v) === k, y:v => v < 10 ? `its only digit is ${v}` : `${String(v).split("").join(" + ")} = ${k}`, n:v => v < 10 ? `its only digit is ${v}` : `${String(v).split("").join(" + ")} = ${dgS(v)}` }),
    r:k => ({ vp:`leaves 1 over when you divide by ${k}`, lab:`Leaves 1 over after ÷ ${k}`, pl:`numbers that leave 1 over when you divide by ${k}`, t:v => v % k === 1, y:v => `${v} ÷ ${k} is ${Math.floor(v / k)}, and 1 over`, n:v => v % k ? `${v} ÷ ${k} leaves ${v % k} over` : `${v} ÷ ${k} leaves nothing over` }),
    d:k => ({ vp:`has exactly ${k} factors`, lab:`Exactly ${k} factors`, pl:`numbers with exactly ${k} factors`, t:v => facL(v).length === k, y:v => `the factors of ${v} are ${listAnd(facL(v))}`, n:v => { const F = facL(v); return F.length === 1 ? "1 has only one factor" : `${v} has ${F.length} factors: ${listAnd(F)}`; } })
  };
  const CLC = new Map(), CL = id => { let c = CLC.get(id); if(!c){ const [a, k] = id.split(":"), z = k == null ? CLD[a] : CLD[a](+k, id); c = Object.assign({ id, a, k:+k }, z); CLC.set(id, c); } return c; };
  const toN = N => [...Array(N).keys()].map(i => i + 1), inC = (id, N) => toN(N).filter(CL(id).t), cnC = (id, N) => inC(id, N).length;
  const lsT = (L, m) => L.length <= (m || 6) ? listAnd(L) : `${L.slice(0, 3).join(", ")}, …, ${L[L.length - 1]}`, lsC = L => L.length <= 6 ? L.join(", ") : `${L.slice(0, 3).join(", ")}, …, ${L[L.length - 1]}`;
  /* wrong counts, the likely ones first. Each has a reason that is true for this call and this class */
  function slips(id, N){
    const c = CL(id), { a, k } = c, M = inC(id, N), n = M.length, last = M[n - 1], o = [], put = (v, why) => { if(v >= 0 && v <= N && v !== n && !o.some(z => z[0] === v)) o.push([v, why]); }, all = `They are ${lsT(M, 12)}. Count again.`;
    if(a === "m"){ put(n + 1, `The next one is ${last + k}, and that’s more than ${N}.`); put(n - 1, last === N ? `Don’t leave out ${N}: it’s ${k} × ${n}.` : all); put(k, "That’s the number we count up by. How many of them are there?"); }
    if(a === "ev") N % 2 ? put(n + 1, `That’s the odd numbers. Both 1 and ${N} are odd.`) : put(n - 1, `Don’t leave out ${N}: it’s even.`);
    if(a === "od") N % 2 ? put(n - 1, `That’s the even numbers. Both 1 and ${N} are odd.`) : put(n - 1, "Don’t leave out 1: it’s odd.");
    if(a === "pr"){ put(n + 1, "1 isn’t prime: it has only one factor."); put(n - 1, "2 is prime as well. It’s the only even one."); put(Math.ceil(N / 2) - 1, "9 is odd, but it isn’t prime: it’s 3 × 3."); }
    if(a === "sq"){ put(n - 1, "1 is a square number too: 1 × 1."); put(n + 1, `${n + 1} × ${n + 1} = ${(n + 1) * (n + 1)}, and that’s more than ${N}.`); }
    if(a === "cu"){ put(n - 1, "1 is a cube number too: 1 × 1 × 1."); put(n + 1, `${n + 1} × ${n + 1} × ${n + 1} = ${Math.pow(n + 1, 3)}, and that’s more than ${N}.`); }
    if(a === "f"){ const F = facL(k), out = F.filter(v => v > N); if(out.length) put(F.length, `Nobody has ${listAnd(out)}: the numbers stop at ${N}.`); else put(n - 1, `${k} is a factor of itself.`); put(out.length ? n - 1 : n - 2, out.length ? `1 is a factor of ${k} too.` : `1 and ${k} are factors too.`); put(n + 1, all); }
    if(a === "g"){ put(n + 1, `${k} isn’t more than ${k}.`); put(n - 1, `Don’t leave out ${N}.`); }
    if(a === "l"){ put(n + 1, `${k} isn’t less than ${k}.`); put(n - 1, "Don’t leave out 1."); }
    if(a === "h"){ const e = M.filter(v => v % 10 === k), t = M.filter(v => Math.floor(v / 10) === k), x = t.filter(v => v % 10 !== k); if(x.length) put(e.length, `There’s a ${k} at the front of ${lsT(x, 4)} as well.`); if(t.includes(11 * k)) put(n + 1, `${11 * k} has two of them, but it’s only one person.`); put(n - 1, all); }
    if(a === "e"){ put(n + 1, `The next one is ${last + 10}, and that’s more than ${N}.`); put(n - 1, k ? `Don’t leave out ${k}.` : all); }
    if(a === "s"){ if(k < 10) put(n - 1, `${k} on its own counts too.`); put(n + 1, all); }
    if(a === "r"){ put(n - 1, `1 ÷ ${k} is 0, and 1 over. So 1 is in.`); put(Math.floor(N / k), `That’s how many multiples of ${k} there are.`); put(n + 1, all); }
    if(a === "d2"){ put(n - 1, "10 has two digits too."); put(9, "Those are the numbers with one digit."); }
    put(n + 1, all); put(n - 1, all); put(N - n, "That’s how many are out."); return o;
  }

  /* ---------------- the class ---------------- */
  const KC = { s:["#dbe3ee", "#8796ab"], g:["#4ade80", "#166534"], p:["#c4b5fd", "#6d28d9"], t:["#5eead4", "#0f766e"], d:["#f9a8d4", "#be185d"] };
  function kidH(x, y, h, v, o){
    o = o || {}; const up = o.up || 0, c = KC[o.c || "g"], c2 = o.c2 ? KC[o.c2] : c, f = mixC(KC.s[0], c[0], up), e = mixC(KC.s[1], c[1], up), f2 = mixC(KC.s[0], c2[0], up), e2 = mixC(KC.s[1], c2[1], up), two = o.c2 && up > 0;
    return `<g transform="translate(${f1(x)} ${f1(y - h * .12 * up)}) scale(${(h / 100).toFixed(4)})"${o.dim ? ` opacity="${(1 - o.dim).toFixed(2)}"` : ""}>${o.ring ? `<rect x="-44" y="-55" width="88" height="111" rx="17" fill="#fdf2f8" stroke="${o.ring}" stroke-width="7"/>` : ""}${two ? `<use href="#fg2_0" fill="${f}" stroke="${e}" stroke-width="5"/><use href="#fg2_1" fill="${f2}" stroke="${e2}" stroke-width="5"/>` : `<use href="#fg1_0" fill="${f}" stroke="${e}" stroke-width="5"/>`}<rect x="-28" y="3" width="56" height="41" rx="6" fill="#fff" stroke="${e}" stroke-width="4"/><text x="0" y="35" font-size="32" text-anchor="middle" class="ui" fill="${COL.ink}">${v}</text></g>`;
  }
  const CLF = new Map();
  function classF(b, N, max, o){
    const key = [b.x, b.y, b.w, b.h].map(v => v.toFixed(1)).join() + "|" + N + "|" + max + (G.card ? "c" : ""); let F = CLF.get(key); if(F) return F; const k = .86, q = blockIn({ x:0, y:0, w:b.w / k, h:b.h * .985 }, N, { max:max || G.u * 6 }), p = q.p, x0 = b.x + (b.w - q.cols * p * k) / 2, y0 = b.y + b.h * .015 + (b.h * .985 - q.rows * p) * ((o && o.top) != null ? o.top : midY());
    F = { cols:q.cols, rows:q.rows, p, h:p * .87, x:x0, y:y0, w:q.cols * p * k, H:q.rows * p, at:i => [x0 + (i % q.cols + .5) * p * k, y0 + (Math.floor(i / q.cols) + .54) * p], hit:pt => { const c = Math.floor((pt[0] - x0) / (p * k)), r = Math.floor((pt[1] - y0) / p), i = r * q.cols + c; return c >= 0 && c < q.cols && r >= 0 && i < N ? i : null; } }; if(CLF.size > 60) CLF.clear(); CLF.set(key, F); return F;
  }
  const classS = (sp, key, F, N, o, z) => sp.push(rawS(key, toN(N).map((v, i) => { const [x, y] = F.at(i); return kidH(x, y, F.h, v, o ? o(v, i) : null); }).join(""), z || { z:2 }));
