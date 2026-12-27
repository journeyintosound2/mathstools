  /* ================= chance/survey.js: two yes or no questions, a crowd, and how to say who is who (the Probability series) =================
     After relate/util, bits, stage, steps, parts, and chance/chance.js, crowd.js, venn.js, twopics.js. The tool may set S.set.form (how a chance is written). Moved out of Same People, Two Pictures (27 December 2026).
       PR the questions, with every word they need · FAIR and HANDS_UP the pairs that go together · isF(th) is this pair about the fair? · sayG(A, B, one) every group in words (1, 2, 3, 0, A, a, B, b, or, x) · ASK the groups that a question can be about, and who is in them
       crowdR({ th, N, a, b, m, pct }) → R: a crowd. R.n people in each group, R.V how many for each name, R.say and R.say1 the words, R.f a number as it is written (28 or 28%), R.labs the words on the pictures · mkC(lo, hi, step, o) a crowd whose numbers can’t be mixed up with each other
       askZ(q, [[value, reason], …], f) a question whose choices are numbers, smallest first; nought is allowed · uw a capital first, lcF a small letter first · bA, bB blue and orange words · mixR(random, list) · sumT, listOr
       twoO(R, n) the options that twoP needs · numsOf(R, names) · halves(box, k) room for two pictures · under(box, k) · tit2 a heading above each of two pictures · tabPic(boxes, o) a small table for a choice · hitTab, idAtT which box a point is in · eqv4(chance, R) another way to write a chance
     ================= */
  /* ================= the two questions, and how to say them =================
     lab and no: the words on the pictures · sh: one or two words, for a small place · v and o: “have” “a hat” · nv: “don’t have” · v1, nv1: for one person · x: “no hat”, when that is how we say it */
  const PR = {
    hat:{ sh:"Hat", lab:"Hat", no:"No hat", v:"have", o:"a hat", nv:"don’t have", v1:"has", nv1:"doesn’t have", x:"no hat" },
    bal:{ sh:"Balloon", lab:"Balloon", no:"No balloon", v:"have", o:"a balloon", nv:"don’t have", v1:"has", nv1:"doesn’t have", x:"no balloon" },
    pop:{ sh:"Popcorn", lab:"Popcorn", no:"No popcorn", v:"had", o:"popcorn", nv:"didn’t have", v1:"had", nv1:"didn’t have", x:"no popcorn" },
    flo:{ sh:"Fairy floss", lab:"Fairy floss", no:"No fairy floss", v:"had", o:"fairy floss", nv:"didn’t have", v1:"had", nv1:"didn’t have", x:"no fairy floss" },
    whl:{ sh:"Big wheel", lab:"Big wheel", no:"Not the wheel", v:"rode", o:"the big wheel", nv:"didn’t ride", v1:"rode", nv1:"didn’t ride" },
    dod:{ sh:"Dodgems", lab:"Dodgems", no:"Not the dodgems", v:"rode", o:"the dodgems", nv:"didn’t ride", v1:"rode", nv1:"didn’t ride" },
    whi:{ sh:"Whistle", lab:"Can whistle", no:"Can’t whistle", v:"can", o:"whistle", nv:"can’t", v1:"can", nv1:"can’t" },
    jug:{ sh:"Juggle", lab:"Can juggle", no:"Can’t juggle", v:"can", o:"juggle", nv:"can’t", v1:"can", nv1:"can’t" },
    ton:{ sh:"Tongue roll", lab:"Can roll their tongue", no:"Can’t roll their tongue", v:"can", o:"roll their tongue", nv:"can’t", v1:"can", nv1:"can’t" },
    abc:{ sh:"Alphabet", lab:"Alphabet backwards", no:"Not backwards", v:"can", o:"say the alphabet backwards", nv:"can’t", v1:"can", nv1:"can’t" },
    oli:{ sh:"Olives", lab:"Likes olives", no:"Not olives", v:"like", o:"olives", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    pin:{ sh:"Pineapple", lab:"Likes pineapple", no:"Not pineapple", v:"like", o:"pineapple on pizza", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    mor:{ sh:"Mornings", lab:"Likes mornings", no:"Not mornings", v:"like", o:"mornings", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    thu:{ sh:"Storms", lab:"Likes storms", no:"Not storms", v:"like", o:"thunderstorms", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    ins:{ sh:"Instrument", lab:"Plays an instrument", no:"No instrument", v:"play", o:"an instrument", nv:"don’t play", v1:"plays", nv1:"doesn’t play" },
    tea:{ sh:"Team sport", lab:"Plays a team sport", no:"No team sport", v:"play", o:"a team sport", nv:"don’t play", v1:"plays", nv1:"doesn’t play" },
    che:{ sh:"Chess", lab:"Plays chess", no:"Not chess", v:"play", o:"chess", nv:"don’t play", v1:"plays", nv1:"doesn’t play" }
  };
  const FAIR = [["hat", "bal"], ["pop", "flo"], ["whl", "dod"], ["pop", "whl"], ["hat", "dod"]], HANDS_UP = [["whi", "jug"], ["oli", "pin"], ["ins", "tea"], ["whi", "ton"], ["mor", "thu"], ["che", "ins"], ["oli", "whi"], ["jug", "ton"]], SURV = ["whi", "jug", "ton", "abc", "oli", "pin", "mor", "thu", "ins", "tea", "che"];
  const isF = th => FAIR.some(p => p.includes(th[0])) && !SURV.includes(th[0]);
  /* every group in words. one: “has a hat but no balloon”; many: “have a hat but no balloon” */
  function sayG(A, B, one){
    const v = p => one ? p.v1 : p.v, nv = p => one ? p.nv1 : p.nv, s = p => `${v(p)} ${p.o}`, n = p => `${nv(p)} ${p.o}`, same = A.v === B.v, but = (p, q) => same ? `${s(p)} but ${q.x || (p.v === "rode" ? "not " : "not ") + q.o}` : `${s(p)} but ${n(q)}`;
    return { A:s(A), a:n(A), B:s(B), b:n(B), 3:same ? `${s(A)} and ${B.o}` : `${s(A)} and ${s(B)}`, 1:but(A, B), 2:but(B, A), 0:same ? A.x && B.x ? `${v(A)} ${A.x} and ${B.x}` : `${v(A)} neither ${A.o} nor ${B.o}` : `${n(A)} and ${n(B)}`, or:same ? `${s(A)} or ${B.o}, or both` : `${s(A)} or ${s(B)}, or both`, x:same ? `${s(A)} or ${B.o}, but not both` : `${s(A)} or ${s(B)}, but not both`, N:"are here" };
  }
  /* the groups that a question can be about, and who is in them */
  const ASK = Object.assign({}, GRP, { or:[1, 2, 3], x:[1, 2] });
  /* a crowd: { th: the two questions, N, a: yes to the first, b: yes to the second, m: yes to both } */
  function crowdR(q){
    const A = PR[q.th[0]], B = PR[q.th[1]], n = [q.N - q.a - q.b + q.m, q.a - q.m, q.b - q.m, q.m], fair = isF(q.th), P = !!q.pct, f = v => P ? `${vs(v)}%` : kn(v), ppl = P ? "the people" : fair ? "people" : "students";
    const V = { A:q.a, B:q.b, a:q.N - q.a, b:q.N - q.b, N:q.N, or:q.N - n[0], x:n[1] + n[2] }; [0, 1, 2, 3].forEach(c => { V[c] = n[c]; });
    return { A, B, n, N:q.N, a:q.a, b:q.b, m:q.m, V, f, P, fair, ppl, one:fair ? "person" : "student", say:sayG(A, B), say1:sayG(A, B, true), lo:Math.max(0, q.a + q.b - q.N), hi:Math.min(q.a, q.b), over:q.a + q.b - q.N, hm:P ? "What percentage" : "How many", who:P ? "100%" : `${kn(q.N)} ${ppl}`, labs:{ A:A.lab, B:B.lab, nA:A.no, nB:B.no, a:A.sh, b:B.sh } };
  }
  const uw = s => s.replace(/^((?:<[^>]+>)*)([a-z])/, (m, a, b) => a + b.toUpperCase()), bA = t => `<b class="c1">${t}</b>`, bB = t => `<b class="c2">${t}</b>`;
  const mixR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* numbers that can’t be mixed up with each other: every group has someone in it, and no two of the numbers in the table are the same */
  function mkC(lo, hi, st, o){
    o = o || {}; for(let i = 0; i < 4000; i++){ const N = rnd(lo / st, hi / st) * st, a = rnd(Math.ceil(N * .28 / st), Math.floor(N * .76 / st)) * st, b = rnd(Math.ceil(N * .28 / st), Math.floor(N * .76 / st)) * st, m = rnd(1, Math.floor(Math.min(a, b) / st)) * st, z = N - a - b + m, L = [z, a - m, b - m, m, a, b, N - a, N - b, N]; if(L.some(v => v < (o.min || 2) * st) || new Set(L).size < 9) continue; if(o.over === true && a + b <= N || o.over === false && a + b > N) continue; if(o.max && Math.max(z, a - m, b - m, m) > o.max) continue; if(o.ok && !o.ok({ N, a, b, m, z })) continue; return { N, a, b, m }; } return { N:24, a:14, b:17, m:9 };
  }
  /* choices that are numbers, smallest first; the first is right, and nought is allowed */
  function askZ(q, L, f, o){
    const seen = [], keep = []; L.forEach(z => { if(!z || z[0] == null || z[0] < 0 || seen.includes(z[0]) || keep.length >= 3) return; seen.push(z[0]); keep.push(z); });
    const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}, ids = s.map((z, i) => "abc"[i]); s.forEach((z, i) => { why[ids[i]] = z[1]; });
    return Object.assign({ q, opts:s.map((z, i) => [ids[i], (f || kn)(z[0])]), ok:ids[s.indexOf(keep[0])], why, words:s.reduce((m, z, i) => { m[ids[i]] = (f || kn)(z[0]); return m; }, {}), keep:true, ms:1500 }, o || {});
  }
  const sumT = (L, f) => L.map(f).join(" + "), listOr = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1];
  /* room for two pictures: side by side, or one above the other */
  function halves(b, k){ const g = G.u * 1.1, side = b.w > b.h * 1.12; if(side){ const w = (b.w - g) * (k || .5); return [{ x:b.x, y:b.y, w, h:b.h }, { x:b.x + w + g, y:b.y, w:b.w - w - g, h:b.h }]; } const h = (b.h - g) * (k || .5); return [{ x:b.x, y:b.y, w:b.w, h }, { x:b.x, y:b.y + h + g, w:b.w, h:b.h - h - g }]; }
  /* a heading just above each of two pictures, at the same height */
  function tit2(sp, F, T, t1, t2, c1, c2){ const u = G.u, y1 = F.V.box.y - u * .1 - (F.V.pills[0] ? Math.max(0, F.V.box.y - F.V.pills[0].y + F.V.pills[0].h / 2) : 0), same = T.x >= F.V.box.x + F.V.box.w - 1 || F.V.box.x >= T.x + T.w - 1, y = same ? Math.min(y1, T.y) : null; const put = (k, x, yy, t, c) => sp.push(txS(k, x, Math.max(ft(.95), yy - u * .55), t, { cls:"ui", fs:ft(1.02), c:c || COL.line, fix:true, own:true, halo:false })); put("h1", F.V.box.x + F.V.box.w / 2, y == null ? y1 : y, t1, c1); put("h2", T.x + T.w / 2, y == null ? T.y : y, t2, c2); }
  const under = (b, k) => ({ x:b.x, y:b.y + G.u * (k || 1.7), w:b.w, h:b.h - G.u * (k || 1.7) });
  const twoO = (R, n, o) => Object.assign({ A:R.labs.A, B:R.labs.B, a:R.labs.a, b:R.labs.b, nA:R.labs.nA, nB:R.labs.nB, n:n || null, N:R.who, wt:R.P ? "88%" : R.f(R.N), w0:R.f(R.n[0]) }, o || {});
  const numsOf = (R, ids) => ids.reduce((m, id) => { m[id] = R.f(R.V[id]); return m; }, {});
  /* a small table with some of its boxes filled in, for a choice */
  function tabPic(on, o){ o = o || {}; const nr = o.nr || 2, nc = o.nc || 2, k = o.tot ? 1 : 0, W = 34 + (nc + k) * 34, H = 22 + (nr + k) * 26; let s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="5" fill="#fff"/><rect x="34" y="1" width="${nc * 34 + k * 34 - 1}" height="21" fill="#f1f5f9"/><rect x="1" y="22" width="33" height="${(nr + k) * 26 - 1}" fill="#f1f5f9"/>`;
    if(!o.plain) s += `<rect x="34" y="1" width="34" height="21" fill="${TWC.a}"/><rect x="1" y="22" width="33" height="26" fill="${TWC.b}"/>`; on.forEach(([i, j]) => { s += `<rect x="${34 + j * 34}" y="${22 + i * 26}" width="34" height="26" fill="${o.f || "#fde047"}"/>${o.dot ? `<circle cx="${51 + j * 34}" cy="${35 + i * 26}" r="7" fill="${COL.step}"/>` : ""}`; });
    let d = ""; for(let i = 0; i <= nr + k; i++) d += `M1 ${22 + i * 26 - (i === nr + k ? 1 : 0)}H${W - 1}`; for(let j = 0; j <= nc + k; j++) d += `M${34 + j * 34 - (j === nc + k ? 1 : 0)} 1V${H - 1}`; return `<svg viewBox="0 0 ${W} ${H}" class="vnp tbp" aria-hidden="true">${s}<path d="${d}M34 1H${W - 1}M1 22V${H - 1}" stroke="#94a3b8" stroke-width="1.6" fill="none"/></svg>`; }
  const hitTab = (T, p) => { for(let i = 0; i < T.nr + T.k; i++) for(let j = 0; j < T.nc + T.k; j++) if(inR(T.at(i, j), p)) return [i, j]; return null; }, idAtT = (T, p) => { const z = hitTab(T, p); return z ? Object.keys(BXT).find(id => BXT[id][0] === z[0] && BXT[id][1] === z[1]) : null; };
  const lcF = t => t.charAt(0).toLowerCase() + t.slice(1);
  const neat4 = c => c.n * 1000 % c.d === 0;   /* a percentage with at most one decimal place */
  const eqv4 = (c, R) => { const f = S.set.form; if(neat4(c) && f !== "f") return cH(c); if(c.d < R.N) return FR(c.n, c.d); return neat4(c) ? cH(c, "p") : ""; };
