  /* =====================================================================
     RIGHT-ANGLED TRIGONOMETRY — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/trig-a-quiz/build.py: the teaching tool's engine, cut from its tool-shell source and
     wrapped as ENG.tr; pics.js; the quizzes' question makers (parts/c4*); then ws/common.js and ws/tr.js
     (the paper's own makers). Change the tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . right-angled-trigonometry
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };
const ENG = {};
ENG.tr = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): the right-triangle engine, the contexts and the questions.
     The Trigonometry series' engine: Tools 2–5 copy this section, and so will the quizzes and worksheets.
     Conventions (claude/trigonometry-series-plan.md): degrees only; round at the end only; angles to the
     nearest degree or minute; the right angle is at C and the angle θ at A, so for θ the hypotenuse is AB,
     the opposite side is BC and the adjacent side is AC.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R), tanD = a => Math.tan(a * D2R);
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R, acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
  const FN = { sin:sinD, cos:cosD, tan:tanD }, INV = { sin:asinD, cos:acosD, tan:atanD };
  const RAT = { sin:["opp", "hyp"], cos:["adj", "hyp"], tan:["opp", "adj"] };      /* top ÷ bottom */
  const NAME = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  const ROLES = ["hyp", "opp", "adj"];
  const otherRole = (a, b) => ROLES.find(r => r !== a && r !== b);
  function ratioFor(a, b){ const s = [a, b].sort().join(); return s === "hyp,opp" ? "sin" : s === "adj,hyp" ? "cos" : "tan"; }
  /* the whole triangle from the angle (degrees) and one side */
  function fromAngle(ang, role, v){
    const s = sinD(ang), c = cosD(ang);
    const hyp = role === "hyp" ? v : role === "opp" ? v / s : v / c;
    return { ang, hyp, opp:hyp * s, adj:hyp * c };
  }
  /* the whole triangle from two sides */
  function fromSides(r1, v1, r2, v2){
    const o = { hyp:null, opp:null, adj:null }; o[r1] = v1; o[r2] = v2;
    if(o.hyp == null) o.hyp = Math.hypot(o.opp, o.adj);
    else if(o.opp == null) o.opp = Math.sqrt(Math.max(0, o.hyp * o.hyp - o.adj * o.adj));
    else if(o.adj == null) o.adj = Math.sqrt(Math.max(0, o.hyp * o.hyp - o.opp * o.opp));
    o.ang = atanD(o.opp / o.adj);
    return o;
  }
  /* the 1-triangle for a ratio: hypotenuse 1 for sin and cos, adjacent side 1 for tan */
  function oneTri(fn, ang){ return fn === "tan" ? { hyp:1 / cosD(ang), opp:tanD(ang), adj:1 } : { hyp:1, opp:sinD(ang), adj:cosD(ang) }; }
  /* angles are { d, m }: whole degrees and minutes */
  const angV = a => a.d + (a.m || 0) / 60;
  function toDMS(x){
    let d = Math.floor(x + 1e-12), mf = (x - d) * 60, m = Math.floor(mf + 1e-9), s = Math.round((mf - m) * 60 * 100) / 100;
    if(s >= 60){ s -= 60; m++; } if(m >= 60){ m -= 60; d++; }
    return { d, m, s };
  }
  function nearestMin(x){ const t = Math.round(x * 60); return { d:Math.floor(t / 60), m:t % 60 }; }
  const angS = a => a.m ? `${a.d}°${a.m}′` : `${a.d}°`;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  /* a value as it is written: whole numbers as they are, otherwise one or two decimal places, with a real minus */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    const t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  const fx = (x, dp) => x.toFixed(dp).replace("-", MINUS);
  const ap4 = x => fx(x, 4);
  /* the calculator's display: 10 significant figures */
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  /* an angle rounded the way the question asks */
  function roundAng(x, how){
    if(how === "min"){ const n = nearestMin(x); return { s:angS(n), v:angV(n), words:"to the nearest minute" }; }
    if(how === "tenth"){ const v = Math.round(x * 10) / 10; return { s:`${fx(v, 1)}°`, v, words:"to 1 decimal place" }; }
    const v = Math.round(x); return { s:`${v}°`, v, words:"to the nearest degree" };
  }
  const dpWords = dp => dp === 1 ? "to 1 decimal place" : "to 2 decimal places";

  /* ---------------- the calculator's keys (the MMT-100AU's data-k names) ---------------- */
  const numKeys = v => String(v).split("").map(c => c === "." ? "dot" : c);
  const angKeys = a => a.m ? [...numKeys(a.d), "dms", ...numKeys(a.m), "dms"] : numKeys(a.d);
  const KEYCAP = { shift:["SHIFT", "sh"], sin:["sin"], cos:["cos"], tan:["tan"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], dms:["°′″"], po:["("], pc:[")"] };

  /* ---------------- whole-number right triangles (rise, run, sloping side) ---------------- */
  const TRIPLE = { "345":[3, 4, 5], "51213":[5, 12, 13], "81517":[8, 15, 17], "72425":[7, 24, 25] };

  /* ---------------- contexts (all made up): the angle is at A, on the ground ----------------
     len: where a GIVEN side may fall; intro: the first sentence; fact: a second fact; ask: what is wanted */
  const CTX = [
    { id:"ladder", scene:"ladder", u:"m", ang:[60, 80], len:{ hyp:[3, 8], opp:[3, 7.5], adj:[0.8, 2.5] },
      intro:{ hyp:v => `A ladder ${v} m long leans against a wall.`, opp:v => `A ladder leans against a wall and reaches ${v} m up it.`, adj:v => `A ladder leans against a wall with its foot ${v} m from the wall.` },
      fact:{ hyp:v => `The ladder is ${v} m long.`, opp:v => `It reaches ${v} m up the wall.`, adj:v => `Its foot is ${v} m from the wall.` },
      angle:a => `It makes an angle of ${a} with the ground.`,
      ask:{ hyp:"How long is the ladder?", opp:"How high up the wall does it reach?", adj:"How far is its foot from the wall?" },
      askA:"What angle does the ladder make with the ground?", tag:{ hyp:"ladder", opp:"up the wall", adj:"along the ground" } },
    { id:"ramp", scene:"ramp", u:"m", ang:[4, 18], len:{ hyp:[2, 12], opp:[0.3, 2], adj:[2, 12] },
      intro:{ hyp:v => `A ramp ${v} m long goes up from the ground to a deck.`, opp:v => `A ramp goes up ${v} m from the ground to a deck.`, adj:v => `A ramp covers ${v} m along the ground on its way up to a deck.` },
      fact:{ hyp:v => `The ramp is ${v} m long.`, opp:v => `It rises ${v} m.`, adj:v => `It covers ${v} m along the ground.` },
      angle:a => `It slopes up at ${a} to the ground.`,
      ask:{ hyp:"How long is the ramp?", opp:"How high does it rise?", adj:"How far along the ground does it go?" },
      askA:"At what angle does the ramp slope up?", tag:{ hyp:"ramp", opp:"rise", adj:"along the ground" } },
    { id:"kite", scene:"kite", u:"m", ang:[25, 70], len:{ hyp:[15, 60], opp:[10, 45], adj:[8, 40] },
      intro:{ hyp:v => `A kite flies on a string ${v} m long, tied to a peg in the ground.`, opp:v => `A kite flies ${v} m above the ground on a string tied to a peg.`, adj:v => `A kite flies directly above a point ${v} m from the peg its string is tied to.` },
      fact:{ hyp:v => `The string is ${v} m long.`, opp:v => `The kite is ${v} m above the ground.`, adj:v => `The point under the kite is ${v} m from the peg.` },
      angle:a => `The string makes an angle of ${a} with the ground.`,
      ask:{ hyp:"How long is the string?", opp:"How high is the kite?", adj:"How far is the point under the kite from the peg?" },
      askA:"What angle does the string make with the ground?", tag:{ hyp:"string", opp:"height", adj:"along the ground" } },
    { id:"tree", scene:"tree", u:"m", ang:[20, 70], len:{ hyp:[5, 35], opp:[3, 20], adj:[2, 30] },
      intro:{ hyp:v => `It is ${v} m from the tip of a tree's shadow to the top of the tree.`, opp:v => `A tree ${v} m tall stands on flat ground.`, adj:v => `A tree casts a shadow ${v} m long on flat ground.` },
      fact:{ hyp:v => `From the tip of the shadow to the top of the tree is ${v} m.`, opp:v => `The tree is ${v} m tall.`, adj:v => `Its shadow is ${v} m long.` },
      angle:a => `The sun's rays make an angle of ${a} with the ground.`,
      ask:{ hyp:"How far is it from the tip of the shadow to the top of the tree?", opp:"How tall is the tree?", adj:"How long is the shadow?" },
      askA:"What angle do the sun's rays make with the ground?", tag:{ hyp:"sun's ray", opp:"tree", adj:"shadow" } },
    { id:"wire", scene:"wire", u:"m", ang:[45, 75], len:{ hyp:[6, 30], opp:[5, 25], adj:[2, 12] },
      intro:{ hyp:v => `A wire ${v} m long runs from the top of a mast down to a peg in the ground.`, opp:v => `A wire runs from the top of a mast ${v} m tall down to a peg in the ground.`, adj:v => `A wire runs from the top of a mast down to a peg ${v} m from its foot.` },
      fact:{ hyp:v => `The wire is ${v} m long.`, opp:v => `The mast is ${v} m tall.`, adj:v => `The peg is ${v} m from the foot of the mast.` },
      angle:a => `The wire makes an angle of ${a} with the ground.`,
      ask:{ hyp:"How long is the wire?", opp:"How tall is the mast?", adj:"How far is the peg from the foot of the mast?" },
      askA:"What angle does the wire make with the ground?", tag:{ hyp:"wire", opp:"mast", adj:"along the ground" } },
    { id:"roof", scene:"roof", u:"m", ang:[15, 35], len:{ hyp:[3.5, 8], opp:[1, 3.5], adj:[3, 7] },
      intro:{ hyp:v => `The sloping edge of a roof is ${v} m long, from the edge to the top.`, opp:v => `The top of a roof is ${v} m above its edges.`, adj:v => `From the edge of a roof to the middle of the house is ${v} m.` },
      fact:{ hyp:v => `The sloping edge is ${v} m long.`, opp:v => `The top is ${v} m above the edge.`, adj:v => `From the edge to the middle is ${v} m.` },
      angle:a => `The roof slopes up at ${a}.`,
      ask:{ hyp:"How long is the sloping edge of the roof?", opp:"How high is the top of the roof above its edge?", adj:"How far is it from the edge to the middle?" },
      askA:"At what angle does the roof slope?", tag:{ hyp:"roof", opp:"height", adj:"half the width" } },
    { id:"slide", scene:"slide", u:"m", ang:[28, 45], len:{ hyp:[2.5, 6], opp:[1.2, 3.5], adj:[2, 5] },
      intro:{ hyp:v => `A slide is ${v} m long.`, opp:v => `The top of a slide is ${v} m above the ground.`, adj:v => `The bottom of a slide is ${v} m from the foot of its ladder.` },
      fact:{ hyp:v => `The slide is ${v} m long.`, opp:v => `Its top is ${v} m above the ground.`, adj:v => `Its bottom is ${v} m from the foot of the ladder.` },
      angle:a => `It makes an angle of ${a} with the ground.`,
      ask:{ hyp:"How long is the slide?", opp:"How high is the top of the slide?", adj:"How far is the bottom of the slide from the foot of the ladder?" },
      askA:"What angle does the slide make with the ground?", tag:{ hyp:"slide", opp:"ladder", adj:"along the ground" } }
  ];
  const CTXI = {}; CTX.forEach(c => { CTXI[c.id] = c; });
  const LETTERS = ["ABC", "PQR", "XYZ", "LMN", "DEF", "KLM", "STU"];
  /* turning and flipping the triangle: r quarter turns, then a mirror */
  const ORIS = [{ r:0, m:false }, { r:1, m:false }, { r:2, m:false }, { r:3, m:false }, { r:0, m:true }, { r:1, m:true }, { r:2, m:true }, { r:3, m:true }];
  function orient(p, o){ let [x, y] = p; for(let i = 0; i < (o.r || 0); i++) [x, y] = [-y, x]; if(o.m) x = -x; return [x, y]; }
  /* the triangle's corners: A (the angle), C (the right angle), B */
  function corners(opp, adj, o){ const P = { A:[0, 0], C:[adj, 0], B:[adj, opp] }; if(o) Object.keys(P).forEach(k => { P[k] = orient(P[k], o); }); return P; }
  /* a value in a range: whole numbers over a wide range, one decimal place over a narrow one */
  function niceIn(lo, hi){ const w = hi - lo, f = w > 8 ? 1 : 10; return Math.round((lo + Math.random() * w) * f) / f; }

  /* ---------------- the questions ---------------- */
  const ORIG = { r:0, m:false };
  function makeQ(tab, set){
    if(tab === 1){
      const fam = set.fam === "mix" ? pick(["345", "345", "51213", "81517", "72425"]) : set.fam, t = TRIPLE[fam];
      const steep = Math.random() < .4;
      return { tab, fam, rise:steep ? t[1] : t[0], run:steep ? t[0] : t[1], slope:t[2] };
    }
    if(tab === 2){
      const fam = set.fam === "mix" ? pick(["345", "51213", "81517"]) : set.fam, t = TRIPLE[fam];
      const L = pick(LETTERS).split(""), sh = shuffle([0, 1, 2]);
      return { tab, fam, rise:t[0], run:t[1], slope:t[2], L:{ A:L[sh[0]], B:L[sh[1]], C:L[sh[2]] } };
    }
    if(tab === 3){
      const mins = set.ang === "min" || (set.ang === "mix" && Math.random() < .5);
      return { tab, a:{ d:rnd(15, 75), m:mins ? rnd(1, 59) : 0 }, big:pick([5, 8, 10, 12, 15, 20]) };
    }
    const useCtx = () => set.ctx === "ctx" || (set.ctx === "mix" && Math.random() < .5);
    if(tab === 4){
      for(let t = 0; t < 120; t++){
        const fn = set.fn === "mix" ? pick(["sin", "cos", "tan"]) : set.fn, [top, bot] = RAT[fn];
        const want = set.unk === "top" ? top : set.unk === "bot" ? bot : pick([top, bot]);
        const known = want === top ? bot : top;
        const c = useCtx() ? pick(CTX) : null;
        const mins = set.ang === "min" || (set.ang === "mix" && Math.random() < .5);
        const [a0, a1] = c ? c.ang : [15, 75];
        const a = { d:rnd(a0, a1 - (mins ? 1 : 0)), m:mins ? rnd(1, 59) : 0 };
        const lr = c ? c.len[known] : [3, 30];
        const v = niceIn(lr[0], lr[1]);
        const T = fromAngle(angV(a), known, v), x = T[want];
        if(c && (x < c.len[want][0] * .6 || x > c.len[want][1] * 1.6)) continue;
        if(x < .4 || x > 400 || v < .3) continue;
        if(Math.abs(x - v) < .25) continue;
        const ori = !c && set.turn && Math.random() < .6 ? pick(ORIS.slice(1)) : ORIG;
        return { tab, fn, ctx:c ? c.id : null, a, known:{ r:known, v }, want, ori, u:c ? c.u : "cm" };
      }
      return DEFQ[4]();
    }
    if(tab === 5){
      for(let t = 0; t < 120; t++){
        const fn = set.fn === "mix" ? pick(["sin", "cos", "tan"]) : set.fn, [top, bot] = RAT[fn];
        const c = useCtx() ? pick(CTX) : null;
        const [a0, a1] = c ? c.ang : [12, 78];
        const ang = a0 + Math.random() * (a1 - a0);
        const lr = c ? c.len[bot] : [3, 30];
        const vb = niceIn(lr[0], lr[1]);
        const T = fromAngle(ang, bot, vb), f = vb >= 10 || isInt(vb) && Math.random() < .5 ? 1 : 10;
        const vt = Math.round(T[top] * f) / f;
        if(vt < .3 || Math.abs(vt - vb) < .2) continue;
        if(fn !== "tan" && vt >= vb) continue;
        if(c && (vt < c.len[top][0] * .6 || vt > c.len[top][1] * 1.6)) continue;
        const ori = !c && set.turn && Math.random() < .6 ? pick(ORIS.slice(1)) : ORIG;
        const k = shuffle([{ r:top, v:vt }, { r:bot, v:vb }]);
        return { tab, fn, ctx:c ? c.id : null, k, ori, u:c ? c.u : "cm" };
      }
      return DEFQ[5]();
    }
    return DEFQ[tab]();
  }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, fam:"345", rise:3, run:4, slope:5 }),
    2:() => ({ tab:2, fam:"345", rise:3, run:4, slope:5, L:{ A:"A", B:"B", C:"C" } }),
    3:() => ({ tab:3, a:{ d:40, m:0 }, big:12 }),
    4:() => ({ tab:4, fn:"sin", ctx:"ladder", a:{ d:70, m:0 }, known:{ r:"hyp", v:6 }, want:"opp", ori:ORIG, u:"m" }),
    5:() => ({ tab:5, fn:"tan", ctx:"ramp", k:[{ r:"opp", v:1.2 }, { r:"adj", v:8 }], ori:ORIG, u:"m" })
  };
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1 || q.tab === 2){
      Object.assign(R, { rise:q.rise, run:q.run, slope:q.slope, ang:atanD(q.rise / q.run), r1:q.rise / q.run, r2:q.rise / q.slope, r3:q.run / q.slope, L:q.L });
      return R;
    }
    if(q.tab === 3){
      const av = angV(q.a);
      return Object.assign(R, { a:q.a, as:angS(q.a), av, s:sinD(av), c:cosD(av), t:tanD(av), big:q.big });
    }
    const c = q.ctx ? CTXI[q.ctx] : null;
    R.c = c; R.u = q.u || (c ? c.u : "cm"); R.ori = q.ori || ORIG; R.fn = q.fn;
    [R.top, R.bot] = RAT[q.fn];
    if(q.tab === 4){
      const av = angV(q.a);
      Object.assign(R, { a:q.a, as:angS(q.a), av, known:q.known.r, kv:q.known.v, want:q.want, third:otherRole(q.known.r, q.want) });
      R.T = fromAngle(av, R.known, R.kv);
      R.one = oneTri(R.fn, av);
      R.k = R.kv / R.one[R.known];
      R.x = R.T[R.want];
      R.mode = R.want === R.top ? "mul" : "div";
      R.fv = FN[R.fn](av);
      R.keys = [...numKeys(R.kv), R.mode === "mul" ? "mul" : "div", R.fn, ...angKeys(q.a), "eq"];
      R.cres = calcShow(R.mode === "mul" ? R.kv * R.fv : R.kv / R.fv);
      return R;
    }
    const kt = q.k.find(o => o.r === R.top), kb = q.k.find(o => o.r === R.bot);
    Object.assign(R, { k:q.k, vt:kt.v, vb:kb.v, third:otherRole(R.top, R.bot) });
    R.rv = R.vt / R.vb;
    R.ans = INV[R.fn](R.rv);
    R.T = fromSides(R.top, R.vt, R.bot, R.vb);
    R.keys = ["shift", R.fn, ...numKeys(R.vt), "div", ...numKeys(R.vb), "eq"];
    R.cres = calcShow(R.ans);
    const d = toDMS(R.ans); R.dms = d; R.dmsS = `${d.d}°${d.m}′${vs(d.s)}″`;
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    if(q.tab === 4){
      const R = derive(q);
      if(!(R.av > 0 && R.av < 90)) return { ok:false, msg:"The angle must be between 0° and 90°." };
      if(!(R.kv > 0)) return { ok:false, msg:"The side must be more than 0." };
      if(!isFinite(R.x) || R.x <= 0) return { ok:false, msg:"That triangle can't be drawn." };
      return { ok:true };
    }
    if(q.tab === 5){
      const R = derive(q);
      if(!(R.vt > 0 && R.vb > 0)) return { ok:false, msg:"Both sides must be more than 0." };
      if(R.fn !== "tan" && R.vt >= R.vb) return { ok:false, msg:"The hypotenuse is the longest side: make it longer than the other side." };
      return { ok:true };
    }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.rise, q.run, q.a, q.known, q.want, q.k, q.ctx, q.fn]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, fam:"mix", ctx:"mix", fn:"mix", unk:"mix", ang:"deg", dp:1, ar:"deg", turn:false, pred:true, est:true, one:true, letters:true, soh:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, est:null, tags:null, drag:null, calc:false, mode1:"size" };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RC = { hyp:"cHyp", opp:"cOpp", adj:"cAdj" };
  const RW = (r, t) => `<span class="${RC[r]}">${t == null ? NAME[r] : t}</span>`;
  const TH = `<i class="lv">θ</i>`, XV = `<i class="lv cUnk">x</i>`;
  const UNIT = (R, s) => R.u ? `${s} ${R.u}` : s;
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  const keysText = keys => keys.map(k => /^\d$/.test(k) ? k : KEYCAP[k] ? KEYCAP[k][0] : k).join(" ").replace(/(\d) (?=\d)/g, "$1").replace(/(\d) · (\d)/g, "$1.$2").replace(/· (\d)/g, ".$1");
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1){
      const r = R.rise, n = R.run, h = R.slope, r1 = R.r1, r2 = R.r2, r3 = R.r3;
      const eqs = x => isInt(x * 1e4) ? "=" : "≈";
      add("one", "One right triangle", `This right triangle has a rise of ${r}, a run of ${n} and a sloping side of ${h}. θ is the angle where the sloping side meets the run.`,
        { w:[`rise ${NUM(r)}, run ${NUM(n)}, sloping side ${NUM(h)}`] });
      if(set.pred) add("guess", "Predict first", "Make every side twice as long. Does rise ÷ run double, halve, or stay the same? Choose one.", { live:true });
      add("two", "Twice as big", `Every side doubles: ${2 * r}, ${2 * n} and ${2 * h}. The angle θ stays the same, so the two triangles are the same shape: similar.`, { dur:1500, w:[{ tbl:1 }] });
      add("three", "Three times as big", `Every side is now 3 times as long: ${3 * r}, ${3 * n} and ${3 * h}. Still the same angle, still the same shape.`, { dur:1400 });
      add("rr", "Rise ÷ run", `${r} ÷ ${n} = ${2 * r} ÷ ${2 * n} = ${3 * r} ÷ ${3 * n} ${eqs(r1)} ${HIDE("v:r1", vs4(r1))}. The same for all three triangles.`, { dur:900, dyn:"rr" });
      add("more", "The other two ratios", `Rise ÷ sloping side ${eqs(r2)} ${HIDE("v:r2", vs4(r2))} and run ÷ sloping side ${eqs(r3)} ${HIDE("v:r3", vs4(r3))}, for all three triangles too.`,
        { dur:900, w:[`${FR("rise", "sloping")} ${eqs(r2)} ${NUM(vs4(r2))} <span class="wt">for all three</span>`, `${FR("run", "sloping")} ${eqs(r3)} ${NUM(vs4(r3))} <span class="wt">for all three</span>`] });
      add("why", "Why they stay the same", `Each side is multiplied by the same number, the scale factor. Dividing one side by another cancels it: ${2 * r} ÷ ${2 * n} = (2 × ${r}) ÷ (2 × ${n}) = ${r} ÷ ${n}.`,
        { w:[`(2 × ${r}) ÷ (2 × ${n}) = ${r} ÷ ${n}`] });
      add("drag", "Change the size, change the angle", "Drag the corner, or use ↑ and ↓. Change the size: the three ratios stay the same. Change the angle: they all change.", { live:true, dur:1100, w:[{ live:1 }] });
      add("names", "Each angle has its own ratios", "So each angle has its own three ratios. They have names: the sine, the cosine and the tangent of the angle. Tab 2 names the sides from the angle first.",
        { dur:700, w:[{ note:"same angle → same shape → same ratios" }] });
    } else if(q.tab === 2){
      const L = R.L, AB = L.A + L.B, BC = L.B + L.C, AC = L.A + L.C;
      add("hyp", "The hypotenuse", "The hypotenuse faces the right angle. It is always the longest side.", { w:[`${RW("hyp")}: faces the right angle`] });
      add("opp", "The opposite side", "Mark one of the other angles, θ. The opposite side is across from θ: it doesn't touch θ.", { dur:1100, w:[`${RW("opp")}: across from ${TH}`] });
      add("adj", "The adjacent side", "The adjacent side is next to θ, and isn't the hypotenuse. (Adjacent means next to.)", { dur:1100, w:[`${RW("adj")}: next to ${TH} (not the hypotenuse)`] });
      add("swap", "Look from the other angle", "Mark the other angle instead. The opposite and adjacent sides swap. The hypotenuse stays the same.", { dur:1400, w:[{ note:"the other angle: opposite and adjacent swap" }] });
      add("ratios", "Three ratios, three names", `From θ: sin θ = opposite ÷ hypotenuse = ${R.rise}/${R.slope}, cos θ = adjacent ÷ hypotenuse = ${R.run}/${R.slope}, tan θ = opposite ÷ adjacent = ${R.rise}/${R.run}.` + (set.soh ? " (SOH CAH TOA.)" : ""),
        { dur:1300, w:[`sin ${TH} = ${FR(RW("opp"), RW("hyp"))} = ${FR(R.rise, R.slope)}`, `cos ${TH} = ${FR(RW("adj"), RW("hyp"))} = ${FR(R.run, R.slope)}`, `tan ${TH} = ${FR(RW("opp"), RW("adj"))} = ${FR(R.rise, R.run)}`] });
      if(set.letters){
        add("letters", "With the triangle's letters", `In triangle ${L.A}${L.B}${L.C} the right angle is at ${L.C}. From the angle at ${L.A}: sin ${L.A} = ${BC}/${AB}, cos ${L.A} = ${AC}/${AB}, tan ${L.A} = ${BC}/${AC}.`,
          { dur:1100, w:[`sin ${L.A} = ${FR(BC, AB)}, &nbsp;cos ${L.A} = ${FR(AC, AB)}, &nbsp;tan ${L.A} = ${FR(BC, AC)}`] });
      }
      add("turn", "Your turn", "The triangle is turned round. Click each side to name it from the marked angle: hypotenuse, opposite or adjacent. Then check.", { live:true, dur:900 });
    } else if(q.tab === 3){
      const A = R.as, s4 = ap4(R.s), c4 = ap4(R.c), t4 = ap4(R.t), big = R.big;
      add("tri", `A ${A} angle`, `Any right triangle with a ${A} angle is the same shape. Its sides are named from the ${A} angle.`);
      add("shrink", "Shrink it to the 1-triangle", "Keep the angle and shrink the triangle until the hypotenuse is exactly 1 unit long. Call it the 1-triangle.", { dur:1500, w:[`hypotenuse = ${NUM(1)}`] });
      add("sin", `The opposite side is sin ${A}`, `In the 1-triangle, opposite ÷ hypotenuse = opposite ÷ 1, which is just the opposite side. So the opposite side IS sin ${A}: about ${HIDE("v:s", s4)}.`,
        { dur:1400, w:[`sin ${A} = ${FR(RW("opp"), 1)} ≈ ${NUM(HIDE("v:s", s4))}`] });
      add("cos", `The adjacent side is cos ${A}`, `In the same way, the adjacent side IS cos ${A}: about ${HIDE("v:c", c4)}.`,
        { dur:1100, w:[`cos ${A} = ${FR(RW("adj"), 1)} ≈ ${NUM(HIDE("v:c", c4))}`] });
      const ks = ["sin", ...angKeys(R.a), "eq"];
      add("calc", "On the calculator", `A calculator works it out to 10 figures. In degrees (DEG at the top of the screen), press ${keysText(ks)}. To 4 decimal places, sin ${A} ≈ ${HIDE("v:s", s4)}.`,
        { live:true, keys:ks, w:[{ keys:ks, res:HIDE("v:sc", calcShow(R.s)) }] });
      add("tan", `Make the adjacent side 1: tan ${A}`, `Stretch it, keeping the angle, until the adjacent side is 1. Now the opposite side is opposite ÷ adjacent = tan ${A}, about ${HIDE("v:t", t4)}: the rise for a run of 1, its gradient.`,
        { dur:1500, w:[`tan ${A} = ${FR(RW("opp"), 1)} ≈ ${NUM(HIDE("v:t", t4))}`, { keys:["tan", ...angKeys(R.a), "eq"], res:HIDE("v:tc", calcShow(R.t)) }] });
      add("turn", "Turn the angle", "Drag the corner round, or use ↑ and ↓. sin θ grows from 0 to 1 and cos θ shrinks from 1 to 0; at 45° they are equal. tan θ keeps growing as θ nears 90°.", { live:true, dur:1300, w:[{ live:3 }] });
      add("scale", "Every triangle is the 1-triangle scaled", `A ${A} triangle with a hypotenuse of ${big} is the 1-triangle made ${big} times as big, so its opposite side is ${big} × sin ${A} ≈ ${HIDE("v:big", vs(big * R.s))}. Tab 4 finds sides this way.`,
        { dur:1500, w:[`${big} × sin ${A} ≈ ${NUM(HIDE("v:big", fx(big * R.s, 2)))}`] });
    } else if(q.tab === 4){
      const A = R.as, fn = R.fn, kn = R.known, wt = R.want, kv = vs(R.kv), u = R.u, dp = DP();
      const xr = fx(R.x, dp), f4 = ap4(R.fv);
      add("sketch", R.c ? "Sketch it first" : "The triangle", R.c ? `The right triangle in the picture: the right angle, the ${A} angle, the side we know (${UNIT(R, kv)}) and the side we want, x.`
        : `Mark what we know: the ${A} angle and the side of ${UNIT(R, kv)}. The side we want is x.`, { dur:1300 });
      add("name", "Name the sides from the angle", `From the ${A} angle: ${UNIT(R, kv)} is the ${NAME[kn]} and x is the ${NAME[wt]}. The ${NAME[R.third]} isn't needed.`,
        { dur:1200, w:[`${UNIT(R, kv)} = ${RW(kn)}, &nbsp;${XV} = ${RW(wt)}`] });
      if(set.pred) add("pick", "Which ratio?", `Which ratio uses the ${NAME[kn]} and the ${NAME[wt]}? Choose one.`, { live:true });
      const fnTip = `${fn} = ${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}: it uses the ${NAME[kn]} and the ${NAME[wt]}.`;
      if(set.est) add("est", "Estimate first", "The triangle is drawn to scale. Drag the pink bar (or use ↑ and ↓) to estimate x.", { live:true, dur:800, dyn:"est" });
      if(set.one){
        const oneSide = fn === "tan" ? "adjacent side" : "hypotenuse";
        add("one", "The 1-triangle", `${set.pred ? "" : fnTip + " "}The ${A} triangle with ${oneSide} 1: its ${NAME[RAT[fn][0]]} is ${fn} ${A} ≈ ${f4}.`, { dur:1500, w:[{ rt:1 }] });
        add("scale", R.k < 1 ? "Scale it down" : "Scale it up", R.mode === "mul" ? `Our triangle is the 1-triangle with every side multiplied by ${kv}, so x = ${kv} × ${fn} ${A}.`
          : `The 1-triangle's ${NAME[kn]} (${fn} ${A}) has to become ${kv}, so the scale factor is ${kv} ÷ ${fn} ${A}. Its ${NAME[wt]} is 1, so x = 1 × ${kv} ÷ ${fn} ${A} = ${kv} ÷ ${fn} ${A}.`, { dur:1900 });
      }
      add("eq", "Write it as an equation", R.mode === "mul" ? `${fn} ${A} = x ÷ ${kv}. Multiply both sides by ${kv}: x = ${kv} × ${fn} ${A}.`
        : `${fn} ${A} = ${kv} ÷ x. Multiply both sides by x, then divide by ${fn} ${A}: x = ${kv} ÷ ${fn} ${A}.`,
        { dur:1000, w:R.mode === "mul" ? [`${fn} ${A} = ${FR(XV, kv)}`, `${XV} = ${kv} × ${fn} ${A}`] : [`${fn} ${A} = ${FR(kv, XV)}`, `${XV} × ${fn} ${A} = ${kv}`, `${XV} = ${FR(kv, fn + " " + A)}`] });
      add("calc", "On the calculator", `In degrees (DEG at the top of the screen), press ${keysText(R.keys)}.`, { live:true, keys:R.keys, w:[{ keys:R.keys, res:HIDE("v:cres", R.cres) }] });
      add("ans", "The answer", `x ≈ ${HIDE("v:x", xr)}${u ? " " + u : ""} (${dpWords(dp)}). ` + checkSide(R), { dur:1100, dyn:"ans4", w:[`${XV} ≈ ${NUM(HIDE("v:x", xr))}${u ? `<span class="un">${u}</span>` : ""}`] });
    } else {
      const fn = R.fn, top = R.top, bot = R.bot, vt = vs(R.vt), vb = vs(R.vb), how = set.ar, rA = roundAng(R.ans, how);
      add("sketch", R.c ? "Sketch it first" : "The triangle", R.c ? `The right triangle in the picture: the right angle, the two sides we know and the angle we want, θ.` : `Mark the two sides we know and the angle we want, θ.`, { dur:1300 });
      add("name", "Name the sides from the angle", `From θ: ${UNIT(R, vt)} is the ${NAME[top]} and ${UNIT(R, vb)} is the ${NAME[bot]}.`, { dur:1200, w:[`${UNIT(R, vt)} = ${RW(top)}, &nbsp;${UNIT(R, vb)} = ${RW(bot)}`] });
      if(set.pred) add("pick", "Which ratio?", `Which ratio uses the ${NAME[top]} and the ${NAME[bot]}? Choose one.`, { live:true });
      if(set.est) add("est", "Estimate first", "The triangle is drawn to scale. Drag the pink line (or use ↑ and ↓) to estimate the angle θ.", { live:true, dur:800 });
      const r4 = ap4(R.rv);
      add("ratio", `Shrink it: the ${NAME[bot]} becomes 1`, `Divide every side by ${vb}: the ${NAME[bot]} becomes 1 and the ${NAME[top]} becomes ${vt} ÷ ${vb} ≈ ${r4}. That is ${fn} θ.`,
        { dur:1700, w:[`${fn} ${TH} = ${FR(vt, vb)} ≈ ${NUM(r4)}`] });
      add("sweep", "Which angle has this ratio?", `Turn the 1-triangle from 0° until its ${NAME[top]} is ${r4}${fn === "cos" ? " (the adjacent side shrinks as the angle grows)" : ""}. It happens at about ${HIDE("v:a1", fx(R.ans, 1))}°.`, { dur:2600, sweep:true });
      add("inv", `Undo ${fn} with ${fn}⁻¹`, `${fn}⁻¹ answers the question "which angle has this ${fn}?": θ = ${fn}⁻¹(${vt} ÷ ${vb}). In degrees, press ${keysText(R.keys)}.`,
        { live:true, keys:R.keys, dur:1200, w:[`${TH} = ${fn}<sup>−1</sup>(${FR(vt, vb)})`, { keys:R.keys, res:HIDE("v:ans", R.cres) }] });
      if(how === "min"){
        const d = R.dms, mins = (R.ans - d.d) * 60;
        add("dms", "Degrees and minutes", `${fx(R.ans, 4)}° is ${d.d}° and ${fx(R.ans - d.d, 4)} of a degree. A degree has 60 minutes: ${fx(R.ans - d.d, 4)} × 60 ≈ ${fx(mins, 1)}′. Press °′″ to see it: ${R.dmsS}. To the nearest minute, θ ≈ ${HIDE("v:rA", rA.s)}.`,
          { live:true, keys:[...R.keys, "dms"], w:[`${fx(R.ans - d.d, 4)} × 60 ≈ ${NUM(fx(mins, 1))}′`, { keys:[...R.keys, "dms"], res:HIDE("v:dms", R.dmsS) }] });
      }
      add("ans", "The answer", `θ ≈ ${HIDE("v:rA", rA.s)} (${rA.words}). ` + checkAng(R, rA), { dur:1100, dyn:"ans5", w:[`${TH} ≈ ${NUM(HIDE("v:rA", rA.s))}`] });
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  const vs4 = x => { const r = Math.round(x * 1e4) / 1e4; return isInt(r) ? String(r) : String(Number(r.toFixed(4))); };
  function checkSide(R){
    const dp = DP(), xr = fx(R.x, dp), kv = vs(R.kv);
    if(R.want === "hyp") return `Check: the hypotenuse is the longest side, and ${xr} is more than ${kv}.`;
    if(R.known === "hyp") return `Check: it is shorter than the hypotenuse (${kv}).`;
    const big = R.av > 45 ? "opp" : "adj";
    return `Check: the angle is ${R.av > 45 ? "more" : "less"} than 45°, so the ${NAME[big]} side is the longer one${(R.want === big) === (R.x > R.kv) ? "" : "?"}.`;
  }
  function checkAng(R, rA){
    const other = roundAng(90 - R.ans, S.set.ar);
    return `Check: the other angle is 90° − θ ≈ ${other.s}. The smaller angle faces the shorter side: ${R.T.opp < R.T.adj ? "θ faces the shorter side, so θ is less than 45°" : "θ faces the longer side, so θ is more than 45°"}.`;
  }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "rr" && S.set.pred && S.vote){
      return s.tip + (S.vote === "same" ? " Our prediction was right." : ` We predicted it would ${S.vote === "dbl" ? "double" : "halve"}: both sides doubled, so their ratio didn't change.`);
    }
    if(s.dyn === "ans4" && S.set.est && S.est != null){
      const e = S.est, close = Math.abs(e - R.x) <= Math.max(.15 * R.x, .2);
      return s.tip + ` Our estimate was ${vs(e)}: ${close ? "close" : e > R.x ? "too big" : "too small"}.`;
    }
    if(s.dyn === "ans5" && S.set.est && S.est != null){
      const e = S.est, close = Math.abs(e - R.ans) <= 5;
      return s.tip + ` Our estimate was ${Math.round(e)}°: ${close ? "close" : e > R.ans ? "too big" : "too small"}.`;
    }
    return s.tip;
  }
  /* which ratio fits (tabs 4 and 5) */
  const fnOk = R => R.fn;

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20L22 6z"/><path d="M2 20h12v-8"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h17V5z"/><path d="M16 19v-4h4"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20A16 16 0 0 1 20 4" stroke-dasharray="2 3"/><path d="M4 20 16 8v12z"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h17V6z"/><path d="M22 9v8"/></svg>`,
    5:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h17V7z"/><path d="M9 20a6 6 0 0 0-1.2-3.6"/></svg>`
  };
  const TAG = { 1:"Similar triangles", 2:"Naming the sides", 3:"sin, cos and tan", 4:"Find a side", 5:"Find an angle" };
  /* a small drawing of the triangle for the card */
  function figSVG(R, o){
    o = o || {};
    const W = 380, H = 200, P = corners(o.opp, o.adj, o.ori || ORIG), pts = [P.A, P.B, P.C];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 120) / Math.max(1e-6, x1 - x0), (H - 70) / Math.max(1e-6, y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 + y1 * s;
    const T = p => [ox + p[0] * s, oy - p[1] * s];
    const A = T(P.A), B = T(P.B), C = T(P.C), cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const side = { hyp:[A, B], opp:[C, B], adj:[A, C] };
    let h = `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polygon points="${[A, B, C].map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>`;
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), q = 14;
    h += `<path d="M${(C[0] + u1[0] * q).toFixed(1)} ${(C[1] + u1[1] * q).toFixed(1)} L${(C[0] + u1[0] * q + v1[0] * q).toFixed(1)} ${(C[1] + u1[1] * q + v1[1] * q).toFixed(1)} L${(C[0] + v1[0] * q).toFixed(1)} ${(C[1] + v1[1] * q).toFixed(1)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
    (o.labels || []).forEach(([r, txt, col]) => {
      const [p1, p2] = side[r], m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], n = outN(p1, p2, cen);
      const a = Math.abs(n[0]) > .45 ? (n[0] > 0 ? "start" : "end") : "middle";
      const y = m[1] + n[1] * 16 + (a === "middle" ? (n[1] > 0 ? 14 : -4) : 6);
      h += `<text x="${(m[0] + n[0] * 14).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" font-size="19" fill="${col || "#0f172a"}">${txt}</text>`;
    });
    if(o.ang){
      const a1 = Math.atan2(C[1] - A[1], C[0] - A[0]), a2 = Math.atan2(B[1] - A[1], B[0] - A[0]);
      let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
      const r = 26, e1 = [A[0] + r * Math.cos(a1), A[1] + r * Math.sin(a1)], e2 = [A[0] + r * Math.cos(a2), A[1] + r * Math.sin(a2)], bi = a1 + d / 2;
      h += `<path d="M${e1[0].toFixed(1)} ${e1[1].toFixed(1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e2[0].toFixed(1)} ${e2[1].toFixed(1)}" fill="none" stroke="#7c3aed" stroke-width="2.2"/>`;
      const lw = o.ang[0].length * 9 + 6, dd = Math.max(r + 16, (lw / 2 + 4) / Math.max(.12, Math.sin(Math.abs(d) / 2)));
      const lx = A[0] + Math.cos(bi) * Math.min(dd, 120), ly = A[1] + Math.sin(bi) * Math.min(dd, 120) + 6;
      h += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="18" fill="${o.ang[1] || "#7c3aed"}">${o.ang[0]}</text>`;
    }
    if(o.L) [["A", A], ["B", B], ["C", C]].forEach(([k, p]) => { const d = norm(sub2(p, cen)); h += `<text x="${(p[0] + d[0] * 16).toFixed(1)}" y="${(p[1] + d[1] * 16 + 6).toFixed(1)}" text-anchor="middle" font-size="18" fill="#475569" font-style="italic">${o.L[k]}</text>`; });
    return h + `</svg>`;
  }
  const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  /* the normal to a side, pointing away from the triangle's centre */
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1) return { t:"Same angle, same shape?", s:"Right triangles that are similar",
      slot:`A right triangle has a rise of ${NUM(R.rise)} and a run of ${NUM(R.run)}. Make it 2 times and 3 times as big.` + figSVG(R, { opp:R.rise, adj:R.run, labels:[["opp", R.rise, "#c2410c"], ["adj", R.run, "#1d4ed8"], ["hyp", R.slope]], ang:["θ"] }),
      word:true, note:"What changes, and what stays the same?" };
    if(q.tab === 2) return { t:"Which side is which?", s:"Hypotenuse, opposite, adjacent",
      slot:`Every side of a right triangle has a name. Two of the names depend on which angle you look from.` + figSVG(R, { opp:R.rise, adj:R.run, ang:["θ"] }),
      word:true, note:"Name the sides from the angle θ." };
    if(q.tab === 3) return { t:`How big is sin ${R.as}?`, s:"The 1-triangle", slot:`sin ${R.as} = ?`, word:false, note:`What does sin ${R.as} actually measure?` };
    const dp = DP();
    if(q.tab === 4){
      const c = R.c, u = R.u;
      if(c) return { t:"Find the side", s:"Scale the 1-triangle", slot:`${c.intro[R.known](vs(R.kv))} ${c.angle(R.as)} ${c.ask[R.want]}`, word:true, note:`Give the answer ${dpWords(dp)}.` };
      return { t:"Find the side", s:"Scale the 1-triangle", slot:`Find ${XV}.` + figSVG(R, { opp:R.T.opp, adj:R.T.adj, ori:R.ori, labels:[[R.known, `${vs(R.kv)} ${u}`], [R.want, "x", "#db2777"]], ang:[R.as] }),
        word:true, note:`Give the answer ${dpWords(dp)}.` };
    }
    const c = R.c, k1 = R.k[0], k2 = R.k[1], rw = roundAng(1, S.set.ar).words;
    if(c) return { t:"Find the angle", s:"Undo the ratio", slot:`${c.intro[k1.r](vs(k1.v))} ${c.fact[k2.r](vs(k2.v))} ${c.askA}`, word:true, note:`Give the angle ${rw}.` };
    return { t:"Find the angle", s:"Undo the ratio", slot:`Find the angle ${TH}.` + figSVG(R, { opp:R.T.opp, adj:R.T.adj, ori:R.ori, labels:R.k.map(o => [o.r, `${vs(o.v)} ${R.u}`]), ang:["θ", "#db2777"] }),
      word:true, note:`Give the angle ${rw}.` };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. Each scene fits its own triangles to the board,
     so a change of size on the board is a camera move. Colours by role: opposite orange, adjacent blue,
     hypotenuse ink, tan green, the angle purple, the unknown pink.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null };
  const COL = { opp:"#ea580c", oppD:"#c2410c", adj:"#2563eb", adjD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", hyp:"#0f172a", ang:"#7c3aed", unk:"#db2777",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", line:"#334155" };
  const RCOL = { hyp:COL.hyp, opp:COL.opp, adj:COL.adj }, RLAB = { hyp:COL.hyp, opp:COL.oppD, adj:COL.adjD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [o]…[/] orange, [b] blue, [g] green, [p] purple, [e] pink, [m] muted, [k] ink, [a] answer ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.oppD, b:COL.adjD, g:COL.tanD, p:COL.ang, e:COL.unk, m:COL.muted, k:COL.ink, a:COL.ans };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[obgpemka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[obgpemka/]\]/g, "").length;
  /* text widths, measured with the page's own fonts (cached; cleared when the fonts arrive) */
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls;
    let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), lbl = /lbl/.test(cls);
      let main = String(s).replace(/\^\{[^}]*\}/g, "").replace(/\[[obgpemka/]\]/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      if(lbl) main = main.toUpperCase();
      MC.font = `${ui ? (lbl ? 900 : 850) : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100 + (lbl ? main.length * .06 : 0);
      if(!(w1 > 0)) w1 = visLen(s) * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- fitting model points (y up) into a box on the board ---------------- */
  function fitTo(pts, box){
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0);
    const s = Math.min(box.w / bw, box.h / bh);
    const ox = box.x + (box.w - bw * s) / 2 - x0 * s, oy = box.y + (box.h - bh * s) / 2 + y1 * s;
    return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 3.4 : o.l), Rr = u * (o.r == null ? 3.2 : o.r) + (o.right || 0), T = u * (o.t == null ? 2.4 : o.t) + (o.top || 0), B = u * (o.b == null ? 3 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  const cenOf = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  function orientInv(p, o){ let [x, y] = p; if(o.m) x = -x; for(let i = 0; i < (o.r || 0); i++) [x, y] = [y, -x]; return [x, y]; }

  /* ---------------- sprite makers ---------------- */
  function triSp(sp, key, A, B, C, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, col = o.col || {}, sw = o.sw || {}, so = o.so || {};
    sp.push({ t:"poly", k:key + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:o.fill || "rgba(148,163,184,.08)", o:op, z:0 });
    [["AB", A, B], ["BC", B, C], ["AC", A, C]].forEach(([n, p, q]) => {
      sp.push({ t:"ln", k:key + ":" + n, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:col[n] || COL.ink, sw:sw[n] || 2.8, dash:o.dash && o.dash[n], o:op * (so[n] == null ? 1 : so[n]), z:1 });
    });
    if(o.ra !== false) sp.push(raSp(key + ":ra", C, A, B, op));
  }
  function raSp(key, C, A, B, op){
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .22 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:op, z:1 };
  }
  /* a label outside a side, away from the triangle */
  function outLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * 1.0, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off == null ? u * .62 : o.off;
    const a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    const x = m[0] + n[0] * off, y = m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34);
    return { t:"tx", k:key, x, y, h, fs, a, cls:o.cls || "mt", c:o.c || COL.ink, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 3, alts:o.alts };
  }
  /* where an upright label goes outside a side, at a distance */
  function outPos(p1, p2, cen, off, fs){
    const m = mid(p1, p2), n = outN(p1, p2, cen), a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    return { x:m[0] + n[0] * off, y:m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34), a, rot:0 };
  }
  /* a name written along the inside of a side, kept upright */
  function inLab(key, p1, p2, cen, h, c, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * .74, m = mid(p1, p2), n = outN(p1, p2, cen), len = dist(p1, p2);
    if(txW(h, fs, "ui") > len - u * 1.6) return null;
    let rot = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
    if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const x = m[0] - n[0] * fs * .95, y = m[1] - n[1] * fs * .95;
    const alts = [Object.assign(outPos(p1, p2, cen, G.u * 2.1, fs), { rx:0, ry:0 }), Object.assign(outPos(p1, p2, cen, G.u * 3.1, fs), { rx:0, ry:0 })];
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:"ui lbl", c, o:o.o == null ? 1 : o.o, z:2, pri:1, alts, drop:true };
  }
  /* an angle's arc at V between the sides to P and to Q, and its label */
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.ang, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill });
    if(o.lab){
      const fs = o.fs || u * .98, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + fs * .85, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.abs(d) / 2)));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = d1[0] * d2[0] + d1[1] * d2[1];
      /* outside an arm, just beyond the arc */
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34, a:"middle", rot:0 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34, a:"middle", rot:0 };
      const inside = dd <= near * .8 ? { x:V[0] + Math.cos(bi) * dd, y:V[1] + Math.sin(bi) * dd + fs * .34, a:"middle", rot:0 } : null;
      const cands = [inside, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      sp.push(Object.assign({ t:"tx", k:key + "L", h:o.lab, fs, cls:"mt", c:o.lc || c, o:op, z:2, halo:true, pri:4, alts:cands.slice(1) }, cands[0]));
    }
  }
  /* a dimension line beside a side: |<--- 12 --->| */
  function dimSp(key, p1, p2, cen, off, h, c, o){
    o = o || {};
    const n = outN(p1, p2, cen);
    return { t:"dim", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], h, c:c || COL.ink, fs:o.fs || G.u * .9, o:o.o == null ? 1 : o.o, z:2 };
  }
  /* a ruler beside a side, marked in tenths of a unit */
  function rulSp(key, p1, p2, cen, len, c, o){
    o = o || {};
    const n = outN(p1, p2, cen), off = o.off == null ? G.u * .45 : o.off;
    return { t:"rul", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], len, c:c || COL.soft, o:o.o == null ? 1 : o.o, z:1 };
  }
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:2, halo:true }, o || {});

  /* ---------------- the pictures behind the context questions (opacity only) ---------------- */
  function sceneSVG(id, A, B, C){
    const u = G.u, gy = Math.max(A[1], C[1]), lx = Math.min(A[0], C[0]), rx = Math.max(A[0], C[0]);
    const f = v => v.toFixed(1);
    const ground = `<rect x="0" y="${f(gy)}" width="${f(G.W)}" height="${f(u * 1.3)}" fill="#ecfccb" opacity=".8"/><line x1="0" y1="${f(gy)}" x2="${f(G.W)}" y2="${f(gy)}" stroke="#84cc16" stroke-width="3"/>`;
    const along = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let h = "";
    if(id === "ladder"){
      const wx = B[0] > A[0] ? B[0] : B[0] - u * 1.6;
      h += `<rect x="${f(wx)}" y="${f(B[1] - u * 2.6)}" width="${f(u * 1.6)}" height="${f(gy - B[1] + u * 2.6)}" fill="#e7e5e4" stroke="#a8a29e" stroke-width="2"/>`;
      for(let y = gy - u * .9; y > B[1] - u * 2.4; y -= u * .9) h += `<line x1="${f(wx)}" y1="${f(y)}" x2="${f(wx + u * 1.6)}" y2="${f(y)}" stroke="#d6d3d1" stroke-width="1.4"/>`;
      const d = norm(sub2(B, A)), nrm = [-d[1] * u * .32, d[0] * u * .32];
      h += `<line x1="${f(A[0] + nrm[0])}" y1="${f(A[1] + nrm[1])}" x2="${f(B[0] + nrm[0])}" y2="${f(B[1] + nrm[1])}" stroke="#b45309" stroke-width="3.2" stroke-linecap="round"/>`;
      h += `<line x1="${f(A[0] - nrm[0])}" y1="${f(A[1] - nrm[1])}" x2="${f(B[0] - nrm[0])}" y2="${f(B[1] - nrm[1])}" stroke="#b45309" stroke-width="3.2" stroke-linecap="round"/>`;
      const L = dist(A, B), nR = Math.max(3, Math.floor(L / (u * 1.1)));
      for(let i = 1; i < nR; i++){ const p = along(A, B, i / nR); h += `<line x1="${f(p[0] + nrm[0])}" y1="${f(p[1] + nrm[1])}" x2="${f(p[0] - nrm[0])}" y2="${f(p[1] - nrm[1])}" stroke="#d97706" stroke-width="2.2"/>`; }
    } else if(id === "ramp"){
      h += `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(C[0])},${f(C[1])}" fill="#d6d3d1" opacity=".75"/>`;
      const dx = B[0] > A[0] ? 1 : -1;
      h += `<rect x="${f(dx > 0 ? B[0] : B[0] - u * 4)}" y="${f(B[1] - u * .35)}" width="${f(u * 4)}" height="${f(u * .7)}" fill="#a16207" opacity=".85" rx="2"/>`;
      h += `<rect x="${f(dx > 0 ? B[0] + u * 3.2 : B[0] - u * 3.6)}" y="${f(B[1] + u * .35)}" width="${f(u * .4)}" height="${f(gy - B[1] - u * .35)}" fill="#a16207" opacity=".7"/>`;
    } else if(id === "kite"){
      const s = u * 1.3, kx = B[0], ky = B[1];
      h += `<path d="M${f(kx)} ${f(ky - s)} L${f(kx + s * .75)} ${f(ky)} L${f(kx)} ${f(ky + s * 1.3)} L${f(kx - s * .75)} ${f(ky)} Z" fill="#f472b6" stroke="#be185d" stroke-width="1.6"/>`;
      h += `<path d="M${f(kx - s * .75)} ${f(ky)} L${f(kx + s * .75)} ${f(ky)} M${f(kx)} ${f(ky - s)} L${f(kx)} ${f(ky + s * 1.3)}" stroke="#be185d" stroke-width="1"/>`;
      h += `<path d="M${f(kx)} ${f(ky + s * 1.3)} q ${f(s * .6)} ${f(s * .8)} 0 ${f(s * 1.5)} q ${f(-s * .6)} ${f(s * .7)} 0 ${f(s * 1.4)}" fill="none" stroke="#be185d" stroke-width="1.4"/>`;
      h += `<path d="M${f(A[0] - u * .35)} ${f(A[1] + u * .5)} L${f(A[0])} ${f(A[1] - u * .25)} L${f(A[0] + u * .35)} ${f(A[1] + u * .5)} Z" fill="#78716c"/>`;
    } else if(id === "tree"){
      const tw = u * .7, top = B[1], cr = Math.min(u * 2.6, (gy - top) * .38);
      h += `<rect x="${f(C[0] - tw / 2)}" y="${f(top + cr * .9)}" width="${f(tw)}" height="${f(gy - top - cr * .9)}" fill="#92400e" opacity=".85"/>`;
      h += `<circle cx="${f(C[0])}" cy="${f(top + cr)}" r="${f(cr)}" fill="#86efac" stroke="#16a34a" stroke-width="1.6" opacity=".9"/>`;
      h += `<rect x="${f(lx)}" y="${f(gy - u * .08)}" width="${f(rx - lx)}" height="${f(u * .42)}" fill="#475569" opacity=".38" rx="2"/>`;
      const d = norm(sub2(B, A)), sx = clamp(B[0] + d[0] * u * 3.2, u * 1.4, G.W - u * 1.4), sy = clamp(B[1] + d[1] * u * 3.2, u * 1.4, G.H);
      h += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(u * 1.05)}" fill="#facc15" stroke="#f59e0b" stroke-width="2"/>`;
      for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4; h += `<line x1="${f(sx + Math.cos(a) * u * 1.4)}" y1="${f(sy + Math.sin(a) * u * 1.4)}" x2="${f(sx + Math.cos(a) * u * 1.9)}" y2="${f(sy + Math.sin(a) * u * 1.9)}" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>`; }
    } else if(id === "wire"){
      const mw = u * .5;
      h += `<rect x="${f(C[0] - mw / 2)}" y="${f(B[1] - u * 1.4)}" width="${f(mw)}" height="${f(gy - B[1] + u * 1.4)}" fill="#94a3b8" stroke="#64748b" stroke-width="1.4"/>`;
      h += `<circle cx="${f(C[0])}" cy="${f(B[1] - u * 1.5)}" r="${f(u * .3)}" fill="#dc2626"/>`;
      h += `<path d="M${f(A[0] - u * .35)} ${f(A[1] + u * .5)} L${f(A[0])} ${f(A[1] - u * .25)} L${f(A[0] + u * .35)} ${f(A[1] + u * .5)} Z" fill="#78716c"/>`;
    } else if(id === "roof"){
      const A2 = [2 * C[0] - A[0], A[1]], wallH = u * 4.2, l = Math.min(A[0], A2[0]), r = Math.max(A[0], A2[0]);
      h += `<rect x="${f(l + u * .5)}" y="${f(A[1])}" width="${f(r - l - u)}" height="${f(wallH)}" fill="#fef3c7" stroke="#d6d3d1" stroke-width="2"/>`;
      h += `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(A2[0])},${f(A2[1])}" fill="#fca5a5" opacity=".55" stroke="#b91c1c" stroke-width="1.6"/>`;
      h += `<rect x="${f(C[0] - u * .8)}" y="${f(A[1] + wallH - u * 2.4)}" width="${f(u * 1.6)}" height="${f(u * 2.4)}" fill="#a16207" opacity=".7"/>`;
      h += `<line x1="0" y1="${f(A[1] + wallH)}" x2="${f(G.W)}" y2="${f(A[1] + wallH)}" stroke="#84cc16" stroke-width="3"/>`;
      return `<g>${h}</g>`;
    } else if(id === "slide"){
      const d = norm(sub2(B, C)), nr = [u * .35, 0];
      [1, -1].forEach(sg => { h += `<line x1="${f(C[0] + sg * nr[0])}" y1="${f(C[1])}" x2="${f(B[0] + sg * nr[0])}" y2="${f(B[1] - u * .6)}" stroke="#64748b" stroke-width="2.6"/>`; });
      const L = dist(B, C), nR = Math.max(3, Math.floor(L / (u * 1.1)));
      for(let i = 1; i < nR; i++){ const p = along(C, B, i / nR); h += `<line x1="${f(p[0] - nr[0])}" y1="${f(p[1])}" x2="${f(p[0] + nr[0])}" y2="${f(p[1])}" stroke="#94a3b8" stroke-width="2"/>`; }
      const n2 = norm(sub2(B, A)), pn = [-n2[1] * u * .35, n2[0] * u * .35];
      h += `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(B[0] + pn[0])},${f(B[1] + pn[1])} ${f(A[0] + pn[0])},${f(A[1] + pn[1])}" fill="#60a5fa" opacity=".7"/>`;
    }
    return `<g>${ground}${h}</g>`;
  }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .7 : G.u * 2.9);
      if(s.place === "side"){ if(G.wide) r.right = Math.max(r.right, G.cw + G.u * .6); else r.bot = Math.max(r.bot, h ? h + G.u * .6 : s.hh || G.u * 6.5); }
    });
    return r;
  }

  /* ---------------- tab 1: same shape ---------------- */
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "drag")) return live1(k, res);
    const km = atS(k, "three") ? 3 : atS(k, "two") ? 2 : 1;
    const F = fitTo([[0, 0], [R.run * km, 0], [R.run * km, R.rise * km]], boxFor(Object.assign({ l:4.4, b:4.8, t:3.6, r:3.4 }, res)));
    const A = F.P([0, 0]);
    const fills = { 1:"rgba(124,58,237,.12)", 2:"rgba(124,58,237,.07)", 3:"rgba(124,58,237,.04)" };
    [3, 2, 1].forEach(f => {
      if(f > km) return;
      const C = F.P([R.run * f, 0]), B = F.P([R.run * f, R.rise * f]), cen = cenOf(A, B, C);
      triSp(sp, "t" + f, A, B, C, { fill:fills[f], col:{ AB:COL.ink, BC:COL.opp, AC:COL.adj }, sw:{ AB:2.6, BC:3.4, AC:2.6 } });
      sp.push(outLab("lr" + f, C, B, cen, `[o]${vs(R.rise * f)}[/]`, { fs:u * .98 }));
      sp.push(dimSp("dr" + f, A, C, cen, u * (.95 + (f - 1) * 1.35), `[b]${vs(R.run * f)}[/]`, COL.adj));
      sp.push(dimSp("ds" + f, A, B, cen, u * (.95 + (f - 1) * 1.35), `${vs(R.slope * f)}`, COL.ink));
      if(isS(k, "one") || (f === 1 && k <= (IDX.guess || IDX.one))){
        const C1 = C, B1 = B;
        [["nr", C1, B1, "rise", COL.oppD], ["nu", A, C1, "run", COL.adjD], ["ns", A, B1, "sloping side", COL.ink]].forEach(([kk, p, q, t, c]) => { const s = inLab(kk + f, p, q, cen, t, c); if(s) sp.push(s); });
      }
    });
    const C1 = F.P([R.run, 0]), B1 = F.P([R.run, R.rise]);
    arcSp(sp, "th", A, C1, B1, { r:u * 1.6, lab:"θ" });
    return sp;
  }
  function initLive1(){ const R = S.R; S.live = { h:R.slope * 3, ang:R.ang, h0:R.slope }; }
  function live1(k, res){
    const R = S.R, u = G.u, sp = [];
    if(!S.live || S.live.tab !== 1){ initLive1(); S.live.tab = 1; }
    const L = S.live, Hm = L.h0 * 3.4;
    const F = fitTo([[0, 0], [Hm, 0], [Hm, Hm * .96]], boxFor(Object.assign({ l:3.6, b:3.4, t:2.6, r:3.4 }, res)));
    const cs = cosD(L.ang), sn = sinD(L.ang);
    const A = F.P([0, 0]), C = F.P([L.h * cs, 0]), B = F.P([L.h * cs, L.h * sn]), cen = cenOf(A, B, C);
    triSp(sp, "t3", A, B, C, { fill:"rgba(124,58,237,.06)", col:{ AB:COL.ink, BC:COL.opp, AC:COL.adj }, sw:{ AB:2.6, BC:3.4, AC:2.6 } });
    sp.push(outLab("lr3", C, B, cen, `[o]${fx(L.h * sn, 1)}[/]`, { fs:u * .95 }));
    sp.push(outLab("lu3", A, C, cen, `[b]${fx(L.h * cs, 1)}[/]`, { fs:u * .95 }));
    sp.push(outLab("ls3", A, B, cen, `${fx(L.h, 1)}`, { fs:u * .95 }));
    arcSp(sp, "th", A, C, B, { r:u * 1.6, lab:`${fx(L.ang, 1)}°` });
    /* the guide for the handle: along the ray (size) or round an arc (angle) */
    if(S.mode1 === "size"){
      const E = F.P([Hm * cs * .98, Hm * sn * .98]);
      sp.push({ t:"ln", k:"guide", x1:A[0], y1:A[1], x2:E[0], y2:E[1], c:COL.ang, sw:1.6, dash:"4 6", o:.55, z:0 });
    } else {
      sp.push({ t:"arc", k:"guideA", x:A[0], y:A[1], r:L.h * F.s, a1:-5 * D2R, a2:-85 * D2R, c:COL.ang, o:.5, z:0, dash:"4 6" });
    }
    sp.push({ t:"hdl", k:"h1", x:B[0], y:B[1], r:u * .62, c:COL.ang, z:3 });
    G.lv = { F, A };
    return sp;
  }

  /* ---------------- tab 2: name the sides ---------------- */
  const ROLEOF = { A:{ AB:"hyp", BC:"opp", AC:"adj" }, B:{ AB:"hyp", AC:"opp", BC:"adj" } };
  function newTags(){
    const ori = pick(ORIS.slice(1)), mark = Math.random() < .5 ? "A" : "B";
    S.tags = { ori, mark, t:{ AB:null, BC:null, AC:null }, done:false, right:0, tries:(S.tags ? S.tags.tries : 0), score:(S.tags ? S.tags.score : 0) };
  }
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id;
    const turn = atS(k, "turn");
    if(turn && !S.tags) newTags();
    const ori = turn ? S.tags.ori : ORIG;
    const mark = turn ? S.tags.mark : isS(k, "hyp") ? null : isS(k, "swap") ? "B" : "A";
    const P = corners(R.rise, R.run, ori);
    const F = fitTo([P.A, P.B, P.C], boxFor(Object.assign({ l:4.4, r:4.2, t:3.2, b:3.8 }, res)));
    const A = F.P(P.A), B = F.P(P.B), C = F.P(P.C), cen = cenOf(A, B, C);
    const geo = { AB:[A, B], BC:[B, C], AC:[A, C] };
    const roles = mark ? ROLEOF[mark] : { AB:"hyp" };
    const shown = turn ? {} : { hyp:true, opp:atS(k, "opp"), adj:atS(k, "adj") };
    const col = {}, sw = {};
    Object.keys(geo).forEach(g => {
      const r = roles[g];
      if(turn){
        const tg = S.tags.t[g];
        col[g] = S.tags.done ? (tg === r ? COL.ans : COL.unk) : tg ? RCOL[tg] : COL.soft; sw[g] = tg ? 3.4 : 2.4;
      } else { col[g] = r && shown[r] ? RCOL[r] : COL.soft; sw[g] = r && shown[r] ? 3.6 : 2.2; }
    });
    triSp(sp, "t", A, B, C, { fill:"rgba(124,58,237,.06)", col, sw });
    Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], r = roles[g];
      let name = null, c = COL.muted;
      if(turn){ const tg = S.tags.t[g]; name = tg ? NAME[tg] : "?"; c = S.tags.done ? (tg === r ? COL.ans : COL.unk) : tg ? RLAB[tg] : COL.muted;
        if(S.tags.done && tg !== r) name = (tg ? NAME[tg] + " ✗ " : "") + NAME[r]; }
      else if(r && shown[r]){ name = NAME[r]; c = RLAB[r]; }
      if(name === "?") sp.push(outLab("n" + g, p, q, cen, "?", { fs:u * 1.25, c:COL.unk }));
      else if(name){ const s = inLab("n" + g, p, q, cen, name, c, { fs:u * .8 }); if(s) sp.push(s); else sp.push(outLab("n" + g, p, q, cen, name, { cls:"ui", fs:u * .72, c })); }
      if(!turn && atS(k, "ratios")){
        const v = g === "AB" ? R.slope : (g === "BC" ? R.rise : R.run);
        sp.push(outLab("v" + g, p, q, cen, String(v), { fs:u * 1.02 }));
      }
    });
    if(mark === "A") arcSp(sp, "thA", A, C, B, { r:u * 1.5, lab:"θ" });
    if(mark === "B") arcSp(sp, "thB", B, C, A, { r:u * 1.5, lab:"θ" });
    if(!turn && S.set.letters && atS(k, "letters")){
      [["A", A], ["B", B], ["C", C]].forEach(([n, p]) => { const d = norm(sub2(p, cen)); sp.push(txS("L" + n, p[0] + d[0] * u * 1.15, p[1] + d[1] * u * 1.15 + u * .36, `${R.L[n]}`, { fs:u * 1.05, c:COL.muted, cls:"mt it" })); });
    }
    G.sides = turn ? Object.keys(geo).map(g => ({ g, p:geo[g][0], q:geo[g][1] })) : [];
    return sp;
  }

  /* ---------------- tab 3: the 1-triangle ---------------- */
  function initLive3(){ S.live = { tab:3, ang:S.R.av }; }
  function quarter(F, ori, o){
    let d = "";
    for(let i = 0; i <= 36; i++){ const a = i * 2.5 * D2R, p = F.P(orient([Math.cos(a), Math.sin(a)], ori || ORIG)); d += (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    return `<path d="${d}" fill="none" stroke="${(o && o.c) || COL.soft}" stroke-width="1.8" stroke-dasharray="5 6"/>`;
  }
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), A0 = R.as;
    const live = atS(k, "turn") && !atS(k, "scale");
    if(live && (!S.live || S.live.tab !== 3)) initLive3();
    const ang = live ? S.live.ang : R.av, cs = cosD(ang), sn = sinD(ang), tn = tanD(ang);
    const big = 3, scaleOn = atS(k, "scale");
    const box = boxFor(Object.assign({ l:4, r:3.6, t:2.6, b:3.6 }, res));
    let F, Tm;
    if(scaleOn){ F = fitTo([[0, 0], [R.big * cs, 0], [R.big * cs, R.big * sn]], box); Tm = [[0, 0], [R.big * cs, R.big * sn], [R.big * cs, 0]]; }
    else if(atS(k, "tan") && !live){ F = fitTo([[0, 0], [1.08, 0], [1.08, Math.max(1, tn) * 1.04]], box); Tm = [[0, 0], [1, tn], [1, 0]]; }
    else if(live){ F = fitTo([[0, 0], [1.42, 0], [1.42, 1.05]], box); Tm = [[0, 0], [cs, sn], [cs, 0]]; }
    else if(atS(k, "sin")){ F = fitTo([[0, 0], [1.05, 0], [1.05, 1.05]], box); Tm = [[0, 0], [cs, sn], [cs, 0]]; }
    else if(atS(k, "shrink")){ F = fitTo([[0, 0], [big * cs, 0], [big * cs, big * sn]], box); Tm = [[0, 0], [cs, sn], [cs, 0]]; }
    else { F = fitTo([[0, 0], [big * cs, 0], [big * cs, big * sn]], box); Tm = [[0, 0], [big * cs, big * sn], [big * cs, 0]]; }
    const A = F.P(Tm[0]), B = F.P(Tm[1]), C = F.P(Tm[2]), cen = cenOf(A, B, C);
    if(isS(k, "shrink")){
      const Bg = F.P([big * cs, big * sn]), Cg = F.P([big * cs, 0]);
      triSp(sp, "ghost", A, Bg, Cg, { fill:"rgba(148,163,184,.04)", col:{ AB:COL.faint, BC:COL.faint, AC:COL.faint }, sw:{ AB:2, BC:2, AC:2 }, dash:{ AB:"5 5", BC:"5 5", AC:"5 5" }, ra:false });
    }
    if(atS(k, "sin") && !scaleOn && (!atS(k, "tan") || live)) sp.push({ t:"raw", k:"qc", svg:quarter(F, ORIG), o:atS(k, "turn") ? 1 : .55, z:0 });
    if(atS(k, "tan") && !scaleOn && !live){
      const T1 = F.P([1, 0]), T2 = F.P([1, Math.max(1, tn) * 1.02]);
      sp.push({ t:"ln", k:"tline", x1:T1[0], y1:T1[1], x2:T2[0], y2:T2[1], c:COL.tan, sw:1.6, dash:"4 6", o:.8, z:0 });
    }
    if(live){
      /* tan θ: where the sloping side, carried on, meets the line x = 1 */
      const capY = 1.04, ty = Math.min(tn, capY), T1 = F.P([1, 0]), T2 = F.P([1, ty]), over = tn > capY;
      const ex = over ? capY / tn : 1, E = F.P([ex, ex * tn]);
      sp.push({ t:"ln", k:"tline", x1:T1[0], y1:T1[1], x2:T1[0], y2:F.P([1, capY])[1], c:COL.tan, sw:1.4, dash:"4 6", o:.45, z:0 });
      sp.push({ t:"ln", k:"text", x1:B[0], y1:B[1], x2:E[0], y2:E[1], c:COL.ink, sw:1.6, dash:"5 5", o:.55, z:0 });
      sp.push({ t:"ln", k:"tseg", x1:T1[0], y1:T1[1], x2:T2[0], y2:T2[1], c:COL.tan, sw:4, o:.9, z:1 });
      const ly = over ? F.P([1, capY])[1] + u * .9 : T2[1] - u * .15;
      sp.push(txS("tlab", T2[0] + u * .55, ly, over ? `[g]tan θ ≈ ${fx(tn, 2)} ↑[/]` : `[g]tan θ ≈ ${ap4(tn)}[/]`, { fs:u * .88, a:"start" }));
    }
    if(scaleOn){
      const P1 = [[0, 0], [cs, sn], [cs, 0]].map(F.P);
      triSp(sp, "one", P1[0], P1[1], P1[2], { fill:"rgba(124,58,237,.14)", col:{ AB:COL.ink, BC:COL.opp, AC:COL.adj }, sw:{ AB:2, BC:2.6, AC:2 }, ra:false });
      sp.push(outLab("o1", P1[0], P1[1], cenOf(...P1), "1", { fs:u * .8, c:COL.muted }));
    }
    const tanTri = atS(k, "tan") && !live && !scaleOn;
    triSp(sp, "t", A, B, C, { fill:tanTri ? "rgba(22,163,74,.08)" : "rgba(124,58,237,.07)", col:{ AB:COL.ink, BC:tanTri ? COL.tan : COL.opp, AC:COL.adj }, sw:{ AB:2.6, BC:3.6, AC:3 } });
    arcSp(sp, "th", A, C, B, { r:u * 1.5, lab:live ? `${fx(ang, 1)}°` : A0 });
    if(!atS(k, "shrink")){
      [["nH", A, B, "hypotenuse", COL.ink], ["nO", C, B, "opposite", COL.oppD], ["nA", A, C, "adjacent", COL.adjD]].forEach(([kk, p, q, t, c]) => { const s = inLab(kk, p, q, cen, t, c); if(s) sp.push(s); });
    }
    if(atS(k, "shrink") && !scaleOn && !tanTri) sp.push(outLab("lh", A, B, cen, "1", { fs:u * 1.05, alts:[outPos(A, B, cen, u * 1.5, u * 1.05), outPos(mid(A, B), B, cen, u * .7, u * 1.05)] }));
    if(scaleOn){
      sp.push(outLab("lh", A, B, cen, String(R.big), { fs:u * 1.05 }));
      sp.push(outLab("lo", C, B, cen, `[o]${R.big} × sin ${A0} ≈ ${HIDE("v:big", fx(R.big * R.s, 2))}[/]`, { fs:u * .95, off:u * .7 }));
    } else if(atS(k, "sin")){
      if(!tanTri){
        sp.push(rulSp("ro", C, B, cen, sn, COL.oppD, { o:live ? 0 : .9 }));
        const sl = live ? `[o]sin θ ≈ ${ap4(sn)}[/]` : `[o]sin ${A0} ≈ ${HIDE("v:s", ap4(R.s))}[/]`, mo = mid(C, B);
        const inL = { x:C[0] - u * .5, y:mo[1] + u * .34, a:"end", rot:0 }, past = { x:F.P([1, 0])[0] + u * .6, y:mo[1] + u * .34, a:"start", rot:0 };
        if(live && (1 - cs) * F.s < txW(sl, u * .95, "mt") + u * 2.2) sp.push(txS("lo", inL.x, inL.y, sl, { fs:u * .95, a:"end", alts:[past] }));
        else sp.push(outLab("lo", C, B, cen, sl, { fs:u * .95, off:u * 1.3, alts:live ? [inL, past] : null }));
      }
      if(atS(k, "cos") && !tanTri){
        sp.push(rulSp("ra2", A, C, cen, cs, COL.adjD, { o:live ? 0 : .9 }));
        sp.push(outLab("la", A, C, cen, live ? `[b]cos θ ≈ ${ap4(cs)}[/]` : `[b]cos ${A0} ≈ ${HIDE("v:c", ap4(R.c))}[/]`, { fs:u * .95, off:u * 1.3 }));
      }
      if(tanTri){
        sp.push(outLab("lo", C, B, cen, `[g]tan ${A0} ≈ ${HIDE("v:t", ap4(R.t))}[/]`, { fs:u * .95, off:u * .7 }));
        sp.push(outLab("la", A, C, cen, "[b]1[/]", { fs:u * 1.05 }));
      }
    }
    if(live){ sp.push({ t:"hdl", k:"h3", x:B[0], y:B[1], r:u * .62, c:COL.ang, z:3 }); G.lv = { F, A }; }
    return sp;
  }

  /* ---------------- tabs 4 and 5: our triangle, maybe in a picture ---------------- */
  function oursFit(R, res, extra){
    const P = corners(R.T.opp, R.T.adj, R.ori), pts = [P.A, P.B, P.C].concat(extra || []);
    const roof = R.c && R.c.scene === "roof";
    const o = Object.assign({ l:4.6, r:4.6, t:3.2, b:roof ? 7.4 : 3.6 }, res);
    if(R.c && R.c.scene === "tree") o.t = Math.max(o.t, 4.6);
    return { P, F:fitTo(pts, boxFor(o)) };
  }
  function sideOf(role, A, B, C){ return role === "hyp" ? [A, B] : role === "opp" ? [C, B] : [A, C]; }
  const GEO = { hyp:"AB", opp:"BC", adj:"AC" };
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), A0 = R.as, kv = vs(R.kv), un = R.u ? " " + R.u : "";
    const oneOn = isS(k, "one"), grown = isS(k, "scale"), named = atS(k, "name");
    const P1 = corners(R.one.opp, R.one.adj, R.ori), zoom = oneOn && R.k > 2.5;
    let P, F;
    if(zoom){ P = corners(R.T.opp, R.T.adj, R.ori); F = fitTo([P1.A, P1.B, P1.C], boxFor(Object.assign({ l:4.6, r:5.6, t:3.4, b:3.6 }, res))); }
    else {
      /* the estimate step leaves room for an estimate up to 1.7 times the side */
      const P0 = corners(R.T.opp, R.T.adj, R.ori), [m1, m2] = sideOf(R.want, P0.A, P0.B, P0.C);
      const ex = isS(k, "est") && S.set.est ? [[m1[0] + (m2[0] - m1[0]) * 1.75, m1[1] + (m2[1] - m1[1]) * 1.75]] : [];
      ({ P, F } = oursFit(R, res, (oneOn ? [P1.B, P1.C] : []).concat(ex)));
    }
    const A = F.P(P.A), B = F.P(P.B), C = F.P(P.C), cen = cenOf(A, B, C);
    if(R.c) sp.push({ t:"raw", k:"scene", svg:sceneSVG(R.c.scene, A, B, C), o:zoom ? 0 : isS(k, "sketch") || k === 0 ? 1 : .42, z:0 });
    const col = {}, sw = {}, so = {};
    ROLES.forEach(r => {
      const g = GEO[r];
      if(r === R.want){ col[g] = named ? RCOL[r] : COL.unk; sw[g] = 3.6; }
      else if(r === R.known){ col[g] = named ? RCOL[r] : COL.ink; sw[g] = 3.6; }
      else { col[g] = COL.soft; sw[g] = 2; so[g] = named ? .55 : 1; }
    });
    triSp(sp, "t", A, B, C, { fill:R.c ? "rgba(255,255,255,.55)" : "rgba(124,58,237,.06)", col, sw, so, dash:{ [GEO[R.want]]:atS(k, "ans") ? null : "9 6" } });
    arcSp(sp, "th", A, C, B, { r:u * 1.6, lab:A0 });
    /* the side we know, the side we want */
    const [kp, kq] = sideOf(R.known, A, B, C), [wp, wq] = sideOf(R.want, A, B, C);
    if(!grown && !zoom){
      sp.push(outLab("Lk", kp, kq, cen, `${kv}${un}`, { fs:u * 1.02 }));
      const xl = atS(k, "ans") ? `[a]x ≈ ${HIDE("v:x", fx(R.x, DP()))}${un}[/]` : "[e]x[/]";
      sp.push(outLab("Lx", wp, wq, cen, xl, { fs:u * 1.08 }));
    }
    if(named && !atS(k, "est") && !atS(k, "one") && !grown && !zoom){
      [[R.known, kp, kq], [R.want, wp, wq]].forEach(([r, p, q]) => { const s = inLab("n" + r, p, q, cen, NAME[r], RLAB[r], { fs:u * .72 }); if(s) sp.push(s); });
    }
    /* the estimate: a pink bar beside the side we want */
    if(S.set.est && IDX.est != null && atS(k, "est")){
      estInit();
      const d = norm(sub2(wq, wp)), n = outN(wp, wq, cen), off = u * 1.75;
      const q0 = [wp[0] + n[0] * off, wp[1] + n[1] * off], room = [d[0] > 1e-6 ? (G.W - u * 1.2 - q0[0]) / d[0] : d[0] < -1e-6 ? (u * 1.2 - q0[0]) / d[0] : 1e9, d[1] > 1e-6 ? (G.H - u * 1.2 - q0[1]) / d[1] : d[1] < -1e-6 ? (u * 3.4 - q0[1]) / d[1] : 1e9];
      const maxE = Math.max(R.x * .3, Math.min(room[0], room[1]) / F.s);
      if(isS(k, "est") && S.est > maxE){
        const st = R.x >= 10 ? 1 : .1;
        S.est = Math.round(Math.floor(maxE / st) * st * 10) / 10;
        if(Math.abs(S.est - R.x) < Math.max(st, R.x * .2)) S.est = Math.max(st, Math.round(R.x * .55 / st) * st);
      }
      const len = S.est * F.s;
      const p0 = [wp[0] + n[0] * off, wp[1] + n[1] * off], p1 = [p0[0] + d[0] * len, p0[1] + d[1] * len];
      const op = zoom || grown ? 0 : isS(k, "est") ? 1 : atS(k, "ans") ? .85 : .4;
      sp.push({ t:"ln", k:"est", x1:p0[0], y1:p0[1], x2:p1[0], y2:p1[1], c:COL.unk, sw:5, o:op, z:2, cap:"round" });
      if(isS(k, "est")) sp.push({ t:"hdl", k:"hE", x:p1[0], y:p1[1], r:u * .58, c:COL.unk, z:3 });
      G.lv = { F, wp, d, s:F.s, R, maxE };
    }
    /* the 1-triangle, nested at the angle, then grown into ours */
    if(oneOn || grown){
      const Q = grown ? { A, B, C } : { A:F.P(P1.A), B:F.P(P1.B), C:F.P(P1.C) }, c1 = cenOf(Q.A, Q.B, Q.C);
      triSp(sp, "one", Q.A, Q.B, Q.C, { fill:"rgba(124,58,237,.16)", col:{ AB:COL.ang, BC:COL.ang, AC:COL.ang }, sw:{ AB:2.2, BC:2.2, AC:2.2 }, ra:false, o:grown ? .9 : 1 });
      const fnS = `${R.fn} ${A0}`, top = R.top, bot = R.bot;
      const labs = {};
      labs[bot] = grown ? (R.known === bot ? kv : (R.mode === "div" ? `x = ${kv} ÷ ${fnS}` : "")) : "1";
      labs[top] = grown ? (R.known === top ? kv : `x = ${kv} × ${fnS}`) : fnS;
      [top, bot].forEach(r => {
        const [p, q] = sideOf(r, Q.A, Q.B, Q.C), fs = u * (grown || zoom ? 1 : .85);
        if(labs[r]) sp.push(outLab("O" + r, p, q, c1, `[p]${labs[r]}[/]`, { fs, off:u * (grown || zoom ? .62 : .42), pri:2, alts:[outPos(p, q, c1, -u * .9, fs), outPos(p, q, c1, u * 1.7, fs)] }));
      });
    }
    return sp;
  }
  function estInit(){
    const R = S.R;
    if(S.est != null || !R) return;
    if(S.q.tab === 4) S.est = estStart4(R);
    else if(S.q.tab === 5) S.est = clamp(Math.round(R.ans + (Math.random() < .5 ? -1 : 1) * rnd(12, 20)), 3, 87);
  }
  function estStart4(R){
    const st = R.x >= 10 ? 1 : R.x >= 2 ? .5 : .1;
    let e = Math.max(st, Math.round(R.x * (Math.random() < .5 ? .55 : 1.5) / st) * st);
    if(Math.abs(e - R.x) < Math.max(st, R.x * .25)) e = Math.round(R.x * 1.6 / st) * st;
    return Math.round(e * 10) / 10;
  }
  function sc5(k, t){
    const R = S.R, u = G.u, sp = [], res = resFor(k), un = R.u ? " " + R.u : "", fn = R.fn;
    const named = atS(k, "name"), unit = atS(k, "ratio") && !atS(k, "inv");
    t = t == null ? 1 : t;
    let F, P;
    const P0 = corners(R.T.opp, R.T.adj, R.ori);
    if(unit){
      const hi = fn === "tan" ? Math.max(.42, R.rv * 1.12) : 1.05, wd = fn === "tan" ? 1.1 : 1.05;
      const ext = [[0, 0], [wd, 0], [wd, hi], [0, hi]].map(p => orient(p, R.ori));
      F = fitTo(ext, boxFor(Object.assign({ l:4.6, r:5.2, t:3.4, b:3.8 }, res)));
      const sc = 1 / R.vb;
      P = corners(R.T.opp * sc, R.T.adj * sc, R.ori);
    } else { const o = oursFit(R, res); F = o.F; P = o.P; }
    const A = F.P(P.A), B = F.P(P.B), C = F.P(P.C), cen = cenOf(A, B, C);
    if(R.c && !unit) sp.push({ t:"raw", k:"scene", svg:sceneSVG(R.c.scene, A, B, C), o:isS(k, "sketch") || k === 0 ? 1 : .42, z:0 });
    if(unit && fn !== "tan") sp.push({ t:"raw", k:"qc", svg:quarter(F, R.ori), o:.6, z:0 });
    const col = {}, sw = {}, so = {};
    ROLES.forEach(r => { const g = GEO[r]; if(r === R.top || r === R.bot){ col[g] = named ? RCOL[r] : COL.ink; sw[g] = 3.6; } else { col[g] = COL.soft; sw[g] = 2; so[g] = named ? .55 : 1; } });
    triSp(sp, "t", A, B, C, { fill:R.c && !unit ? "rgba(255,255,255,.55)" : "rgba(124,58,237,.06)", col, sw, so });
    const done = atS(k, "ans"), found = atS(k, "inv");
    const rA = roundAng(R.ans, S.set.ar);
    const thLab = done ? `[a]θ ≈ ${HIDE("v:rA", rA.s)}[/]` : found ? `[e]θ ≈ ${HIDE("v:a1", fx(R.ans, 2))}°[/]` : "[e]θ[/]";
    arcSp(sp, "th", A, C, B, { r:u * 1.6, lab:thLab, c:done ? COL.ans : COL.unk });
    ROLES.forEach(r => {
      if(r !== R.top && r !== R.bot) return;
      const [p, q] = sideOf(r, A, B, C), v = r === R.top ? R.vt : R.vb;
      const lab = unit ? (r === R.bot ? "1" : `${vs(R.vt)} ÷ ${vs(R.vb)} ≈ ${ap4(R.rv)}`) : `${vs(v)}${un}`;
      sp.push(outLab("L" + r, p, q, cen, unit && r === R.top ? `[${fn === "sin" ? "o" : fn === "cos" ? "b" : "g"}]${lab}[/]` : lab, { fs:u * (unit && r === R.top ? .9 : 1.02) }));
      if(named && !atS(k, "est")){ const s = inLab("n" + r, p, q, cen, NAME[r], RLAB[r], { fs:u * .72 }); if(s) sp.push(s); }
    });
    /* the estimate: a pink line from the angle */
    if(S.set.est && IDX.est != null && atS(k, "est") && !unit){
      estInit();
      const uAC = norm(sub2(C, A)), uAB = norm(sub2(B, A)), sg = Math.sign(uAC[0] * uAB[1] - uAC[1] * uAB[0]) || 1;
      const a = S.est * D2R * sg, dir = [uAC[0] * Math.cos(a) - uAC[1] * Math.sin(a), uAC[0] * Math.sin(a) + uAC[1] * Math.cos(a)];
      const L = Math.max(dist(A, B), dist(A, C)) * .82, E = [A[0] + dir[0] * L, A[1] + dir[1] * L];
      const op = isS(k, "est") ? 1 : done ? .85 : .4;
      sp.push({ t:"ln", k:"estR", x1:A[0], y1:A[1], x2:E[0], y2:E[1], c:COL.unk, sw:3, dash:"8 6", o:op, z:2 });
      if(isS(k, "est")) sp.push({ t:"hdl", k:"hE", x:E[0], y:E[1], r:u * .58, c:COL.unk, z:3 });
      G.lv = { F, A, uAC, sg, L };
    }
    /* the search: a 1-triangle turning from 0° until its ratio is right */
    if(isS(k, "sweep")){
      const phi = lerp(.5, R.ans, t), c2 = cosD(phi), s2 = sinD(phi), tn = tanD(phi);
      const m = fn === "tan" ? [[0, 0], [1, tn], [1, 0]] : [[0, 0], [c2, s2], [c2, 0]];
      const Q = m.map(p => F.P(orient(p, R.ori)));
      triSp(sp, "srch", Q[0], Q[1], Q[2], { fill:"rgba(219,39,119,.08)", col:{ AB:COL.unk, BC:COL.unk, AC:COL.unk }, sw:{ AB:2.2, BC:2.2, AC:2.2 }, ra:false });
      const val = fn === "sin" ? s2 : fn === "cos" ? c2 : tn;
      const tip = F.P(orient(fn === "tan" ? [1, tn] : [c2, s2], R.ori));
      sp.push(txS("srchL", tip[0] + u * .6, tip[1] - u * .6, `${HIDE("v:sw", fx(phi, 1))}°: ${fn} ≈ ${ap4(val)}`, { fs:u * .82, cls:"ui", c:COL.unk, a:"start", pri:2,
        alts:[{ x:tip[0] - u * .6, y:tip[1] - u * .6, a:"end", rot:0 }, { x:tip[0] + u * .6, y:tip[1] + u * 1.3, a:"start", rot:0 }, { x:tip[0], y:tip[1] - u * 1.6, a:"middle", rot:0 }] }));
    }
    if(unit){
      /* the target: where the ratio is the right size */
      const tg = fn === "sin" ? [[0, R.rv], [1.02, R.rv]] : fn === "cos" ? [[R.rv, 0], [R.rv, 1.02]] : [[.86, R.rv], [1.14, R.rv]];
      const p1 = F.P(orient(tg[0], R.ori)), p2 = F.P(orient(tg[1], R.ori));
      sp.push({ t:"ln", k:"tgt", x1:p1[0], y1:p1[1], x2:p2[0], y2:p2[1], c:COL.unk, sw:2, dash:"3 5", o:.85, z:0 });
    }
    return sp;
  }
  /* ---------------- keep words apart: each label tries its places in turn; the least needed give way ---------------- */
  function boxOf(s){
    const fs = s.fs || G.u, cls = s.cls || "mt", w = txW(s.h || "", fs, cls), a = s.a || "middle";
    let x = s.x, y = s.y;
    if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); y = clamp(y, fs * .9, G.H - fs * .25); }
    const x0 = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
    let q = [[x0, y - fs * .74], [x0 + w, y - fs * .74], [x0 + w, y + fs * .12], [x0, y + fs * .12]];
    if(s.rot){ const c = Math.cos(s.rot * D2R), sn = Math.sin(s.rot * D2R); q = q.map(([px, py]) => [s.rx + (px - s.rx) * c - (py - s.ry) * sn, s.ry + (px - s.rx) * sn + (py - s.ry) * c]); }
    return { q, x, y };
  }
  function hitQ(A, B){
    for(const P of [A, B]) for(let i = 0; i < 4; i++){
      const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny) || 1;
      const pa = A.map(p => (p[0] * nx + p[1] * ny) / L), pb = B.map(p => (p[0] * nx + p[1] * ny) / L);
      if(Math.min(...pa) >= Math.max(...pb) - 1 || Math.min(...pb) >= Math.max(...pa) - 1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [];
    sp.forEach(s => {
      if(s.t !== "dim" || (s.o != null && s.o < .3)) return;
      placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * .34, h:s.h, fs:s.fs, a:"middle" }).q);
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3));
    T.sort((a, b) => (b.pri || 3) - (a.pri || 3));
    T.forEach(s => {
      const cands = [null].concat(s.alts || []);
      for(const c of cands){
        const t = c ? Object.assign({}, s, c) : s, b = boxOf(t);
        if(!placed.some(p => hitQ(p, b.q))){ if(c) Object.assign(s, c); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q); return; }
      }
      if(s.drop){ s.o = 0; return; }
      const b = boxOf(s); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q);
    });
    return sp;
  }
  function sceneAt(k, t){
    const q = S.q;
    if(!q) return [];
    return declutter(q.tab === 1 ? sc1(k) : q.tab === 2 ? sc2(k) : q.tab === 3 ? sc3(k) : q.tab === 4 ? sc4(k) : sc5(k, t));
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "len"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.t === "arc"){ let d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(a.svg !== b.svg && b.t === "raw") m.svg = e < .5 ? a.svg : b.svg;
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, st = ST[k];
    if(k === 0 || S.pr >= 1) return sceneAt(k, 1);
    if(st && st.sweep) return blend(sceneAt(k - 1, 1), sceneAt(k, ease(S.pr)), ease(S.pr), true);
    return blend(sceneAt(k - 1, 1), sceneAt(k, 1), ease(S.pr), false);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot, rx, ry){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(rx)} ${f1(ry)})"` : "";
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${COL.line}" stroke-width="1.8" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="2.4"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/></g>`;
      }
      case "tx": {
        const fs = s.fs || u, a = s.a || "middle", cls = s.cls || "mt";
        if(!s.h && !s.h2) return "";
        let x = s.x;
        const w = txW(s.h || "", fs, cls);
        if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); }
        const y = clamp(s.y, fs * .9, G.H - fs * .25);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h)
          return oneText(x, y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.halo, s.rot, s.rx, s.ry) + oneText(x, y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.halo, s.rot, s.rx, s.ry);
        return oneText(x, y, s.h, fs, a, cls, s.c || COL.ink, o, s.halo, s.rot, s.rx, s.ry);
      }
      case "dim": {
        const t = u * .32, dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 4) return "";
        const ux = dx / L, uy = dy / L, mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2, fs = s.fs, w = txW(s.h, fs, "mt") + fs * .7;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="1.5" fill="none">`;
        h += `<path d="M${f1(s.x1 - s.nx * t)} ${f1(s.y1 - s.ny * t)} L${f1(s.x1 + s.nx * t)} ${f1(s.y1 + s.ny * t)} M${f1(s.x2 - s.nx * t)} ${f1(s.y2 - s.ny * t)} L${f1(s.x2 + s.nx * t)} ${f1(s.y2 + s.ny * t)}"/>`;
        if(L > w + 8){ const g = w / 2; h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(mx - ux * g)} ${f1(my - uy * g)} M${f1(mx + ux * g)} ${f1(my + uy * g)} L${f1(s.x2)} ${f1(s.y2)}"/>`; }
        else h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(s.x2)} ${f1(s.y2)}"/>`;
        h += `</g>`;
        return h + oneText(mx, my + fs * .34, s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "rul": {
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 6 || !s.len) return "";
        const px = L / s.len;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" fill="none" stroke-linecap="round"><line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke-width="1.6"/>`;
        for(let i = 0; i * .1 <= s.len + 1e-9; i++){
          const d = i * .1 * px, x = s.x1 + dx / L * d, y = s.y1 + dy / L * d, t = i % 5 === 0 ? u * .42 : u * .22;
          h += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + s.nx * t)}" y2="${f1(y + s.ny * t)}" stroke-width="${i % 5 === 0 ? 1.6 : 1.1}"/>`;
        }
        return h + `</g>`;
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    let back = "", midl = "", front = "";
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; const z = s.z == null ? 1 : s.z; if(z === 0) back += h; else if(z === 1) midl += h; else front += h; });
    const out = back + midl + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator, in degrees (DEG)"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const top = (key, html, sig) => out.push({ key, place:KIND_TOP, html, sig, on:true });
    const side = (key, html, hh, on) => out.push({ key, place:KIND_SIDE, html, hh, on:on !== false });
    if(q.tab === 1){
      if(id === "guess"){
        const v = S.vote, c = (key, t) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`;
        top("vote", `<div class="ovRow"><span class="ovAsk">Twice as big: rise ÷ run…</span>${c("dbl", "doubles")}${c("half", "halves")}${c("same", "stays the same")}</div>`);
      }
      if(["rr", "more", "why"].includes(id)){
        const r = R.rise, n = R.run, h = R.slope, rows = [["rise ÷ run", [FR(r, n), FR(2 * r, 2 * n), FR(3 * r, 3 * n)], R.r1, "r1"]];
        if(atS(k, "more")){ rows.push(["rise ÷ sloping side", [FR(r, h), FR(2 * r, 2 * h), FR(3 * r, 3 * h)], R.r2, "r2"]); rows.push(["run ÷ sloping side", [FR(n, h), FR(2 * n, 2 * h), FR(3 * n, 3 * h)], R.r3, "r3"]); }
        const html = `<div class="ovCard" style="font-size:${(G.u * .92).toFixed(1)}px">` + rows.map(([lab, fr, v, key]) => `<div class="ovNote" style="margin-top:.3em">${lab}</div><div class="num" style="font-size:1.12em;font-weight:700">${fr.join(" = ")} ${isInt(v * 1e4) ? "=" : "≈"} ${HIDE("v:" + key, vs4(v))}</div>`).join("") + `</div>`;
        side("rat", html, G.u * (3.2 + rows.length * 3.2));
      }
      if(id === "drag" || id === "names"){
        const L = S.live || {}, a = L.ang || R.ang, nm = id === "names";
        const row = (lab, v, n, c) => `<div style="display:flex;justify-content:space-between;gap:.8em;align-items:baseline;margin-top:.25em"><span class="ovNote">${lab}${nm ? ` <b class="${c}">= ${n} θ</b>` : ""}</span><span class="num" style="font-size:1.15em;font-weight:700">${fx(v, 2)}</span></div>`;
        const md = S.mode1;
        const html = `<div class="ovCard" style="font-size:${(G.u * .92).toFixed(1)}px"><div class="ovRow" style="justify-content:flex-start;gap:6px;margin-bottom:.45em">` +
          `<button type="button" class="ovChip${md === "size" ? " on" : ""}" data-act="mode1" data-v="size">Change the size</button><button type="button" class="ovChip${md === "ang" ? " on" : ""}" data-act="mode1" data-v="ang">Change the angle</button></div>` +
          `<div class="num" style="font-size:1.05em;font-weight:700;color:var(--ang)">θ ≈ ${fx(a, 1)}°</div>` +
          row("rise ÷ sloping side", sinD(a), "sin", "cOpp") + row("run ÷ sloping side", cosD(a), "cos", "cAdj") + row("rise ÷ run", tanD(a), "tan", "cTan") + `</div>`;
        side("live1", html, G.u * 11);
      }
    }
    if(q.tab === 2){
      if(id === "ratios" || id === "letters"){
        const L = R.L, lt = id === "letters" && S.set.letters, nm = lt ? L.A : "θ";
        const sAB = lt ? L.A + L.B : "", sBC = lt ? L.B + L.C : "", sAC = lt ? L.A + L.C : "";
        const rw = (fn, t, b, tv, bv, tn, bn) => `<span class="fnm">${fn} ${nm}</span><span class="eqs">=</span><span class="fr" style="font-family:var(--uiFont)"><span class="fn ${RC[t]}">${tn || NAME[t]}</span><span class="fd ${RC[b]}">${bn || NAME[b]}</span></span><span class="val">= ${FR(tv, bv)}</span>`;
        const html = `<div class="ovCard ratCard" style="--rf:${(G.u * .95).toFixed(1)}px">` +
          rw("sin", "opp", "hyp", R.rise, R.slope, lt ? sBC : null, lt ? sAB : null) + rw("cos", "adj", "hyp", R.run, R.slope, lt ? sAC : null, lt ? sAB : null) + rw("tan", "opp", "adj", R.rise, R.run, lt ? sBC : null, lt ? sAC : null) +
          (S.set.soh ? `<div class="mn">SOH · CAH · TOA</div>` : "") + `</div>`;
        side("rat2", html, G.u * 9.5);
      }
      if(id === "turn"){
        if(!S.tags) newTags();
        const T = S.tags, all = Object.values(T.t).every(Boolean);
        let h = `<div class="ovRow">`;
        if(!T.done) h += `<span class="ovAsk">Click each side to name it</span><button type="button" class="ovChip go" data-act="chk"${all ? "" : " disabled style=\"opacity:.45;cursor:not-allowed\""}>Check</button>`;
        else h += `<span class="ovNote ${T.right === 3 ? "good" : "bad"}">${T.right === 3 ? "All three right!" : `${T.right} of 3 right: the green names are the right ones.`}</span><button type="button" class="ovChip go" data-act="another">Another one &#9656;</button>`;
        if(T.tries) h += `<span class="ovNote">Score: ${T.score} of ${T.tries}</span>`;
        top("tags", h + `</div>`);
      }
    }
    if(q.tab === 3){
      if(id === "calc"){ const ks = ST[k].keys; side("calc", calcCard(ks, HIDE("v:sc", calcShow(R.s))), G.u * 8); }
      if(id === "turn"){
        const a = S.live ? S.live.ang : R.av;
        const row = (fn, v, c) => `<div style="display:flex;justify-content:space-between;gap:.8em;align-items:baseline;margin-top:.25em"><span class="num ${c}" style="font-weight:700">${fn} θ</span><span class="num" style="font-size:1.15em;font-weight:700">${ap4(v)}</span></div>`;
        side("live3", `<div class="ovCard" style="font-size:${(G.u * .92).toFixed(1)}px"><div class="num" style="font-size:1.08em;font-weight:700;color:var(--ang)">θ ≈ ${fx(a, 1)}°</div>` +
          row("sin", sinD(a), "cOpp") + row("cos", cosD(a), "cAdj") + row("tan", tanD(a), "cTan") +
          `<div style="margin-top:.55em"><button type="button" class="ovChip${S.sweepA ? " on" : ""}" data-act="sweep">&#9654; Sweep from 0° to 90°</button></div></div>`, G.u * 10);
      }
      if(id === "scale") side("uc", `<div class="ovCard" style="font-size:${(G.u * .88).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.5em">The same stick, 1 unit long, turned past 90°: angles of any size.</div><a class="ovChip go" href="/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/" target="_blank" rel="noopener">The Unit Circle &#8599;</a></div>`, G.u * 6);
    }
    if(q.tab === 4 || q.tab === 5){
      if(id === "pick"){
        const v = S.vote, ok = R.fn;
        const c = fn => { const st = v == null ? "" : fn === v ? (fn === ok ? " ok" : " no") : (fn === ok && v ? " ok" : ""); return `<button type="button" class="ovChip${st}" data-act="vote" data-v="${fn}"><b>${fn}</b>&nbsp;<span style="font-weight:750;opacity:.8">${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}</span></button>`; };
        top("pick", `<div class="ovRow">${c("sin")}${c("cos")}${c("tan")}</div>`);
      }
      if(id === "est"){
        estInit();
        const val = q.tab === 4 ? `x ≈ ${vs(S.est != null ? S.est : 0)}${R.u ? " " + R.u : ""}` : `θ ≈ ${S.est != null ? Math.round(S.est) : "?"}°`;
        top("est", `<div class="ovRow"><span class="ovAsk">Our estimate:</span><b class="num" style="color:var(--unk);font-size:1.25em">${val}</b><span class="ovNote">Drag the pink ${q.tab === 4 ? "bar" : "line"}, or press ↑ and ↓</span></div>`);
      }
      if(id === "scale" && q.tab === 4){
        const kS = R.mode === "mul" ? `× ${vs(R.kv)}` : `× (${vs(R.kv)} ÷ ${R.fn} ${R.as})`;
        top("kf", `<div class="ovRow"><span class="ovAsk" style="color:var(--ang)">the 1-triangle, every side ${kS}</span><span class="ovNote">= our triangle</span></div>`);
      }
      if(id === "calc" && q.tab === 4) side("calc", calcCard(R.keys, HIDE("v:cres", R.cres)), G.u * 8);
      if(id === "inv") side("calc", calcCard(R.keys, HIDE("v:ans", R.cres)), G.u * 8);
      if(id === "dms") side("calc", calcCard([...R.keys, "dms"], HIDE("v:dms", R.dmsS), "Then °′″ shows degrees, minutes and seconds"), G.u * 8);
    }
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    ovFor(k).forEach(o => want.push([o, seg(prog, .35, 1)]));
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      let style;
      if(o.place === KIND_TOP) style = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get CTXI(){ return CTXI; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEO(){ return GEO; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LETTERS(){ return LETTERS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAME(){ return NAME; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORIG(){ return ORIG; },
      get ORIS(){ return ORIS; },
      get OVS(){ return OVS; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get RCOL(){ return RCOL; },
      get RLAB(){ return RLAB; },
      get ROLEOF(){ return ROLEOF; },
      get ROLES(){ return ROLES; },
      get RW(){ return RW; },
      get S(){ return S; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get TH(){ return TH; },
      get TRIPLE(){ return TRIPLE; },
      get TW(){ return TW; },
      get UNIT(){ return UNIT; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get angKeys(){ return angKeys; },
      get angS(){ return angS; },
      get angV(){ return angV; },
      get ap4(){ return ap4; },
      get arcSp(){ return arcSp; },
      get asinD(){ return asinD; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cenOf(){ return cenOf; },
      get checkAng(){ return checkAng; },
      get checkSide(){ return checkSide; },
      get clamp(){ return clamp; },
      get corners(){ return corners; },
      get cosD(){ return cosD; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get estInit(){ return estInit; },
      get estStart4(){ return estStart4; },
      get f1(){ return f1; },
      get figSVG(){ return figSVG; },
      get fitTo(){ return fitTo; },
      get fnOk(){ return fnOk; },
      get frame(){ return frame; },
      get fromAngle(){ return fromAngle; },
      get fromSides(){ return fromSides; },
      get fx(){ return fx; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get initLive1(){ return initLive1; },
      get initLive3(){ return initLive3; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get live1(){ return live1; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get nearestMin(){ return nearestMin; },
      get newTags(){ return newTags; },
      get niceIn(){ return niceIn; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get oneTri(){ return oneTri; },
      get orient(){ return orient; },
      get orientInv(){ return orientInv; },
      get otherRole(){ return otherRole; },
      get oursFit(){ return oursFit; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get pick(){ return pick; },
      get qSig(){ return qSig; },
      get quarter(){ return quarter; },
      get raSp(){ return raSp; },
      get ratioFor(){ return ratioFor; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get roundAng(){ return roundAng; },
      get rulSp(){ return rulSp; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sc5(){ return sc5; },
      get sceneAt(){ return sceneAt; },
      get sceneSVG(){ return sceneSVG; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideOf(){ return sideOf; },
      get sinD(){ return sinD; },
      get sub2(){ return sub2; },
      get tanD(){ return tanD; },
      get tipOf(){ return tipOf; },
      get toDMS(){ return toDMS; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get vs4(){ return vs4; }
  };
})(HOOK);
/* =====================================================================
   PICTURES ON THE CARD (tools/trig-a-quiz/pics.js; shared with the
   worksheet). A right-angled triangle drawn to scale from the tool's own
   corners() (the right angle at C, θ at A, so from A the hypotenuse is
   AB, the opposite side BC and the adjacent side AC), in any of the
   tool's eight orientations, with:
     the angle marked at A or B (an arc and its label: θ, 35°, 38°41′),
     the corners' letters, a label on any side (a length, x, ?),
     the sides clickable and named (the "label the sides" answer), or one
     side to pick, or boxes on paper to write the names in.
   Every label is a box placed outside its side by the side's outward
   normal, so the words never touch the lines. The drawing is laid out
   at a trial size, its labels and all, and the size is searched for so
   the whole picture (labels included) fills the frame.
   ===================================================================== */
const PC = (() => {
  const COL = { hyp:"#0f172a", opp:"#c2410c", adj:"#1d4ed8", unk:"#db2777", ang:"#7c3aed", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", ans:"#15803d", bad:"#dc2626" };
  const NM = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  const NM1 = { hyp:"H", opp:"O", adj:"A" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const len = v => Math.hypot(v[0], v[1]);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* rough width of a label at size fs */
  const tw = (s, fs, ui) => { const t = String(s); const marks = (t.match(/[′″°]/g) || []).length; return (t.length - marks) * fs * (ui ? .58 : .55) + marks * fs * .3; };
  function outN(p1, p2, cen){
    const d = nrm(sub(p2, p1)); let n = [-d[1], d[0]];
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* where a w × h box goes so its nearest edge is gap outside the side */
  function boxOut(p1, p2, cen, w, h, gap){
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], n = outN(p1, p2, cen);
    const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + gap;
    return [m[0] + n[0] * d, m[1] + n[1] * d];
  }
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zθα]$/.test(s) || o.it;
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}>${escT(s)}</text>`;
  };
  /* the layout at scale s (origin anywhere): the corners and every label's box */
  function layout(o, s){
    const P0 = corners(o.opp, o.adj, o.ori || { r:0, m:false }), fs = o.fs || 17, lab = o.labs || {};
    const T = p => [p[0] * s, -p[1] * s];
    const A = T(P0.A), B = T(P0.B), C = T(P0.C), cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const geo = { AB:[A, B], BC:[B, C], AC:[A, C] }, boxes = [], L = { A, B, C, cen, geo, fs, items:[] };
    const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
    /* an angle and its label: inside the corner when it fits, else just outside the corner's other side */
    const angle = (V, P, Q, txt, col) => {
      const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]), a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
      let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
      const short = Math.min(len(sub(P, V)), len(sub(Q, V)));
      const r = Math.min(28, short * .28), bi = a1 + d / 2, item = { t:"ang", V, a1, a2, d, r, col, txt };
      if(txt != null && txt !== ""){
        const lw = tw(txt, fs), lh = fs, half = Math.abs(d) / 2;
        const need = Math.max(r + lh * .75, (Math.max(lw, lh) / 2 + 3) / Math.max(.08, Math.sin(half)));
        if(need <= short * .62){ const dd = Math.max(r + 6 + lh * .5, need); item.at = [V[0] + Math.cos(bi) * dd, V[1] + Math.sin(bi) * dd]; }
        else {
          /* a narrow corner: past the arc, just outside the side from V to the right angle */
          const ua = nrm(sub(C, V)), n = outN(V, C, cen), dd = r + lw / 2 + 8, off = lh * .7 + 6;
          item.at = [V[0] + ua[0] * dd + n[0] * off, V[1] + ua[1] * dd + n[1] * off];
        }
        box(item.at, lw, lh);
      }
      L.items.push(item);
    };
    if(o.mark === "A") angle(A, C, B, o.angLab, o.angCol || COL.ang);
    if(o.mark === "B") angle(B, C, A, o.angLab, o.angCol || COL.ang);
    if(o.mark2) o.mark2.at === "A" ? angle(A, C, B, o.mark2.lab, o.mark2.col || COL.muted) : angle(B, C, A, o.mark2.lab, o.mark2.col || COL.muted);
    if(o.L) [["A", A], ["B", B], ["C", C]].forEach(([k, p]) => { const d = nrm(sub(p, cen)), c = [p[0] + d[0] * fs * .95, p[1] + d[1] * fs * .95]; L.items.push({ t:"let", at:c, s:o.L[k] }); box(c, fs, fs); });
    Object.keys(geo).forEach(g => {
      const v = lab[g]; if(!v || v.t == null || v.t === "") return;
      const [p, q] = geo[g], w = tw(v.t, fs), c = boxOut(p, q, cen, w, fs, 6);
      L.items.push({ t:"lab", at:c, s:v.t, c:v.c, w:v.w }); box(c, w, fs);
    });
    if(o.click) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], pf = fs * .86, ph = fs * 1.45;
      /* the pills are laid out at their widest ("hypotenuse ✗") so the picture doesn't move as names change */
      const pw = tw("hypotenuse ✗", pf, true) + 18, c = boxOut(p, q, cen, pw, ph, 7);
      L.items.push({ t:"pill", g, at:c, pf, ph }); box(c, pw, ph);
      if(o.right){ const c2 = boxOut(p, q, cen, pw, ph, 7 + ph + 4); box(c2, tw(NM[o.right[g]], pf, true), ph); }
    });
    if(o.slots) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], bw = fs * 3.3, bh = fs * 1.5, c = boxOut(p, q, cen, bw, bh, 6);
      L.items.push({ t:"slot", g, at:c, bw, bh }); box(c, bw, bh);
    });
    const xs = [A[0], B[0], C[0]].concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = [A[1], B[1], C[1]].concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    L.bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    return L;
  }
  const move = (L, dx, dy) => {
    const m = p => [p[0] + dx, p[1] + dy];
    ["A", "B", "C", "cen"].forEach(k => { L[k] = m(L[k]); });
    Object.keys(L.geo).forEach(g => { L.geo[g] = L.geo[g].map(m); });
    L.items.forEach(it => { if(it.at) it.at = m(it.at); if(it.V) it.V = m(it.V); });
  };
  /* o: { opp, adj, ori, mark ("A" | "B" | null), angLab, angCol, mark2:{ at, lab, col }, L:{ A, B, C }, labs:{ AB:{ t, c }, … },
          click, tags:{ AB:role|null }, marks:{ AB:true|false } (after a check), right:{ AB:role } (the answer, once settled),
          sel (a picked side), bad (a wrong pick), pick (clickable for one pick),
          slots (paper boxes), key (paper key: the names in the boxes), W, H, fs, cls } */
  function tri(o){
    o = o || {};
    const W = o.W || 440, H = o.H || 270, pad = 6, P0 = corners(o.opp, o.adj, o.ori || { r:0, m:false }), lab = o.labs || {}, clickable = !!(o.click || o.pick);
    /* search the scale: the largest that keeps the whole picture, labels and all, inside the frame */
    const ext = Math.max(...[P0.A, P0.B, P0.C].map(p => Math.abs(p[0]))) + Math.max(...[P0.A, P0.B, P0.C].map(p => Math.abs(p[1])));
    let lo = 1e-3, hi = Math.max(W, H) * 2 / Math.max(1e-6, ext), Lb = null;
    for(let k = 0; k < 28; k++){
      const s = (lo + hi) / 2, L = layout(o, s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; Lb = L; } else hi = s;
    }
    const L = Lb || layout(o, lo);
    move(L, (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0], (H - (L.bb[3] - L.bb[1])) / 2 - L.bb[1]);
    const { A, B, C, geo, fs } = L;
    let h = `<svg class="pcPic pcTri${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A right-angled triangle")}">`;
    h += `<polygon points="${[A, B, C].map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${o.fill || "#f8fafc"}" stroke="none"/>`;
    const sideCol = g => {
      if(o.click && o.tags){ const t = o.tags[g]; if(o.right){ return t === o.right[g] ? COL.ans : COL.bad; } if(o.marks && t) return o.marks[g] ? COL.ans : COL.bad; return t ? COL[t] : COL.soft; }
      if(o.pick){ if(o.right) return g === o.right.g ? COL.ans : g === o.sel ? COL.bad : COL.soft; if(o.bad && g === o.sel && g === o.bad) return COL.bad; return g === o.sel ? COL.ang : COL.ink; }
      return lab[g] && lab[g].line ? lab[g].line : COL.ink;
    };
    const sideW = g => (o.click && o.tags && o.tags[g]) || (o.pick && (g === o.sel || (o.right && g === o.right.g))) ? 4.6 : (lab[g] && lab[g].bold ? 3.6 : 2.6);
    Object.keys(geo).forEach(g => {
      const [p, q] = geo[g], dash = lab[g] && lab[g].dash ? ' stroke-dasharray="9 6"' : "";
      h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${sideCol(g)}" stroke-width="${sideW(g)}" stroke-linecap="round"${dash}/>`;
    });
    const u1 = nrm(sub(A, C)), v1 = nrm(sub(B, C)), qq = Math.min(15, len(sub(A, C)) * .18, len(sub(B, C)) * .18);
    h += `<path d="M${f1(C[0] + u1[0] * qq)} ${f1(C[1] + u1[1] * qq)} L${f1(C[0] + u1[0] * qq + v1[0] * qq)} ${f1(C[1] + u1[1] * qq + v1[1] * qq)} L${f1(C[0] + v1[0] * qq)} ${f1(C[1] + v1[1] * qq)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
    L.items.forEach(it => {
      if(it.t === "ang"){
        const { V, a1, a2, d, r } = it, e1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], e2 = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${it.col}" stroke-width="2.2"/>`;
        if(it.at) h += tx(it.at[0], it.at[1], it.txt, fs, it.col);
      } else if(it.t === "let") h += tx(it.at[0], it.at[1], it.s, fs * 1.02, COL.muted, { it:true });
      else if(it.t === "lab") h += tx(it.at[0], it.at[1], it.s, fs, it.c || COL.ink, { w:it.w });
    });
    /* clickable sides: a wide invisible line and, to name them, a pill */
    if(clickable) Object.keys(geo).forEach(g => {
      const [p, q] = geo[g];
      let pill = "";
      if(o.click){
        const it = L.items.find(x => x.t === "pill" && x.g === g), role = (o.tags || {})[g];
        const lockedOk = o.right ? role === o.right[g] : null, nm = (role ? NM[role] : "?") + (o.right && !lockedOk ? " ✗" : "");
        const pf = it.pf, ph = it.ph, pw = tw(nm, pf, true) + 18, c = boxOut(p, q, L.cen, pw, ph, 7);
        const mk = !o.right && o.marks && role ? o.marks[g] : null;
        const bc = o.right ? (lockedOk ? COL.ans : COL.bad) : mk != null ? (mk ? COL.ans : COL.bad) : role ? COL[role] : "#a78bfa", bg = o.right ? (lockedOk ? "#dcfce7" : "#fef2f2") : mk != null ? (mk ? "#dcfce7" : "#fef2f2") : role ? "#fff" : "#f5f3ff";
        pill = `<rect x="${f1(c[0] - pw / 2)}" y="${f1(c[1] - ph / 2)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(ph / 2)}" fill="${bg}" stroke="${bc}" stroke-width="1.8"${role || o.right ? "" : ' stroke-dasharray="4 3"'}/>`
          + `<text x="${f1(c[0])}" y="${f1(c[1] + pf * .34)}" text-anchor="middle" font-size="${f1(pf)}" font-weight="850" class="ui" fill="${o.right ? (lockedOk ? "#166534" : "#991b1b") : mk != null ? (mk ? "#166534" : "#991b1b") : role ? COL[role] : "#6d28d9"}">${escT(nm)}</text>`;
        if(o.right && !lockedOk){ const c2 = boxOut(p, q, L.cen, pw, ph, 7 + ph + 4); pill += `<text x="${f1(c2[0])}" y="${f1(c2[1] + pf * .34)}" text-anchor="middle" font-size="${f1(pf)}" font-weight="850" class="ui" fill="#166534">${escT(NM[o.right[g]])}</text>`; }
      }
      const role = o.click ? (o.tags || {})[g] : null;
      const lockAttr = o.right ? "" : ` tabindex="0" role="button" aria-label="Side ${o.L ? o.L[g[0]] + o.L[g[1]] : g}${o.click ? ": " + (role ? NM[role] : "not named yet") : ""}"`;
      h += `<g class="tSide${o.right ? " done" : ""}" data-g="${g}"${lockAttr}><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="transparent" stroke-width="30" stroke-linecap="round"/>${pill}</g>`;
    });
    /* paper: a box on each side to write the name in (the key writes it) */
    L.items.filter(x => x.t === "slot").forEach(it => {
      const c = it.at;
      h += `<rect x="${f1(c[0] - it.bw / 2)}" y="${f1(c[1] - it.bh / 2)}" width="${f1(it.bw)}" height="${f1(it.bh)}" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>`;
      if(o.key && o.key[it.g]) h += `<text x="${f1(c[0])}" y="${f1(c[1] + fs * .3)}" text-anchor="middle" font-size="${f1(fs * .86)}" font-weight="850" class="ui" fill="${COL.ans}">${o.key[it.g]}</text>`;
    });
    return h + `</svg>`;
  }
  return { tri, COL, NM, NM1 };
})();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
const TR = ENG.tr;
const { makeQ, derive, okQ, CTX, CTXI, corners, ORIS, orient, fromAngle, fromSides, oneTri, toDMS, nearestMin, angS, angV, roundAng, vs, fx, ap4, calcShow,
  numKeys, angKeys, TRIPLE, LETTERS, RAT, NAME, ROLES, FN, INV, sinD, cosD, tanD, otherRole, ratioFor, ROLEOF, isInt, keysHTML, qSig } = TR;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x and θ in italics, a fraction, a ratio of two sides */
const XV = `<i class="mv cUnk">x</i>`, TH = `<i class="mv">θ</i>`, AL = `<i class="mv">α</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const RCLS = { hyp:"cHyp", opp:"cOpp", adj:"cAdj" };
const RN = r => `<span class="${RCLS[r]}">${NAME[r]}</span>`;
const FNW = { sin:"sine", cos:"cosine", tan:"tangent" };
/* the sides of a ratio: sin = opposite ÷ hypotenuse … */
const ratioWords = fn => `${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}`;
/* which ratio uses these two sides */
const fnOf = (a, b) => ratioFor(a, b);
/* the geometry of a role, seen from the angle at A or at B (the tool's convention: the right angle at C) */
const GEO_OF = { A:{ hyp:"AB", opp:"BC", adj:"AC" }, B:{ hyp:"AB", opp:"AC", adj:"BC" } };
const ROLE_AT = (mark, g) => ROLEOF[mark][g];
/* how long each side of the tool's triangle is (opp, adj, hyp from the angle at A) */
const lenOf = (T, g) => g === "AB" ? T.hyp : g === "BC" ? T.opp : T.adj;
/* angles: { d, m } as words and maths */
/* =====================================================================
   QUESTIONS — the triangles come from the teaching tool's own makeQ and
   derive (the same contexts, angles, sides and calculator keys), so the
   answer and the model agree. An item: { cat, eng ("tr" or null), mq (the
   tool's question, or null), R (the tool's derive of it), stop (the step
   the model stops at before checking), start (the step it opens on), set
   (the tool's settings for the model), maskV (values hidden until the
   question is checked), q (the question), pic (a triangle on the card),
   lines (the answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "tr" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || (o.R && o.R.c ? o.R.c.id : ""), view:o.view || "" };
}
/* the slips and nudges that would equal the answer at the places asked aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, post } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int, exact:o.exact };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:o.dp == null ? null : (Array.isArray(o.dp) ? o.dp[i] : o.dp), tol:null,
    slips:keepOff((o.slips || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), nudges:keepOff((o.nudges || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), int:!!o.int }));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
  it.plines = lines;
  return it;
}
/* a fraction: two boxes, one over the other: o.n, o.d (the answer), o.pre (sin θ =), o.flip (the slip of writing it upside down) */
function FRAC(o){
  const fs = [{ t:"int", base:0, ans:o.n, dp:null, int:true, slips:[], nudges:[] }, { t:"int", base:1, ans:o.d, dp:null, int:true, slips:[], nudges:[] }];
  const line = `${o.pre ? `<span class="ansW eqW">${o.pre}</span>` : ""}<span class="fracIn"><span class="fiN">@F0@</span><span class="fiD">@F1@</span></span>`;
  const it = itemOf(o, [line], stepOf(o.cat, "fields", { fields:fs, why:o.why, frac:{ n:o.n, d:o.d, slips:o.slips || [] } }));
  it.plines = [`${o.pre ? `<span class="ansW eqW">${o.pre}</span> ` : ""}<span class="pFrac"><span class="pfN">@F0@</span><span class="pfD">@F1@</span></span>`];
  return it;
}
/* an angle in degrees and minutes: two boxes. o.v = the exact angle (degrees), o.slips / o.nudges in decimal degrees */
function DMS(o){
  const a = nearestMin(o.v);
  const fs = [{ t:"int", base:0, ans:a.d, dp:null, int:true, slips:[], nudges:[] }, { t:"int", base:1, ans:a.m, dp:null, int:true, slips:[], nudges:[] }];
  const line = `${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}<span class="dmsIn">@F0@<span class="dU">°</span>@F1@<span class="dU">′</span></span>`;
  const near = x => { const n = nearestMin(x); return n.d === a.d && n.m === a.m; };
  const it = itemOf(o, [line], stepOf(o.cat, "fields", { fields:fs, why:o.why,
    dms:{ v:o.v, d:a.d, m:a.m, slips:(o.slips || []).filter(s => isFinite(s.x) && !near(s.x)), nudges:(o.nudges || []).filter(s => isFinite(s.x) && !near(s.x)) } }));
  it.plines = [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@<span class="dU">°</span> @F1@<span class="dU">′</span>`];
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* name every side by clicking it: o.tri = the picture's options; o.right = { AB:role, BC:role, AC:role } */
function LABEL(o){
  const it = itemOf(o, [], stepOf(o.cat, "label", { tri:o.tri, right:o.right, tags:{ AB:null, BC:null, AC:null }, why:o.why }));
  return it;
}
/* click one side: o.ans = the side (AB, BC or AC) */
function PICK(o){
  return itemOf(o, [], stepOf(o.cat, "pick", { tri:o.tri, ans:o.ans, why:o.why }));
}

/* ---------- the tool's questions, made to order ---------- */
/* the tool's settings for the model: no class votes or estimates (they need the class); the 1-triangle story on */
const trSet = (tab, o) => Object.assign({ tab, fam:"mix", ctx:"mix", fn:"mix", unk:"mix", ang:"deg", dp:1, ar:"deg", turn:false, pred:false, est:false, one:true, letters:true, soh:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way on a calculator: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .02; };
const edgyMin = x => { const t = (x * 60) % 1; return Math.abs(t - .5) < .03; };
/* a side to find. o: { fn, unk:"top"|"bot"|"mix", ctx:"ctx"|"no"|"mix", ang:"deg"|"min"|"mix", turn, dp, test(q, R) } */
function gen4(o){
  o = o || {};
  const set = trSet(4, { fn:o.fn || "mix", unk:o.unk || "mix", ctx:o.ctx || "no", ang:o.ang || "deg", turn:!!o.turn, dp:o.dp || 1 });
  for(let t = 0; t < 200; t++){
    const q = makeQ(4, set);
    if(!q || !okQ(q).ok) continue;
    if(o.fn && o.fn !== "mix" && q.fn !== o.fn) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    const R = derive(q);
    if(edgy(R.x, set.dp)) continue;
    if(R.x >= 100 && set.dp > 1) continue;
    if(o.small && (R.kv > 20 || R.x > 40)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* an angle to find. o: { fn, ctx, ar:"deg"|"min", turn, test } */
function gen5(o){
  o = o || {};
  const set = trSet(5, { fn:o.fn || "mix", ctx:o.ctx || "no", ar:o.ar || "deg", turn:!!o.turn });
  for(let t = 0; t < 200; t++){
    const q = makeQ(5, set);
    if(!q || !okQ(q).ok) continue;
    if(o.fn && o.fn !== "mix" && q.fn !== o.fn) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    const R = derive(q);
    if(set.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* ---------- the usual slips ---------- */
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
const EARLYMSG = fnA => `Very close, but you rounded ${fnA} before you finished. Keep the calculator's full value (or use Ans) and round only at the end.`;
const radV = { sin:Math.sin, cos:Math.cos, tan:Math.tan };
/* a side: what each known mistake would give */
function sideSlips(R){
  const a = R.av, kv = R.kv, f = R.fv, fn = R.fn, A = angS(R.a), fnA = `${fn} ${A}`, mul = R.mode === "mul", top = R.top, bot = R.bot;
  const slips = [];
  if(mul) slips.push({ x:kv / f, msg:`You divided. ${XV} is on top: ${fnA} = ${XV} ÷ ${vs(kv)}, so multiply: ${XV} = ${vs(kv)} × ${fnA}.` });
  else slips.push({ x:kv * f, msg:`You multiplied. ${XV} is underneath: ${fnA} = ${vs(kv)} ÷ ${XV}, so ${XV} = ${vs(kv)} ÷ ${fnA}.` });
  slips.push({ x:f / kv, msg:`That's ${fnA} ÷ ${vs(kv)}: the ratio upside down.` });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => {
    const gv = FN[g](a);
    slips.push({ x:mul ? kv * gv : kv / gv, msg:`That uses ${g}, and ${g} is ${ratioWords(g)}. From the ${A} angle the two sides here are the ${NAME[R.known]} and the ${NAME[R.want]}: that's ${fn}.` });
  });
  slips.push({ x:mul ? kv * FN[fn](90 - a) : kv / FN[fn](90 - a), msg:`That uses the other angle, 90° − ${A}. Name the sides from the ${A} angle.` });
  if(R.a.m) { const ad = R.a.d + R.a.m / 100; slips.push({ x:mul ? kv * FN[fn](ad) : kv / FN[fn](ad), msg:`${A} isn't ${R.a.d}.${String(R.a.m).padStart(2, "0")}°: ${R.a.m} minutes is ${R.a.m}/60 of a degree. Use the °′″ key: ${R.a.d} °′″ ${R.a.m} °′″.` }); }
  const nudges = [];
  const rv = radV[fn](a); if(Math.abs(rv) > 1e-6) nudges.push({ x:mul ? kv * rv : kv / rv, msg:RADMSG });
  /* rounded to 2 places first: close, so a free nudge; to 1 place it is far off, so a slip that says why */
  const f2 = rd(f, 2), f1 = rd(f, 1);
  if(f2 > 0) nudges.push({ x:mul ? kv * f2 : kv / f2, msg:EARLYMSG(fnA) });
  if(f1 > 0) slips.push({ x:mul ? kv * f1 : kv / f1, msg:`You rounded ${fnA} to ${V(f1)} first, and that changes the answer a lot. Keep the calculator's full value and round only at the end.` });
  return { slips, nudges };
}
/* an angle: what each known mistake would give (decimal degrees) */
function angSlips(R){
  const r = R.rv, fn = R.fn, th = R.ans, slips = [], nudges = [];
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => {
    if(g !== "tan" && r > 1) return;
    slips.push({ x:INV[g](r), msg:`That's ${g}⁻¹. The two sides you have are the ${NAME[R.top]} and the ${NAME[R.bot]}: ${ratioWords(fn)} is ${fn}, so use ${fn}⁻¹.` });
  });
  if(fn === "tan") slips.push({ x:INV.tan(1 / r), msg:`That's the ratio upside down (${vs(R.vb)} ÷ ${vs(R.vt)}): it gives the other angle. tan θ = opposite ÷ adjacent.` });
  slips.push({ x:90 - th, msg:"That's the other acute angle (90° − θ). Name the sides from θ, the angle marked." });
  const rad = fn === "tan" ? Math.atan(r) : r <= 1 ? (fn === "sin" ? Math.asin(r) : Math.acos(r)) : NaN;
  if(isFinite(rad)) nudges.push({ x:rad, msg:RADMSG });
  const r2 = rd(r, 2), r1 = rd(r, 1);
  if(r2 > 0 && (fn === "tan" || r2 <= 1)) nudges.push({ x:INV[fn](r2), msg:EARLYMSG(`${vs(R.vt)} ÷ ${vs(R.vb)}`) });
  if(r1 > 0 && (fn === "tan" || r1 <= 1)) slips.push({ x:INV[fn](r1), msg:`You rounded ${vs(R.vt)} ÷ ${vs(R.vb)} to ${V(r1)} first, and that changes the angle a lot. Keep the full value (or use Ans) and round only at the end.` });
  return { slips, nudges };
}
/* ---------- pictures of the tool's triangles ---------- */
const sideLabT = (v, u) => `${vs(v)}${u ? " " + u : ""}`;
/* the triangle of a find-a-side question: the angle, the side we know, x */
function pic4(R, o){
  o = o || {};
  const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
  labs[G[R.known]] = { t:sideLabT(R.kv, R.u) };
  labs[G[R.want]] = { t:"x", c:PC.COL.unk };
  return PC.tri(Object.assign({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:angS(R.a), labs, aria:"A right-angled triangle with an angle of " + angS(R.a) + ", one side " + sideLabT(R.kv, R.u) + " and the side x to find" }, o));
}
/* the triangle of a find-an-angle question: two sides and θ */
function pic5(R, o){
  o = o || {};
  const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
  R.k.forEach(k => { labs[G[k.r]] = { t:sideLabT(k.v, R.u) }; });
  return PC.tri(Object.assign({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:"θ", angCol:PC.COL.unk, labs, aria:"A right-angled triangle with two sides given and the angle θ to find" }, o));
}
const pick2 = a => { const b = shuffle(a); return [b[0], b[1]]; };
const NONSTD = ORIS.slice(1);
/* =====================================================================
   NAME THE SIDES AND RATIOS — the first dot point: label the hypotenuse,
   opposite and adjacent sides for a given angle in any orientation;
   sin, cos and tan and their notation; the same ratios in similar right
   triangles; approximate values from the calculator.
   The model: the tool's tab 2 (naming the sides) on ANOTHER triangle (a
   worked example beside the question), tab 1 (similar triangles) for the
   same triangle, tab 3 (the 1-triangle) for the same angle.
   ===================================================================== */
const NSFAM = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]];
const FAMKEY = t => t[0] + "-" + t[1] + "-" + t[2];
/* a triangle to name: legs from a triple, an orientation, the angle at A or B, maybe letters */
function nsTri(level, o){
  o = o || {};
  const t = o.t || pick(level === "sweet" ? NSFAM.slice(0, 3) : NSFAM), flip = Math.random() < .5;
  const opp = flip ? t[1] : t[0], adj = flip ? t[0] : t[1];
  const ori = o.ori || (level === "sweet" ? pick(ORIS.slice(0, 4)) : pick(ORIS));
  const mark = o.mark || (level === "sweet" ? "A" : pick(["A", "B"]));
  const Ls = pick(LETTERS).split(""), sh = shuffle([0, 1, 2]);
  const L = { A:Ls[sh[0]], B:Ls[sh[1]], C:Ls[sh[2]] };
  /* the lengths seen from the marked angle */
  const len = { AB:t[2], BC:opp, AC:adj }, g = GEO_OF[mark];
  const r = { hyp:len[g.hyp], opp:len[g.opp], adj:len[g.adj] };
  return { t, opp, adj, ori, mark, L, len, r, g };
}
const sideName = (T, g) => T.L[g[0]] + T.L[g[1]];
/* the model: tab 2 of the tool on another triangle (another triple, other letters) */
function nsModel(T, stop){
  const others = [[3, 4, 5], [5, 12, 13], [8, 15, 17]].filter(t => FAMKEY(t) !== FAMKEY(T.t) && !(T.t[0] / T.t[2] === t[0] / t[2]));
  const t = pick(others.length ? others : [[3, 4, 5]]), Ls = pick(LETTERS.filter(l => !l.includes(T.L.A))).split("");
  const mq = { tab:2, fam:FAMKEY(t).replace(/-/g, ""), rise:t[0], run:t[1], slope:t[2], L:{ A:Ls[0], B:Ls[1], C:Ls[2] } };
  return { mq, R:derive(mq), set:trSet(2, { letters:true }), stop:stop || "last", view:"Naming the sides (another triangle)" };
}
const NAMEWHY = () => `The <b>hypotenuse</b> faces the right angle: it's the longest side. The <b>opposite</b> side is across from the angle (it doesn't touch it). The <b>adjacent</b> side is next to the angle and isn't the hypotenuse.`;
/* ---------- label every side ---------- */
function nsName(level){
  const T = nsTri(level);
  const lettersOn = level === "medium" || level === "spicy";
  const two = level === "spicy";
  const right = {}; ["AB", "BC", "AC"].forEach(g => { right[g] = ROLE_AT(T.mark, g); });
  const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:two ? "α" : "θ", angCol:PC.COL.ang, L:lettersOn ? T.L : null,
    mark2:two ? { at:T.mark === "A" ? "B" : "A", lab:"θ", col:PC.COL.muted } : null };
  const q = two ? `Two angles are marked. Click each side to name it from the angle <b>α</b> at ${T.L[T.mark]}: hypotenuse, opposite or adjacent.`
    : lettersOn ? `Click each side to name it from the angle θ at ${T.L[T.mark]}: hypotenuse, opposite or adjacent.`
    : `Click each side to name it from the angle θ: hypotenuse, opposite or adjacent.`;
  return LABEL(Object.assign({ cat:"tr-name", q, tri, right, why:() => NAMEWHY() + (two ? " From α the opposite and adjacent sides are the other way round to θ's." : "") }, nsModel(T)));
}
/* ---------- which side is it? ---------- */
function nsSide(level){
  const T = nsTri(level), role = pick(level === "sweet" ? ["hyp", "opp", "adj", "opp", "adj"] : ["opp", "adj", "opp", "adj", "hyp"]);
  const g = T.g[role], words = { hyp:"the hypotenuse", opp:"the side opposite θ", adj:"the side adjacent to θ" };
  if(level === "sweet" || level === "mild"){
    const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ" };
    return PICK(Object.assign({ cat:"tr-side", q:`Click ${words[role]}.`, tri, ans:g, why:() => NAMEWHY() }, nsModel(T)));
  }
  /* with the triangle's letters: a picture at Medium, words only at Spicy */
  const at = T.L[T.mark], rt = T.L.C;
  const q = `In triangle ${T.L.A}${T.L.B}${T.L.C} the right angle is at ${rt}. Which side is ${role === "hyp" ? "the hypotenuse" : role === "opp" ? `opposite the angle at ${at}` : `adjacent to the angle at ${at}`}?`;
  const opts = [sideName(T, g)].concat(["AB", "BC", "AC"].filter(x => x !== g).map(x => sideName(T, x)));
  const pic = level === "medium" ? PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"", L:T.L }) : "";
  return MC(Object.assign({ cat:"tr-side", q, pic, opts:opts.map(s => `<span class="eq it">${s}</span>`), row:true,
    why:() => `From the angle at ${at}: the hypotenuse ${sideName(T, T.g.hyp)} faces the right angle at ${rt}; ${sideName(T, T.g.opp)} is opposite ${at} (it doesn't touch ${at}); ${sideName(T, T.g.adj)} is adjacent (it touches ${at}).` + (level === "spicy" ? " A quick sketch helps." : "") },
    level === "medium" ? nsModel(T) : {}));
}
/* ---------- write a ratio ---------- */
const FN3 = ["sin", "cos", "tan"];
const fracWhy = (fn, n, d) => `${fn} = ${ratioWords(fn)} = ${n}/${d}.`;
function nsRatio(level){
  const fn = pick(FN3), T = nsTri(level), [tp, bt] = RAT[fn];
  const n = T.r[tp], d = T.r[bt];
  const wrong = FN3.filter(g => g !== fn).map(g => ({ n:T.r[RAT[g][0]], d:T.r[RAT[g][1]], msg:`That's ${g} (${ratioWords(g)}). ${fn} is ${ratioWords(fn)}.` }));
  const slips = [{ n:d, d:n, msg:`That's upside down: ${fn} is ${ratioWords(fn)}, so the ${NAME[tp]} goes on top.` }].concat(wrong);
  const L3 = { AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } };
  if(level === "sweet" || level === "mild"){
    const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs:L3 };
    return FRAC(Object.assign({ cat:"tr-ratio", q:`Write ${fn} θ as a fraction.`, pic:PC.tri(tri), n, d, pre:`${fn} ${TH} =`, slips,
      why:() => `From θ: the ${NAME[tp]} is ${n} and the ${NAME[bt]} is ${d}. ` + fracWhy(fn, n, d) }, nsModel(T)));
  }
  if(level === "medium"){
    if(Math.random() < .5){
      /* letters: which fraction is cos Q? */
      const at = T.L[T.mark], S2 = r => sideName(T, T.g[r]);
      const opts = [FRH(S2(tp), S2(bt))].concat(wrong.map((w, i) => { const g = FN3.filter(x => x !== fn)[i]; return FRH(S2(RAT[g][0]), S2(RAT[g][1])); }), [FRH(S2(bt), S2(tp))]);
      return MC(Object.assign({ cat:"tr-ratio", q:`Which of these is ${fn} ${at}?`, pic:PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"", L:T.L }), opts:opts.map(h => `<span class="eq it">${h}</span>`), row:true,
        why:() => `From the angle at ${at}: ${fn} = ${ratioWords(fn)} = ${S2(tp)}/${S2(bt)}.` }, nsModel(T)));
    }
    /* two sides given: find the third by Pythagoras first */
    const hide = pick(["AB", "BC", "AC"]), labs = Object.assign({}, L3); labs[hide] = { t:"?", c:PC.COL.muted };
    return FRAC({ cat:"tr-ratio", q:`Write ${fn} θ as a fraction. You'll need the third side first.`, pic:PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs }), n, d, pre:`${fn} ${TH} =`, slips,
      why:() => `By Pythagoras the missing side is ${T.len[hide]} (${T.t[0]}² + ${T.t[1]}² = ${T.t[2]}²). From θ the ${NAME[tp]} is ${n} and the ${NAME[bt]} is ${d}: ` + fracWhy(fn, n, d) });
  }
  /* Spicy: one ratio from another, no picture */
  const t = pick(NSFAM.slice(0, 4).concat([[20, 21, 29]])), op = pick([0, 1]), R2 = { opp:t[op], adj:t[1 - op], hyp:t[2] };
  const given = pick(FN3.filter(g => g !== fn)), gn = R2[RAT[given][0]], gd = R2[RAT[given][1]];
  const an = R2[tp], ad = R2[bt];
  const sl2 = [{ n:ad, d:an, msg:`That's upside down: ${fn} is ${ratioWords(fn)}.` }].concat(FN3.filter(g => g !== fn).map(g => ({ n:R2[RAT[g][0]], d:R2[RAT[g][1]], msg:`That's ${g}, not ${fn}.` })));
  return FRAC({ cat:"tr-ratio", q:`θ is an acute angle in a right triangle, and ${given} θ = ${FRH(gn, gd)}. Write ${fn} θ as a fraction. (A sketch helps.)`, n:an, d:ad, pre:`${fn} ${TH} =`, slips:sl2,
    why:() => `Sketch it: ${given} θ = ${gn}/${gd} gives the ${NAME[RAT[given][0]]} ${gn} and the ${NAME[RAT[given][1]]} ${gd}. Pythagoras gives the third side (${t[0]}, ${t[1]}, ${t[2]}). Then ${fn} θ = ${ratioWords(fn)} = ${an}/${ad}.` });
}
/* ---------- which ratio uses these two sides? ---------- */
const FNOPTS = () => FN3.map(f => `<b class="fnB">${f}</b>`);
function nsWhich(level){
  if(level === "sweet"){
    const fn = pick(FN3), [tp, bt] = RAT[fn], form = Math.random() < .5;
    const q = form ? `Which ratio is ${NAME[tp]} ÷ ${NAME[bt]}?` : `Which ratio uses the ${NAME[tp]} side and the ${NAME[bt]}?`;
    const T = nsTri("sweet");
    return MC(Object.assign({ cat:"tr-which", q, opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true,
      why:() => `sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent. So it's ${fn}.` }, nsModel(T, "swap")));
  }
  if(level === "mild" || level === "medium"){
    const g4 = gen4({ ctx:level === "medium" ? "ctx" : "no", turn:level === "mild", dp:1 });
    const R = g4.R, fn = R.fn, A = angS(R.a);
    const q = R.c ? `${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(A)} ${R.c.ask[R.want]} Which ratio connects what you know and what you want?`
      : `Which ratio connects the ${sideLabT(R.kv, R.u)} side and ${XV}?`;
    return MC({ cat:"tr-which", q, pic:R.c ? "" : pic4(R), opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true, mq:g4.q, R, set:g4.set, stop:"name", view:"Naming the sides from the angle",
      why:() => `From the ${A} angle, ${vs(R.kv)}${R.u ? " " + R.u : ""} is the ${NAME[R.known]} and ${R.c ? "the side you want" : "x"} is the ${NAME[R.want]}. ${cap(ratioWords(fn))} is ${fn}.` });
  }
  /* Spicy: letters only */
  const T = nsTri("spicy"), at = T.L[T.mark], fn = pick(FN3), [tp, bt] = RAT[fn], know = pick([tp, bt]), want = know === tp ? bt : tp;
  const S2 = r => sideName(T, T.g[r]);
  return MC({ cat:"tr-which", q:`In triangle ${T.L.A}${T.L.B}${T.L.C} the right angle is at ${T.L.C}. You know the angle at ${at} and the side ${S2(know)}, and you want ${S2(want)}. Which ratio?`,
    opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true,
    why:() => `From ${at}: ${S2("hyp")} is the hypotenuse (it faces the right angle at ${T.L.C}), ${S2("opp")} is opposite and ${S2("adj")} is adjacent. ${S2(know)} and ${S2(want)} are the ${NAME[know]} and the ${NAME[want]}: ${fn}.` });
}
/* ---------- the same angle, the same ratios ---------- */
function nsSame(level){
  const t = pick(level === "sweet" ? [[3, 4, 5], [5, 12, 13], [8, 15, 17]] : NSFAM.slice(0, 4)), steep = Math.random() < .4;
  const rise = steep ? t[1] : t[0], run = steep ? t[0] : t[1], slope = t[2];
  const mq = { tab:1, fam:FAMKEY(t).replace(/-/g, ""), rise, run, slope }, R = derive(mq);
  const model = { mq, R, set:trSet(1, { pred:false }), stop:"last", maskV:["r1", "r2", "r3"], view:"Similar right triangles" };
  const pic = PC.tri({ opp:rise, adj:run, mark:"A", angLab:"θ", labs:{ BC:{ t:"rise " + rise, c:PC.COL.opp }, AC:{ t:"run " + run, c:PC.COL.adj }, AB:{ t:String(slope) } } });
  if(level === "sweet" || level === "mild"){
    /* the model shows 2 and 3 times as big: the question asks about a size it doesn't show */
    const k = pick([4, 5, 10]), which = level === "sweet" ? "rr" : pick(["rs", "us"]);
    const top = which === "us" ? run : rise, bot = which === "rr" ? run : slope;
    const words = { rr:"rise ÷ run", rs:"rise ÷ sloping side", us:"run ÷ sloping side" }[which];
    model.stop = "why";
    return FRAC(Object.assign({ cat:"tr-same", q:`Every side of this right triangle is made ${k} times as long. What is ${words} for the bigger triangle? Write it as a fraction.`, pic, n:top, d:bot, pre:`${words} =`,
      slips:[{ n:bot, d:top, msg:"That's upside down." }],
      why:() => `The bigger triangle's sides are ${k * rise}, ${k * run} and ${k * slope}: ${words} = ${k * top}/${k * bot} = ${top}/${bot}, the same as the small triangle. Same angle, same shape, same ratios.` }, model));
  }
  if(level === "medium"){
    const fn = pick(FN3);
    return MC(Object.assign({ cat:"tr-same", q:`Why is ${fn} 40° the same number in every right triangle with a 40° angle, big or small?`,
      opts:["They are all the same shape (similar): every side is multiplied by the same scale factor, so dividing one side by another gives the same number.",
        "Because the hypotenuse is always 1 unit long.", "Because the sides of every right triangle are the same length.", `Because ${fn} only depends on one side.`],
      why:() => "Triangles with the same angles are similar: one is the other scaled. Dividing two sides cancels the scale factor, so the ratio depends only on the angle." }, model));
  }
  /* Spicy: a similar triangle's missing side from the ratio */
  const k = pick([2, 3, 4, 5]) + (Math.random() < .4 ? .5 : 0), H2 = slope * k, want = pick(["rise", "run"]);
  const ans = (want === "rise" ? rise : run) * k;
  return ONE({ cat:"tr-same", q:`A second right triangle has the same angle θ and a sloping side of ${V(H2)} cm. How long is its ${want}?`, pic, ans, dp:null, unit:"cm",
    slips:[{ x:want === "rise" ? run * k : rise * k, msg:`That's the ${want === "rise" ? "run" : "rise"}.` }, { x:(want === "rise" ? rise : run) + (H2 - slope), msg:"Adding doesn't keep the shape: similar triangles are scaled (multiplied)." }],
    why:() => `Same angle, same shape: ${want} ÷ sloping side = ${want === "rise" ? rise : run}/${slope} in both. So the ${want} = ${want === "rise" ? rise : run}/${slope} × ${V(H2)} = ${V(ans)} cm (every side × ${V(k)}).` });
}
/* ---------- values from the calculator ---------- */
function nsVal(level, kind){
  if(kind === "scale"){
    /* the 1-triangle scaled: the ratio's value is the side for a hypotenuse (or adjacent side) of 1 */
    const fn = pick(FN3), bot = RAT[fn][1], top = RAT[fn][0];
    const a = { d:rnd(20, 70), m:0 }, r = rd(FN[fn](angV(a)), 4), big = pick([5, 8, 12, 15, 20, 25]), ans = rd(r * big, 2);
    const mq = { tab:3, a, big };
    return ONE({ cat:"tr-val", q:`In a right triangle ${fn} θ ≈ ${V(r)}. The ${NAME[bot]} is ${big} cm. How long is the ${NAME[top]} side, to 2 decimal places?`, ans, dp:2, unit:"cm",
      slips:[{ x:big / r, msg:`You divided. ${fn} θ = ${NAME[top]} ÷ ${NAME[bot]}, so the ${NAME[top]} = ${V(r)} × ${big}.` }, { x:r, msg:`That's ${fn} θ itself: the side when the ${NAME[bot]} is 1. This ${NAME[bot]} is ${big}.` }],
      mq, R:derive(mq), set:trSet(3), stop:"tan", maskV:["s", "sc", "c", "t", "tc", "big"], view:"The 1-triangle",
      why:() => `${fn} θ ≈ ${V(r)} means the ${NAME[top]} is ${V(r)} for every 1 of the ${NAME[bot]} (the 1-triangle). This triangle is ${big} times as big: ${V(r)} × ${big} ≈ ${fx(r * big, 2)} cm.` });
  }
  if(level === "spicy"){
    if(Math.random() < .5){
      const a = rnd(10, 35), b = 90 - a + rnd(-3, 3), fn = pick(["sin", "tan", "cos"]);
      const big = fn === "cos" ? Math.min(a, b) : Math.max(a, b), small = fn === "cos" ? Math.max(a, b) : Math.min(a, b);
      return MC({ cat:"tr-val", q:`Without a calculator: which is bigger, ${fn} ${a}° or ${fn} ${b}°?`, opts:[`${fn} ${big}°`, `${fn} ${small}°`, "They are equal", "You can't tell without a calculator"], keep:false,
        why:() => fn === "cos" ? `In the 1-triangle (hypotenuse 1) the adjacent side is cos θ: it shrinks as the angle grows, so cos ${big}° is bigger.`
          : fn === "sin" ? `In the 1-triangle (hypotenuse 1) the opposite side is sin θ: it grows as the angle grows, so sin ${big}° is bigger.`
          : `With the adjacent side 1, the opposite side is tan θ: it grows as the angle grows, so tan ${big}° is bigger.` });
    }
    const fn = pick(["sin", "cos"]), v = pick([1.2, 1.5, 1.05, 2]);
    return MC({ cat:"tr-val", q:`Jo's calculator gives an error for ${fn}⁻¹(${v}). Why?`, opts:[`${fn} of an angle in a right triangle is never more than 1: the hypotenuse is the longest side.`, "The calculator is in radians.", `${v} is too small.`, "You must round it first."],
      why:() => `${fn} θ = ${ratioWords(fn)}, and the hypotenuse is the longest side, so the fraction is less than 1. No angle has ${fn} = ${v}.` });
  }
  const fn = pick(FN3);
  let a, dp = 4;
  if(level === "sweet"){
    if(Math.random() < .45){ const nice = pick([["sin", 30], ["cos", 60], ["tan", 45]]); a = { d:nice[1], m:0 }; dp = null; return valItem(nice[0], a, null, level); }
    a = { d:rnd(12, 78), m:0 }; dp = 2;
  } else if(level === "mild") a = { d:rnd(10, 80), m:0 };
  else a = { d:rnd(12, 76), m:rnd(1, 59) };
  return valItem(fn, a, dp, level);
}
function valItem(fn, a, dp, level){
  const av = angV(a), v = FN[fn](av), ans = dp == null ? rd(v, 4) : rd(v, dp);
  const nud = [{ x:radV[fn](av), msg:RADMSG }];
  const slips = FN3.filter(g => g !== fn).map(g => ({ x:FN[g](av), msg:`That's ${g} ${angS(a)}. Press the ${fn} key.` }));
  if(a.m) slips.push({ x:FN[fn](a.d + a.m / 100), msg:`${angS(a)} isn't ${a.d}.${String(a.m).padStart(2, "0")}°: use the °′″ key (${a.d} °′″ ${a.m} °′″).` });
  const keys = [fn, ...angKeys(a), "eq"];
  const mq = { tab:3, a, big:pick([5, 8, 10, 12]) };
  return ONE({ cat:"tr-val", q:`Use your calculator (in degrees). Find ${fn} ${angS(a)}${dp == null ? "." : ` to ${dp === 2 ? "2" : "4"} decimal places.`}`, ans, dp, pre:`${fn} ${angS(a)} ≈`, slips, nudges:nud,
    mq, R:derive(mq), set:trSet(3), stop:"last", maskV:["s", "sc", "c", "t", "tc", "big"], view:"The 1-triangle",
    why:() => `Press ${keys.map(k => /^\d$/.test(k) ? k : k === "eq" ? "=" : k === "dms" ? "°′″" : k).join(" ").replace(/(\d) (?=\d)/g, "$1")}: ${fn} ${angS(a)} = ${calcShow(v)}…, so about ${dp == null ? V(rd(v, 4)) : fx(v, dp)}.` });
}
/* ---------- spot the mistake ---------- */
function nsMis(level){
  const T = nsTri(level === "mild" ? "mild" : "spicy"), who = pick(NAMESP), kind = pick(["hypAdj", "rightAngle", "sinAdj", "upside", "otherAngle"]);
  const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs:{ AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } } };
  const r = T.r;
  let claim, right, others;
  if(kind === "hypAdj"){
    claim = `${who} says the hypotenuse is the adjacent side, because it's next to θ.`;
    right = "The hypotenuse is next to θ too, but it faces the right angle: it's always the hypotenuse. The adjacent side is the OTHER side next to θ.";
    others = ["Nothing: any side next to θ is adjacent.", "The adjacent side is the longest side.", "The hypotenuse is opposite θ."];
  } else if(kind === "rightAngle"){
    claim = `${who} named the opposite side as the one across from the right angle.`;
    right = "The side across from the right angle is the hypotenuse. The opposite side is across from θ, the angle you're working from.";
    others = ["Nothing: that's the opposite side.", "The opposite side is always the shortest side.", "It's the adjacent side."];
  } else if(kind === "sinAdj"){
    claim = `${who} wrote sin θ = ${r.adj}/${r.hyp}.`;
    right = `${r.adj}/${r.hyp} is adjacent ÷ hypotenuse, which is cos θ. sin θ = opposite ÷ hypotenuse = ${r.opp}/${r.hyp}.`;
    others = [`Nothing: sin θ = ${r.adj}/${r.hyp}.`, `It should be ${r.hyp}/${r.adj}.`, `sin θ = ${r.opp}/${r.adj}.`];
  } else if(kind === "upside"){
    claim = `${who} wrote tan θ = ${r.adj}/${r.opp}.`;
    right = `It's upside down: tan θ = opposite ÷ adjacent = ${r.opp}/${r.adj}.`;
    others = [`Nothing: tan θ = ${r.adj}/${r.opp}.`, `tan θ = ${r.opp}/${r.hyp}.`, `tan θ uses the hypotenuse.`];
  } else {
    claim = `${who} wrote cos θ = ${r.opp}/${r.hyp}, reading the sides from the other acute angle.`;
    right = `From θ the adjacent side is ${r.adj}, so cos θ = ${r.adj}/${r.hyp}. ${r.opp}/${r.hyp} is the cosine of the OTHER angle.`;
    others = [`Nothing: cos θ = ${r.opp}/${r.hyp}.`, `cos θ = ${r.hyp}/${r.opp}.`, `cos θ = ${r.opp}/${r.adj}.`];
  }
  return MC(Object.assign({ cat:"tr-nmis", q:`${claim} What's wrong?`, pic:PC.tri(tri), opts:[right].concat(others), two:false,
    why:() => right }, level === "mild" ? nsModel(T) : {}));
}
/* =====================================================================
   FIND A SIDE — "find unknown sides (the angle may be in degrees and
   minutes)" and practical problems. The model: the tool's tab 4 for THIS
   triangle (sketch, name the sides, the 1-triangle scaled, the equation,
   the calculator's keys), stopping before the answer, whose figures read
   "?" until the question is checked.
   ===================================================================== */
const dpWords = dp => dp === 1 ? "to 1 decimal place" : dp === 2 ? "to 2 decimal places" : "to the nearest whole number";
/* the model's stop: Sweet shows the calculator's keys, Mild and Medium the equation */
const stop4 = level => level === "sweet" ? "calc" : "eq";
const model4 = (g4, level, stop) => ({ mq:g4.q, R:g4.R, set:g4.set, stop:stop || stop4(level), maskV:["x", "cres"], view:g4.R.c ? "Sketch it, then scale the 1-triangle" : "Scale the 1-triangle" });
/* the working, in words */
function sideWhy(R, dp){
  const A = angS(R.a), fnA = `${R.fn} ${A}`, kv = vs(R.kv), u = R.u ? " " + R.u : "", xr = fx(R.x, dp);
  const named = `From the ${A} angle, ${kv}${u} is the ${NAME[R.known]} and ${R.c ? "the side you want" : "x"} is the ${NAME[R.want]}: ${ratioWords(R.fn)} is ${R.fn}. `;
  return named + (R.mode === "mul" ? `${fnA} = x ÷ ${kv}, so x = ${kv} × ${fnA} ≈ ${xr}${u}.` : `${fnA} = ${kv} ÷ x, so x = ${kv} ÷ ${fnA} ≈ ${xr}${u}.`);
}
const sideQ = (R, dp) => R.c ? `${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(angS(R.a))} ${R.c.ask[R.want]} Give your answer ${dpWords(dp)}.` : `Find ${XV}. Give your answer ${dpWords(dp)}.`;
/* one side to find: o = { unk, ctx, ang, turn, dp, cat } */
function sideItem(level, o){
  const dp = o.dp || 1, g4 = gen4({ unk:o.unk, ctx:o.ctx, ang:o.ang, turn:o.turn, dp, fn:o.fn, small:level === "sweet" });
  const R = g4.R, sl = sideSlips(R);
  const cat = o.cat || (o.ang === "min" ? "tr-smin" : R.c ? "tr-sctx" : R.mode === "mul" ? "tr-top" : "tr-bot");
  return ONE(Object.assign({ cat, q:sideQ(R, dp), pic:R.c ? "" : pic4(R), ans:rd(R.x, dp), dp, unit:R.u, pre:R.c ? "" : `${XV} ≈`, slips:sl.slips, nudges:sl.nudges,
    why:() => sideWhy(R, dp) }, model4(g4, level)));
}
function sTop(level, o){ return sideItem(level, Object.assign({ unk:"top", ctx:"no", turn:level !== "sweet" }, o || {})); }
function sBot(level, o){ return sideItem(level, Object.assign({ unk:"bot", ctx:"no", turn:level !== "sweet" }, o || {})); }
function sCtx(level, o){ return sideItem(level, Object.assign({ unk:level === "sweet" ? "top" : "mix", ctx:"ctx" }, o || {})); }
function sMin(level, o){ return sideItem(level, Object.assign({ unk:level === "mild" ? "top" : "mix", ctx:level === "spicy" ? "mix" : "no", ang:"min", turn:true, dp:level === "mild" ? 1 : 2 }, o || {})); }
/* Sweet: a frame — first the number that multiplies, then the answer */
function sFrame(level){
  const g4 = gen4({ unk:"top", ctx:"no", dp:1, small:true }), R = g4.R, A = angS(R.a), sl = sideSlips(R);
  return MULTI(Object.assign({ cat:"tr-top", q:`Find ${XV}. Fill in the equation, then give ${XV} to 1 decimal place.`, pic:pic4(R), ans:[R.kv, rd(R.x, 1)], dp:[null, 1],
    labs:[`${XV} =`, `${XV} ≈`], units:[`× ${R.fn} ${A}`, R.u], slips:[[{ x:R.T[R.third], msg:`That's the side you don't need. From the ${A} angle, the side you know is the ${NAME[R.known]}.` }], sl.slips], nudges:[[], sl.nudges],
    why:() => sideWhy(R, 1) }, model4(g4, level)));
}
/* which equation finds x? */
function sEq(level){
  const g4 = gen4({ unk:level === "sweet" ? "top" : "mix", ctx:"no", turn:level !== "sweet", dp:1 }), R = g4.R, A = angS(R.a), kv = vs(R.kv), fn = R.fn;
  const E = (op, f) => M(`<i>x</i> = ${op === "×" ? `${kv} × ${f} ${A}` : op === "÷" ? `${kv} ÷ ${f} ${A}` : `${f} ${A} ÷ ${kv}`}`);
  const others = ["sin", "cos", "tan"].filter(g => g !== fn);
  const right = E(R.mode === "mul" ? "×" : "÷", fn);
  const opts = distinct([right, E(R.mode === "mul" ? "÷" : "×", fn), E("/", fn), E(R.mode === "mul" ? "×" : "÷", others[0]), E(R.mode === "mul" ? "×" : "÷", others[1])]).slice(0, 4);
  return MC(Object.assign({ cat:"tr-eq", q:`Which equation finds ${XV}?`, pic:pic4(R), opts, two:true,
    why:() => sideWhy(R, 1) }, model4(g4, level, "name")));
}
/* two sides from one angle and one side */
function sTwo(level){
  const g4 = gen4({ unk:"mix", ctx:"no", turn:true, dp:1, test:(q, R) => R.T[R.third] > .5 && Math.abs(R.T[R.third] - R.x) > .3 }), R = g4.R, A = angS(R.a);
  const y = R.T[R.third], G = { hyp:"AB", opp:"BC", adj:"AC" }, labs = {};
  labs[G[R.known]] = { t:sideLabT(R.kv, R.u) }; labs[G[R.want]] = { t:"x", c:PC.COL.unk }; labs[G[R.third]] = { t:"y", c:PC.COL.unk };
  const sl = sideSlips(R);
  const fy = ratioFor(R.known, R.third), ky = R.third === RAT[fy][0] ? "mul" : "div";
  return MULTI({ cat:"tr-two", q:`Find ${XV} and <i class="mv cUnk">y</i>, each to 1 decimal place.`, pic:PC.tri({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:A, labs }), ans:[rd(R.x, 1), rd(y, 1)], dp:1,
    labs:[`${XV} ≈`, `<i class="mv cUnk">y</i> ≈`], units:[R.u, R.u], slips:[sl.slips, [{ x:R.x, msg:"That's x." }]], nudges:[sl.nudges, []],
    why:() => sideWhy(R, 1) + ` For y, the ${NAME[R.third]}: ${ratioWords(fy)} is ${fy}, so y = ${vs(R.kv)} ${ky === "mul" ? "×" : "÷"} ${fy} ${A} ≈ ${fx(y, 1)}${R.u ? " " + R.u : ""}. (Or Pythagoras with x.)` });
}
/* spot the mistake: someone's working, with one slip */
function sMis(level){
  const g4 = gen4({ unk:"mix", ctx:level === "spicy" ? "mix" : "no", turn:true, dp:1, ang:level === "spicy" && Math.random() < .3 ? "min" : "deg" }), R = g4.R, A = angS(R.a), kv = vs(R.kv), fn = R.fn, who = pick(NAMESP);
  const kinds = ["ratio", "op", "upside", "rad"].concat(R.a.m ? ["min", "min"] : []);
  const kind = pick(kinds), mul = R.mode === "mul", u = R.u ? " " + R.u : "";
  const other = pick(["sin", "cos", "tan"].filter(g => g !== fn));
  let work, right, wrongs;
  const ok = `${mul ? `${kv} × ${fn} ${A}` : `${kv} ÷ ${fn} ${A}`}`;
  if(kind === "ratio"){
    const v = mul ? R.kv * FN[other](R.av) : R.kv / FN[other](R.av);
    work = `${other} ${A} = … so x = ${mul ? `${kv} × ${other} ${A}` : `${kv} ÷ ${other} ${A}`} ≈ ${fx(v, 1)}${u}`;
    right = `${who} used ${other}. From the ${A} angle the two sides are the ${NAME[R.known]} and the ${NAME[R.want]}, so it's ${fn}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else if(kind === "op"){
    const v = mul ? R.kv / R.fv : R.kv * R.fv;
    work = `${fn} ${A} = ${mul ? `x ÷ ${kv}` : `${kv} ÷ x`}, so x = ${mul ? `${kv} ÷ ${fn} ${A}` : `${kv} × ${fn} ${A}`} ≈ ${fx(v, 1)}${u}`;
    right = mul ? `x is on top, so ${who} should multiply both sides by ${kv}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.` : `x is underneath: multiply both sides by x, then divide by ${fn} ${A}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else if(kind === "upside"){
    const v = R.fv / R.kv;
    work = `x = ${fn} ${A} ÷ ${kv} ≈ ${fx(v, 3)}${u}`;
    right = `${who} wrote the ratio upside down. x = ${ok} ≈ ${fx(R.x, 1)}${u}. (A side of ${fx(v, 3)}${u} is far too small for this triangle.)`;
  } else if(kind === "rad"){
    const rv = radV[fn](R.av), v = mul ? R.kv * rv : R.kv / rv;
    work = `x = ${ok} ≈ ${fx(v, 1)}${u}`;
    right = `The working is right, but the calculator was in radians. In degrees, x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else {
    const ad = R.a.d + R.a.m / 100, v = mul ? R.kv * FN[fn](ad) : R.kv / FN[fn](ad);
    work = `x = ${mul ? `${kv} × ${fn} ${R.a.d}.${String(R.a.m).padStart(2, "0")}°` : `${kv} ÷ ${fn} ${R.a.d}.${String(R.a.m).padStart(2, "0")}°`} ≈ ${fx(v, 1)}${u}`;
    right = `${A} isn't ${R.a.d}.${String(R.a.m).padStart(2, "0")}°: ${R.a.m} minutes is ${R.a.m}/60 of a degree. With the °′″ key, x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  }
  wrongs = {
    ratio:"The ratio: the sides here need a different one", op:"Multiplying where it should divide (or the other way round)", upside:"The ratio is upside down",
    rad:"The calculator was in radians, not degrees", min:"The minutes were typed as a decimal"
  };
  const opts = [wrongs[kind]].concat(shuffle(Object.keys(wrongs).filter(k => k !== kind && (k !== "min" || R.a.m))).slice(0, 3).map(k => wrongs[k]));
  return MC(Object.assign({ cat:"tr-smis", q:`${who} found ${R.c ? "the answer" : XV} like this: <span class="wk">${work}</span>. What went wrong?` + (R.c ? ` <span class="qCtx">(${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(A)} ${R.c.ask[R.want]})</span>` : ""),
    pic:R.c ? "" : pic4(R), opts, why:() => right }, level === "medium" ? model4(g4, level, "eq") : {}));
}
/* =====================================================================
   FIND AN ANGLE — "find an angle from one of its ratios using digital
   tools" and "find unknown angles, including in degrees and minutes".
   The model: the tool's tab 5 for THIS triangle (sketch, name the sides,
   shrink it so the bottom side is 1, turn a 1-triangle until its ratio
   is right, then sin⁻¹, cos⁻¹ or tan⁻¹), stopping before the angle,
   whose figures read "?" until the question is checked.
   ===================================================================== */
const stop5 = level => level === "sweet" ? "inv" : "sweep";
const model5 = (g5, level, stop) => ({ mq:g5.q, R:g5.R, set:g5.set, stop:stop || stop5(level), maskV:["ans", "a1", "sw", "rA", "dms"], view:g5.R.c ? "Sketch it, then undo the ratio" : "Undo the ratio" });
const ZW = "\u200b";
function angWhy(R, how){
  const fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), rA = roundAng(R.ans, how);
  return `From θ, ${vt} is the ${NAME[R.top]} and ${vb} is the ${NAME[R.bot]}: ${ratioWords(fn)} is ${fn}. ${fn} θ = ${vt} ÷ ${vb}, so θ = ${fn}⁻¹(${vt} ÷ ${vb}) = ${calcShow(R.ans)}°…` +
    (how === "min" ? ` = ${R.dmsS}, so θ ≈ ${rA.s} to the nearest minute.` : `, so θ ≈ ${rA.s}.`);
}
const angQ = (R, how) => R.c ? `${R.c.intro[R.k[0].r](vs(R.k[0].v))} ${R.c.fact[R.k[1].r](vs(R.k[1].v))} ${R.c.askA} Give the angle ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`
  : `Find the angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`;
/* two sides to an angle: o = { ctx, ar, turn, cat } */
function angItem(level, o){
  const how = o.ar || "deg", g5 = gen5({ ctx:o.ctx || "no", ar:how, turn:o.turn, fn:o.fn }), R = g5.R, sl = angSlips(R);
  const cat = o.cat || (R.c ? "tr-actx" : how === "min" ? "tr-amin" : "tr-ang");
  const base = Object.assign({ cat, q:angQ(R, how), pic:R.c ? "" : pic5(R), why:() => angWhy(R, how) }, model5(g5, level));
  if(how === "min") return DMS(Object.assign(base, { v:R.ans, pre:"θ ≈", slips:sl.slips, nudges:sl.nudges }));
  return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:"θ ≈", slips:sl.slips, nudges:sl.nudges }));
}
function aTwo(level, o){ return angItem(level, Object.assign({ ctx:"no", turn:level !== "sweet" }, o || {})); }
function aCtx(level, o){ return angItem(level, Object.assign({ ctx:"ctx", ar:level === "medium" || level === "spicy" ? "min" : "deg" }, o || {})); }
function aMin(level, o){ return angItem(level, Object.assign({ ctx:level === "spicy" ? "mix" : "no", ar:"min", turn:true }, o || {})); }
/* from a ratio's value to the angle */
function aInv(level){
  let fn, r, how = level === "medium" || level === "spicy" ? "min" : "deg";
  if(level === "sweet" && Math.random() < .5){ [fn, r] = pick([["sin", .5], ["cos", .5], ["tan", 1], ["sin", .8], ["tan", .75], ["cos", .6]]); }
  else {
    for(let t = 0; t < 80; t++){
      fn = pick(["sin", "cos", "tan"]);
      r = fn === "tan" ? rd(.2 + Math.random() * 2.8, 2) : rd(.12 + Math.random() * .82, level === "sweet" ? 1 : 2);
      const a = INV[fn](r);
      if(a < 8 || a > 82 || (how === "min" ? edgyMin(a) : edgy(a, 0))) continue;
      break;
    }
  }
  const [tp, bt] = RAT[fn], vb = 10, vt = rd(r * 10, 4);
  const q5 = { tab:5, fn, ctx:null, k:[{ r:tp, v:vt }, { r:bt, v:vb }], ori:ORIS[0], u:ZW };
  const R = derive(q5), sl = angSlips(R), th = R.ans;
  const g5 = { q:q5, R, set:trSet(5, { ar:how }) };
  const base = Object.assign({ cat:"tr-inv", q:`${fn} θ = ${V(r)}. Find the acute angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`,
    why:() => `θ = ${fn}⁻¹(${V(r)}) = ${calcShow(th)}°…` + (how === "min" ? ` = ${R.dmsS}, so θ ≈ ${roundAng(th, "min").s}.` : `, so θ ≈ ${Math.round(th)}°.`) + ` On the calculator: SHIFT ${fn} ${V(r)} =.` },
    model5(g5, level), { view:"A 1-triangle with this ratio" });
  const slips = sl.slips.filter(s => !/upside down/.test(s.msg)).concat([{ x:FN[fn](r), msg:`That's ${fn} ${V(r)}°, not ${fn}⁻¹(${V(r)}). Press SHIFT first for ${fn}⁻¹.` }]);
  if(how === "min") return DMS(Object.assign(base, { v:th, pre:"θ ≈", slips, nudges:sl.nudges }));
  return ONE(Object.assign(base, { ans:Math.round(th), dp:0, unit:"°", pre:"θ ≈", slips, nudges:sl.nudges }));
}
/* degrees and minutes */
const DMSFR = [[.1, 6], [.2, 12], [.25, 15], [.3, 18], [.4, 24], [.5, 30], [.6, 36], [.7, 42], [.75, 45], [.8, 48], [.9, 54], [.35, 21], [.45, 27], [.55, 33], [.65, 39], [.85, 51], [.05, 3], [.15, 9]];
function aDms(level){
  const d = rnd(12, 78);
  if(level === "sweet" || level === "mild"){
    const [f, m] = pick(level === "sweet" ? DMSFR.slice(0, 11) : DMSFR), v = d + f;
    return DMS({ cat:"tr-dms", q:`Write ${V(v)}° in degrees and minutes.`, v, pre:`${V(v)}° =`,
      slips:[{ x:d + Math.round(f * 100) / 60, msg:`${V(v)}° isn't ${d}°${Math.round(f * 100)}′: the decimal is a part of a degree, and a degree has 60 minutes.` }],
      why:() => `${V(v)}° is ${d}° and ${V(f)} of a degree. ${V(f)} × 60 = ${m} minutes, so ${V(v)}° = ${d}°${m}′.` });
  }
  if(level === "medium"){
    if(Math.random() < .5){
      const m = pick([15, 30, 45, 12, 24, 36, 48, 6, 54, 21, 39]), v = d + m / 60;
      return ONE({ cat:"tr-dms", q:`Write ${d}°${m}′ in degrees, as a decimal (to 2 decimal places if it doesn't stop).`, ans:rd(v, 2), dp:2, unit:"°", pre:`${d}°${m}′ =`,
        slips:[{ x:d + m / 100, msg:`${m} minutes is ${m}/60 of a degree, not 0.${String(m).padStart(2, "0")}.` }],
        why:() => `${m}′ = ${m} ÷ 60 = ${V(rd(m / 60, 4))} of a degree, so ${d}°${m}′ = ${V(rd(v, 4))}°.` });
    }
    const v = rd(d + .02 + Math.random() * .96, 2);
    if(edgyMin(v)) return aDms(level);
    return DMS({ cat:"tr-dms", q:`Write ${V(v)}° to the nearest minute.`, v, pre:`${V(v)}° ≈`,
      slips:[{ x:d + Math.floor((v - d) * 60) / 60, msg:`Round the minutes: ${V(rd((v - d) * 60, 1))}′ is nearer ${nearestMin(v).m}′.` }],
      why:() => `${V(rd(v - d, 2))} × 60 = ${V(rd((v - d) * 60, 2))} minutes, which rounds to ${nearestMin(v).m}′. So ${V(v)}° ≈ ${angS(nearestMin(v))}.` });
  }
  /* Spicy: which is bigger? */
  const m = pick([10, 20, 40, 50, 15, 45, 30, 12, 24]), dec = d + m / 100, mv = d + m / 60;
  const big = mv > dec ? `${d}°${m}′` : `${V(dec)}°`;
  return MC({ cat:"tr-dms", q:`Which angle is bigger: ${V(dec)}° or ${d}°${m}′?`, opts:[big, mv > dec ? `${V(dec)}°` : `${d}°${m}′`, "They are equal"], keep:false, row:true,
    why:() => `${d}°${m}′ = ${d} + ${m}/60 = ${V(rd(mv, 3))}°, so ${big} is bigger. ${m} minutes is not 0.${String(m).padStart(2, "0")} of a degree.` });
}
/* the other acute angle */
function aOther(level){
  const g5 = gen5({ ctx:"no", ar:"min", turn:true }), R = g5.R, th = nearestMin(R.ans), tv = angV(th), ov = 90 - tv;
  return DMS({ cat:"tr-other", q:`In this triangle θ ≈ ${angS(th)}. What is the other acute angle, to the nearest minute?`, pic:pic5(R, { mark2:{ at:"B", lab:"?", col:PC.COL.muted } }), v:ov, pre:"other angle ≈",
    slips:[{ x:90 - th.d - th.m / 100, msg:`90° − ${angS(th)}: 90° is 89°60′. Take ${th.m}′ from 60′.` }, { x:180 - tv, msg:"The angles of a triangle add to 180°, but one is the right angle (90°): the other two add to 90°." }],
    why:() => `The angles add to 180° and one is 90°, so the two acute angles add to 90°: 90° − ${angS(th)} = 89°60′ − ${angS(th)} = ${angS(nearestMin(ov))}.` });
}
/* spot the mistake */
function aMis(level){
  const g5 = gen5({ ctx:"no", ar:"min", turn:true }), R = g5.R, who = pick(NAMESP), fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), th = R.ans;
  const others = ["sin", "cos", "tan"].filter(g => g !== fn && (g === "tan" || R.rv <= 1)), other = pick(others);
  const kinds = (others.length ? ["ratio"] : []).concat(["rad", "dec", "early"], fn === "tan" ? ["upside"] : []);
  const kind = pick(kinds);
  let work, right;
  const dms = roundAng(th, "min").s;
  if(kind === "ratio"){ const v = INV[other](R.rv); work = `θ = ${other}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(v, 2)}°`; right = `${who} used ${other}⁻¹. ${vt} is the ${NAME[R.top]} and ${vb} the ${NAME[R.bot]}, so it's ${fn}: θ ≈ ${dms}.`; }
  else if(kind === "rad"){ const v = fn === "tan" ? Math.atan(R.rv) : fn === "sin" ? Math.asin(R.rv) : Math.acos(R.rv); work = `θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(v, 4)}`; right = `The calculator was in radians. In degrees θ ≈ ${dms}.`; }
  else if(kind === "dec"){ const d = Math.floor(th), dp2 = Math.round((th - d) * 100); work = `θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${d}.${String(dp2).padStart(2, "0")}° = ${d}°${dp2}′`; right = `0.${String(dp2).padStart(2, "0")} of a degree isn't ${dp2} minutes: it's 0.${String(dp2).padStart(2, "0")} × 60 ≈ ${Math.round((th - d) * 60)}′. θ ≈ ${dms}.`; }
  else if(kind === "early"){ const rr = rd(R.rv, 1), v = INV[fn](rr); work = `${vt} ÷ ${vb} ≈ ${V(rr)}, θ = ${fn}⁻¹(${V(rr)}) ≈ ${roundAng(v, "min").s}`; right = `${who} rounded ${vt} ÷ ${vb} to ${V(rr)} first. With the full value (${ap4(R.rv)}…) θ ≈ ${dms}.`; }
  else { const v = INV.tan(R.vb / R.vt); work = `θ = tan⁻¹(${vb} ÷ ${vt}) ≈ ${roundAng(v, "min").s}`; right = `The ratio is upside down: tan θ = opposite ÷ adjacent = ${vt} ÷ ${vb}. That gave the other angle. θ ≈ ${dms}.`; }
  const W = { ratio:"The wrong ratio (the wrong inverse key)", rad:"The calculator was in radians", dec:"Decimal degrees written as minutes", early:"Rounding too early", upside:"The ratio upside down" };
  const opts = [W[kind]].concat(shuffle(Object.keys(W).filter(k => k !== kind && (k !== "upside" || fn === "tan"))).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"tr-amis", q:`${who} found θ like this: <span class="wk">${work}</span>. What went wrong?`, pic:pic5(R), opts, why:() => right }, level === "medium" ? model5(g5, level, "sweep") : {}));
}
  /* =====================================================================
     THE PAPER: Right-Angled Trigonometry (tools/trig-a-quiz/ws/common.js).
     The quizzes' question makers (above) give the triangles, the answers
     and the working; this part sets them out on paper: triangles drawn in
     mm, choices to circle, boxes for numbers, fractions and degrees and
     minutes (Sweet and Mild) or lines to write the working on, and an
     answer key that gives the working.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and a story told once a paper if it can be */
  const sigOfIt = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "");
  const ctxOfIt = it => it && it.ctx ? it.ctx : "";
  function freshIt(used, make){
    let spare = null;
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it), c = ctxOfIt(it);
      if(used.has(k)) continue;
      if(c && used.has("c:" + c)){ if(!spare) spare = it; continue; }
      used.add(k); if(c) used.add("c:" + c); return it;
    }
    if(spare){ used.add(sigOfIt(spare)); return spare; }
    return make();
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/ Choose a word for each gap\./g, "");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper; data-same is a screen idea only */
  const mmPic = (h, mm) => String(h || "").replace(/ data-same="1" data-what="[^"]*"/g, "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="0 0 ([\d.]+) ([\d.]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, w, hh) => `<svg class="pcPic ${a}" viewBox="0 0 ${w} ${hh}" width="${mm}mm" height="${(mm * hh / w).toFixed(1)}mm"`);
  const PIC = () => OPTS.density === "roomy" ? 74 : OPTS.density === "tight" ? 56 : 64;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  function card(q0, n, o, key){
    const L = lvl(q0);
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  function mcHTML(s){
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a sentence with gaps: Sweet and Mild circle a word in each bracket; Medium and Spicy write it on lines */
  const gapCircle = s => `<div class="gapP ind">${s.tpl.replace(/@G(\d+)@/g, (_, j) => `<span class="gapW">( ${s.gaps[+j].opts.join(" / ")} )</span>`)}</div><div class="circ ind">Circle one word in each bracket.</div>`;
  const gapKey = s => s.tpl.replace(/@G(\d+)@/g, (_, j) => `<b>${s.gaps[+j].ok}</b>`);
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "gaps") return L <= 1 ? gapCircle(s) : wls(3);
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    const pre = (it.lines[0].match(/<span class="ansW[^"]*">([\s\S]*?)<\/span>/) || [])[1] || "";
    if(s.frac) return `${pre} <b>${FRH(s.frac.n, s.frac.d)}</b>`;
    if(s.dms) return `${pre} <b>${s.dms.d}°${s.dms.m}′</b>`;
    if(s.t === "gaps") return gapKey(s);
    if(s.t === "fields") return it.lines.map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${V(s.fields[+j].ans)}</b>`)).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC());
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .figRow, .mcP, .gapP").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 12 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .92) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { document.getElementById("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ const ts = URLP.get("types").split(","); c.types.forEach(T => { const on = ts.includes(T.k); document.getElementById("k" + T.k).checked = on; document.getElementById("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt(document.getElementById("n" + T.k).value, 10) > 0)) document.getElementById("n" + T.k).value = T.n; }); ch = true; }
      if(URLP.get("key") === "1"){ document.getElementById("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PC, TR, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  /* =====================================================================
     RIGHT-ANGLED TRIGONOMETRY — the paper's sections (tools/trig-a-quiz/ws/tr.js)
     The order is the teaching tool's tabs: name the sides (A), the ratios
     (B–D), then which ratio (E), find a side (F–G), find an angle (H–I),
     in context (J), spot the mistake (K) and fluency (L, off). Triangles
     come from the quizzes' makers and the tool's engine; the paper adds
     boxes on the sides to name them, a table of similar triangles, the
     frames that fade by level, and boxes to sketch a context in.
     ===================================================================== */
  const at = (L, i, list) => list[i % list.length];
  const tm = (o, mm) => mmPic(PC.tri(Object.assign({ fs:17 }, o)), mm || PIC());
  const Bx = c => BX(c || "");
  const FRP = (pre, a, b) => `<span class="frm ind">${pre ? `<span class="fpre">${pre}</span>` : ""}<span class="pFrac"><span class="pfN">${a == null ? Bx("s") : `<b>${a}</b>`}</span><span class="pfD">${b == null ? Bx("s") : `<b>${b}</b>`}</span></span></span>`;
  const LN = (w, tail) => PLINE(w, tail);
  const NMW = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  /* ---------- A: name the sides ---------- */
  function wName(level, i, o, used){
    let T, k = 0; do { T = nsTri(level); } while(used.has("A" + JSON.stringify([T.t, T.ori, T.mark])) && ++k < 20);
    used.add("A" + JSON.stringify([T.t, T.ori, T.mark]));
    const lettersOn = level === "medium" || level === "spicy", two = level === "spicy";
    const right = {}; ["AB", "BC", "AC"].forEach(g => { right[g] = ROLE_AT(T.mark, g); });
    const base = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:two ? "α" : "θ", L:lettersOn ? T.L : null, slots:true,
      mark2:two ? { at:T.mark === "A" ? "B" : "A", lab:"θ", col:PC.COL.muted } : null };
    const from = two ? `the angle α at ${T.L[T.mark]}` : lettersOn ? `the angle at ${T.L[T.mark]}` : "the angle θ";
    const S2 = g => lettersOn ? T.L[g[0]] + T.L[g[1]] : "";
    return { it:{ q:"name" + i, ctx:"" }, cc:"", side:false, ask:`Write <b>hyp</b> (hypotenuse), <b>opp</b> (opposite) or <b>adj</b> (adjacent) in each box, from ${from}.`,
      fig:tm(base, PIC() + 6), figKey:tm(Object.assign({}, base, { key:right }), PIC() + 6), ans:() => "",
      key:lettersOn ? ["hyp", "opp", "adj"].map(r => `${NMW[r]} ${S2(Object.keys(right).find(g => right[g] === r))}`).join(", ") : "hyp, opp and adj as shown.",
      why:"The hypotenuse faces the right angle. The opposite side doesn't touch the angle; the adjacent side does, and isn't the hypotenuse." + (two ? " From α they swap over compared with θ." : "") };
  }
  /* ---------- B: write the ratios ---------- */
  function wRatio(level, i, o, used){
    if(level === "spicy"){
      const it = freshIt(used, () => nsRatio("spicy"));
      return fromItem(it, { work:1 });
    }
    let T, k = 0; do { T = nsTri(level); } while(used.has("B" + FAMKEY(T.t) + T.mark + JSON.stringify(T.ori)) && ++k < 20);
    used.add("B" + FAMKEY(T.t) + T.mark + JSON.stringify(T.ori));
    const letters = level === "medium" && i % 2 === 1, S2 = r => T.L[T.g[r][0]] + T.L[T.g[r][1]], at0 = letters ? T.L[T.mark] : "θ";
    const L3 = letters ? {} : { AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } };
    const hide = level === "medium" && !letters ? pick(["AB", "BC", "AC"]) : null;
    if(hide) L3[hide] = { t:"?", c:PC.COL.muted };
    const fig = tm({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:letters ? "" : "θ", L:letters ? T.L : null, labs:L3 });
    const fr = fn => letters ? [S2(RAT[fn][0]), S2(RAT[fn][1])] : [T.r[RAT[fn][0]], T.r[RAT[fn][1]]];
    const ask = letters ? `Write sin ${at0}, cos ${at0} and tan ${at0} using the triangle's letters.` : hide ? "Find the missing side (Pythagoras), then write sin θ, cos θ and tan θ as fractions." : "Write sin θ, cos θ and tan θ as fractions.";
    const ans = Lv => Lv <= 1 ? `<div class="frRow">${FN3.map(fn => FRP(`${fn} ${at0} =`)).join("")}</div>` : (hide ? PLINE("Missing side:") : "") + FN3.map(fn => PLINE(`${fn} ${at0} =`)).join("");
    return { it:{ q:"ratio" + i, ctx:"" }, cc:"", side:true, ask, fig, ans,
      key:FN3.map(fn => { const [a, b] = fr(fn); return `${fn} ${at0} = ${FRH(a, b)}`; }).join("&emsp;"),
      why:(hide ? `The missing side is ${T.len[hide]} (${T.t[0]}² + ${T.t[1]}² = ${T.t[2]}²). ` : "") + "sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent, all from the marked angle." };
  }
  /* ---------- C: same angle, same ratios ---------- */
  function wSame(level, i, o, used){
    if(level === "medium" || level === "spicy"){ const it = freshIt(used, () => nsSame(level)); return fromItem(it, { work:level === "spicy" ? 1 : 0 }); }
    const t = at(level, i, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), rise = t[0], run = t[1], sl = t[2], ks = level === "sweet" ? [1, 2, 3] : [1, 3, 10];
    const rows = [["rise", r => rise * r], ["run", r => run * r], ["sloping side", r => sl * r]];
    const ratios = level === "sweet" ? [["rise ÷ run", rise / run]] : [["rise ÷ run", rise / run], ["rise ÷ sloping side", rise / sl], ["run ÷ sloping side", run / sl]];
    const tbl = key => `<table class="dTab simT"><tr><th></th>${ks.map(k => `<th>${k === 1 ? "the triangle" : `${k} times as big`}</th>`).join("")}</tr>` +
      rows.map(([n, f]) => `<tr><td>${n}</td>${ks.map(k => `<td class="${k === 1 || key ? "" : "nc"}">${k === 1 || key ? V(f(k)) : ""}</td>`).join("")}</tr>`).join("") +
      ratios.map(([n, v]) => `<tr><td>${n}</td>${ks.map(k => `<td class="nc">${key ? `${V(rd(v, 4))}` : ""}</td>`).join("")}</tr>`).join("") + `</table>`;
    const fig = tm({ fs:21, opp:rise, adj:run, mark:"A", angLab:"θ", labs:{ BC:{ t:"rise " + rise, c:PC.COL.opp }, AC:{ t:"run " + run, c:PC.COL.adj }, AB:{ t:String(sl) } } }, 50);
    return { it:{ q:"same" + i, ctx:"" }, cc:"wsSame", side:false, ask:`Every side of this right triangle is made bigger, keeping the angle θ. Fill in the table (ratios to 4 decimal places where they don't stop).`,
      fig, body:tbl(false), bodyKey:tbl(true), ans:() => PLINE("What do you notice?"),
      key:`Each ratio is the same in all three columns.`, why:"Same angle, same shape: every side is multiplied by the same number, so dividing one side by another cancels it. The ratios depend only on the angle." };
  }
  /* ---------- D: the calculator ---------- */
  function wVal(level, i, o, used){
    if(level === "spicy"){ const it = freshIt(used, () => nsVal("spicy")); return fromItem(it, { why:true }); }
    const n = 4, dp = level === "sweet" ? 2 : 4, parts = [];
    const seen = new Set();
    while(parts.length < n){
      const fn = FN3[(parts.length + i) % 3], a = { d:rnd(level === "sweet" ? 15 : 8, level === "sweet" ? 75 : 82), m:level === "medium" ? rnd(1, 59) : 0 };
      const k = fn + angS(a); if(seen.has(k) || used.has("D" + k)) continue; seen.add(k); used.add("D" + k);
      parts.push({ fn, a, v:FN[fn](angV(a)) });
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcd"[j]})</span><span class="dQ">${p.fn} ${angS(p.a)} ≈</span>${key ? `<b class="dA">${fx(p.v, dp)}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"val" + i, ctx:"" }, cc:"drl", side:false, ask:`Use your calculator, in degrees. Give each ${dp === 2 ? "to 2 decimal places" : "to 4 decimal places"}.`,
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`,
      ans:() => "", key:"", why:level === "medium" ? "Use the °′″ key for the minutes: tan 52°34′ is tan 52 °′″ 34 °′″ =." : "In degrees (DEG on the screen): sin 35 = and so on." };
  }
  /* ---------- E: which ratio? ---------- */
  function wWhich(level, i, o, used){
    const it = freshIt(used, () => nsWhich(level));
    return fromItem(it, { ask:paperText(it.q) + " Circle one." });
  }
  /* ---------- F and G: find a side ---------- */
  function sideCard(level, i, o, used, unk){
    const dp = level === "sweet" ? 1 : level === "mild" ? (i % 2 ? 2 : 1) : 2;
    let g4 = null, k = 0;
    do { g4 = gen4({ unk, ctx:"no", ang:level === "medium" || level === "spicy" ? (i % 2 ? "min" : "deg") : "deg", turn:level !== "sweet", dp, small:level === "sweet" }); } while(used.has("S" + qSig(g4.q)) && ++k < 20);
    used.add("S" + qSig(g4.q));
    const R = g4.R, A = angS(R.a), u = R.u, top = R.mode === "mul";
    const fig = mmPic(pic4(R, { fs:17 }), PIC());
    const ans = Lv => {
      if(Lv === 0) return `<div class="ptAns ind"><span class="wt">The ${vs(R.kv)} ${u} side is the</span> ${Bx("w")}</div>`
        + `<div class="ptAns ind"><span class="lt">x</span> <span class="wt">is the</span> ${Bx("w")}</div>`
        + `<div class="ptAns ind"><span class="wt">So:</span> ${Bx("s")} ${A} = ${top ? `<span class="lt">x</span> ÷ ${Bx("s")}` : `${Bx("s")} ÷ <span class="lt">x</span>`}</div>`
        + `<div class="ptAns ind"><span class="lt">x</span> = ${Bx("s")} ${top ? "×" : "÷"} ${Bx("s")} ≈ ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      if(Lv === 1) return `<div class="ptAns ind">${Bx("s")} ${A} = ${top ? `<span class="lt">x</span> ÷ ${Bx("s")}` : `${Bx("s")} ÷ <span class="lt">x</span>`}</div><div class="ptAns ind"><span class="lt">x</span> = ${Bx("s")} ${top ? "×" : "÷"} ${Bx("s")} ≈ ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      return wls(Lv === 2 ? 2 : 3) + PLINE("x ≈", u);
    };
    return { it:{ q:"side" + qSig(g4.q), ctx:"" }, cc:"", side:true, ask:`Find <i>x</i> ${dpWords(dp)}.`, fig, ans,
      key:`<i>x</i> ≈ ${fx(R.x, dp)} ${u}`, why:sideWhy(R, dp) };
  }
  const wTop = (level, i, o, used) => sideCard(level, i, o, used, "top");
  const wBot = (level, i, o, used) => sideCard(level, i, o, used, "bot");
  /* ---------- H: find an angle ---------- */
  function wAng(level, i, o, used){
    const how = level === "sweet" ? "deg" : level === "mild" ? (i % 2 ? "min" : "deg") : "min";
    let g5 = null, k = 0;
    do { g5 = gen5({ ctx:"no", ar:how, turn:level !== "sweet" }); } while(used.has("H" + qSig(g5.q)) && ++k < 20);
    used.add("H" + qSig(g5.q));
    const R = g5.R, fig = mmPic(pic5(R, { fs:17 }), PIC()), rA = roundAng(R.ans, how);
    const ans = Lv => {
      const last = how === "min" ? `<span class="lt">θ</span> ≈ ${Bx("s")}° ${Bx("s")}′` : `<span class="lt">θ</span> ≈ ${Bx("w")}°`;
      if(Lv === 0) return R.k.map(kk => `<div class="ptAns ind"><span class="wt">The ${vs(kk.v)} ${R.u} side is the</span> ${Bx("w")}</div>`).join("")
        + `<div class="ptAns ind"><span class="wt">So:</span> ${Bx("s")} <span class="lt">θ</span> = ${Bx("s")} ÷ ${Bx("s")}</div>`
        + `<div class="ptAns ind"><span class="lt">θ</span> = <span class="nw">${Bx("s")}<sup>−1</sup></span><span class="nw">(${Bx("s")} ÷ ${Bx("s")})</span></div><div class="ptAns ind">${last}</div>`;
      if(Lv === 1) return `<div class="ptAns ind">${Bx("s")} <span class="lt">θ</span> = ${Bx("s")} ÷ ${Bx("s")}</div><div class="ptAns ind">${last}</div>`;
      return wls(Lv === 2 ? 2 : 3) + `<div class="ptAns ind">${last}</div>`;
    };
    return { it:{ q:"ang" + qSig(g5.q), ctx:"" }, cc:"", side:true, ask:`Find the angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`, fig, ans,
      key:`θ ≈ ${rA.s}`, why:angWhy(R, how) };
  }
  /* ---------- I: degrees and minutes ---------- */
  function wDms(level, i, o, used){
    if(level === "spicy"){ const it = freshIt(used, () => aDms("spicy")); return fromItem(it, { why:true }); }
    const parts = [], seen = new Set();
    while(parts.length < 4){
      const d = rnd(12, 78);
      let p;
      if(level === "sweet" || (level === "mild" && parts.length < 3)){ const [f, m] = pick(level === "sweet" ? DMSFR.slice(0, 11) : DMSFR); p = { q:`${V(d + f)}° =`, a:`${d}°${m}′`, ans:"dms" }; }
      else if(parts.length % 2){ const m = pick([15, 30, 45, 12, 24, 36, 48, 6, 54]); p = { q:`${d}°${m}′ =`, a:`${V(rd(d + m / 60, 2))}°`, ans:"dec" }; }
      else { const v = rd(d + .02 + Math.random() * .96, 2); if(edgyMin(v)) continue; p = { q:`${V(v)}° ≈`, a:angS(nearestMin(v)), ans:"dms" }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcd"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : p.ans === "dms" ? `${Bx("s")}° ${Bx("s")}′` : `<span class="ln sh"></span><span class="dU">°</span>`}</div>`;
    return { it:{ q:"dms" + i + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false,
      ask:level === "sweet" || level === "mild" ? "Write each angle in degrees and minutes (to the nearest minute where it doesn't come out exactly)." : "Convert each one. Decimal degrees to the nearest minute; degrees and minutes to a decimal (to 2 decimal places).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`,
      ans:() => "", key:"", why:"A degree has 60 minutes: the decimal part × 60 gives the minutes (0.25° = 15′), and minutes ÷ 60 give the decimal part (36′ = 0.6°)." };
  }
  /* ---------- J: in context ---------- */
  function wCtx(level, i, o, used){
    const angle = i % 2 === 1, Lv0 = LVI[level];
    if(angle){
      const how = Lv0 >= 2 ? "min" : "deg";
      let g5 = null, k = 0; do { g5 = gen5({ ctx:"ctx", ar:how }); } while(used.has("c:" + g5.R.c.id) && ++k < 20);
      used.add("c:" + g5.R.c.id);
      const R = g5.R, rA = roundAng(R.ans, how), tag = R.c.tag;
      const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
      R.k.forEach(kk => { labs[G[kk.r]] = { t:`${vs(kk.v)} ${R.u}` }; });
      const fig = Lv0 <= 1 ? mmPic(PC.tri({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:"θ", angCol:PC.COL.unk, labs, fs:17 }), PIC()) : `<div class="drawBox sk" style="--drawH:30mm"></div>`;
      return { it:{ q:"ctxA" + R.c.id, ctx:R.c.id }, cc:"", side:true, ask:angQ(R, how) + (Lv0 >= 2 ? " Sketch the triangle first." : ""),
        fig, ans:L => wls(L <= 1 ? 2 : 3) + `<div class="ptAns ind"><span class="lt">θ</span> ≈ ${how === "min" ? `${Bx("s")}° ${Bx("s")}′` : `${Bx("w")}°`}</div>`, key:`θ ≈ ${rA.s}`, why:angWhy(R, how) };
    }
    const dp = Lv0 >= 2 ? 2 : 1;
    let g4 = null, k = 0; do { g4 = gen4({ unk:level === "sweet" ? "top" : "mix", ctx:"ctx", ang:level === "spicy" ? "mix" : "deg", dp }); } while(used.has("c:" + g4.R.c.id) && ++k < 20);
    used.add("c:" + g4.R.c.id);
    const R = g4.R;
    const fig = Lv0 <= 1 ? mmPic(pic4(R, { fs:17 }), PIC()) : `<div class="drawBox sk" style="--drawH:30mm"></div>`;
    return { it:{ q:"ctxS" + R.c.id, ctx:R.c.id }, cc:"", side:true, ask:sideQ(R, dp) + (Lv0 >= 2 ? " Sketch the triangle first." : ""),
      fig, ans:L => wls(L <= 1 ? 2 : 3) + PLINE("Answer:", R.u), key:`${fx(R.x, dp)} ${R.u}`, why:sideWhy(R, dp) };
  }
  /* ---------- K: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = { sweet:[() => nsMis("mild")], mild:[() => nsMis("mild"), () => sMis("medium")], medium:[() => sMis("medium"), () => aMis("medium"), () => nsMis("spicy")],
      spicy:[() => aMis("spicy"), () => sMis("spicy"), () => nsMis("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:"), why:false });
  }
  /* ---------- L: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3, a = { d:rnd(15, 75), m:0 }, fn = pick(FN3), k = pick([5, 6, 8, 9, 10, 12, 15, 20]);
      let p;
      if(kind === 0) p = { q:`${k} × ${fn} ${angS(a)} ≈`, a:fx(k * FN[fn](angV(a)), 2) };
      else if(kind === 1) p = { q:`${k} ÷ ${fn} ${angS(a)} ≈`, a:fx(k / FN[fn](angV(a)), 2) };
      else { const r = fn === "tan" ? rd(.3 + Math.random() * 2, 2) : rd(.15 + Math.random() * .8, 2); p = { q:`${fn}⁻¹(${V(r)}) ≈`, a:`${Math.round(INV[fn](r))}°` }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick calculations, in degrees: to 2 decimal places, and angles to the nearest degree.",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Name the sides",
      desc:"Write hypotenuse, opposite or adjacent on each side of a triangle drawn in mm, from the marked angle: the usual way round at Sweet, turned at Mild, with the triangle's letters at Medium, two angles marked at Spicy.",
      ex:() => `the side across from θ: opposite`, head:() => "Name each side from the marked angle.", cols:two, make:mk(wName), card },
    { k:"B", col:"#c2410c", bg:"#fff7ed", n:2, title:"Write the ratios",
      desc:"sin, cos and tan as fractions from a triangle's sides (fraction boxes at Sweet and Mild); at Medium a side to find by Pythagoras first, or the triangle's letters; at Spicy one ratio from another.",
      ex:() => `sin θ = 3/5, cos θ = 4/5, tan θ = 3/4`, head:() => "Write the ratios.", cols:two, make:mk(wRatio), card },
    { k:"C", col:"#0e7490", bg:"#ecfeff", n:1, title:"Same angle, same ratios",
      desc:"A triangle made 2, 3 or 10 times as big: a table of its sides and its ratios, which stay the same. Medium: why; Spicy: a similar triangle's missing side.",
      ex:() => `3 ÷ 4 = 6 ÷ 8 = 9 ÷ 12 = 0.75`, head:() => "Similar right triangles.", cols:full, make:mk(wSame), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Ratios on the calculator",
      desc:"Four values from the calculator in degrees (to 2 decimal places at Sweet, 4 from Mild, angles in degrees and minutes at Medium); at Spicy, which is bigger without a calculator.",
      ex:() => `tan 52° ≈ 1.2799`, head:() => "Use the calculator.", cols:full, make:mk(wVal), card },
    { k:"E", col:"#15803d", bg:"#f0fdf4", n:2, title:"Which ratio?",
      desc:"Which ratio uses the two sides: from words, a triangle with a side and x, a context, or (Spicy) the triangle's letters only. Circle sin, cos or tan.",
      ex:() => `hypotenuse and opposite: sin`, head:() => "Which ratio?", cols:two, make:mk(wWhich), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:2, title:"Find a side: the unknown on top",
      desc:"x = 12 × sin 40°: name the sides, choose the ratio, multiply. A frame for every step at Sweet, the equation at Mild, lines at Medium and Spicy (angles in degrees and minutes there).",
      ex:() => `x = 6 × sin 70° ≈ 5.6 m`, head:() => "Find x.", cols:two, make:mk(wTop), card },
    { k:"G", col:"#be123c", bg:"#fff1f2", n:2, title:"Find a side: the unknown underneath",
      desc:"x = 12 ÷ sin 40°: the unknown on the bottom of the ratio, so divide. The same frames, fading by level.",
      ex:() => `x = 8 ÷ cos 35° ≈ 9.8 cm`, head:() => "Find x.", cols:two, make:mk(wBot), card },
    { k:"H", col:"#b45309", bg:"#fffbeb", n:2, title:"Find an angle",
      desc:"θ = tan⁻¹(4.4 ÷ 8): two sides to an angle, to the nearest degree (Sweet, some of Mild) or the nearest minute (Medium, Spicy).",
      ex:() => `θ = tan⁻¹(1.2 ÷ 8) ≈ 8.53° ≈ 8°32′`, head:() => "Find θ.", cols:two, make:mk(wAng), card },
    { k:"I", col:"#475569", bg:"#f8fafc", n:1, title:"Degrees and minutes",
      desc:"Decimal degrees to degrees and minutes (34.25° = 34°15′), back again, and to the nearest minute; Spicy: which angle is bigger.",
      ex:() => `0.25 × 60 = 15′`, head:() => "Degrees and minutes.", cols:full, make:mk(wDms), card },
    { k:"J", col:"#166534", bg:"#f0fdf4", n:2, title:"In context",
      desc:"Ladders, ramps, kites, trees, wires, roofs and slides: a side or an angle. The triangle drawn at Sweet and Mild; at Medium and Spicy a box to sketch it first.",
      ex:() => `a ladder 6 m long at 70°`, head:() => "Use trigonometry.", cols:two, make:mk(wCtx), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: the wrong ratio, upside down, multiplied instead of divided, the calculator in radians, minutes typed as a decimal, rounding too early. Circle what went wrong, then fix it.",
      ex:() => `x = sin 40° ÷ 12`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick calculations: k × sin A, k ÷ cos A, tan⁻¹ of a number.",
      ex:() => `12 ÷ cos 35° ≈ 14.65`, head:() => "Quick calculations.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a ladder 6 m long leans against a wall at 70° to the ground</span></div>`
      + `<div class="exLine"><span class="k">NAME</span>${W("From the 70° angle: the ladder (6 m) is the")} <span class="w kw">hypotenuse</span>${W(", the height up the wall (x) is the")} <span class="w kw">opposite</span> ${W("side.")}</div>`
      + `<div class="exLine"><span class="k">RATIO</span>${W("Opposite and hypotenuse:")} <span class="nw">sin 70° = x ÷ 6</span></div>`
      + `<div class="exLine"><span class="k">SOLVE</span>${W("x is on top, so multiply:")} <span class="nw">x = 6 × sin 70° ≈ 5.6 m</span> ${W("(press 6 × sin 70 =, round at the end)")}</div>`
      + `<div class="exLine"><span class="k">ANGLE</span>${W("Back the other way: the ladder reaches 5.6 m up:")} <span class="nw">θ = sin⁻¹(5.6 ÷ 6) ≈ 69°</span> ${W("(69.0°, to the nearest degree, because 5.6 was rounded).")}</div></div></div>`;
  }
  startPage({ title:"Right-Angled Trigonometry", paper:"Right-Angled Trigonometry", code:"Stage 5 Core · MA5-TRG-C-01",
    types:TYPES, levels:LV_(["the usual way round, the unknown on top", "turned triangles, underneath, minutes begin", "letters, Pythagoras, minutes", "one ratio from another, sketches, mistakes"]), example,
    yourTurn:n => [
      `Draw a right triangle, mark an angle θ and label its sides hypotenuse, opposite and adjacent. Then mark the other angle and label them again.`,
      `Make up a "find a side" question where x is underneath, and solve it.`,
      `Measure a slope near you (a ramp, a roof, a slide): its rise and its length. What angle does it make with the ground?`,
      `Why is sin θ never more than 1? Explain with a drawing.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wName, wRatio, wSame, wVal, wWhich, wTop, wBot, wAng, wDms, wCtx, wMis, wFlu } });
