  /* ================= chance/andor.js: and, or, not (the Probability series) =================
     After survey.js and what it needs. A sentence with and, or, not picks out a piece of the crowd, so a sentence is a list of groups (1 yes to the first question only, 2 yes to the second only, 3 both, 0 neither).
     In maths, or means one, the other, or both. “But not both” is said when it is meant.
       sentences  a built one is { na, op:"and" | "or" | "x", nb, not }: na and nb say no to a part, x is “or, but not both”, not turns the whole thing round. grB(b) its groups · sayB(A, B, b, one) its words after “you” (one: after “who”)
                  SNT the ones with a name: and, or, x, A, B, a, b (not), 1, 2 (… but not …), nor, noand, noor, nand, stay · sntG(name) its groups · sayN(R, name, one) its words · callT(R, name) what the announcer says · RULE what makes someone fit, in a few words
                  setN(name) in set notation, setH as HTML (S.set.cmp: how a complement is written) · hiS and hiH pick out the little words that matter
       wrongG(R, T, L) wrong answers for “how many”, each with its reason, from other lists of groups · diffG(R, T, C) who is missing or should not be there
       pictures   bubS the announcer and what is said · stF, stageS, stPplS a stage with four columns of people under it, who walk up (upN how many have got there) · manT one person with up to three things: 1 a hat, 2 a balloon, 4 a scarf
                  tickH a ticket with a number · RL the rules a ticket can fit
     ================= */
  const clA = (p, no, one) => no ? `${one ? p.nv1 : p.nv} ${p.o}` : `${one ? p.v1 : p.v} ${p.o}`;
  const evB = (b, c) => { const p = !!(c & 1) !== !!b.na, q = !!(c & 2) !== !!b.nb; return (b.op === "and" ? p && q : b.op === "or" ? p || q : p !== q) !== !!b.not; }, grB = b => [0, 1, 2, 3].filter(c => evB(b, c));
  function sayB(A, B, b, one){
    const same = A.v === B.v, xs = same && A.x && B.x, v = one ? A.v1 : A.v, first = b.na ? xs ? `${v} ${A.x}` : clA(A, 1, one) : clA(A, 0, one), second = same && !b.na && !b.nb ? B.o : xs ? b.nb ? B.x : B.o : clA(B, b.nb, one);
    return `${first} ${b.op === "and" ? "and" : "or"} ${second}${b.op === "x" ? ", but not both" : ""}`;
  }
  const SNT = { and:{ op:"and" }, or:{ op:"or" }, x:{ op:"x" }, noor:{ op:"or", na:1, nb:1 }, noand:{ op:"and", na:1, nb:1 }, 1:{ op:"and", nb:1 }, 2:{ op:"and", na:1 }, nor:{ op:"or", not:1 }, nand:{ op:"and", not:1 }, stay:{ op:"or", not:1 } };
  const sntG = id => SNT[id] ? grB(SNT[id]) : GRP[id];
  function sayN(R, id, one){
    const A = R.A, B = R.B, s = one ? R.say1 : R.say, same = A.v === B.v; if(/^[ABab]$/.test(id)) return s[id]; if(id === "1" || id === 1) return s[1]; if(id === "2" || id === 2) return s[2];
    if(id === "nor") return same ? `${one ? A.v1 : A.v} neither ${A.o} nor ${B.o}` : sayB(A, B, SNT.noand, one); if(id === "nand") return same ? `${one ? A.nv1 : A.nv} both ${A.o} and ${B.o}` : sayB(A, B, SNT.noor, one); return sayB(A, B, SNT[id], one);
  }
  const yourT = t => t.replace("their tongue", "your tongue"), callB = (R, b) => yourT(b.not ? `Stay down if you ${sayB(R.A, R.B, Object.assign({}, b, { not:0 }))}. Everyone else, come up.` : `Come up if you ${sayB(R.A, R.B, b)}.`), callT = (R, id) => id === "stay" ? callB(R, SNT.stay) : yourT(`Come up if you ${sayN(R, id)}.`);
  const RULE = { and:"‘And’ means both have to be true.", or:"‘Or’ means one, the other, or both.", x:"‘But not both’ leaves out anyone with the two together.", noor:"No to this, or no to that: one no is enough.", noand:"No to this, and no to that: it takes two noes.", nor:"‘Neither, nor’ takes two noes.", nand:"‘Not both’ only leaves out anyone with the two together.", 1:"Both parts have to be true: yes to the first, and no to the second.", 2:"Both parts have to be true: yes to the second, and no to the first.", A:"The other question doesn’t matter.", B:"The other question doesn’t matter.", a:"‘Not’ turns it round. The other question doesn’t matter.", b:"‘Not’ turns it round. The other question doesn’t matter.", stay:"‘Stay down if … or …’: one yes is enough to stay down." };
  /* in sets: ~ goes before what is left out, n is ∩ and u is ∪ */
  const SETN = { and:"AnB", or:"AuB", x:"(AuB)n~(AnB)", noor:"~Au~B", noand:"~An~B", nor:"~(AuB)", stay:"~(AuB)", nand:"~(AnB)", 1:"An~B", 2:"~AnB", A:"A", B:"B", a:"~A", b:"~B" };
  const cmpH = t => { const one = /^[AB]$/.test(t), m = S.set.cmp; return m === "b" ? `<span class="ovl">${one ? t : t.slice(1, -1)}</span>` : `${t}${m === "c" ? "<sup>c</sup>" : "′"}`; }, setH = s => `<span class="setS">${s.replace(/~(\([^)]*\)|[AB])/g, (m, t) => cmpH(t)).replace(/n(?=[AB(<])/g, " ∩ ").replace(/u(?=[AB(<])/g, " ∪ ")}</span>`;
  const setB = b => { const p = `${b.na ? "~" : ""}A`, q = `${b.nb ? "~" : ""}B`; if(b.op === "x") return null; const t = `${p}${b.op === "and" ? "n" : "u"}${q}`; return !b.not ? t : b.na || b.nb ? null : `~(${t})`; };
  /* the little words that decide everything */
  const hiS = t => t.replace(/but not both/g, "[p]but[/] [p]not[/] [p]both[/]").replace(/(^|\s)(and|or|nor|neither|no|not|don’t|doesn’t|can’t|didn’t|at least|at most|exactly|more than|fewer than|Stay down)(?=[\s,.]|$)/g, (m, a, w) => a + w.split(" ").map(z => `[p]${z}[/]`).join(" "));
  const hiH = t => t.replace(/(^|[\s‘])(but not both|and|or|nor|neither|no|not|don’t|doesn’t|can’t|didn’t|at least|at most|exactly|more than|fewer than|Stay down)(?=[\s,.’]|$)/g, `$1<b class="c3">$2</b>`);

  /* ---------------- how many, and what goes wrong ---------------- */
  const cntG = (R, L) => L.reduce((a, c) => a + R.n[c], 0), sameG = (a, b) => a.length === b.length && b.every(c => a.includes(c));
  const ORDG = [3, 1, 2, 0];
  function diffG(R, T, C){ const mis = ORDG.find(c => T.includes(c) && !C.includes(c) && R.n[c]), ex = ORDG.find(c => C.includes(c) && !T.includes(c) && R.n[c]); return mis != null ? `That leaves out the ${R.f(R.n[mis])} who ${R.say[mis]}.` : ex != null ? `That includes the ${R.f(R.n[ex])} who ${R.say[ex]}.` : ""; }
  const wrongG = (R, T, L) => L.filter(C => !sameG(C, T)).map(C => [cntG(R, C), diffG(R, T, C)]).filter(z => z[1]);

  /* ---------------- the announcer ---------------- */
  /* what is said, in one or two lines beside a megaphone. The box is always the same height, so nothing under it moves */
  const bubH = b => G.u * (b.w < G.u * 26 ? 4.5 : 3.7);
  function bubS(sp, key, b, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, H = o.h || bubH(b), mw = u * 3.1, x = b.x + mw, w = b.w - mw - 2, y = b.y + u * .2, h = H - u * .4, my = y + h * .56, s = u / 16; let fs = ft(1.6), L = lineUp(t, w - u * 1.6, fs), m = Math.max(...L.map(z => txW(z, fs, "ui")));
    while((m > w - u * 1.4 || L.length * fs * 1.25 > h - u * .3) && fs > 9){ fs *= .96; L = lineUp(t, w - u * 1.6, fs); m = Math.max(...L.map(z => txW(z, fs, "ui"))); }
    sp.push(rawS(key + "b", `<path d="M${f1(x + u * .2)} ${f1(my - u * .5)}L${f1(x - u * .55)} ${f1(my)}L${f1(x + u * .2)} ${f1(my + u * .5)}Z" fill="#7c3aed"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="#7c3aed" stroke-width="2.6"/><path d="M${f1(x + 1.4)} ${f1(my - u * .42)}V${f1(my + u * .42)}" stroke="#fff" stroke-width="3.4"/>
      <g transform="translate(${f1(b.x + u * 1.2)} ${f1(my)}) scale(${(s * 1.12).toFixed(3)})"><path d="M-13 -5H-6L9 -14V14L-6 5H-13Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M-11 6L-8.500 15H-4L-6 6" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 -6Q16 0 13 6" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/></g>`, { z:2, o:op }));
    for(let i = 0; i < 2; i++){ const z = L[i]; if(z) sp.push(txS(`${key}t${i}_${t}`, x + w / 2, y + h / 2 + fs * .35 + (L.length > 1 ? (i - .5) * fs * 1.24 : 0), z || "", { cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    return H;
  }

  /* ---------------- the stage, and four columns of people ---------------- */
  (function(){ const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute"; e.innerHTML = `<defs><g id="mnS"><path d="M-1 17L11 15L16 41L4 44Z" fill="#a78bfa" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/><path d="M-21 7Q-4 19 13 7L16 15Q-4 30 -24 15Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/></g></defs>`; document.body.appendChild(e); })();
  const manT = (x, y, h, c, o) => manH(x, y, h, c & 3, o) + (c & 4 ? `<use href="#mnS" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}/>` : "");
  const STFC = new Map();
  /* C: the columns, each { n: how many people }. Everyone is the same height. o = { top: room above, tags: two lines of words under each column } */
  function stF(b, C, o){
    o = o || {}; const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([C.map(c => c.n), o.top, o.tags, o.max])); let F = STFC.get(key); if(F) return F;
    const top = o.top || 0, k = C.length, hd = u * 1.9, fp = u * 1.75, lab = (o.tags ? 2.75 : 1.6) * u, gap = u * .7, all = b.h - top, hg = Math.max(u * 2.4, (all - hd - fp - lab - gap - u * 1.1) / 2), W = Math.min(b.w, hg * 1.5 * k, u * 44), cw = (W - u * .8) / k, x0 = b.x + (b.w - W) / 2;
    let p = Math.min(o.max || u * 7.4, hg); C.forEach(c => { if(c.n) p = Math.min(p, blockIn({ x:0, y:0, w:(cw - u * .7) / MANW, h:hg }, c.n, { max:p }).p); });
    const hu = Math.min(hg, Math.max(...C.map(c => { const m = Math.max(1, Math.floor((cw - u * .7) / (p * MANW) + 1e-6)); return Math.ceil(Math.max(1, c.n) / m) * p; })) + u * .3), tot = hd + hu + u * .5 + fp + gap + hu + lab, y0 = b.y + top + Math.max(0, (all - tot) * midY()), yF = y0 + hd + hu + u * .5, yG = yF + fp + gap + hu;
    const m = Math.max(1, Math.floor((cw - u * .7) / (p * MANW) + 1e-6)), cols = C.map(c => Math.min(m, Math.max(1, Math.ceil(c.n / Math.max(1, Math.floor((hu + 1e-6) / p))))));
    F = { b, x0, W, cw, k, p, hd, hu, fp, lab, y0, yF, yG, X:i => x0 + u * .4 + (i + .5) * cw, seat:(i, j, up) => { const n = C[i].n, q = cols[i], r = Math.floor(j / q), inR0 = Math.min(q, n - r * q); return { x:x0 + u * .4 + (i + .5) * cw + (j % q - (inR0 - 1) / 2) * p * MANW, y:(up ? yF : yG) - p * .49 - r * p, h:p * .96 }; }, hit:pt => { if(pt[0] < x0 || pt[0] > x0 + W || pt[1] < y0 || pt[1] > yG + lab + u * .4) return null; return clamp(Math.floor((pt[0] - x0 - u * .4) / cw), 0, k - 1); } };
    if(STFC.size > 60) STFC.clear(); STFC.set(key, F); return F;
  }
  /* o = { sign: words over the stage, lit: 0 to 1, on: columns that have been chosen, T: how far up each column is, lab: [first line, second line] for each column, o } */
  function stageS(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, x = F.x0, W = F.W, y1 = F.y0 + F.hd, h = F.yF - y1, n = 9, a = W / n, lit = o.lit || 0; let s = `<rect x="${f1(x)}" y="${f1(y1)}" width="${f1(W)}" height="${f1(h)}" fill="#ede9fe"/>`;
    for(let i = 1; i < n * 2; i++) if(i % 2) s += `<rect x="${f1(x + i * a / 2)}" y="${f1(y1)}" width="${f1(a / 2)}" height="${f1(h)}" fill="#ddd6fe" opacity=".55"/>`;
    if(lit > 0) [.18, .5, .82].forEach((k, i) => { const cx = x + W * k, w = W * .16; s += `<path d="M${f1(cx - u * .3)} ${f1(y1)}L${f1(cx - w)} ${f1(F.yF)}H${f1(cx + w)}L${f1(cx + u * .3)} ${f1(y1)}Z" fill="#fef08a" opacity="${(lit * .55).toFixed(2)}"/>`; });
    const cu = Math.min(u * 1.5, W * .035); [0, 1].forEach(z => { const X = z ? x + W : x, d = z ? -1 : 1; s += `<path d="M${f1(X)} ${f1(y1)}H${f1(X + d * cu * 1.5)}Q${f1(X + d * cu * .5)} ${f1(y1 + h * .55)} ${f1(X + d * cu * .7)} ${f1(F.yF)}H${f1(X)}Z" fill="#7c3aed"/>`; });
    s += `<rect x="${f1(x - u * .3)}" y="${f1(F.y0)}" width="${f1(W + u * .6)}" height="${f1(F.hd)}" rx="${f1(u * .4)}" fill="#5b21b6"/>`; for(let i = 0; i < n * 2; i++){ const X = x + i * a / 2, c = ["#facc15", "#38bdf8", "#fb923c", "#4ade80"][i % 4]; s += `<path d="M${f1(X)} ${f1(y1)}h${f1(a / 2)}l${f1(-a / 4)} ${f1(Math.min(u * .75, a * .4))}Z" fill="${c}"/>`; }
    s += `<rect x="${f1(x - u * .3)}" y="${f1(F.yF)}" width="${f1(W + u * .6)}" height="${f1(u * .38)}" fill="#fbbf24"/><rect x="${f1(x - u * .3)}" y="${f1(F.yF + u * .38)}" width="${f1(W + u * .6)}" height="${f1(F.fp - u * .38)}" fill="#92400e"/><path d="M${f1(x - u * .3)} ${f1(F.yG)}H${f1(x + W + u * .3)}" stroke="#86efac" stroke-width="${f1(u * .3)}" stroke-linecap="round"/>`;
    sp.push(rawS(key + "g", s, { z:0, o:op }));
    (o.on || []).forEach(i => { const X = F.X(i), w = F.cw - u * .3; sp.push(rawS(key + "on" + i, `<rect x="${f1(X - w / 2)}" y="${f1(F.yG - F.hu - u * .3)}" width="${f1(w)}" height="${f1(F.hu + F.lab + u * .5)}" rx="${f1(u * .5)}" fill="#fef9c3" stroke="#ca8a04" stroke-width="3"/>`, { z:0, o:op })); });
    if(o.sign){ const f = Math.min(ft(1.08), F.hd * .62); sp.push(txS(`${key}s_${o.sign}`, x + W / 2, F.y0 + F.hd / 2 + f * .35, o.sign, { cls:"ui", fs:Math.min(f, (W - u) / Math.max(1, txW(o.sign, 1, "ui"))), c:"#fff", fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    /* the name goes with the people: under their feet on the ground, or on the front of the stage */
    (o.lab || []).forEach((L, i) => { const t = o.T ? o.T[i] : 0, X = F.X(i), y = lerp(F.yG + u * 1.35, F.yF + F.fp * .5 + u * .55, t), w = F.cw - u * .4, f0 = Math.min(ft(1.08), w / Math.max(1e-6, txW(L[0], 1, "ui"))); sp.push(txS(`${key}l${i}_${L[0]}`, X, y, L[0], { cls:"ui", fs:f0, c:mixC(COL.ink, "#ffffff", seg(t, .4, .7)), fix:true, own:true, halo:false, o:op })); if(L[1]) sp.push(txS(`${key}m${i}_${L[1]}`, X, F.yG + u * 2.55, L[1], { cls:"ui", fs:Math.min(ft(.92), w / Math.max(1e-6, txW(L[1], 1, "ui"))), c:COL.muted, fix:true, own:true, halo:false, o:op * (1 - seg(t, 0, .4) * .55) })); });
  }
  /* how many of n people are up there when their column is T of the way */
  const upN = (T, n) => T <= 0 ? 0 : T >= 1 ? n : [...Array(n).keys()].filter(j => late(T, j, n, .3) > .97).length;
  /* the people in those columns. P[i] = [what each one has], T[i] how far column i has walked up; from(i, j) where someone comes from, with t how far they have come */
  function stPplS(sp, key, F, P, T, o){
    o = o || {}; const M = []; P.forEach((L, i) => L.forEach((c, j) => { const t = T[i], e = t <= 0 ? 0 : t >= 1 ? 1 : late(t, j, L.length, .3), a = F.seat(i, j, 0), z = F.seat(i, j, 1); let q = e <= 0 ? a : e >= 1 ? z : walk(a, z, e); if(o.from){ const f = o.from(i, j); if(f && f.t < 1) q = walk(f, q, f.t); } M.push({ x:q.x, y:q.y, h:q.h, c }); })); M.sort((a, b) => a.y - b.y); sp.push(rawS(key, M.map(m => manT(m.x, m.y, m.h, m.c)).join(""), { z:2, o:o.o }));
  }

  /* ---------------- numbered tickets, and the rules they can fit ---------------- */
  const sqrQ = v => isInt(Math.sqrt(v)), primeQ = v => { if(v < 2) return false; for(let i = 2; i * i <= v; i++) if(v % i === 0) return false; return true; };
  const RL = (function(){
    const o = { ev:{ t:v => v % 2 === 0, lab:"Even", w:"an even number", s:"even", pl:"even" }, od:{ t:v => v % 2 === 1, lab:"Odd", w:"an odd number", s:"odd", pl:"odd" }, sq:{ t:sqrQ, lab:"Square", w:"a square number", s:"square", pl:"square" }, pr:{ t:primeQ, lab:"Prime", w:"a prime number", s:"prime", pl:"prime" } };
    [3, 4, 5, 6, 7, 10].forEach(k => { o["m" + k] = { t:v => v % k === 0, lab:`Multiple of ${k}`, w:`a multiple of ${k}`, s:`a multiple of ${k}`, pl:`multiples of ${k}` }; }); [12, 15, 18, 20, 24, 30].forEach(k => { o["f" + k] = { t:v => k % v === 0, lab:`Factor of ${k}`, w:`a factor of ${k}`, s:`a factor of ${k}`, pl:`factors of ${k}` }; });
    for(let k = 2; k <= 28; k++){ o["g" + k] = { t:v => v > k, lab:`More than ${k}`, w:`more than ${k}`, s:`more than ${k}`, pl:`more than ${k}` }; o["l" + k] = { t:v => v < k, lab:`Less than ${k}`, w:`less than ${k}`, s:`less than ${k}`, pl:`less than ${k}` }; } return o;
  })();
  const tix = n => [...Array(n).keys()].map(i => i + 1), fitsR = (id, n) => tix(n).filter(RL[id].t), codeT = (a, b, v) => (RL[a].t(v) ? 1 : 0) + (RL[b].t(v) ? 2 : 0);
  /* a ticket with its middle at (x, y). o = { a, b: 0 to 1, how blue and how orange (ca, cb: two other colours), f: the whole of it, c: its edge, sw, o, fs, m: a mark under the number } */
  function tickH(x, y, w, h, t, o){
    o = o || {}; const r = h * .13, W2 = w / 2, H2 = h / 2, d = `M${f1(-W2)} ${f1(-H2)}H${f1(W2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(W2)} ${f1(r)}V${f1(H2)}H${f1(-W2)}V${f1(r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(-W2)} ${f1(-r)}Z`, a = o.a || 0, b = o.b || 0, both = Math.min(a, b), fs = Math.min(h * .56, o.fs || 99, w * .8 / Math.max(.5, txW(String(t), 1, "ui")));
    const up = `M${f1(W2)} ${f1(-H2)}H${f1(-W2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(-W2)} ${f1(r)}V${f1(H2)}Z`, dn = `M${f1(W2)} ${f1(-H2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(W2)} ${f1(r)}V${f1(H2)}H${f1(-W2)}Z`;
    let s = `<path d="${d}" fill="${o.f || "#fff"}"/>`; if(!o.f && a) s += `<path d="${both > 0 ? up : d}" fill="${o.ca || "#93c5fd"}" opacity="${(a * .8).toFixed(2)}"/>${both > 0 && both < 1 ? `<path d="${dn}" fill="${o.ca || "#93c5fd"}" opacity="${(a * .8 * (1 - both)).toFixed(2)}"/>` : ""}`; if(!o.f && b) s += `<path d="${both > 0 ? dn : d}" fill="${o.cb || "#fdba74"}" opacity="${(b * .85).toFixed(2)}"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)})"${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}>${s}<path d="${d}" fill="none" stroke="${o.c || "#64748b"}" stroke-width="${o.sw || 1.7}" stroke-linejoin="round"/><text x="0" y="${f1(fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${o.tc || COL.ink}">${esc(String(t))}</text></g>`;
  }
  /* a tidy block of tickets */
  const TIXF = new Map();
  function tixF(b, n, o){ o = o || {}; const key = [b.x, b.y, b.w, b.h].map(v => v.toFixed(1)).join() + n + (o.max || ""); let F = TIXF.get(key); if(F) return F; let best = null; for(let c = 1; c <= n; c++){ const r = Math.ceil(n / c), w = Math.min(b.w / c, b.h / r * 1.35, o.max || G.u * 5), h = w / 1.35; if(n % c && c > 3 && c !== Math.ceil(n / r)) continue; const v = w * (n % c ? .97 : 1), sq = -Math.abs(Math.log(c * w / (r * h) * b.h / b.w)); if(!best || v > best.v * 1.03 || v > best.v * .97 && sq > best.sq) best = { v:Math.max(v, best ? best.v : 0), sq, w, h, c, r }; } const x0 = b.x + (b.w - best.c * best.w) / 2, y0 = b.y + (b.h - best.r * best.h) * (o.top ? 0 : midY()); F = { w:best.w * .9, h:best.h * .86, at:i => [x0 + (i % best.c + .5) * best.w, y0 + (Math.floor(i / best.c) + .5) * best.h], x:x0, y:y0, W:best.c * best.w, H:best.r * best.h }; if(TIXF.size > 60) TIXF.clear(); TIXF.set(key, F); return F; }
