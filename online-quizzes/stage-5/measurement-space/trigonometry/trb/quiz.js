/* =====================================================================
   TRIGONOMETRY B — STUDENT QUIZZES (2026-12-17)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/trig-b-quiz/parts/*.js + pics.js + two teaching tools'
   engines (tools/tool-shell/src/look-up-look-down.html and
   which-way-bearings.html), each wrapped in a factory of its own by
   tools/trig-b-quiz/build.py. Fix an engine in its tool, then re-run
   build.py.

   Three pages, one engine (window.TBQ.scope): Elevation and Depression ·
   Bearings · Mixed (the two in turn). Each runs Sweet to Spicy, ten
   questions, MA5-TRG-C-02 (Core).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: a teaching tool's own board for that question (the
   sighting and its right triangle lifted out; the compass rose, the
   north lines and the journey), with Show me ▸ / ◀. Before checking it
   stops short of the answer and its answer figures read "?"; after
   checking it unlocks, and a wrong first answer plays it to the end.
   Questions that name or convert something show the same steps for
   ANOTHER example, so the model never answers them. Sweet and Mild:
   beside the question. Medium: on request (recorded). Spicy: none.

   Answers: a choice (words or pictures), a number, an angle in degrees
   and minutes (two boxes), a true bearing (drag the pointer on a compass
   rose, or type three digits) or a compass bearing (N or S, the angle,
   E or W). Only the FIRST check scores; an empty or unfinished check, or
   a nudge (calculator in radians, rounded too early, a bearing without
   its three digits), is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"trig-b-mixed-student-quiz", title:"Trigonometry B: Mixed", short:"Mixed", mastery:"trig-b-mixed" }, window.TBQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — the tool passes its values (v:…) and its step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value it would show early is masked "?" (it.maskV), and
   any step words that would say it have it replaced by "?" (it.hideNums).
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.lul = (function(HOOK){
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
     MATHS (DOM-free): the right-triangle engine (copied from Same Angle, Same Shape), the sightings, the
     contexts and the questions. Conventions (claude/trigonometry-series-plan.md): degrees only; round at the
     end only; an angle of elevation or depression is measured from the horizontal. A sighting's right
     triangle has a horizontal side, a vertical side and the line of sight; from its angle (at the eye for
     elevation; at the target for depression, by alternate angles) the adjacent side is the horizontal, the
     opposite side is the vertical and the hypotenuse is the line of sight.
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
  const KEYCAP = { shift:["SHIFT", "sh"], sin:["sin"], cos:["cos"], tan:["tan"], mul:["×"], div:["÷"], add:["+"], sub:["−"], eq:["=", "eq"], dot:["·", "d"], dms:["°′″"], po:["("], pc:[")"], ansk:["Ans"] };
  /* a value in a range: whole numbers over a wide range, one decimal place over a narrow one */
  function niceIn(lo, hi){ const w = hi - lo, f = w > 8 ? 1 : 10; return Math.round((lo + Math.random() * w) * f) / f; }
  const r2 = x => Math.round(x * 100) / 100;
  /* a measurement in the world → its role in the sighting's triangle: d horizontal distance → adjacent,
     H height → opposite, L line of sight → hypotenuse */
  const QROLE = { d:"adj", H:"opp", L:"hyp" };
  const QW = { d:"horizontal distance", H:"height", L:"line of sight" };
  const LOOKW = { up:"elevation", down:"depression" };
  const PEOPLE = [["Mia", "she", "her"], ["Leo", "he", "his"], ["Aisha", "she", "her"], ["Tom", "he", "his"], ["Priya", "she", "her"], ["Jack", "he", "his"],
    ["Ruby", "she", "her"], ["Kai", "he", "his"], ["Ava", "she", "her"], ["Noah", "he", "his"], ["Zara", "she", "her"], ["Eli", "he", "his"]];

  /* ---------------- tab 2: sightings in the world (all made up) ----------------
     look: up (elevation, the angle at the eye) or down (depression, from the top; the same angle is at the target).
     eye: the range of the eye (or hand) height above the ground, if the sighting starts from a person.
     rng: where a quantity may fall; sides: [known, wanted] pairs; angs: the two quantities given to find the angle. */
  const CTX2 = [
    { id:"tree", look:"up", scene:"tree", eye:[1.5, 1.7], u:"m", ang:[18, 52], rng:{ d:[8, 40], H:[6, 28] }, sides:[["d", "H"], ["H", "d"]], angs:[["d", "H"]],
      obj:"the tree", top:"the top of the tree",
      text:R => { const [N, , p] = R.P, k = R.kn;
        let t = k.H != null ? `A tree ${vs(k.H)} m tall stands on level ground. ` : "";
        t += k.d != null ? `${N} stands ${vs(k.d)} m from ${k.H != null ? "its foot" : "the foot of a tree"}. ` : `${N} stands some distance from it. `;
        t += `${cap(p)} eyes are ${vs(R.e)} m above the ground. `;
        if(R.find === "ang") return t + `What is the angle of elevation of the top of the tree from ${p} eyes?`;
        t += `The angle of elevation of the top of the tree from ${p} eyes is ${R.as}. `;
        return t + (R.wq === "H" ? "How tall is the tree?" : `How far is ${N} from the foot of the tree?`); } },
    { id:"flag", look:"up", scene:"flag", u:"m", ang:[20, 62], rng:{ d:[5, 30], H:[6, 18] }, sides:[["d", "H"], ["H", "d"]], angs:[["d", "H"]],
      obj:"the flagpole", top:"the top of the flagpole",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A flagpole ${vs(k.H)} m tall stands on level ground. From a point on the ground ${vs(k.d)} m from its foot, what is the angle of elevation of the top of the flagpole?`;
        if(k.d != null) return `From a point on level ground ${vs(k.d)} m from the foot of a flagpole, the angle of elevation of the top of the flagpole is ${R.as}. How tall is the flagpole?`;
        return `A flagpole ${vs(k.H)} m tall stands on level ground. From a point on the ground, the angle of elevation of the top of the flagpole is ${R.as}. How far is the point from the foot of the flagpole?`; } },
    { id:"building", look:"up", scene:"building", u:"m", ang:[15, 66], rng:{ d:[10, 80], H:[12, 90] }, sides:[["d", "H"], ["H", "d"]], angs:[["d", "H"]],
      obj:"the building", top:"the top of the building",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A building is ${vs(k.H)} m tall. From a point on the footpath ${vs(k.d)} m from its foot, what is the angle of elevation of the top of the building?`;
        if(k.d != null) return `From a point on the footpath ${vs(k.d)} m from the foot of a building, the angle of elevation of the top of the building is ${R.as}. How tall is the building?`;
        return `A building is ${vs(k.H)} m tall. From a point on the footpath, the angle of elevation of its top is ${R.as}. How far is the point from the foot of the building?`; } },
    { id:"kite", look:"up", scene:"kite", eye:[1, 1.3], hand:true, u:"m", ang:[25, 65], rng:{ L:[20, 80], H:[12, 70] }, sides:[["L", "H"]], angs:[["L", "H"]],
      obj:"the kite", top:"the kite",
      text:R => { const [N, , p] = R.P, k = R.kn;
        const t = `${N} flies a kite on a string ${vs(k.L)} m long, holding the string ${vs(R.e)} m above the ground. Treat the string as straight. `;
        if(R.find === "ang") return t + `The kite is ${vs(k.H)} m above the ground. What angle of elevation does the string make at ${p} hand?`;
        return t + `The string makes an angle of elevation of ${R.as} at ${p} hand. How high is the kite above the ground?`; } },
    { id:"drone", look:"up", scene:"drone", u:"m", ang:[14, 66], rng:{ d:[10, 80], H:[10, 60], L:[15, 100] }, sides:[["H", "L"], ["H", "d"], ["d", "L"]], angs:[["d", "H"], ["H", "L"]],
      obj:"the drone", top:"the drone",
      text:R => { const k = R.kn, where = k.H != null ? `A drone hovers ${vs(k.H)} m above the ground.` : "A drone hovers above a park.";
        if(R.find === "ang"){
          if(k.d != null) return `${where} From a point on the ground ${vs(k.d)} m from the spot directly below it, what is the angle of elevation of the drone?`;
          return `${where} It is ${vs(k.L)} m from a point on the ground, in a straight line. What is the angle of elevation of the drone from that point?`; }
        let t = `${where} `;
        t += k.d != null ? `From a point on the ground ${vs(k.d)} m from the spot directly below it, the angle of elevation of the drone is ${R.as}. ` : `From a point on the ground, the angle of elevation of the drone is ${R.as}. `;
        return t + (R.wq === "L" ? "How far is the drone from the point, in a straight line?" : R.wq === "d" ? "How far is the point from the spot directly below the drone?" : "How high is the drone?"); } },
    { id:"cliff", look:"down", scene:"cliff", tgt:"boat", at:"the top of the cliff", flr:"sea", u:"m", ang:[8, 42], rng:{ H:[20, 120], d:[30, 420], L:[40, 450] }, sides:[["H", "d"], ["H", "L"], ["d", "H"]], angs:[["H", "d"]],
      obj:"the cliff",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A boat is ${vs(k.d)} m from the foot of a cliff ${vs(k.H)} m high. What is the angle of depression of the boat from the top of the cliff?`;
        if(k.H != null) return `From the top of a cliff ${vs(k.H)} m above the sea, the angle of depression of a boat is ${R.as}. ` + (R.wq === "L" ? "How far is the boat from the top of the cliff, in a straight line?" : "How far is the boat from the foot of the cliff?");
        return `A boat is ${vs(k.d)} m from the foot of a cliff. From the top of the cliff, the angle of depression of the boat is ${R.as}. How high is the cliff?`; } },
    { id:"lighthouse", look:"down", scene:"lighthouse", tgt:"ship", at:"the lamp room", flr:"sea", u:"m", ang:[8, 35], rng:{ H:[25, 60], d:[40, 400] }, sides:[["H", "d"], ["d", "H"]], angs:[["H", "d"]],
      obj:"the lighthouse",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A keeper looks out of the lamp room of a lighthouse, ${vs(k.H)} m above the sea, at a ship ${vs(k.d)} m from the foot of the lighthouse. What is the angle of depression of the ship?`;
        if(k.H != null) return `A keeper looks out of the lamp room of a lighthouse, ${vs(k.H)} m above the sea. The angle of depression of a ship is ${R.as}. How far is the ship from the foot of the lighthouse?`;
        return `A ship is ${vs(k.d)} m from the foot of a lighthouse. From the lamp room, the angle of depression of the ship is ${R.as}. How high above the sea is the lamp room?`; } },
    { id:"balcony", look:"down", scene:"balcony", tgt:"car", at:"the balcony", flr:"street", u:"m", ang:[15, 60], rng:{ H:[8, 40], d:[8, 70] }, sides:[["H", "d"]], angs:[["H", "d"]],
      obj:"the balcony",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A balcony is ${vs(k.H)} m above the street. A car is parked ${vs(k.d)} m from the foot of the building. What is the angle of depression of the car from the balcony?`;
        return `From a balcony ${vs(k.H)} m above the street, the angle of depression of a parked car is ${R.as}. How far is the car from the foot of the building?`; } },
    { id:"plane", look:"down", scene:"plane", tgt:"runway", at:"the plane", flr:"ground", u:"m", ang:[8, 16], rng:{ H:[300, 1500], d:[1200, 12000], L:[1200, 12000] }, sides:[["H", "L"], ["H", "d"]], angs:[["H", "L"]],
      obj:"the plane",
      text:R => { const k = R.kn, t = `A plane flies ${vs(k.H)} m above the ground towards a runway. `;
        if(R.find === "ang") return t + `It is ${vs(k.L)} m from the start of the runway, in a straight line. What is the angle of depression from the plane to the start of the runway?`;
        return t + `The angle of depression from the plane to the start of the runway is ${R.as}. ` + (R.wq === "L" ? "How far is the plane from the start of the runway, in a straight line?" : "What is the horizontal distance from the plane to the start of the runway?"); } },
    { id:"lookout", look:"down", scene:"lookout", tgt:"tent", at:"the lookout", flr:"valley floor", u:"m", ang:[8, 40], rng:{ H:[60, 300], d:[100, 900] }, sides:[["H", "d"], ["d", "H"]], angs:[["H", "d"]],
      obj:"the lookout",
      text:R => { const k = R.kn;
        if(R.find === "ang") return `A lookout is ${vs(k.H)} m above the valley floor. A tent is ${vs(k.d)} m from the point directly below the lookout. What is the angle of depression of the tent from the lookout?`;
        if(k.H != null) return `From a lookout ${vs(k.H)} m above the valley floor, the angle of depression of a tent is ${R.as}. How far is the tent from the point directly below the lookout?`;
        return `A tent is ${vs(k.d)} m from the point directly below a lookout. From the lookout, the angle of depression of the tent is ${R.as}. How high is the lookout above the valley floor?`; } },
    /* your own questions: the same pictures, plain words */
    { id:"ownUp", own:true, look:"up", scene:"building", u:"m", obj:"the object", top:"the top", text:R => ownText(R) },
    { id:"ownEye", own:true, look:"up", scene:"building", u:"m", eye:[1, 2.5], obj:"the object", top:"the top", text:R => ownText(R) },
    { id:"ownDown", own:true, look:"down", scene:"cliff", tgt:"target", at:"the top", flr:"ground", u:"m", obj:"the cliff", text:R => ownText(R) }
  ];
  const CTX2I = {}; CTX2.forEach(c => { CTX2I[c.id] = c; });
  function ownText(R){
    const k = R.kn, look = R.c.look, out = [];
    if(R.e) out.push(`The eyes are ${vs(R.e)} m above the ground.`);
    if(k.d != null) out.push(`The horizontal distance is ${vs(k.d)} m.`);
    if(k.H != null) out.push(`The height is ${vs(k.H)} m.`);
    if(k.L != null) out.push(`The line of sight is ${vs(k.L)} m long.`);
    if(R.find === "side") out.push(`The angle of ${LOOKW[look]} is ${R.as}. Find the ${QW[R.wq]}.`);
    else out.push(`Find the angle of ${LOOKW[look]}.`);
    return out.join(" ");
  }

  /* ---------------- tab 1: one look up, one look down ---------------- */
  const UPW = { tree:"tree", building:"building", flag:"flagpole" }, DOWNW = { cliff:"cliff", lighthouse:"lighthouse" };
  function makeQ1(){
    const P = pick(PEOPLE), e = pick([1.5, 1.6, 1.7]), obj = pick(["tree", "building", "flag"]);
    const rH = { tree:[7, 14], building:[12, 24], flag:[7, 12] }[obj], H = rnd(rH[0], rH[1]);
    const d = rnd(Math.max(6, Math.round(H * .8)), Math.round(H * 2.1));
    const dn = pick(["cliff", "lighthouse"]), h = rnd(24, 44), bd = rnd(Math.round(h * 1.4), Math.round(h * 2.8));
    return { tab:1, P, e, up:{ obj, H, d }, down:{ obj:dn, h, d:bd } };
  }

  /* ---------------- tab 3: two sightings that share a side ---------------- */
  function makeQ3(set){
    const kinds = set.kind === "mix" ? ["walk", "boats", "across"] : [set.kind];
    const mins = () => set.ang === "min" || (set.ang === "mix" && Math.random() < .4);
    const A = (lo, hi) => { lo = Math.round(lo); hi = Math.round(hi); const m = mins(); return { d:rnd(lo, hi - (m ? 1 : 0)), m:m ? rnd(1, 59) : 0 }; };
    for(let t = 0; t < 300; t++){
      const kind = pick(kinds);
      let q;
      if(kind === "walk"){ const a1 = A(15, 38); q = { tab:3, kind, D:rnd(4, 15) * 10, a1, a2:A(angV(a1) + 8, Math.min(72, angV(a1) + 30)) }; }
      else if(kind === "boats"){ const a2 = A(8, 28); q = { tab:3, kind, H:rnd(3, 15) * 10, a2, a1:A(angV(a2) + 7, Math.min(62, angV(a2) + 30)) }; }
      else q = { tab:3, kind, H:rnd(12, 60), a1:A(20, 58), a2:A(8, 38) };
      if(okQ(q).ok) return q;
    }
    return DEFQ[3]();
  }

  /* ---------------- tab 2 ---------------- */
  function makeQ2(set){
    const findAng = set.find === "ang" || (set.find === "mix" && Math.random() < .45);
    let pool = CTX2.filter(c => !c.own && (set.look === "mix" || c.look === set.look));
    const ep = pool.filter(c => set.eye === "mix" || (set.eye === "yes") === !!c.eye);
    if(ep.length) pool = ep;
    for(let t = 0; t < 300; t++){
      const c = pick(pool), e = c.eye ? niceIn(c.eye[0], c.eye[1]) : 0, P = pick(PEOPLE);
      if(findAng){
        const [q1, q2] = pick(c.angs), ang = c.ang[0] + Math.random() * (c.ang[1] - c.ang[0]);
        const v1 = niceIn(c.rng[q1][0], c.rng[q1][1]), t1 = q1 === "H" && e ? v1 - e : v1;
        if(t1 <= .5) continue;
        const T = fromAngle(ang, QROLE[q1], t1);
        let v2 = q2 === "H" && e ? T[QROLE[q2]] + e : T[QROLE[q2]];
        const f = v2 >= 10 ? 1 : 10; v2 = Math.round(v2 * f) / f;
        if(v2 < c.rng[q2][0] * .6 || v2 > c.rng[q2][1] * 1.6) continue;
        const q = { tab:2, ctx:c.id, find:"ang", kn:{ [q1]:v1, [q2]:v2 }, e, P };
        if(!okQ(q).ok) continue;
        const R = derive(q);
        if(!(R.ans > c.ang[0] - 3 && R.ans < c.ang[1] + 3)) continue;
        return q;
      }
      const [kq, wq] = pick(c.sides), mins = set.ang === "min" || (set.ang === "mix" && Math.random() < .5);
      const a = { d:rnd(c.ang[0], c.ang[1] - (mins ? 1 : 0)), m:mins ? rnd(1, 59) : 0 };
      const q = { tab:2, ctx:c.id, find:"side", a, kn:{ [kq]:niceIn(c.rng[kq][0], c.rng[kq][1]) }, wq, e, P };
      if(!okQ(q).ok) continue;
      const R = derive(q);
      if(R.ans < c.rng[wq][0] * .6 || R.ans > c.rng[wq][1] * 1.6) continue;
      if(Math.abs(R.x - R.kvT) < .25) continue;
      return q;
    }
    return DEFQ[2]();
  }
  function makeQ(tab, set){ return tab === 1 ? makeQ1() : tab === 2 ? makeQ2(set) : makeQ3(set); }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, P:["Ava", "she", "her"], e:1.6, up:{ obj:"tree", H:10, d:15 }, down:{ obj:"cliff", h:30, d:70 } }),
    2:() => ({ tab:2, ctx:"tree", find:"side", a:{ d:35, m:0 }, kn:{ d:24 }, wq:"H", e:1.6, P:["Mia", "she", "her"] }),
    3:() => ({ tab:3, kind:"boats", H:80, a1:{ d:40, m:0 }, a2:{ d:25, m:0 } })
  };

  /* where the sighting's triangle is in the world (model metres, y up). V: the corner with the angle used to solve
     it, Cr: the right angle, Bp: the third corner. Up: the eye E is V. Down: the observer at the top is Bp, and the
     angle used is at the target P = V (alternate angles). */
  function geo2(R){
    const T = R.T, e = R.e;
    if(R.c.look === "up"){ const E = [0, e], C = [T.adj, e], B = [T.adj, e + T.opp]; return { up:true, E, P:B, V:E, Cr:C, Bp:B, H:e + T.opp, d:T.adj }; }
    const O = [0, T.opp], P = [T.adj, 0], C = [0, 0];
    return { up:false, E:O, P, V:P, Cr:C, Bp:O, H:T.opp, d:T.adj };
  }
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1){
      const U = q.up, D = q.down, e = q.e;
      R.P = q.P; R.e = e;
      R.up = Object.assign({}, U, { a:atanD((U.H - e) / U.d) });
      R.dn = Object.assign({}, D, { a:atanD(D.h / D.d) });
      return R;
    }
    if(q.tab === 2){
      const c = CTX2I[q.ctx], e = q.e || 0;
      Object.assign(R, { c, look:c.look, P:q.P || PEOPLE[0], e, u:c.u, find:q.find, kn:q.kn, hand:!!c.hand });
      const tv = qq => qq === "H" && e ? r2(q.kn[qq] - e) : q.kn[qq];
      if(q.find === "side"){
        const kq = Object.keys(q.kn)[0];
        Object.assign(R, { a:q.a, as:angS(q.a), av:angV(q.a), kq, wq:q.wq, kv:q.kn[kq], kvT:tv(kq), kr:QROLE[kq], wr:QROLE[q.wq] });
        R.T = fromAngle(R.av, R.kr, R.kvT);
        R.x = R.T[R.wr];
        R.subE = kq === "H" && e > 0; R.addE = q.wq === "H" && e > 0;
        R.ans = R.addE ? R.x + e : R.x;
        R.fn = ratioFor(R.kr, R.wr); [R.top, R.bot] = RAT[R.fn];
        R.mode = R.wr === R.top ? "mul" : "div";
        R.fv = FN[R.fn](R.av);
        R.keys = [...numKeys(R.kvT), R.mode === "mul" ? "mul" : "div", R.fn, ...angKeys(q.a), "eq"];
        R.cres = calcShow(R.mode === "mul" ? R.kvT * R.fv : R.kvT / R.fv);
        R.third = otherRole(R.kr, R.wr);
      } else {
        const qs = Object.keys(q.kn), byR = {};
        qs.forEach(qq => { byR[QROLE[qq]] = { q:qq, v:q.kn[qq], t:tv(qq) }; });
        R.fn = ratioFor(QROLE[qs[0]], QROLE[qs[1]]); [R.top, R.bot] = RAT[R.fn];
        R.byR = byR; R.vt = byR[R.top].t; R.vb = byR[R.bot].t;
        R.subE = qs.includes("H") && e > 0;
        R.rv = R.vt / R.vb; R.ans = INV[R.fn](R.rv);
        R.T = fromSides(R.top, R.vt, R.bot, R.vb);
        R.keys = ["shift", R.fn, ...numKeys(R.vt), "div", ...numKeys(R.vb), "eq"];
        R.cres = calcShow(R.ans);
        const d = toDMS(R.ans); R.dms = d; R.dmsS = `${d.d}°${d.m}′${vs(d.s)}″`;
        R.third = otherRole(R.top, R.bot);
      }
      R.g = geo2(R);
      return R;
    }
    const k = q.kind;
    Object.assign(R, { kind:k, u:"m", a1:q.a1, a2:q.a2, a1s:angS(q.a1), a2s:angS(q.a2) });
    const t1 = angV(q.a1), t2 = angV(q.a2);
    if(k === "walk"){
      const D = q.D, h = D * tanD(t1), xB = h / tanD(t2), AB = D - xB;
      Object.assign(R, { D, h, xB, AB, ans:AB, vals:[h, xB, AB] });
      R.tri = [{ V:[0, 0], Cr:[D, 0], Bp:[D, h], as:R.a1s, kn:"adj", kv:D, want:"opp", mode:"mul" },
               { V:[AB, 0], Cr:[D, 0], Bp:[D, h], as:R.a2s, kn:"opp", kv:h, want:"adj", mode:"div" }];
      R.shared = "opp";
      R.keys = [[...numKeys(D), "mul", "tan", ...angKeys(q.a1), "eq"], ["ansk", "div", "tan", ...angKeys(q.a2), "eq"], [...numKeys(D), "sub", "ansk", "eq"]];
    } else if(k === "boats"){
      const H = q.H, d1 = H / tanD(t1), d2 = H / tanD(t2), gap = d2 - d1;
      Object.assign(R, { H, d1, d2, gap, ans:gap, vals:[d1, d2, gap], O:[0, H] });
      R.tri = [{ V:[d1, 0], Cr:[0, 0], Bp:[0, H], as:R.a1s, kn:"opp", kv:H, want:"adj", mode:"div" },
               { V:[d2, 0], Cr:[0, 0], Bp:[0, H], as:R.a2s, kn:"opp", kv:H, want:"adj", mode:"div" }];
      R.shared = "opp";
      R.keys = [[...numKeys(H), "div", "tan", ...angKeys(q.a1), "eq"], [...numKeys(H), "div", "tan", ...angKeys(q.a2), "eq"],
        [...numKeys(H), "div", "tan", ...angKeys(q.a2), "pc", "sub", ...numKeys(H), "div", "tan", ...angKeys(q.a1), "pc", "eq"]];
    } else {
      const H1 = q.H, d = H1 / tanD(t1), up = d * tanD(t2), H2 = H1 + up;
      Object.assign(R, { H1, d, up, H2, ans:H2, vals:[d, up, H2], O:[0, H1] });
      R.tri = [{ V:[0, H1], Cr:[d, H1], Bp:[d, 0], as:R.a1s, kn:"opp", kv:H1, want:"adj", mode:"div" },
               { V:[0, H1], Cr:[d, H1], Bp:[d, H2], as:R.a2s, kn:"adj", kv:d, want:"opp", mode:"mul" }];
      R.shared = "adj";
      R.keys = [[...numKeys(H1), "div", "tan", ...angKeys(q.a1), "eq"], ["ansk", "mul", "tan", ...angKeys(q.a2), "eq"], [...numKeys(H1), "add", "ansk", "eq"]];
    }
    R.cres = R.vals.map(calcShow);
    /* the keys that must come first so Ans is right (step 2 needs step 1; step 3 needs both) */
    R.chain = k === "boats" ? [R.keys[0], R.keys[1], R.keys[2]] : [R.keys[0], R.keys[0].concat(R.keys[1]), R.keys[0].concat(R.keys[1], R.keys[2])];
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    if(q.tab === 2){
      const R = derive(q), c = R.c;
      if(R.find === "side"){
        if(!(R.av > 0 && R.av < 90)) return { ok:false, msg:"The angle must be between 0° and 90°." };
        if(!(R.kv > 0)) return { ok:false, msg:"The length must be more than 0." };
        if(R.subE && !(R.kvT > 0)) return { ok:false, msg:"The height must be more than the eye height." };
        if(!isFinite(R.x) || R.x <= 0) return { ok:false, msg:"That triangle can't be drawn." };
        return { ok:true };
      }
      if(!(R.vt > 0 && R.vb > 0)) return { ok:false, msg:R.subE ? "The height must be more than the eye height." : "Both lengths must be more than 0." };
      if(R.fn !== "tan" && R.vt >= R.vb) return { ok:false, msg:"The line of sight is the hypotenuse, the longest side: make it longer than the height or the distance." };
      if(c && c.look === "down" && false) return { ok:false };
      return { ok:true };
    }
    if(q.tab === 3){
      const v = [q.a1, q.a2].map(angV);
      if(!v.every(a => a > 0 && a < 90)) return { ok:false, msg:"The angles must be between 0° and 90°." };
      if(!(q.kind === "walk" ? q.D > 0 : q.H > 0)) return { ok:false, msg:"The length must be more than 0." };
      if(q.kind === "walk" && !(v[1] > v[0])) return { ok:false, msg:"B is closer to the tower, so its angle of elevation must be bigger than A's." };
      if(q.kind === "boats" && !(v[0] > v[1])) return { ok:false, msg:"The nearer boat has the bigger angle of depression: make the first angle bigger." };
      const R = derive(q);
      if(q.kind === "walk" && !(R.AB >= 2 && R.AB <= q.D * .85)) return { ok:false, msg:"Those angles put B too close to A or to the tower: try angles further apart (or closer together)." };
      if(q.kind === "boats" && !(R.gap >= 5)) return { ok:false, msg:"The boats would be too close together: try angles further apart." };
      if(q.kind === "across" && !(R.d >= 8 && R.d <= 200 && R.up >= 2)) return { ok:false, msg:"Those angles make the street too narrow or too wide: try other angles." };
      return { ok:true };
    }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.up, q.down, q.ctx, q.a, q.kn, q.wq, q.kind, q.D, q.H, q.a1, q.a2]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, look:"mix", find:"mix", eye:"mix", kind:"mix", ang:"deg", dp:1, ar:"deg", pred:true, est:true, wrong:true, soh:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, est:null, drag:null, calc:false };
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
  function keysLine(keys, res, play){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${(play || keys).join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }

  const SUB = { 1:"₁", 2:"₂" };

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
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else steps3(add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  function steps1(add, R, set){
    const [N, , p] = R.P, U = R.up, D = R.dn, aU = Math.round(U.a), aD = Math.round(D.a), ob = UPW[U.obj], dw = DOWNW[D.obj];
    add("level", "The horizontal", `${N}'s eyes are ${vs(R.e)} m above level ground. The dashed line at ${p} eye level is the horizontal: it is level, like the horizon.`,
      { w:[`<span class="sent">The horizontal: a level line at eye level.</span>`] });
    add("sight", "The line of sight", `${N} looks at the top of the ${ob}. ${cap(p)} line of sight runs straight from ${p} eye to the top.`, { dur:1100 });
    if(set.pred) add("guess", "Predict first", `Two angles are marked at ${p} eye. Which one is the angle of elevation, A or B? Choose one.`, { live:true });
    add("elev", "The angle of elevation", `Looking up, the angle of elevation is measured from the horizontal up to the line of sight. ${set.pred ? "It is angle A, a" : "A"}bout ${aU}°.`,
      { dur:1200, dyn:"elev", w:[`<span class="cEl">angle of elevation</span> ≈ ${NUM(aU + "°")} <span class="wt">up from the horizontal</span>`] });
    add("down", "Now look down", `${N} stands at the top of a ${dw}, with ${p} eyes ${vs(D.h)} m above the sea, and looks down at a boat.`, { dur:1700 });
    add("dep", "The angle of depression", `Looking down, the angle of depression is measured from the horizontal down to the line of sight: about ${aD}°.` +
      (set.wrong ? ` Not from the ${D.obj === "cliff" ? "cliff face" : "lighthouse wall"}: that angle is from the vertical.` : ""),
      { dur:1200, w:[`<span class="cDep">angle of depression</span> ≈ ${NUM(aD + "°")} <span class="wt">down from the horizontal</span>`] });
    add("swap", "From the boat", `Someone in the boat looks up at ${N}. Their angle of elevation is measured from the boat's horizontal, the surface of the sea, up to the same line of sight.`,
      { dur:1300, w:[`<span class="sent">From the boat: an angle of elevation.</span>`] });
    add("alt", "Alternate angles", `The two horizontals are parallel and the line of sight crosses both, in a Z. Alternate angles are equal: the angle of depression from the top equals the angle of elevation from the boat, ${aD}°.`,
      { dur:1500, w:[`<span class="cDep">depression</span> = <span class="cEl">elevation from the boat</span> ≈ ${NUM(aD + "°")}`, { note:"alternate angles between the two horizontals" }] });
    add("drag", "Your turn", "Drag the drone, or press ↑ and ↓. Above eye level, it makes an angle of elevation; below eye level, an angle of depression. Both are measured from the horizontal.",
      { live:true, dur:1300, w:[{ live:1 }] });
    add("sum", "A right triangle every time", "The horizontal, the vertical line through the drone and the line of sight make a right triangle, with the angle in it. Tab 2 lifts that triangle out of the picture and solves it.",
      { dur:900, w:[{ note:"horizontal + vertical + line of sight = a right triangle" }] });
  }
  /* how a side of a sighting's triangle is named in words */
  function sideWord(R, r){
    const c = R.c;
    if(r === "hyp") return c.id === "kite" ? "the string" : "the line of sight";
    if(r === "adj") return "the horizontal distance";
    if(c.look === "down") return c.own ? "the height" : `the height of ${c.obj}`;
    return R.e ? `the height above ${R.hand ? "the hand" : "eye level"}` : c.own ? "the height" : `the height of ${c.obj}`;
  }
  function steps2(add, R, set){
    const c = R.c, up = c.look === "up", [, , p] = R.P, u = R.u, e = R.e, dp = DP(), ar = set.ar;
    const eyeW = R.hand ? "hand" : "eye", tgtW = up ? c.top : `the ${c.tgt}`, side = R.find === "side", A = side ? R.as : "θ";
    const lev = !e ? "ground level" : c.own ? `eye level` : `${p} ${eyeW} level`;
    add("scene", "Sketch it first", up
      ? `Sketch the picture: the horizontal at ${lev}, the line of sight up to ${tgtW}, and the angle of elevation between them, ${A}.`
      : `Sketch the picture: the horizontal through ${c.at}, the line of sight down to ${tgtW}, and the angle of depression, ${A}, measured down from the horizontal.`,
      { dur:1400, w:[`<span class="${up ? "cEl" : "cDep"}">angle of ${LOOKW[c.look]}</span> = ${side ? NUM(A) : TH}`] });
    if(R.subE){
      const H = R.kn.H, Ht = r2(H - e);
      add("eye0", `Start at ${eyeW} level`, `The triangle starts at ${c.own ? "the eyes" : `${p} ${eyeW}`}, ${vs(e)} m above the ground, so its vertical side is ${vs(H)} − ${vs(e)} = ${vs(Ht)} m.`,
        { dur:1300, w:[`vertical side = ${vs(H)} − ${vs(e)} = ${NUM(vs(Ht))}<span class="un">m</span>`] });
    }
    const at = up ? (e ? (R.hand ? "at the hand" : "at the eye") : "at the point on the ground") : "";
    add("tri", "Find the right triangle", up
      ? `The horizontal, the vertical side up to ${tgtW} and the line of sight make a right triangle. The right angle is directly below ${tgtW}; the angle of elevation is in the triangle, ${at}.`
      : `The vertical side down from ${c.at}, the horizontal along the ${c.flr} and the line of sight make a right triangle. But the angle of depression is outside it, between the line of sight and the horizontal at the top.`,
      { dur:1300 });
    if(!up) add("alt", "Move the angle in", `The horizontal at the top and the ${c.flr} are parallel, and the line of sight crosses both. Alternate angles are equal, so the angle at ${tgtW} is ${side ? A : "θ too"}, inside the triangle.`,
      { dur:1900, w:[`angle at ${tgtW} = ${side ? NUM(A) : TH} <span class="wt">(alternate angles)</span>`] });
    add("lift", "Lift it out", "Lift the right triangle out of the picture, so it can be solved like any right triangle.", { dur:1500 });
    if(side){
      const kvT = vs(R.kvT), xr = fx(R.x, dp), fn = R.fn;
      add("name", "Name the sides from the angle", `From the ${A} angle: ${sideWord(R, R.kr)} (${UNIT(R, kvT)}) is the ${NAME[R.kr]}, and x, ${sideWord(R, R.wr)}, is the ${NAME[R.wr]}.`,
        { dur:1200, w:[`${UNIT(R, kvT)} = ${RW(R.kr)}, &nbsp;${XV} = ${RW(R.wr)}`] });
      if(set.pred) add("pick", "Which ratio?", `Which ratio uses the ${NAME[R.kr]} and the ${NAME[R.wr]}? Choose one.`, { live:true });
      if(set.est) add("est", "Estimate first", "The triangle is drawn to scale. Drag the pink bar (or press ↑ and ↓) to estimate x.", { live:true, dur:800 });
      add("eq", "Write it as an equation", R.mode === "mul" ? `${fn} ${A} = ${NAME[R.top]} ÷ ${NAME[R.bot]} = x ÷ ${kvT}. Multiply both sides by ${kvT}: x = ${kvT} × ${fn} ${A}.`
        : `${fn} ${A} = ${NAME[R.top]} ÷ ${NAME[R.bot]} = ${kvT} ÷ x. Multiply both sides by x, then divide by ${fn} ${A}: x = ${kvT} ÷ ${fn} ${A}.`,
        { dur:1000, w:R.mode === "mul" ? [`${fn} ${A} = ${FR(XV, kvT)}`, `${XV} = ${kvT} × ${fn} ${A}`] : [`${fn} ${A} = ${FR(kvT, XV)}`, `${XV} = ${FR(kvT, fn + " " + A)}`] });
      add("calc", "On the calculator", `In degrees (DEG at the top of the screen), press ${keysText(R.keys)} to get x ≈ ${HIDE("v:x", xr)}${u ? " " + u : ""}.`,
        { live:true, keys:R.keys, w:[{ keys:R.keys, res:HIDE("v:cres", R.cres) }, `${XV} ≈ ${NUM(HIDE("v:x", xr))}<span class="un">${u}</span>`] });
      const ansR = fx(R.ans, dp);
      if(R.addE) add("eye", `Add the ${eyeW} height back`, `x is the height above ${c.own ? "eye level" : `${p} ${eyeW}`}. Add the ${vs(e)} m below it: ${fx(R.x, 2)} + ${vs(e)} ≈ ${HIDE("v:ans", ansR)} m.`,
        { dur:1500, w:[`height = ${XV} + ${vs(e)} ≈ ${NUM(HIDE("v:ans", ansR))}<span class="un">${u}</span>`] });
      add("ans", "The answer", `The ${QW[R.wq]} is about ${HIDE("v:ans", ansR)} ${u} (${dpWords(dp)}). ` + checkSide2(R),
        { dur:1300, dyn:"ans2", w:[`${QW[R.wq]} ≈ ${NUM(HIDE("v:ans", ansR))}<span class="un">${u}</span>`] });
    } else {
      const top = R.top, bot = R.bot, vt = vs(R.vt), vb = vs(R.vb), fn = R.fn, r4 = ap4(R.rv), rA = roundAng(R.ans, ar);
      add("name", "Name the sides from the angle", `From θ: ${sideWord(R, top)} (${UNIT(R, vt)}) is the ${NAME[top]} and ${sideWord(R, bot)} (${UNIT(R, vb)}) is the ${NAME[bot]}.`,
        { dur:1200, w:[`${UNIT(R, vt)} = ${RW(top)}, &nbsp;${UNIT(R, vb)} = ${RW(bot)}`] });
      if(set.pred) add("pick", "Which ratio?", `Which ratio uses the ${NAME[top]} and the ${NAME[bot]}? Choose one.`, { live:true });
      if(set.est) add("est", "Estimate first", "The triangle is drawn to scale. Drag the pink line (or press ↑ and ↓) to estimate the angle θ.", { live:true, dur:800 });
      add("ratio", `Work out ${fn} θ`, `${fn} θ = ${NAME[top]} ÷ ${NAME[bot]} = ${vt} ÷ ${vb} ≈ ${r4}.`, { dur:1000, w:[`${fn} ${TH} = ${FR(vt, vb)} ≈ ${NUM(r4)}`] });
      add("inv", `Undo ${fn} with ${fn}⁻¹`, `${fn}⁻¹ answers "which angle has this ${fn}?": θ = ${fn}⁻¹(${vt} ÷ ${vb}). In degrees, press ${keysText(R.keys)}.`,
        { live:true, keys:R.keys, dur:1100, w:[`${TH} = ${fn}<sup>−1</sup>(${FR(vt, vb)})`, { keys:R.keys, res:HIDE("v:ans", R.cres) }] });
      if(ar === "min"){
        const d = R.dms, mins = (R.ans - d.d) * 60;
        add("dms", "Degrees and minutes", `${fx(R.ans, 4)}° is ${d.d}° and ${fx(R.ans - d.d, 4)} of a degree. A degree has 60 minutes: ${fx(R.ans - d.d, 4)} × 60 ≈ ${fx(mins, 1)}′. Press °′″ to see it: ${R.dmsS}. To the nearest minute, θ ≈ ${HIDE("v:rA", rA.s)}.`,
          { live:true, keys:[...R.keys, "dms"], w:[`${fx(R.ans - d.d, 4)} × 60 ≈ ${NUM(fx(mins, 1))}′`, { keys:[...R.keys, "dms"], res:HIDE("v:dms", R.dmsS) }] });
      }
      add("ans", "The answer", `The angle of ${LOOKW[c.look]} is about ${HIDE("v:rA", rA.s)} (${rA.words}). ` + checkAng2(R),
        { dur:1300, dyn:"ans2", w:[`angle of ${LOOKW[c.look]} ≈ ${NUM(HIDE("v:rA", rA.s))}`] });
    }
  }
  function checkSide2(R){
    const xr = fx(R.x, DP()), kv = vs(R.kvT);
    if(R.wr === "hyp") return `Check: the ${R.c.id === "kite" ? "string" : "line of sight"} is the hypotenuse, the longest side, and ${xr} is more than ${kv}.`;
    if(R.kr === "hyp") return `Check: x is shorter than the ${R.c.id === "kite" ? "string" : "line of sight"} (${kv})${R.addE ? `, and the ${R.hand ? "hand" : "eye"} height is added on top` : ""}.`;
    const big = R.av > 45 ? "opp" : "adj", ok = (R.wr === big) === (R.x > R.kvT);
    return `Check: the angle is ${R.av > 45 ? "more" : "less"} than 45°, so the ${big === "opp" ? "vertical" : "horizontal"} side is the longer one${ok ? "" : "?"}.` + (R.addE ? ` And the ${R.hand ? "hand" : "eye"} height is added on top.` : "");
  }
  function checkAng2(R){
    const T = R.T;
    return `Check: the vertical side is ${T.opp < T.adj ? "shorter" : "longer"} than the horizontal distance, so the angle is ${T.opp < T.adj ? "less" : "more"} than 45°.`;
  }
  function steps3(add, R, set){
    const k = R.kind, dp = DP(), u = R.u, v = R.vals, ansR = fx(R.ans, dp), A1 = R.a1s, A2 = R.a2s;
    const val = (i, d) => fx(v[i], d == null ? 2 : d);
    if(k === "walk"){
      const D = vs(R.D);
      add("scene", "Sketch it first", `Sketch the tower, the two points A and B on the ground, the two lines of sight up to the top, and the two angles of elevation: ${A1} at A and ${A2} at B.`,
        { dur:1400, w:[`A to the tower: ${NUM(D)}<span class="un">m</span>; &nbsp;A: ${NUM(A1)}, &nbsp;B: ${NUM(A2)}`] });
      add("two", "Two right triangles", "There are two right triangles, one from A and one from B. They share a side: the height of the tower, h (green). Neither triangle alone gives AB.",
        { dur:1300, w:[{ note:"two right triangles share the height h" }] });
      add("t1", "Solve triangle A", `From A: the horizontal distance (${D} m) is the adjacent side and h is the opposite side, so tan ${A1} = h ÷ ${D} and h = ${D} × tan ${A1} ≈ ${HIDE("v:h1", val(0))} m. Keep the full value in the calculator (Ans).`,
        { dur:1500, live:true, keys:R.keys[0], w:[`tan ${A1} = ${FR("h", D)}`, `h = ${D} × tan ${A1} ≈ ${NUM(HIDE("v:h1", val(0)))}<span class="un">m</span>`, { keys:R.keys[0], res:HIDE("v:c1", R.cres[0]) }] });
      add("carry", "Carry h across", `Triangle B has the same height h. Carry the full value across, not a rounded one.`, { dur:1300, w:[{ note:"h is in triangle B too: keep it as Ans" }] });
      add("t2", "Solve triangle B", `From B: h is the opposite side and x, the distance from B to the tower, is the adjacent side, so tan ${A2} = h ÷ x and x = h ÷ tan ${A2} ≈ ${HIDE("v:h2", val(1))} m.`,
        { dur:1500, live:true, keys:R.keys[1], w:[`tan ${A2} = ${FR("h", "x")}`, `x = h ÷ tan ${A2} ≈ ${NUM(HIDE("v:h2", val(1)))}<span class="un">m</span>`, { keys:R.keys[1], res:HIDE("v:c2", R.cres[1]), chain:R.chain[1] }] });
      add("comb", "Put them together", `A to B is A to the tower take away B to the tower: ${D} − x ≈ ${HIDE("v:ans", ansR)} m.`,
        { dur:1400, live:true, keys:R.keys[2], w:[`AB = ${D} − x`, { keys:R.keys[2], res:HIDE("v:c3", R.cres[2]), chain:R.chain[2] }] });
      add("ans", "The answer", `A and B are about ${HIDE("v:ans", ansR)} m apart (${dpWords(dp)}). Check: B is closer to the tower, so its angle of elevation is bigger.`,
        { dur:1100, w:[`AB ≈ ${NUM(HIDE("v:ans", ansR))}<span class="un">${u}</span>`] });
    } else if(k === "boats"){
      const H = vs(R.H);
      add("scene", "Sketch it first", `Sketch the cliff (${H} m), the two boats in a line with its foot, the horizontal at the top, and the two angles of depression: ${A1} to the nearer boat and ${A2} to the further one.`,
        { dur:1400, w:[`cliff ${NUM(H)}<span class="un">m</span>; &nbsp;depression ${NUM(A1)} and ${NUM(A2)}`] });
      add("alt", "Move both angles in", "Each angle of depression equals the angle of elevation from its boat (alternate angles), so each angle moves inside its triangle, at the boat.",
        { dur:2000, w:[{ note:"each angle of depression = the angle at its boat (alternate angles)" }] });
      add("two", "Two right triangles", `Two right triangles share a side: the cliff, ${H} m (green). Each one gives a boat's distance from the foot of the cliff.`, { dur:1300, w:[{ note:`two right triangles share the cliff, ${H} m` }] });
      add("t1", "The nearer boat", `From the nearer boat: the cliff (${H} m) is the opposite side and d${SUB[1]} is the adjacent side, so tan ${A1} = ${H} ÷ d${SUB[1]} and d${SUB[1]} = ${H} ÷ tan ${A1} ≈ ${HIDE("v:h1", val(0))} m.`,
        { dur:1500, live:true, keys:R.keys[0], w:[`tan ${A1} = ${FR(H, "d" + SUB[1])}`, `d${SUB[1]} = ${H} ÷ tan ${A1} ≈ ${NUM(HIDE("v:h1", val(0)))}<span class="un">m</span>`, { keys:R.keys[0], res:HIDE("v:c1", R.cres[0]) }] });
      add("t2", "The further boat", `In the same way, d${SUB[2]} = ${H} ÷ tan ${A2} ≈ ${HIDE("v:h2", val(1))} m.`,
        { dur:1500, live:true, keys:R.keys[1], w:[`d${SUB[2]} = ${H} ÷ tan ${A2} ≈ ${NUM(HIDE("v:h2", val(1)))}<span class="un">m</span>`, { keys:R.keys[1], res:HIDE("v:c2", R.cres[1]) }] });
      add("comb", "Put them together", `The boats are d${SUB[2]} − d${SUB[1]} apart. Do it in one line, with brackets, so nothing is rounded: ≈ ${HIDE("v:ans", ansR)} m.`,
        { dur:1400, live:true, keys:R.keys[2], w:[`d${SUB[2]} − d${SUB[1]}`, { keys:R.keys[2], res:HIDE("v:c3", R.cres[2]) }] });
      add("ans", "The answer", `The boats are about ${HIDE("v:ans", ansR)} m apart (${dpWords(dp)}). Check: the further boat has the smaller angle of depression.`,
        { dur:1100, w:[`the boats are ≈ ${NUM(HIDE("v:ans", ansR))}<span class="un">${u}</span> apart`] });
    } else {
      const H1 = vs(R.H1);
      add("scene", "Sketch it first", `Sketch the two buildings, the horizontal from the top of the first (${H1} m), the line of sight down to the foot of the second (depression ${A1}) and up to its top (elevation ${A2}).`,
        { dur:1400, w:[`first building ${NUM(H1)}<span class="un">m</span>; &nbsp;depression ${NUM(A1)}, &nbsp;elevation ${NUM(A2)}`] });
      add("two", "Two right triangles", "The horizontal across the street splits the picture into two right triangles, one below it and one above. They share a side: the horizontal distance d (green).",
        { dur:1300, w:[{ note:"two right triangles share the horizontal distance d" }] });
      add("t1", "Solve the lower triangle", `Here the angle of depression is inside the triangle, at the top of the first building. The drop (${H1} m) is the opposite side and d is the adjacent side, so tan ${A1} = ${H1} ÷ d and d = ${H1} ÷ tan ${A1} ≈ ${HIDE("v:h1", val(0))} m.`,
        { dur:1500, live:true, keys:R.keys[0], w:[`tan ${A1} = ${FR(H1, "d")}`, `d = ${H1} ÷ tan ${A1} ≈ ${NUM(HIDE("v:h1", val(0)))}<span class="un">m</span>`, { keys:R.keys[0], res:HIDE("v:c1", R.cres[0]) }] });
      add("carry", "Carry d up", "The upper triangle has the same horizontal distance d. Carry the full value up (Ans).", { dur:1300, w:[{ note:"d is in the upper triangle too: keep it as Ans" }] });
      add("t2", "Solve the upper triangle", `Above the horizontal: d is the adjacent side and h, the rest of the second building, is the opposite side, so tan ${A2} = h ÷ d and h = d × tan ${A2} ≈ ${HIDE("v:h2", val(1))} m.`,
        { dur:1500, live:true, keys:R.keys[1], w:[`tan ${A2} = ${FR("h", "d")}`, `h = d × tan ${A2} ≈ ${NUM(HIDE("v:h2", val(1)))}<span class="un">m</span>`, { keys:R.keys[1], res:HIDE("v:c2", R.cres[1]), chain:R.chain[1] }] });
      add("comb", "Put them together", `The second building is the drop plus the rest: ${H1} + h ≈ ${HIDE("v:ans", ansR)} m.`,
        { dur:1400, live:true, keys:R.keys[2], w:[`${H1} + h`, { keys:R.keys[2], res:HIDE("v:c3", R.cres[2]), chain:R.chain[2] }] });
      add("ans", "The answer", `The second building is about ${HIDE("v:ans", ansR)} m tall (${dpWords(dp)}). Check: it is taller than the first, because its top is above the horizontal.`,
        { dur:1100, w:[`second building ≈ ${NUM(HIDE("v:ans", ansR))}<span class="un">${u}</span>`] });
    }
  }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "elev" && S.set.pred && S.vote) return s.tip + (S.vote === "A" ? " We chose A: right." : " We chose B, but B is measured from the vertical.");
    if(s.dyn === "ans2" && S.set.est && S.est != null && R && R.tab === 2){
      if(R.find === "side"){ const e = S.est, close = Math.abs(e - R.x) <= Math.max(.15 * R.x, .2); return s.tip + ` Our estimate of x was ${vs(e)}: ${close ? "close" : e > R.x ? "too big" : "too small"}.`; }
      const e = S.est, close = Math.abs(e - R.ans) <= 5; return s.tip + ` Our estimate was ${Math.round(e)}°: ${close ? "close" : e > R.ans ? "too big" : "too small"}.`;
    }
    return s.tip;
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18" stroke-dasharray="2.5 2.5"/><path d="M3 12 19 5"/><path d="M3 12 18 19"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 18h12V7z"/><path d="M14 18v-3h3"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"/><path d="M19 20V5"/><path d="M3 20 19 5"/><path d="M10 20 19 5"/></svg>`
  };
  const TAG = { 1:"Elevation and depression", 2:"Find the triangle", 3:"Two sightings" };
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
    const q = S.q, R = S.R, dp = DP();
    if(q.tab === 1){ const [N, s] = R.P;
      return { t:"Look up, look down", s:"Angles of elevation and depression",
        slot:`${N} looks up at the top of a ${UPW[R.up.obj]}. Later, from the top of a ${DOWNW[R.dn.obj]}, ${s} looks down at a boat.`, word:true,
        note:"What angle does each look make, and what is it measured from?" }; }
    if(q.tab === 2){ const c = R.c, side = R.find === "side";
      return { t:c.look === "up" ? "Looking up" : "Looking down", s:side ? "Find the side" : "Find the angle", slot:c.text(R), word:true,
        note:side ? `Give the answer ${dpWords(dp)}.` : `Give the angle ${roundAng(1, S.set.ar).words}.` }; }
    const k = R.kind, D = R.D, H = R.H, a1 = R.a1s, a2 = R.a2s;
    const slot = k === "walk" ? `From a point A on level ground, ${vs(D)} m from the foot of a tower, the angle of elevation of the top of the tower is ${a1}. From a point B, between A and the tower, the angle of elevation of the top is ${a2}. How far apart are A and B?`
      : k === "boats" ? `From the top of a cliff ${vs(H)} m above the sea, the angles of depression of two boats are ${a1} and ${a2}. The boats are in a straight line with the foot of the cliff. How far apart are the boats?`
      : `From the top of a building ${vs(R.H1)} m tall, the angle of depression of the foot of a second building across the street is ${a1}, and the angle of elevation of its top is ${a2}. How tall is the second building?`;
    return { t:"Two sightings", s:k === "walk" ? "Walk towards a tower" : k === "boats" ? "Two boats from a cliff" : "Across to another building", slot, word:true, note:`Give the answer ${dpWords(dp)}.` };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. Each scene fits its own camera, so lifting the
     triangle out of the picture is a camera move. Colours: elevation purple, depression teal, the horizontal
     grey (dashed), the line of sight ink; once named, opposite orange, adjacent blue; the unknown pink.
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

  Object.assign(COL, { mis:"#dc2626", dep:"#0e7490", hz:"#64748b", shr:"#16a34a", t2:"#0d9488", sea:"#bae6fd", seaL:"#38bdf8", land:"#ecfccb", landL:"#84cc16" });
  const dimN = (key, p1, p2, n, off, h, c, o) => ({ t:"dim", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off,
    nx:n[0], ny:n[1], h, c:c || COL.ink, fs:(o && o.fs) || G.u * .86, o:o && o.o != null ? o.o : 1, z:2 });
  /* words along a line, kept upright, above (side 1) or below (side −1) it */
  function alongLab(key, p, q, h, c, o){
    o = o || {};
    const fs = o.fs || G.u * .68, t = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let rot = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const d = norm(sub2(q, p)); let n = [-d[1], d[0]]; if(n[1] > 0) n = [-n[0], -n[1]];
    const off = fs * .8 * (o.side == null ? 1 : o.side), x = m[0] + n[0] * off, y = m[1] + n[1] * off;
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:"ui lbl", c, o:o.o == null ? 1 : o.o, z:2, pri:o.pri || 1, drop:true };
  }
  const flat = pts => { const o = []; pts.forEach(p => { o.push(p[0], p[1]); }); return o; };
  /* a polygon given in model points */
  const pgM = (key, F, pts, o) => Object.assign({ t:"pg", k:key, pts:flat(pts.map(F.P)), fill:"none", st:"none", sw:0, o:1, z:0 }, o || {});
  const lnM = (key, F, p, q, o) => { const a = F.P(p), b = F.P(q); return Object.assign({ t:"ln", k:key, x1:a[0], y1:a[1], x2:b[0], y2:b[1], c:COL.ink, sw:2, o:1, z:0 }, o || {}); };
  const ciM = (key, F, p, r, o) => { const a = F.P(p); return Object.assign({ t:"ci", k:key, x:a[0], y:a[1], r:r * F.s, fill:"#fff", st:"none", sw:0, o:1, z:0 }, o || {}); };
  /* a small picture (boat, car, kite…) drawn at a point, at a size set by the board */
  const glS = (key, F, p, g, s, o) => { const a = F.P(p); return Object.assign({ t:"gl", k:key, x:a[0], y:a[1], g, s:G.u * s, dir:1, o:1, z:1 }, o || {}); };
  const eyeS = (key, p, dir, o) => Object.assign({ t:"eye", k:key, x:p[0], y:p[1], s:G.u * .55, dir:dir || 1, o:1, z:3 }, o || {});

  /* ---------------- the pictures (model metres, y up), all sprites, so a camera move glides ---------------- */
  const treeR = H => clamp(H * .24, 1.1, 8);
  const bldW = H => clamp(H * .42, 7, 26);
  const flagW = H => clamp(H * .2, .9, 3.2);
  const lhBW = H => clamp(H * .11, 2, 7);
  function groundSp(sp, F, o){
    o = o || {};
    const y = F.P([0, 0])[1], op = o.o == null ? 1 : o.o, kind = o.kind || "land";
    const fill = kind === "sea" ? COL.sea : kind === "street" ? "#e5e7eb" : COL.land, line = kind === "sea" ? COL.seaL : kind === "street" ? "#9ca3af" : COL.landL;
    sp.push({ t:"pg", k:"gnd", pts:[-60, y, G.W + 60, y, G.W + 60, y + G.H + 400, -60, y + G.H + 400], fill, st:"none", sw:0, o:op, z:0 });
    sp.push({ t:"ln", k:"gndL", x1:-60, y1:y, x2:G.W + 60, y2:y, c:line, sw:3, o:op, z:0 });
  }
  function personSp(sp, F, key, x, e, dir, op, o){
    o = o || {};
    const y0 = o.y0 || 0, s = e / 1.6, c = "#334155", hr = .12 * s, w = Math.max(1.5, .07 * s * F.s);
    const L = (k, p, q) => sp.push(lnM(key + k, F, [p[0], p[1] + y0], [q[0], q[1] + y0], { c, sw:w, o:op, z:1 }));
    L("b", [x, e - hr], [x, e * .52]); L("l1", [x, e * .52], [x - .15 * s, 0]); L("l2", [x, e * .52], [x + .15 * s, 0]);
    if(o.hand) sp.push(lnM(key + "a1", F, [x, y0 + e * .8], o.hand, { c, sw:w, o:op, z:1 }));
    else L("a1", [x, e * .8], [x + dir * .26 * s, e * .6]);
    L("a2", [x, e * .8], [x - dir * .2 * s, e * .58]);
    sp.push(ciM(key + "h", F, [x, y0 + e], hr, { fill:"#fde68a", st:c, sw:Math.max(1.2, w * .8), o:op, z:1 }));
  }
  function treeSp(sp, F, key, x, H, op){
    const cr = treeR(H), tw = Math.max(.25, H * .045);
    sp.push(pgM(key + "t", F, [[x - tw / 2, 0], [x + tw / 2, 0], [x + tw / 2, H - cr * 1.2], [x - tw / 2, H - cr * 1.2]], { fill:"#a16207", o:op * .9 }));
    sp.push(ciM(key + "c2", F, [x - cr * .62, H - cr * 1.45], cr * .68, { fill:"#86efac", st:"#16a34a", sw:1.4, o:op * .95 }));
    sp.push(ciM(key + "c3", F, [x + cr * .62, H - cr * 1.45], cr * .68, { fill:"#86efac", st:"#16a34a", sw:1.4, o:op * .95 }));
    sp.push(ciM(key + "c", F, [x, H - cr], cr, { fill:"#86efac", st:"#16a34a", sw:1.6, o:op * .95 }));
  }
  /* a building from x0 to x1 (either way round), H tall, with rows of windows */
  function bldgSp(sp, F, key, x0, x1, H, op, o){
    o = o || {};
    const l = Math.min(x0, x1), r = Math.max(x0, x1), w = r - l;
    sp.push(pgM(key, F, [[l, 0], [r, 0], [r, H], [l, H]], { fill:o.fill || "#e2e8f0", st:"#94a3b8", sw:1.6, o:op }));
    const rows = Math.max(1, Math.floor((H - 1.6) / 3.2)), cols = Math.max(2, Math.min(7, Math.floor(w / 3.4)));
    if(rows > 40) return;
    const rs = [], ww = w / cols * .46, wh = Math.min(1.5, 3.2 * .5);
    for(let i = 0; i < rows; i++) for(let j = 0; j < cols; j++){
      const cx = l + (j + .5) * w / cols, cy = 2.2 + i * 3.2;
      if(cy + wh > H - .6) continue;
      const a = F.P([cx - ww / 2, cy + wh]);
      rs.push(a[0], a[1], ww * F.s, wh * F.s);
    }
    sp.push({ t:"rs", k:key + "w", rects:rs, fill:"#bfdbfe", o:op * .9, z:0 });
  }
  function flagSp(sp, F, key, x, H, op){
    const fw = flagW(H), fh = fw * .62;
    sp.push(lnM(key + "p", F, [x, 0], [x, H], { c:"#64748b", sw:Math.max(2, .12 * F.s), o:op, z:0 }));
    sp.push(pgM(key + "f", F, [[x, H - fh * .15], [x + fw, H - fh * .65], [x, H - fh * 1.15]], { fill:"#ef4444", st:"#b91c1c", sw:1.2, o:op }));
  }
  /* a cliff with its face at x = 0, top at height top, rock to the left */
  function cliffSp(sp, F, key, top, op, o){
    o = o || {};
    const L = top * 4 + 300;
    sp.push(pgM(key, F, [[-L, 0], [0, 0], [0, top], [-L, top]], { fill:o.valley ? "#d4c4a0" : "#d6c7a1", st:"#a8a29e", sw:1.6, o:op }));
    sp.push(pgM(key + "g", F, [[-L, top], [0, top], [0, top + Math.max(.4, top * .035)], [-L, top + Math.max(.4, top * .035)]], { fill:"#86efac", o:op }));
    [.28, .55, .8].forEach((f, i) => sp.push(lnM(key + "s" + i, F, [-L, top * f], [-top * .05 * (i + 1), top * f], { c:"#b8a888", sw:1.4, o:op * .8 })));
  }
  function lighthouseSp(sp, F, key, top, op){
    const bw = lhBW(top), tw = bw * .62, hw = y => bw + (tw - bw) * y / top;
    sp.push(pgM(key + "r", F, [[-bw * 2.4, 0], [-bw * 1.5, top * .05], [bw * 1.3, top * .05], [bw * 1.9, 0]], { fill:"#78716c", o:op }));
    sp.push(pgM(key, F, [[-bw, 0], [bw, 0], [tw, top], [-tw, top]], { fill:"#fff", st:"#94a3b8", sw:1.6, o:op }));
    [[.22, .36], [.58, .72]].forEach(([a, b], i) => sp.push(pgM(key + "b" + i, F, [[-hw(top * a), top * a], [hw(top * a), top * a], [hw(top * b), top * b], [-hw(top * b), top * b]], { fill:"#ef4444", o:op })));
    const g = Math.max(.35, top * .02);
    sp.push(pgM(key + "g", F, [[-tw * 1.4, top - g], [tw * 1.4, top - g], [tw * 1.4, top], [-tw * 1.4, top]], { fill:"#334155", o:op }));
    sp.push(pgM(key + "l", F, [[-tw * .75, top], [tw * .75, top], [tw * .75, top + top * .07], [-tw * .75, top + top * .07]], { fill:"#fde68a", st:"#334155", sw:1.4, o:op }));
    sp.push(pgM(key + "h", F, [[-tw * .95, top + top * .07], [tw * .95, top + top * .07], [0, top + top * .13]], { fill:"#334155", o:op }));
  }
  function balconySp(sp, F, key, H, op){
    const bw = clamp(H * .5, 8, 20), BH = H + Math.max(3.2, H * .18);
    bldgSp(sp, F, key, -bw, 0, BH, op, { fill:"#fef3c7" });
    sp.push(pgM(key + "s", F, [[0, H - .3], [1.4, H - .3], [1.4, H], [0, H]], { fill:"#57534e", o:op }));
    sp.push(lnM(key + "r1", F, [1.4, H], [1.4, H + 1], { c:"#57534e", sw:Math.max(1.4, .08 * F.s), o:op }));
    sp.push(lnM(key + "r2", F, [0, H + 1], [1.4, H + 1], { c:"#57534e", sw:Math.max(1.4, .08 * F.s), o:op }));
  }
  function towerSp(sp, F, key, x, H, op){
    const b = clamp(H * .08, 1.4, 6), t = b * .22, n = 6, c = "#64748b", w = Math.max(1.4, .1 * F.s);
    sp.push(lnM(key + "L", F, [x - b, 0], [x - t, H], { c, sw:w * 1.4, o:op }));
    sp.push(lnM(key + "R", F, [x + b, 0], [x + t, H], { c, sw:w * 1.4, o:op }));
    for(let i = 0; i < n; i++){
      const y0 = H * i / n, y1 = H * (i + 1) / n, h0 = b + (t - b) * i / n, h1 = b + (t - b) * (i + 1) / n;
      sp.push(lnM(key + "x" + i, F, [x - h0, y0], [x + h1, y1], { c, sw:w, o:op * .8 }));
      sp.push(lnM(key + "y" + i, F, [x + h0, y0], [x - h1, y1], { c, sw:w, o:op * .8 }));
    }
    sp.push(ciM(key + "t", F, [x, H], .01, { r:Math.max(3, G.u * .22), fill:"#ef4444", o:op, z:1 }));
  }

  /* ---------------- tab 1 ---------------- */
  function upObj(sp, F, obj, x, H, op){ if(obj === "tree") treeSp(sp, F, "obj", x, H, op); else if(obj === "building") bldgSp(sp, F, "obj", x, x + bldW(H), H, op); else flagSp(sp, F, "obj", x, H, op); }
  function upRight(obj, x, H){ return obj === "tree" ? x + treeR(H) : obj === "building" ? x + bldW(H) : x + flagW(H); }
  function downObj(sp, F, obj, top, op){ if(obj === "cliff") cliffSp(sp, F, "cl", top, op); else lighthouseSp(sp, F, "lh", top, op); }
  /* a word beside an angle: along the horizontal, past the arc, above (elevation) or below (depression) */
  function angWord(key, V, dirx, up, h, c){
    const u = G.u, fs = u * .72, x = V[0] + dirx * u * 4.6, y = V[1] + (up ? -u * .55 : u * 1.15);
    return { t:"tx", k:key, x, y, h, fs, a:dirx > 0 ? "start" : "end", cls:"ui lbl", c, o:1, z:2, halo:true, pri:3,
      alts:[{ x:V[0] + dirx * u * 6.4, y, a:dirx > 0 ? "start" : "end", rot:0 }, { x:V[0] + dirx * u * 4.6, y:V[1] + (up ? u * 1.15 : -u * .55), a:dirx > 0 ? "start" : "end", rot:0 }] };
  }
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "drag")) return sc1drag(k, res);
    if(atS(k, "down")) return sc1down(k, res);
    const U = R.up, e = R.e, xr = upRight(U.obj, U.d, U.H), m = Math.max(1.6, xr * .14);
    const F = fitTo([[-m, 0], [xr + m, 0], [-m, U.H * 1.1]], boxFor(Object.assign({ l:3, r:3, t:2.6, b:3 }, res)));
    groundSp(sp, F, {});
    upObj(sp, F, U.obj, U.d, U.H, 1);
    personSp(sp, F, "me", 0, e, 1, 1);
    const E = F.P([0, e]), T = F.P([U.d, U.H]), Hz = F.P([xr + m * .8, e]);
    sp.push({ t:"ln", k:"hz", x1:E[0], y1:E[1], x2:Hz[0], y2:Hz[1], c:COL.hz, sw:2, dash:"7 6", o:1, z:1 });
    sp.push(alongLab("hzL", E, Hz, "horizontal", COL.muted, { at:.62, side:-1 }));
    sp.push(eyeS("eye", E, 1));
    if(atS(k, "sight")){
      sp.push({ t:"ln", k:"los", x1:E[0], y1:E[1], x2:T[0], y2:T[1], c:COL.ink, sw:2.6, o:1, z:1 });
      sp.push(alongLab("losL", E, T, "line of sight", COL.ink, { at:.5, side:1 }));
      sp.push({ t:"ci", k:"tdot", x:T[0], y:T[1], r:u * .28, fill:COL.unk, st:"#fff", sw:1.6, o:1, z:2 });
    }
    if(isS(k, "guess")){
      const Vt = F.P([0, e + (U.H - e) * 1.02]), v = S.vote;
      sp.push({ t:"ln", k:"vt", x1:E[0], y1:E[1], x2:Vt[0], y2:Vt[1], c:COL.hz, sw:2, dash:"7 6", o:1, z:1 });
      sp.push(alongLab("vtL", E, Vt, "vertical", COL.muted, { at:.75, side:1 }));
      arcSp(sp, "aA", E, Hz, T, { r:u * 2.3, lab:"A", c:v === "A" ? COL.unk : COL.muted, fs:u * 1.15 });
      arcSp(sp, "aB", E, Vt, T, { r:u * 1.6, lab:"B", c:v === "B" ? COL.unk : COL.muted, fs:u * 1.15 });
    }
    if(atS(k, "elev")){
      arcSp(sp, "aA", E, Hz, T, { r:u * 2.3, lab:`${Math.round(U.a)}°`, c:COL.ang, fill:"rgba(124,58,237,.12)" });
      sp.push(angWord("aW", E, 1, true, "angle of elevation", COL.ang));
    }
    return sp;
  }
  function sc1down(k, res){
    const R = S.R, u = G.u, sp = [], D = R.dn, e = R.e, h = D.h, top = h - e;
    const left = D.obj === "lighthouse" ? -Math.max(lhBW(top) * 2.6, D.d * .12) : -Math.max(h * .4, D.d * .14);
    const F = fitTo([[left, 0], [D.d * 1.14 + 3, 0], [left, h * 1.12]], boxFor(Object.assign({ l:3, r:3, t:2.6, b:3 }, res)));
    groundSp(sp, F, { kind:"sea" });
    downObj(sp, F, D.obj, top, 1);
    personSp(sp, F, "me", 0, e, 1, 1, { y0:top });
    sp.push(glS("boat", F, [D.d, 0], "boat", 1.5));
    const E = F.P([0, h]), P = F.P([D.d, 0]), Hz = F.P([D.d * 1.12 + 3, h]), Ft = F.P([0, 0]);
    sp.push({ t:"ln", k:"hz", x1:E[0], y1:E[1], x2:Hz[0], y2:Hz[1], c:COL.hz, sw:2, dash:"7 6", o:1, z:1 });
    sp.push(alongLab("hzL", E, Hz, "horizontal", COL.muted, { at:.62, side:1 }));
    sp.push(eyeS("eye", E, 1));
    sp.push({ t:"ln", k:"los", x1:E[0], y1:E[1], x2:P[0], y2:P[1], c:COL.ink, sw:2.6, o:1, z:1 });
    if(isS(k, "down")) sp.push(alongLab("losL", E, P, "line of sight", COL.ink, { at:.55, side:1 }));
    const aD = Math.round(D.a);
    if(atS(k, "dep")){
      arcSp(sp, "aD", E, Hz, P, { r:u * 2.3, lab:`${aD}°`, c:COL.dep, fill:"rgba(14,116,144,.12)" });
      if(isS(k, "dep")) sp.push(angWord("aDW", E, 1, false, "angle of depression", COL.dep));
      if(S.set.wrong && isS(k, "dep")){
        const Dn = [E[0], Math.min(Ft[1] - u * .5, E[1] + u * 6.5)];
        sp.push({ t:"ln", k:"vt", x1:E[0], y1:E[1], x2:Dn[0], y2:Dn[1], c:COL.mis, sw:2.2, dash:"5 5", o:1, z:1 });
        arcSp(sp, "aV", E, Dn, P, { r:u * 2.7, lab:"✗", c:COL.mis });
        sp.push(txS("aVW", E[0] - u * .7, E[1] + u * 2.6, "not from the vertical", { fs:u * .66, cls:"ui lbl", a:"end", c:COL.mis, pri:2,
          alts:[{ x:E[0] - u * .7, y:E[1] + u * 4.2, a:"end", rot:0 }] }));
      }
    }
    if(atS(k, "swap")){
      const Hb = F.P([D.d * .42, 0]);
      sp.push({ t:"ln", k:"hz2", x1:P[0], y1:P[1], x2:Hb[0], y2:Hb[1], c:COL.hz, sw:2.4, dash:"7 6", o:1, z:1 });
      arcSp(sp, "aE", P, Hb, E, { r:u * 2.3, lab:isS(k, "swap") ? "?" : `${aD}°`, c:COL.ang, fill:"rgba(124,58,237,.12)" });
      if(isS(k, "swap")) sp.push(angWord("aEW", P, -1, true, "angle of elevation", COL.ang));
    }
    if(atS(k, "alt")){
      const z1 = F.P([D.d * .5, h]), z2 = F.P([D.d * .5, 0]);
      sp.push({ t:"pg", k:"zz", pts:[z1[0], z1[1], E[0], E[1], P[0], P[1], z2[0], z2[1]], open:true, fill:"none", st:"#a78bfa", sw:u * .5, o:.38, z:0 });
      const M = [(E[0] + P[0]) / 2, (E[1] + P[1]) / 2];
      sp.push(txS("eqL", M[0] + u * .8, M[1] - u * .5, "[p]equal[/]", { fs:u * .8, cls:"ui lbl", a:"start", pri:2, alts:[{ x:M[0] - u * .8, y:M[1] + u * 1.2, a:"end", rot:0 }] }));
    }
    return sp;
  }
  function liveInit1(){ const D = S.R.dn; S.live = { tab:1, x:Math.round(D.d * .62), y:Math.round(D.h * 1.55) }; }
  function sc1drag(k, res){
    const R = S.R, u = G.u, sp = [], D = R.dn, e = R.e, h = D.h, top = h - e;
    if(!S.live || S.live.tab !== 1) liveInit1();
    const L = S.live, Xm = Math.max(D.d * 1.1, 60), Ym = h * 2.15;
    const left = D.obj === "lighthouse" ? -Math.max(lhBW(top) * 2.6, Xm * .12) : -Math.max(h * .4, Xm * .14);
    const F = fitTo([[left, 0], [Xm, 0], [left, Ym]], boxFor(Object.assign({ l:3, r:3, t:2.4, b:3 }, res)));
    groundSp(sp, F, { kind:"sea" });
    downObj(sp, F, D.obj, top, 1);
    personSp(sp, F, "me", 0, e, 1, 1, { y0:top });
    const E = F.P([0, h]), Dp = F.P([L.x, L.y]), C = F.P([L.x, h]), Hz = F.P([Xm, h]), upw = L.y > h;
    sp.push({ t:"ln", k:"hz", x1:E[0], y1:E[1], x2:Hz[0], y2:Hz[1], c:COL.hz, sw:2, dash:"7 6", o:1, z:1 });
    sp.push(alongLab("hzL", E, Hz, "horizontal", COL.muted, { at:.86, side:upw ? -1 : 1 }));
    sp.push(eyeS("eye", E, 1));
    sp.push({ t:"ln", k:"vt", x1:Dp[0], y1:Dp[1], x2:C[0], y2:C[1], c:COL.hz, sw:1.8, dash:"5 5", o:.9, z:1 });
    if(Math.abs(L.y - h) > .5) sp.push(raSp("ra", C, E, Dp, 1));
    if(isS(k, "sum")) sp.push({ t:"poly", k:"tf", ax:E[0], ay:E[1], bx:Dp[0], by:Dp[1], cx:C[0], cy:C[1], fill:upw ? "rgba(124,58,237,.16)" : "rgba(14,116,144,.16)", o:1, z:0 });
    sp.push({ t:"ln", k:"los", x1:E[0], y1:E[1], x2:Dp[0], y2:Dp[1], c:COL.ink, sw:2.6, o:1, z:1 });
    const ang = atanD(Math.abs(L.y - h) / Math.max(.1, L.x));
    if(Math.abs(L.y - h) > .5){
      arcSp(sp, "aL", E, Hz, Dp, { r:u * 2.3, lab:`${Math.round(ang)}°`, c:upw ? COL.ang : COL.dep, fill:upw ? "rgba(124,58,237,.12)" : "rgba(14,116,144,.12)" });
      sp.push(angWord("aLW", E, 1, upw, upw ? "angle of elevation" : "angle of depression", upw ? COL.ang : COL.dep));
    }
    if(isS(k, "drag")) sp.push({ t:"ci", k:"h1", x:Dp[0], y:Dp[1], r:u * 1.45, fill:upw ? "rgba(124,58,237,.12)" : "rgba(14,116,144,.12)", st:upw ? COL.ang : COL.dep, sw:1.6, dash:"4 4", z:2 });
    sp.push(glS("drone", F, [L.x, L.y], "drone", 1.15, { z:2 }));
    G.lv = { F, Xm, Ym, h };
    return sp;
  }

  /* ---------------- tab 2 ---------------- */
  function picture2(sp, R, F, op){
    const c = R.c, g = R.g, sc = c.scene;
    groundSp(sp, F, { kind:sc === "cliff" || sc === "lighthouse" ? "sea" : sc === "balcony" ? "street" : "land", o:op });
    if(sc === "tree") treeSp(sp, F, "obj", g.d, g.H, op);
    else if(sc === "flag") flagSp(sp, F, "obj", g.d, g.H, op);
    else if(sc === "building") bldgSp(sp, F, "obj", g.d, g.d + bldW(g.H), g.H, op);
    else if(sc === "kite"){ sp.push(glS("kite", F, g.P, "kite", 1.05, { o:op })); }
    else if(sc === "drone"){ sp.push(glS("drone", F, g.P, "drone", 1.05, { o:op })); }
    else if(sc === "cliff") cliffSp(sp, F, "obj", g.H, op);
    else if(sc === "lookout") cliffSp(sp, F, "obj", g.H, op, { valley:true });
    else if(sc === "lighthouse") lighthouseSp(sp, F, "obj", g.H, op);
    else if(sc === "balcony") balconySp(sp, F, "obj", g.H, op);
    else if(sc === "plane"){
      const a = F.P([g.d, 0]), b = F.P([g.d * 1.32, 0]);
      sp.push({ t:"ln", k:"rw", x1:a[0], y1:a[1], x2:b[0], y2:b[1], c:"#334155", sw:G.u * .5, o:op, z:0 });
      sp.push({ t:"ln", k:"rw2", x1:a[0] + G.u, y1:a[1], x2:b[0], y2:b[1], c:"#fff", sw:1.6, dash:"8 8", o:op, z:0 });
      const pl = glS("plane", F, g.E, "plane", 1.7, { o:op }); pl.x -= pl.s * 1.3; sp.push(pl);
    }
    if(c.look === "down" && sc !== "plane"){
      sp.push(glS("tgt", F, g.P, c.tgt === "ship" ? "ship" : c.tgt === "car" ? "car" : c.tgt === "tent" ? "tent" : "boat", c.tgt === "ship" ? 1.8 : c.tgt === "car" ? 1.15 : c.tgt === "tent" ? 1.1 : 1.5, { o:op }));
    }
    if(c.look === "up" && R.e > 0) personSp(sp, F, "me", R.hand ? -.32 : 0, R.hand ? 1.65 : R.e, 1, op, R.hand ? { hand:[0, R.e] } : {});
  }
  /* the model points the picture's camera must show */
  function scenePts2(R){
    const g = R.g, sc = R.c.scene;
    if(g.up){
      const xr = sc === "tree" ? g.d + treeR(g.H) : sc === "building" ? g.d + bldW(g.H) : sc === "flag" ? g.d + flagW(g.H) : g.d;
      const span = Math.max(xr, g.d), m = Math.max(1.5, span * .1), left = R.e ? -Math.max(1.8, span * .12) : -m * .7;
      const topY = sc === "kite" || sc === "drone" ? g.H + Math.max(2, g.H * .14) : g.H * 1.07;
      return [[left, 0], [xr + m, 0], [left, topY]];
    }
    const m = g.d * .09;
    const left = sc === "lighthouse" ? -Math.max(lhBW(g.H) * 2.6, g.d * .1) : sc === "plane" ? -g.d * .05 : sc === "balcony" ? -Math.max(clamp(g.H * .5, 8, 20) * .55, g.d * .12) : -Math.max(g.d * .14, g.H * .45);
    return [[left, 0], [sc === "plane" ? g.d * 1.36 : g.d + m, 0], [left, g.H * (sc === "lighthouse" ? 1.2 : 1.1)]];
  }
  /* the end points of a side of the triangle, in model points */
  function sideOfM(r, g){ return r === "hyp" ? [g.V, g.Bp] : r === "adj" ? [g.V, g.Cr] : [g.Cr, g.Bp]; }
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), g = R.g, c = R.c, up = g.up, side = R.find === "side", dp = DP();
    const back = atS(k, "eye") || atS(k, "ans"), lifted = atS(k, "lift") && !back;
    const box = o => boxFor(Object.assign(o, res));
    /* room on the right for the eye-height dimensions at the object (the same room at every step, so the camera holds still) */
    let rR = 3.6;
    if(up && R.e > 0){
      const fsD = u * .86, need = (a, b) => (u * 1.7 + txW(a, fsD, "mt") / 2 + txW(b, fsD, "mt") + u * .6) / u;
      const xs = side ? fx(R.x, 2) : "", as = side ? fx(R.ans, dp) : "";
      if(R.addE) rR = Math.max(rR, need(`x ≈ ${xs}`, `≈ ${as} m`));
      if(R.subE) rR = Math.max(rR, need(`${vs(R.kn.H)} − ${vs(R.e)} = ${vs(r2(R.kn.H - R.e))} m`, `${vs(R.kn.H)} m`));
    }
    const Fs = fitTo(scenePts2(R), box({ l:3.6, r:rR, t:2.6, b:3.6 }));
    let ex = [];
    if(atS(k, "est") && S.set.est && side && !back){ const [m1, m2] = sideOfM(R.wr, g); ex = [[m1[0] + (m2[0] - m1[0]) * 1.75, m1[1] + (m2[1] - m1[1]) * 1.75]]; }
    const Ft = fitTo([g.V, g.Cr, g.Bp].concat(ex), box({ l:4.8, r:4.8, t:3.4, b:3.6 }));
    const F = lifted ? Ft : Fs;
    const sop = lifted ? 0 : (k === 0 || isS(k, "scene") || isS(k, "eye0") || back) ? 1 : .55;
    picture2(sp, R, F, sop);
    const V = F.P(g.V), Cr = F.P(g.Cr), Bp = F.P(g.Bp), Ep = F.P(g.E), cen = cenOf(V, Cr, Bp);
    const tri = atS(k, "tri"), named = atS(k, "name"), ar = S.set.ar, rA = side ? null : roundAng(R.ans, ar);
    /* the horizontal through the eye (or through the top), dashed, past the target */
    const hzEnd = F.P([g.d * 1.1 + Math.max(2, g.d * .05), g.E[1]]);
    sp.push({ t:"ln", k:"hz", x1:Ep[0], y1:Ep[1], x2:hzEnd[0], y2:hzEnd[1], c:COL.hz, sw:1.8, dash:"7 6", o:lifted ? 0 : 1, z:1 });
    if(isS(k, "scene") || k === 0) sp.push(alongLab("hzL", Ep, hzEnd, "horizontal", COL.muted, { at:.45, side:up ? -1 : 1 }));
    if((up && R.e > 0 && !R.hand) || (!up && c.scene !== "plane")) sp.push(eyeS("eye", Ep, 1, { o:lifted ? 0 : 1 }));
    else if(c.scene !== "plane") sp.push({ t:"ci", k:"dot", x:Ep[0], y:Ep[1], r:u * .26, fill:COL.ink, st:"#fff", sw:1.4, o:lifted ? 0 : 1, z:3 });
    /* the three sides: dashed until the triangle is found, then coloured by role once named */
    const seg = { adj:[V, Cr], opp:[Cr, Bp], hyp:[V, Bp] };
    const roleOf = r => side ? (r === R.wr ? "want" : r === R.kr ? "known" : "third") : (r === R.top || r === R.bot ? "known" : "third");
    ROLES.forEach(r => {
      const [p, q] = seg[r], kind = roleOf(r);
      let st;
      if(!tri) st = r === "hyp" ? { c:c.id === "kite" ? "#be185d" : COL.ink, sw:2.6 } : { c:COL.hz, sw:1.8, dash:"7 6" };
      else if(kind === "third") st = named ? { c:COL.soft, sw:2, o:.55 } : { c:c.id === "kite" ? "#be185d" : COL.ink, sw:2.4 };
      else if(kind === "want") st = { c:named ? RCOL[r] : COL.unk, sw:3.6, dash:back ? null : "9 6" };
      else st = { c:named ? RCOL[r] : COL.ink, sw:3.6 };
      sp.push({ t:"ln", k:"s" + r, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:st.c, sw:st.sw, dash:st.dash, o:st.o == null ? 1 : st.o, z:1 });
    });
    if(isS(k, "scene") || k === 0) sp.push(alongLab("losL", up ? V : Bp, up ? Bp : V, c.id === "kite" ? "string" : "line of sight", COL.ink, { at:.5, side:1 }));
    if(tri){
      sp.push({ t:"poly", k:"tf", ax:V[0], ay:V[1], bx:Bp[0], by:Bp[1], cx:Cr[0], cy:Cr[1], fill:lifted ? "rgba(124,58,237,.07)" : "rgba(124,58,237,.15)", o:1, z:0 });
      sp.push(raSp("ra", Cr, V, Bp, 1));
    }
    /* the angle: at the eye (up); for depression at the top until it moves in, and back at the end */
    const inside = up || (atS(k, "alt") && !back);
    const done = atS(k, "ans");
    const angCol = !side ? (done ? COL.ans : COL.unk) : up ? COL.ang : COL.dep;
    const lab = side ? R.as : done ? `[a]θ ≈ ${HIDE("v:rA", rA.s)}[/]` : atS(k, "inv") ? `[e]θ ≈ ${HIDE("v:a1", fx(R.ans, 2))}°[/]` : "[e]θ[/]";
    if(inside) arcSp(sp, "th", V, Cr, Bp, { r:u * 1.6, lab, c:angCol });
    else arcSp(sp, "th", Ep, hzEnd, V, { r:u * 2.4, lab, c:angCol });
    /* measurements where they are in the world (the picture), before the triangle and at the end */
    const showWorld = !tri || back, kn = R.kn;
    const X0 = F.P([0, 0]), Xd = F.P([g.d, 0]);
    const xr = c.scene === "tree" ? g.d + treeR(g.H) : c.scene === "building" ? g.d + bldW(g.H) : c.scene === "flag" ? g.d + flagW(g.H) * .3 : g.d;
    const hAt = up ? F.P([xr, 0]) : X0, hTop = up ? F.P([xr, g.H]) : F.P([0, g.H]);
    const hN = up ? [1, 0] : [-1, 0], hOff = up ? u * .8 : (c.scene === "lighthouse" ? lhBW(g.H) * F.s + u * .7 : u * 1.1);
    const ansS = side ? fx(R.ans, dp) : null;
    const worldLab = qq => {
      if(kn[qq] != null) return `${vs(kn[qq])} m`;
      if(side && qq === R.wq) return done || (R.addE && atS(k, "eye") && qq === "H") ? `[a]≈ ${HIDE("v:ans", ansS)} m[/]` : "[e]?[/]";
      return null;
    };
    if(showWorld && !lifted){
      const ld = worldLab("d"); if(ld) sp.push(dimN("wd", X0, Xd, [0, 1], u * 1.25, ld, ld.indexOf("[e]") >= 0 ? COL.unk : ld.indexOf("[a]") >= 0 ? COL.ans : COL.ink));
      const lh = worldLab("H");
      if(lh && !(R.addE && atS(k, "eye")) && !(R.subE && isS(k, "eye0"))) sp.push(dimN("wH", hAt, hTop, hN, hOff, lh, lh.indexOf("[e]") >= 0 ? COL.unk : lh.indexOf("[a]") >= 0 ? COL.ans : COL.ink));
      const ll = worldLab("L"), fL = u * .95; if(ll) sp.push(outLab("wL", V, Bp, cen, ll, { fs:fL, c:ll.indexOf("[e]") >= 0 ? COL.unk : ll.indexOf("[a]") >= 0 ? COL.ans : COL.ink, alts:[outPos(V, Bp, cen, u * 1.9, fL), outPos(V, Bp, cen, -u * 1.3, fL)] }));
    }
    /* the eye (or hand) height at the person */
    if(R.e > 0 && !lifted){
      const a = F.P([0, 0]), b = F.P([0, R.e]), small = R.e * F.s < u * 2.2;
      sp.push(dimN("we", a, b, [-1, 0], small ? u * 2.4 : u * 1.05, `${vs(R.e)} m`, COL.muted, { fs:u * .76 }));
    }
    /* at the object: the eye height below the triangle, the triangle's vertical side above it */
    /* at the object: the eye height, the part above it, and the whole height further out (clear of the first label) */
    const twoDims = (lUp, cUp, lTot, cTot) => {
      const e0 = F.P([xr, 0]), e1 = F.P([xr, R.e]), e2 = F.P([xr, g.H]), fs = u * .86;
      sp.push(dimN("wE2", e0, e1, [1, 0], u * .8, `${vs(R.e)}`, COL.muted, { fs:u * .76 }));
      sp.push(dimN("wUp", e1, e2, [1, 0], u * .8, lUp, cUp));
      const off = u * .8 + txW(lUp, fs, "mt") / 2 + txW(lTot, fs, "mt") / 2 + u * .9;
      sp.push(dimN("wH", hAt, hTop, hN, Math.max(u * 3.2, off), lTot, cTot));
    };
    if(R.subE && isS(k, "eye0")) twoDims(`[o]${vs(kn.H)} − ${vs(R.e)} = ${vs(r2(kn.H - R.e))} m[/]`, COL.oppD, `${vs(kn.H)} m`, COL.ink);
    if(R.addE && atS(k, "eye")) twoDims(`[e]x ≈ ${fx(R.x, 2)}[/]`, COL.unk, `[a]≈ ${HIDE("v:ans", ansS)} m[/]`, COL.ans);
    /* the triangle's own labels, from the triangle step to the calculator */
    if(tri && !back){
      const val = r => {
        if(side){ if(r === R.kr) return `${vs(R.kvT)} ${R.u}`; if(r === R.wr) return atS(k, "calc") ? `[e]x ≈ ${HIDE("v:x", fx(R.x, dp))}[/]` : "[e]x[/]"; return null; }
        if(r === R.top) return `${vs(R.vt)} ${R.u}`; if(r === R.bot) return `${vs(R.vb)} ${R.u}`; return null;
      };
      ROLES.forEach(r => { const h = val(r); if(!h) return; const [p, q] = seg[r], fs = u; sp.push(outLab("L" + r, p, q, cen, h, { fs, pri:3, alts:[outPos(p, q, cen, u * 1.8, fs), outPos(p, q, cen, -u * 1.3, fs)] })); });
      if(named && lifted && !atS(k, "est")){
        const rs = side ? [R.kr, R.wr] : [R.top, R.bot];
        rs.forEach(r => { const [p, q] = seg[r], s = inLab("n" + r, p, q, cen, NAME[r], RLAB[r], { fs:u * .72 }); if(s) sp.push(s); });
      }
    }
    /* the estimate, on the lifted triangle */
    if(S.set.est && IDX.est != null && atS(k, "est") && lifted){
      estInit();
      if(side){
        const [wp, wq] = seg[R.wr], d = norm(sub2(wq, wp)), n = outN(wp, wq, cen), off = u * 1.75;
        const q0 = [wp[0] + n[0] * off, wp[1] + n[1] * off];
        const room = [d[0] > 1e-6 ? (G.W - u * 1.2 - q0[0]) / d[0] : d[0] < -1e-6 ? (u * 1.2 - q0[0]) / d[0] : 1e9, d[1] > 1e-6 ? (G.H - u * 1.2 - q0[1]) / d[1] : d[1] < -1e-6 ? (u * 3.4 - q0[1]) / d[1] : 1e9];
        const maxE = Math.max(R.x * .3, Math.min(room[0], room[1]) / F.s);
        if(isS(k, "est") && S.est > maxE){ const st = R.x >= 10 ? 1 : .1; S.est = Math.round(Math.floor(maxE / st) * st * 10) / 10; if(Math.abs(S.est - R.x) < Math.max(st, R.x * .2)) S.est = Math.max(st, Math.round(R.x * .55 / st) * st); }
        const len = S.est * F.s, p1 = [q0[0] + d[0] * len, q0[1] + d[1] * len];
        sp.push({ t:"ln", k:"est", x1:q0[0], y1:q0[1], x2:p1[0], y2:p1[1], c:COL.unk, sw:5, o:isS(k, "est") ? 1 : .4, z:2 });
        if(isS(k, "est")) sp.push({ t:"hdl", k:"hE", x:p1[0], y:p1[1], r:u * .58, c:COL.unk, z:3 });
        G.lv = { F, wp, d, s:F.s, R, maxE, kind:"est2s" };
      } else {
        const uAC = norm(sub2(Cr, V)), uAB = norm(sub2(Bp, V)), sg = Math.sign(uAC[0] * uAB[1] - uAC[1] * uAB[0]) || 1;
        const a = S.est * D2R * sg, dir = [uAC[0] * Math.cos(a) - uAC[1] * Math.sin(a), uAC[0] * Math.sin(a) + uAC[1] * Math.cos(a)];
        const L = Math.max(dist(V, Bp), dist(V, Cr)) * .82, E2 = [V[0] + dir[0] * L, V[1] + dir[1] * L];
        sp.push({ t:"ln", k:"estR", x1:V[0], y1:V[1], x2:E2[0], y2:E2[1], c:COL.unk, sw:3, dash:"8 6", o:isS(k, "est") ? 1 : .4, z:2 });
        if(isS(k, "est")) sp.push({ t:"hdl", k:"hE", x:E2[0], y:E2[1], r:u * .58, c:COL.unk, z:3 });
        G.lv = { F, A:V, uAC, sg, L, kind:"est2a" };
      }
    }
    return sp;
  }
  function estInit(){
    const R = S.R;
    if(S.est != null || !R || R.tab !== 2) return;
    if(R.find === "side"){
      const st = R.x >= 10 ? 1 : R.x >= 2 ? .5 : .1;
      let e = Math.max(st, Math.round(R.x * (Math.random() < .5 ? .55 : 1.5) / st) * st);
      if(Math.abs(e - R.x) < Math.max(st, R.x * .25)) e = Math.round(R.x * 1.6 / st) * st;
      S.est = Math.round(e * 10) / 10;
    } else S.est = clamp(Math.round(R.ans + (Math.random() < .5 ? -1 : 1) * rnd(12, 20)), 3, 87);
  }

  /* ---------------- tab 3 ---------------- */
  const TCOL = [{ c:"#7c3aed", f:"rgba(124,58,237,.15)" }, { c:"#0d9488", f:"rgba(13,148,136,.16)" }];
  function picture3(sp, R, F, op){
    const k = R.kind;
    if(k === "walk"){
      groundSp(sp, F, { o:op });
      towerSp(sp, F, "tw", R.D, R.h, op);
      [["A", 0], ["B", R.AB]].forEach(([n, x]) => {
        const p = F.P([x, 0]);
        sp.push({ t:"ci", k:"pt" + n, x:p[0], y:p[1], r:G.u * .26, fill:"#0f172a", st:"#fff", sw:1.4, o:op, z:2 });
        sp.push(txS("pn" + n, p[0], p[1] + G.u * 1.25, n, { fs:G.u * 1.05, c:COL.ink, o:op, cls:"mt it" }));
      });
    } else if(k === "boats"){
      groundSp(sp, F, { kind:"sea", o:op });
      cliffSp(sp, F, "cl", R.H, op);
      sp.push(glS("b1", F, [R.d1, 0], "boat", 1.35, { o:op }));
      sp.push(glS("b2", F, [R.d2, 0], "boat", 1.35, { o:op }));
    } else {
      groundSp(sp, F, { kind:"street", o:op });
      bldgSp(sp, F, "b1", -bldW(R.H1), 0, R.H1, op, { fill:"#fef3c7" });
      bldgSp(sp, F, "b2", R.d, R.d + bldW(R.H2), R.H2, op);
    }
  }
  function scenePts3(R){
    const k = R.kind;
    if(k === "walk") return [[-R.D * .06, 0], [R.D * 1.1, 0], [-R.D * .06, R.h * 1.08]];
    if(k === "boats") return [[-Math.max(R.d2 * .1, R.H * .4), 0], [R.d2 * 1.1, 0], [-Math.max(R.d2 * .1, R.H * .4), R.H * 1.12]];
    return [[-bldW(R.H1) * 1.02, 0], [R.d + bldW(R.H2) * 1.02, 0], [-bldW(R.H1) * 1.02, R.H2 * 1.06]];
  }
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), kind = R.kind, T = R.tri, dp = DP();
    const box = o => boxFor(Object.assign(o, res));
    const Fs = fitTo(scenePts3(R), box({ l:kind === "across" ? 4.2 : 3.6, r:kind === "across" ? 4.2 : 3.6, t:2.6, b:kind === "walk" ? 4.9 : kind === "boats" ? 5 : 3.8 }));
    const lift = isS(k, "t1") ? 0 : isS(k, "t2") ? 1 : -1;
    const F = lift >= 0 ? fitTo([T[lift].V, T[lift].Cr, T[lift].Bp], box({ l:4.8, r:4.8, t:3.4, b:3.6 })) : Fs;
    const fin = atS(k, "comb"), sop = lift >= 0 ? 0 : (k === 0 || isS(k, "scene") || fin) ? 1 : .55;
    picture3(sp, R, F, sop);
    const two = atS(k, "two"), got1 = atS(k, "t1") && !isS(k, "t1") || (lift === 0 && false), got2 = atS(k, "t2") && !isS(k, "t2");
    const done1 = atS(k, "t1"), done2 = atS(k, "t2");
    /* the horizontal through the top (boats, across) */
    if(kind !== "walk"){
      const O = F.P(R.O), far = kind === "boats" ? R.d2 * 1.08 : R.d + bldW(R.H2) * .9, Hz = F.P([far, R.O[1]]);
      sp.push({ t:"ln", k:"hz", x1:O[0], y1:O[1], x2:Hz[0], y2:Hz[1], c:COL.hz, sw:1.8, dash:"7 6", o:lift >= 0 ? 0 : 1, z:1 });
      sp.push(eyeS("eye", O, 1, { o:lift >= 0 ? 0 : 1 }));
      if(isS(k, "scene") || k === 0) sp.push(alongLab("hzL", O, Hz, "horizontal", COL.muted, { at:.86, side:1 }));
    }
    T.forEach((t, i) => {
      const V = F.P(t.V), C = F.P(t.Cr), B = F.P(t.Bp), cen = cenOf(V, C, B), vis = lift < 0 || lift === i;
      const seg = { adj:[V, C], opp:[C, B], hyp:[V, B] };
      if(two){
        sp.push({ t:"poly", k:"f" + i, ax:V[0], ay:V[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:TCOL[i].f, o:vis ? (fin ? .55 : 1) : 0, z:0 });
        sp.push(raSp("ra" + i, C, V, B, vis ? 1 : 0));
      }
      ROLES.forEach(r => {
        const [p, q] = seg[r], shared = r === R.shared;
        let st;
        if(!two) st = r === "hyp" ? { c:COL.ink, sw:2.4 } : { c:COL.hz, sw:1.8, dash:"7 6" };
        else st = { c:shared ? COL.shr : TCOL[i].c, sw:shared ? 4.4 : 3 };
        sp.push({ t:"ln", k:"s" + i + r, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:st.c, sw:st.sw, dash:st.dash, o:vis ? 1 : 0, z:1 });
      });
      /* the angles: boats' angles of depression start at the top, then move in to the boats */
      const outside = kind === "boats" && !atS(k, "alt");
      if(outside){
        const O = F.P(R.O), Hz = F.P([R.d2 * 1.08, R.O[1]]);
        arcSp(sp, "a" + i, O, Hz, V, { r:u * (i ? 2.9 : 1.8), lab:t.as, c:COL.dep, o:vis ? 1 : 0 });
      } else arcSp(sp, "a" + i, V, C, B, { r:u * (kind === "across" && i ? 2.4 : 1.6), lab:t.as, c:two ? TCOL[i].c : (kind === "boats" || (kind === "across" && i === 0) ? COL.dep : COL.ang), o:vis ? 1 : 0 });
      /* each triangle's own labels, while it is lifted out (and, across the street, in the picture) */
      if(two && vis && !fin && (lift >= 0 || kind === "across")){
        const lab = triLab3(R, i, done1, done2, dp);
        Object.keys(lab).forEach(r => { if(r === R.shared) return; const [p, q] = seg[r]; sp.push(outLab("L" + i + r, p, q, cen, lab[r].h, { fs:u * 1.0, c:lab[r].c, pri:3 })); });
      }
    });
    /* the shared side's label */
    if(two && !fin){
      const i = lift === 1 ? 1 : 0, t = T[i], V = F.P(t.V), C = F.P(t.Cr), B = F.P(t.Bp), cen = cenOf(V, C, B);
      const [p, q] = R.shared === "opp" ? [C, B] : [V, C], s = sharedLab(R, done1, dp);
      const fs = u * 1.02;
      const lb = outLab("Lsh", p, q, cen, s, { fs, c:COL.shr, pri:3, alts:[outPos(p, q, cen, -u * 1.3, fs), outPos(p, q, cen, u * 1.9, fs), outPos(p, q, cen, -u * 2.4, fs)] });
      if(kind === "across" && lift < 0){ const below = lb.alts.shift(); lb.alts.unshift({ x:lb.x, y:lb.y, a:lb.a, rot:0 }); Object.assign(lb, below); }
      sp.push(lb);
    }
    /* the world's measurements: what is given, what is asked, and (from the two triangles on) the pieces that make it */
    if(lift < 0){
      const ansS = fx(R.ans, dp), A = fin ? `[a]≈ ${HIDE("v:ans", ansS)} m[/]` : "[e]?[/]", ac = fin ? COL.ans : COL.unk;
      const piece = (name, v, got) => got ? `[e]${name} ≈ ${v}[/]` : `[e]${name}[/]`;
      if(kind === "walk"){
        sp.push(dimN("wAB", F.P([0, 0]), F.P([R.AB, 0]), [0, 1], u * 2.4, A, ac));
        if(two && !fin) sp.push(dimN("wX", F.P([R.AB, 0]), F.P([R.D, 0]), [0, 1], u * 2.4, piece("x", HIDE("v:h2", fx(R.xB, 2)), done2), COL.unk));
        sp.push(dimN("wD", F.P([0, 0]), F.P([R.D, 0]), [0, 1], u * 3.9, `${vs(R.D)} m`, COL.ink));
      } else if(kind === "boats"){
        if(two && !fin){
          sp.push(dimN("wd1", F.P([0, 0]), F.P([R.d1, 0]), [0, 1], u * 1.3, piece("d" + SUB[1], HIDE("v:h1", fx(R.d1, 2)), done1), COL.unk));
          sp.push(dimN("wd2", F.P([0, 0]), F.P([R.d2, 0]), [0, 1], u * 2.7, piece("d" + SUB[2], HIDE("v:h2", fx(R.d2, 2)), done2), COL.unk));
        }
        sp.push(dimN("wG", F.P([R.d1, 0]), F.P([R.d2, 0]), [0, 1], two && !fin ? u * 4.1 : u * 1.4, A, ac));
        if(!two) sp.push(dimN("wH", F.P([0, 0]), F.P([0, R.H]), [-1, 0], u * 1.1, `${vs(R.H)} m`, COL.ink));
      } else {
        const x2 = R.d + bldW(R.H2);
        sp.push(dimN("wH2", F.P([x2, 0]), F.P([x2, R.H2]), [1, 0], u * .9, A, ac));
        if(!two || fin) sp.push(dimN("wH1", F.P([-bldW(R.H1), 0]), F.P([-bldW(R.H1), R.H1]), [-1, 0], u * .9, `${vs(R.H1)} m`, COL.ink));
      }
    }
    void got1; void got2;
    return sp;
  }
  /* the labels of triangle i (not the shared side) */
  function triLab3(R, i, done1, done2, dp){
    const k = R.kind, out = {};
    const pinkOr = (name, val, got) => got ? { h:`[e]${name} ≈ ${val}[/]`, c:COL.unk } : { h:`[e]${name}[/]`, c:COL.unk };
    if(k === "walk"){
      if(i === 0) out.adj = { h:`${vs(R.D)} m`, c:COL.ink };
      else out.adj = pinkOr("x", HIDE("v:h2", fx(R.xB, 2)), done2);
    } else if(k === "boats"){
      out.adj = pinkOr("d" + SUB[i + 1], HIDE(i ? "v:h2" : "v:h1", fx(i ? R.d2 : R.d1, 2)), i ? done2 : done1);
    } else {
      if(i === 0) out.opp = { h:`${vs(R.H1)} m`, c:COL.ink };
      else out.opp = pinkOr("h", HIDE("v:h2", fx(R.up, 2)), done2);
    }
    return out;
  }
  function sharedLab(R, done1, dp){
    const k = R.kind;
    if(k === "walk") return done1 ? `h ≈ ${HIDE("v:h1", fx(R.h, 2))}` : "h";
    if(k === "boats") return `${vs(R.H)} m`;
    return done1 ? `d ≈ ${HIDE("v:h1", fx(R.d, 2))}` : "d";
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
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    return declutter(q.tab === 1 ? sc1(k) : q.tab === 2 ? sc2(k) : sc3(k));
  }

  /* ---------------- blending: numbers glide, lists of points glide point by point ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "len"];
  function blend(A, B, e){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      ["pts", "rects"].forEach(p => { if(Array.isArray(a[p]) && Array.isArray(b[p])){ if(a[p].length === b[p].length) m[p] = b[p].map((v, i) => lerp(a[p][i], v, e)); else m[p] = e < .5 ? a[p] : b[p]; } });
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    return blend(sceneAt(k - 1), sceneAt(k), ease(S.pr));
  }

  /* ---------------- drawing ---------------- */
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
      case "pg": { const p = s.pts, pts = []; for(let i = 0; i + 1 < p.length; i += 2) pts.push(f1(p[i]) + "," + f1(p[i + 1]));
        return `<${s.open ? "polyline" : "polygon"} points="${pts.join(" ")}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""} opacity="${o.toFixed(3)}"/>`; }
      case "ci": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(.5, s.r))}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "rs": { const r = s.rects || []; let h = `<g fill="${s.fill}" opacity="${o.toFixed(3)}">`; for(let i = 0; i + 3 < r.length; i += 4) if(r[i + 2] > .6 && r[i + 3] > .6) h += `<rect x="${f1(r[i])}" y="${f1(r[i + 1])}" width="${f1(r[i + 2])}" height="${f1(r[i + 3])}"/>`; return h + `</g>`; }
      case "eye": { const e = s.s; return `<g opacity="${o.toFixed(3)}" transform="translate(${f1(s.x)} ${f1(s.y)})"><path d="M${f1(-e)} 0 Q0 ${f1(-e * .78)} ${f1(e)} 0 Q0 ${f1(e * .78)} ${f1(-e)} 0Z" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><circle r="${f1(e * .34)}" fill="#0f172a"/></g>`; }
      case "gl": return glyphSVG(s);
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
  /* the small pictures, in a box about 2 units wide, the anchor at (0, 0) */
  const GLYPH = {
    boat:`<path d="M-1.1 -.3 L1.1 -.3 L.8 .08 L-.8 .08 Z" fill="#b91c1c" stroke="#7f1d1d"/><path d="M0 -.3 V-1.45" stroke="#57534e"/><path d="M.05 -1.4 L.8 -.38 L.05 -.38 Z" fill="#fff" stroke="#94a3b8"/>`,
    ship:`<path d="M-1.2 -.34 L1.2 -.34 L.95 .1 L-.95 .1 Z" fill="#1e3a8a" stroke="#172554"/><path d="M-.7 -.34 V-.78 H.4 V-.34" fill="#e5e7eb" stroke="#64748b"/><path d="M.1 -.78 V-1.15 H.35 V-.78" fill="#ef4444" stroke="#991b1b"/>`,
    car:`<path d="M-1 -.18 V-.62 Q-1 -.72 -.85 -.72 H-.55 L-.32 -1.05 H.38 L.62 -.72 H.9 Q1 -.72 1 -.62 V-.18 Z" fill="#2563eb" stroke="#1e3a8a"/><circle cx="-.55" cy="-.18" r=".18" fill="#0f172a"/><circle cx=".55" cy="-.18" r=".18" fill="#0f172a"/>`,
    tent:`<path d="M-1 0 L0 -1.1 L1 0 Z" fill="#f97316" stroke="#9a3412"/><path d="M0 -1.1 L-.18 0 H.18 Z" fill="#7c2d12"/>`,
    kite:`<path d="M0 -.85 L.6 0 L0 1.15 L-.6 0 Z" fill="#f472b6" stroke="#be185d"/><path d="M-.6 0 H.6 M0 -.85 V1.15" stroke="#be185d"/><path d="M0 1.15 q.4 .45 0 .9 q-.4 .45 0 .9" fill="none" stroke="#be185d"/>`,
    drone:`<rect x="-.45" y="-.16" width=".9" height=".32" rx=".1" fill="#334155"/><path d="M-.4 -.1 L-.95 -.42 M.4 -.1 L.95 -.42" stroke="#334155"/><ellipse cx="-.95" cy="-.48" rx=".42" ry=".09" fill="#94a3b8"/><ellipse cx=".95" cy="-.48" rx=".42" ry=".09" fill="#94a3b8"/><circle cx="0" cy=".02" r=".07" fill="#ef4444"/>`,
    plane:`<path d="M-1.4 -.05 Q-1.3 -.2 -1 -.2 H.9 Q1.4 -.15 1.45 0 Q1.4 .12 .9 .14 H-1 Q-1.3 .14 -1.4 .05 Z" fill="#e2e8f0" stroke="#475569"/><path d="M-.2 0 L-.55 .7 H-.25 L.35 0 Z" fill="#94a3b8" stroke="#475569"/><path d="M-1.1 -.18 L-1.35 -.65 H-1.15 L-.8 -.2 Z" fill="#94a3b8" stroke="#475569"/>`
  };
  function glyphSVG(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    return `<g opacity="${o.toFixed(3)}" transform="translate(${f1(s.x)} ${f1(s.y)}) scale(${(s.s * (s.dir || 1)).toFixed(2)} ${s.s.toFixed(2)})" stroke-width="${(1.4 / s.s).toFixed(3)}" stroke-linejoin="round" stroke-linecap="round">${GLYPH[s.g] || ""}</g>`;
  }

  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  function calcCard(keys, res, title, play){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator, in degrees (DEG)"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${(play || keys).join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh, on) => out.push({ key, place:KIND_SIDE, html, hh, on:on !== false });
    const fz = (G.u * .92).toFixed(1);
    if(q.tab === 1){
      if(id === "guess"){
        const v = S.vote, c = (key, t) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`;
        top("vote", `<div class="ovRow"><span class="ovAsk">The angle of elevation is…</span>${c("A", "angle A")}${c("B", "angle B")}</div>`);
      }
      if(id === "drag" || id === "sum"){
        if(!S.live || S.live.tab !== 1) liveInit1();
        const L = S.live, h = R.dn.h, dy = L.y - h, upw = dy > 0, ang = atanD(Math.abs(dy) / Math.max(.1, L.x)), lvl = Math.abs(dy) <= .5;
        const big = lvl ? `<div class="lvBig">Level: no angle</div>` : `<div class="lvBig ${upw ? "cEl" : "cDep"}">angle of ${upw ? "elevation" : "depression"} ≈ ${Math.round(ang)}°</div>`;
        side("live1", `<div class="ovCard" style="font-size:${fz}px">${big}` +
          `<div class="lvRow"><span class="ovNote">drone ${upw ? "above" : "below"} ${R.P[2]} eyes</span><span class="num">${vs(Math.abs(dy))} m</span></div>` +
          `<div class="lvRow"><span class="ovNote">across from ${R.P[2] === "her" ? "her" : "him"}</span><span class="num">${vs(L.x)} m</span></div>` +
          (id === "sum" ? `<div class="ovNote" style="margin-top:.5em">tan of the angle = ${upw ? "above" : "below"} ÷ across = ${vs(Math.abs(dy))} ÷ ${vs(L.x)}</div>` : "") + `</div>`, G.u * 8);
      }
    }
    if(q.tab === 2){
      if(id === "pick"){
        const v = S.vote, ok = R.fn;
        const c = fn => { const st = v == null ? "" : fn === v ? (fn === ok ? " ok" : " no") : (fn === ok && v ? " ok" : ""); return `<button type="button" class="ovChip${st}" data-act="vote" data-v="${fn}"><b>${fn}</b>&nbsp;<span style="font-weight:750;opacity:.8">${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}</span></button>`; };
        top("pick", `<div class="ovRow">${c("sin")}${c("cos")}${c("tan")}${S.set.soh ? `<span class="ovNote">SOH · CAH · TOA</span>` : ""}</div>`);
      }
      if(id === "est"){
        estInit();
        const val = R.find === "side" ? `x ≈ ${vs(S.est != null ? S.est : 0)}${R.u ? " " + R.u : ""}` : `θ ≈ ${S.est != null ? Math.round(S.est) : "?"}°`;
        top("est", `<div class="ovRow"><span class="ovAsk">Our estimate:</span><b class="num" style="color:var(--unk);font-size:1.25em">${val}</b><span class="ovNote">Drag the pink ${R.find === "side" ? "bar" : "line"}, or press ↑ and ↓</span></div>`);
      }
      if(id === "calc") side("calc", calcCard(R.keys, HIDE("v:cres", R.cres)), G.u * 8);
      if(id === "inv") side("calc", calcCard(R.keys, HIDE("v:ans", R.cres)), G.u * 8);
      if(id === "dms") side("calc", calcCard([...R.keys, "dms"], HIDE("v:dms", R.dmsS), "Then °′″ shows degrees, minutes and seconds"), G.u * 8);
    }
    if(q.tab === 3){
      const i = id === "t1" ? 0 : id === "t2" ? 1 : id === "comb" ? 2 : -1;
      const held = R.kind === "walk" ? ["", "h", "x"] : ["", "d", "h"];
      if(i >= 0) side("calc", calcCard(R.keys[i], HIDE("v:c" + (i + 1), R.cres[i]), i === 0 || R.kind === "boats" ? null : `Straight after the line before, so Ans holds ${held[i]} (in degrees)`, R.chain[i]), G.u * 8);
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
      get CTX2(){ return CTX2; },
      get CTX2I(){ return CTX2I; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DOWNW(){ return DOWNW; },
      get DP(){ return DP; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GLYPH(){ return GLYPH; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LOOKW(){ return LOOKW; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAME(){ return NAME; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PEOPLE(){ return PEOPLE; },
      get QROLE(){ return QROLE; },
      get QW(){ return QW; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get RCOL(){ return RCOL; },
      get RLAB(){ return RLAB; },
      get ROLES(){ return ROLES; },
      get RW(){ return RW; },
      get S(){ return S; },
      get ST(){ return ST; },
      get SUB(){ return SUB; },
      get TAG(){ return TAG; },
      get TCOL(){ return TCOL; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get UNIT(){ return UNIT; },
      get UPW(){ return UPW; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get alongLab(){ return alongLab; },
      get angKeys(){ return angKeys; },
      get angS(){ return angS; },
      get angV(){ return angV; },
      get angWord(){ return angWord; },
      get ap4(){ return ap4; },
      get arcSp(){ return arcSp; },
      get asinD(){ return asinD; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get balconySp(){ return balconySp; },
      get bldW(){ return bldW; },
      get bldgSp(){ return bldgSp; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cenOf(){ return cenOf; },
      get checkAng2(){ return checkAng2; },
      get checkSide2(){ return checkSide2; },
      get ciM(){ return ciM; },
      get clamp(){ return clamp; },
      get cliffSp(){ return cliffSp; },
      get cosD(){ return cosD; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimN(){ return dimN; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get downObj(){ return downObj; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get estInit(){ return estInit; },
      get eyeS(){ return eyeS; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get flagSp(){ return flagSp; },
      get flagW(){ return flagW; },
      get flat(){ return flat; },
      get frame(){ return frame; },
      get fromAngle(){ return fromAngle; },
      get fromSides(){ return fromSides; },
      get fx(){ return fx; },
      get geo2(){ return geo2; },
      get glS(){ return glS; },
      get glyphSVG(){ return glyphSVG; },
      get groundSp(){ return groundSp; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lhBW(){ return lhBW; },
      get lighthouseSp(){ return lighthouseSp; },
      get liveInit1(){ return liveInit1; },
      get lnM(){ return lnM; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ3(){ return makeQ3; },
      get mid(){ return mid; },
      get nearestMin(){ return nearestMin; },
      get niceIn(){ return niceIn; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get oneTri(){ return oneTri; },
      get orientInv(){ return orientInv; },
      get otherRole(){ return otherRole; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get ownText(){ return ownText; },
      get personSp(){ return personSp; },
      get pgM(){ return pgM; },
      get pick(){ return pick; },
      get picture2(){ return picture2; },
      get picture3(){ return picture3; },
      get qSig(){ return qSig; },
      get r2(){ return r2; },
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
      get sc1down(){ return sc1down; },
      get sc1drag(){ return sc1drag; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sceneAt(){ return sceneAt; },
      get scenePts2(){ return scenePts2; },
      get scenePts3(){ return scenePts3; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get sharedLab(){ return sharedLab; },
      get shuffle(){ return shuffle; },
      get sideOfM(){ return sideOfM; },
      get sideWord(){ return sideWord; },
      get sinD(){ return sinD; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get sub2(){ return sub2; },
      get tanD(){ return tanD; },
      get tipOf(){ return tipOf; },
      get toDMS(){ return toDMS; },
      get towerSp(){ return towerSp; },
      get treeR(){ return treeR; },
      get treeSp(){ return treeSp; },
      get triLab3(){ return triLab3; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get upObj(){ return upObj; },
      get upRight(){ return upRight; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);
ENG.wwb = (function(HOOK){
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
     MATHS (DOM-free): the right-triangle engine (copied from Same Angle, Same Shape), bearings, the contexts and
     the questions. Conventions (claude/trigonometry-series-plan.md): degrees only; round at the end only; a true
     bearing is the angle clockwise from north, written with three digits (060°); a compass bearing starts from north
     or south, whichever is nearer, and turns towards east or west (N60°E, S50°E). The map is a plane: x east, y north.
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
  const KEYCAP = { shift:["SHIFT", "sh"], sin:["sin"], cos:["cos"], tan:["tan"], mul:["×"], div:["÷"], add:["+"], sub:["−"], eq:["=", "eq"], dot:["·", "d"], dms:["°′″"], po:["("], pc:[")"], ansk:["Ans"], sqrt:["√"], sq:["x²"] };
  function niceIn(lo, hi){ const w = hi - lo, f = w > 8 ? 1 : 10; return Math.round((lo + Math.random() * w) * f) / f; }
  const r2 = x => Math.round(x * 100) / 100;
  /* a length written to dp places: = when it is exact (a Pythagorean triple), ≈ when it has been rounded */
  const AB = (v, dp) => Math.abs(v * Math.pow(10, dp) - Math.round(v * Math.pow(10, dp))) < 1e-7 ? ["=", vs(v), ""] : ["≈", fx(v, dp), "about "];

  /* ---------------- bearings ---------------- */
  const n360 = b => ((b % 360) + 360) % 360;
  /* a true bearing written with three digits; dp = decimal places (for a value still on the calculator) */
  function tb(b, dp){
    let v = n360(b);
    if(dp){ const s = v.toFixed(dp); return (v < 10 ? "00" : v < 100 ? "0" : "") + s + "°"; }
    v = Math.round(v); if(v === 360) v = 0;
    return String(v).padStart(3, "0") + "°";
  }
  /* the compass form of a bearing: from north or south, whichever is nearer, towards east or west */
  function compOf(b){
    b = n360(b);
    const near = x => Math.abs(b - x) < 1e-9;
    if(near(0) || near(360)) return { f:"N", a:0, t:"", axis:true };
    if(near(90)) return { f:"E", a:0, t:"", axis:true };
    if(near(180)) return { f:"S", a:0, t:"", axis:true };
    if(near(270)) return { f:"W", a:0, t:"", axis:true };
    if(b < 90) return { f:"N", a:b, t:"E" };
    if(b < 180) return { f:"S", a:180 - b, t:"E" };
    if(b < 270) return { f:"S", a:b - 180, t:"W" };
    return { f:"N", a:360 - b, t:"W" };
  }
  const AXW = { N:"due north", E:"due east", S:"due south", W:"due west" };
  function compS(b, dp){
    const c = compOf(b);
    if(c.axis) return AXW[c.f];
    return `${c.f}${dp ? c.a.toFixed(dp) : Math.round(c.a)}°${c.t}`;
  }
  function fromComp(f, a, t){ if(f === "N") return t === "E" ? a : 360 - a; return t === "E" ? 180 - a : 180 + a; }
  const backB = b => n360(b + 180);
  const vecOf = (b, d) => [d * sinD(b), d * cosD(b)];
  const addV = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const bearTo = (p, q) => n360(Math.atan2(q[0] - p[0], q[1] - p[1]) / D2R);
  /* which quarter a bearing is in, and the rule that turns it into a compass bearing and back */
  const QUART = b => { b = n360(b); return b < 90 ? "NE" : b < 180 ? "SE" : b < 270 ? "SW" : "NW"; };
  function ruleT2C(b){
    const c = compOf(b), q = QUART(b), B = Math.round(n360(b));
    if(c.axis) return `${tb(b)} is ${AXW[c.f]}`;
    if(q === "NE") return `between north and east, the angle from north is the bearing: ${B}°`;
    if(q === "SE") return `between east and south, the angle from south is 180° − ${B}° = ${Math.round(c.a)}°`;
    if(q === "SW") return `between south and west, the angle from south is ${B}° − 180° = ${Math.round(c.a)}°`;
    return `between west and north, the angle from north is 360° − ${B}° = ${Math.round(c.a)}°`;
  }
  function eqT2C(b){
    const c = compOf(b), q = QUART(b), B = Math.round(n360(b)), A = Math.round(c.a);
    if(c.axis) return null;
    return q === "NE" ? `${B}°` : q === "SE" ? `180° − ${B}° = ${A}°` : q === "SW" ? `${B}° − 180° = ${A}°` : `360° − ${B}° = ${A}°`;
  }
  function eqC2T(b){
    const c = compOf(b), A = Math.round(c.a), B = Math.round(n360(b));
    if(c.axis) return null;
    return c.f === "N" && c.t === "E" ? `${tb(B)}` : c.f === "S" && c.t === "E" ? `180° − ${A}° = ${tb(B)}` : c.f === "S" ? `180° + ${A}° = ${tb(B)}` : `360° − ${A}° = ${tb(B)}`;
  }
  /* a whole-degree bearing that is not close to north, east, south or west */
  function offAxis(gap){ for(;;){ const b = rnd(1, 359), m = b % 90; if(m >= gap && m <= 90 - gap) return b; } }
  const PEOPLE = [["Mia", "she", "her"], ["Leo", "he", "his"], ["Aisha", "she", "her"], ["Tom", "he", "his"], ["Priya", "she", "her"], ["Jack", "he", "his"],
    ["Ruby", "she", "her"], ["Kai", "he", "his"], ["Ava", "she", "her"], ["Noah", "he", "his"], ["Zara", "she", "her"], ["Eli", "he", "his"]];

  /* ---------------- tab 1: one bearing, both ways (all made up) ---------------- */
  const CTX1 = [
    { at:"the lookout", A:"O", tgt:"a lighthouse", T:"L", nm:"lighthouse" },
    { at:"the jetty", A:"J", tgt:"a yacht", T:"Y", nm:"yacht" },
    { at:"the campsite", A:"C", tgt:"a fire tower", T:"F", nm:"fire tower" },
    { at:"the school", A:"S", tgt:"the swimming pool", T:"P", nm:"pool" },
    { at:"the summit", A:"S", tgt:"a waterfall", T:"W", nm:"waterfall" },
    { at:"the wharf", A:"W", tgt:"an island", T:"I", nm:"island" },
    { at:"the surf club", A:"C", tgt:"a buoy", T:"B", nm:"buoy" }
  ];
  function makeQ1(set){
    const dir = set.conv === "mix" ? pick(["t2c", "c2t"]) : set.conv;
    return { tab:1, dir, b:offAxis(6), c:rnd(0, CTX1.length - 1), P:pick(PEOPLE) };
  }
  /* ---------------- tab 2: back bearings ---------------- */
  const CTX2 = [
    { A:"the jetty", La:"J", B:"a buoy", Lb:"B", an:"jetty", bn:"buoy" },
    { A:"the campsite", La:"C", B:"a waterfall", Lb:"W", an:"campsite", bn:"waterfall" },
    { A:"the school", La:"S", B:"the library", Lb:"L", an:"school", bn:"library" },
    { A:"the lighthouse", La:"L", B:"a ship", Lb:"S", an:"lighthouse", bn:"ship" },
    { A:"the farmhouse", La:"F", B:"a windmill", Lb:"W", an:"farmhouse", bn:"windmill" },
    { A:"the airfield", La:"A", B:"a radio mast", Lb:"M", an:"airfield", bn:"mast" }
  ];
  function makeQ2(){ return { tab:2, b:offAxis(6), c:rnd(0, CTX2.length - 1) }; }

  /* ---------------- tabs 3 and 4: journeys ----------------
     parts: one leg; how far east (or west) and north (or south) of the start.
     legs: two legs at right angles (given as bearings, or as directions: east, north…); the distance and the bearing. */
  const CTXP = [
    { id:"walk", who:"a bushwalker", the:"the bushwalker", start:"the hut", S:"H", E:"P", verb:"walks", u:"km", d:[3, 15] },
    { id:"kayak", who:"a kayaker", the:"the kayaker", start:"the boat ramp", S:"R", E:"K", verb:"paddles", u:"km", d:[2, 9] },
    { id:"plane", who:"a light plane", the:"the plane", start:"the airfield", S:"A", E:"P", verb:"flies", u:"km", d:[40, 250] },
    { id:"orient", who:"an orienteering runner", the:"the runner", start:"the start flag", S:"F", E:"R", verb:"runs", u:"m", d:[200, 900] },
    { id:"drone", who:"a survey drone", the:"the drone", start:"its base", S:"B", E:"D", verb:"flies", u:"m", d:[150, 800] }
  ];
  const CTXB = [
    { id:"ferry", who:"A ferry", the:"the ferry", start:"the wharf", S:"W", mid:"a buoy", M:"B", end:"an island", endT:"the island", E:"I", verb:"travels", verb2:"travels", u:"km", d:[3, 20] },
    { id:"yacht", who:"A yacht", the:"the yacht", start:"the marina", S:"M", mid:"a marker buoy", M:"B", end:"a reef", endT:"the reef", E:"R", verb:"sails", verb2:"sails", u:"km", d:[2, 15] },
    { id:"hike", who:"A hiker", the:"the hiker", start:"the campsite", S:"C", mid:"a creek crossing", M:"X", end:"a lookout", endT:"the lookout", E:"L", verb:"walks", verb2:"walks", u:"km", d:[1.5, 8] },
    { id:"flight", who:"A plane", the:"the plane", start:"the airport", S:"A", mid:"a waypoint", M:"W", end:"a country town", endT:"the town", E:"T", verb:"flies", verb2:"flies", u:"km", d:[40, 300] },
    { id:"rescue", who:"A rescue boat", the:"the rescue boat", start:"the harbour", S:"H", mid:"a reef marker", M:"M", end:"a stranded kayak", endT:"the kayak", E:"K", verb:"heads out", verb2:"heads", u:"km", d:[2, 12] }
  ];
  const CTXD = [
    { id:"cycle", who:"Mia", the:"Mia", start:"home", S:"H", end:"the beach", endT:"the beach", E:"B", M:"C", verb:"rides", u:"km", d:[2, 12] },
    { id:"droneD", who:"A drone", the:"the drone", start:"the oval", S:"O", end:"a water tank", endT:"the tank", E:"T", M:"C", verb:"flies", u:"m", d:[100, 600] },
    { id:"van", who:"A delivery van", the:"the van", start:"the depot", S:"D", end:"a farm", endT:"the farm", E:"F", M:"C", verb:"drives", u:"km", d:[3, 25] },
    { id:"swim", who:"A lifesaver", the:"the lifesaver", start:"the flags", S:"F", end:"a swimmer", endT:"the swimmer", E:"S", M:"C", verb:"swims", u:"m", d:[40, 200] }
  ];
  const CTXOWN = { parts:{ id:"own", who:"someone", the:"they", start:"the start", S:"A", E:"B", verb:"travels", u:"km", own:true },
    legs:{ id:"own", who:"Someone", the:"they", start:"the start", S:"A", mid:"a point", M:"B", end:"the end", endT:"the end", E:"C", verb:"travels", verb2:"travels", u:"km", own:true } };
  const DIRW = { 0:"north", 90:"east", 180:"south", 270:"west" };
  const ctxOf = q => q.c === "own" ? CTXOWN[q.kind] : q.kind === "parts" ? CTXP[q.c] : q.words === "dir" ? CTXD[q.c] : CTXB[q.c];
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]];
  function makeQ34(tab, set){
    const kind = set.prob === "mix" ? (Math.random() < .5 ? "parts" : "legs") : set.prob;
    for(let t = 0; t < 400; t++){
      let q;
      if(kind === "parts"){
        const ci = rnd(0, CTXP.length - 1), c = CTXP[ci];
        q = { tab, kind, c:ci, d:niceIn(c.d[0], c.d[1]), b:offAxis(10) };
      } else {
        const words = set.legs === "mix" ? pick(["bear", "comp", "dir"]) : set.legs, cs = words === "dir" ? CTXD : CTXB;
        const ci = rnd(0, cs.length - 1), c = cs[ci];
        let d1, d2;
        if(Math.random() < .35){ const T = pick(TRIPLES), lo = c.d[0], hi = c.d[1], m = Math.max(1, Math.round((lo + Math.random() * (hi - lo)) / T[1])); [d1, d2] = Math.random() < .5 ? [T[0] * m, T[1] * m] : [T[1] * m, T[0] * m]; }
        else { d1 = niceIn(c.d[0], c.d[1]); d2 = niceIn(c.d[0], c.d[1]); }
        if(d1 > c.d[1] * 1.6 || d2 > c.d[1] * 1.6) continue;
        const b1 = words === "dir" ? pick([0, 90, 180, 270]) : offAxis(10), turn = pick([1, -1]);
        const fs = set.find === "mix" ? pick([["dist", "bear"], ["dist", "ret"], ["bear"], ["ret"], ["dist"]]) : [set.find];
        q = { tab, kind, words, c:ci, d1, d2, b1, turn, ask:fs };
      }
      if(okQ(q).ok) return q;
    }
    return DEFQ[tab]();
  }
  function makeQ(tab, set){ return tab === 1 ? makeQ1(set) : tab === 2 ? makeQ2(set) : makeQ34(tab, set); }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, dir:"t2c", b:130, c:0, P:["Ruby", "she", "her"] }),
    2:() => ({ tab:2, b:60, c:0 }),
    3:() => ({ tab:3, kind:"legs", words:"bear", c:0, d1:12, d2:5, b1:60, turn:1, ask:["dist", "ret"] }),
    4:() => ({ tab:4, kind:"parts", c:0, d:8, b:130 })
  };
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1){
      const c = q.c === "own" ? OWN1 : CTX1[q.c];
      Object.assign(R, { dir:q.dir, b:q.b, c, P:q.P || PEOPLE[0], comp:compOf(q.b), cs:compS(q.b), ts:tb(q.b), quart:QUART(q.b) });
      return R;
    }
    if(q.tab === 2){
      const c = q.c === "own" ? OWN2 : CTX2[q.c];
      Object.assign(R, { b:q.b, c, back:backB(q.b), ts:tb(q.b), bs:tb(backB(q.b)), cs:compS(q.b), cbs:compS(backB(q.b)) });
      R.A = [0, 0]; R.B = vecOf(q.b, 1);
      return R;
    }
    const c = ctxOf(q);
    Object.assign(R, { kind:q.kind, c, u:q.u || c.u, own:!!q.own });
    if(q.kind === "parts"){
      const co = compOf(q.b), d = q.d, al = co.a;
      Object.assign(R, { d, b:q.b, comp:co, al, ts:tb(q.b), cs:compS(q.b) });
      R.ew = co.t === "E" ? "east" : "west"; R.ns = co.f === "N" ? "north" : "south";
      R.east = d * sinD(al); R.north = d * cosD(al);
      R.S = [0, 0]; R.P = vecOf(q.b, d); R.F = [0, R.P[1]];
      R.tri = { V:R.S, Cr:R.F, Bp:R.P };
      R.kE = [...numKeys(d), "mul", "sin", ...numKeys(al), "eq"]; R.kN = [...numKeys(d), "mul", "cos", ...numKeys(al), "eq"];
      R.cE = calcShow(R.east); R.cN = calcShow(R.north);
      return R;
    }
    const d1 = q.d1, d2 = q.d2, b1 = q.b1, b2 = n360(b1 + 90 * q.turn);
    Object.assign(R, { words:q.words, d1, d2, b1, b2, turn:q.turn, ask:q.ask.slice() });
    R.S = [0, 0]; R.M = vecOf(b1, d1); R.E = addV(R.M, vecOf(b2, d2));
    R.dist = Math.hypot(d1, d2); R.beta = atanD(d2 / d1);
    R.bearRaw = b1 + q.turn * R.beta; R.bear = n360(R.bearRaw); R.ret = backB(R.bear);
    R.wrap = R.bearRaw >= 360 ? -360 : R.bearRaw < 0 ? 360 : 0;
    R.tri = { V:R.S, Cr:R.M, Bp:R.E };
    R.needAng = R.ask.includes("bear") || R.ask.includes("ret");
    R.kD = ["sqrt", ...numKeys(d1), "sq", "add", ...numKeys(d2), "sq", "eq"];
    R.kA = ["shift", "tan", ...numKeys(d2), "div", ...numKeys(d1), "eq"];
    R.kB = [...numKeys(b1), q.turn > 0 ? "add" : "sub", "ansk", "eq"];
    if(R.wrap) R.kB2 = ["ansk", R.wrap > 0 ? "add" : "sub", "3", "6", "0", "eq"];
    R.kR = ["ansk", R.bear < 180 ? "add" : "sub", "1", "8", "0", "eq"];
    R.cD = calcShow(R.dist); R.cA = calcShow(R.beta); R.cB = calcShow(R.bearRaw); R.cR = calcShow(R.ret);
    R.chainB = R.kA.concat(R.kB, R.kB2 || []); R.chainR = R.chainB.concat(R.kR);
    R.mid = q.words === "dir" ? "" : c.mid;
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    if(q.tab <= 2){ return q.b >= 0 && q.b < 360 ? { ok:true } : { ok:false, msg:"A bearing is from 000° to 359°." }; }
    if(q.kind === "parts"){
      if(!(q.d > 0)) return { ok:false, msg:"The distance must be more than 0." };
      if(!(q.b >= 0 && q.b < 360)) return { ok:false, msg:"A bearing is from 000° to 359°." };
      if(q.b % 90 === 0) return { ok:false, msg:"That leg runs straight north, east, south or west, so there is no triangle: try another bearing." };
      return { ok:true };
    }
    if(!(q.d1 > 0 && q.d2 > 0)) return { ok:false, msg:"Both distances must be more than 0." };
    const R = derive(q);
    if(!q.own){
      if(R.wrap) return { ok:false, msg:"wraps" };
      if(R.beta < 8 || R.beta > 82) return { ok:false, msg:"thin" };
      const m = n360(R.bear) % 90; if(m < 3 || m > 87) return { ok:false, msg:"axis" };
    }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.dir, q.b, q.c, q.kind, q.d, q.d1, q.d2, q.b1, q.turn, q.ask]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, conv:"mix", prob:"mix", legs:"mix", find:"mix", dp:1, pred:true, comp:true, grid:true, soh:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, drag:null, calc:false };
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
  function keysLine(keys, res, play){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${(play || keys).join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }

  const TB = s => `<span class="cTru">${s}</span>`, CB = s => `<span class="cCmp">${s}</span>`;

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const FW = { N:"north", E:"east", S:"south", W:"west" };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(R.kind === "parts") stepsP(add, R, set, q.tab);
    else stepsL(add, R, set, q.tab);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  const quarterWords = b => ({ NE:"between north and east (north-east)", SE:"between east and south (south-east)", SW:"between south and west (south-west)", NW:"between west and north (north-west)" })[QUART(b)];
  function steps1(add, R, set){
    const c = R.c, co = R.comp, A = Math.round(co.a), t2c = R.dir === "t2c";
    add("north", "North first", `Bearings start at north. Stand at ${c.at} (${c.A}) and face north, up the page: 000°.`,
      { dur:1100, w:[{ note:"every bearing starts at north" }] });
    if(t2c) add("turn", "Turn clockwise", `Turn clockwise until you face ${c.tgt}: ${R.ts}. A true bearing is the angle clockwise from north, always written with three digits.`,
      { dur:2200, w:[`true bearing = ${TB(R.ts)}`] });
    else {
      if(co.f === "S") add("face", "Face south", `The compass bearing ${R.cs} starts from south, so face south first (180° from north).`, { dur:1700 });
      add("comp", `Turn towards ${FW[co.t]}`, `Then turn ${A}° towards ${FW[co.t]}: that is ${R.cs}, the line to ${c.tgt}.`,
        { dur:1800, w:[`compass bearing = ${CB(R.cs)}`] });
    }
    if(set.pred) add("guess", "Predict first", t2c ? `Now the compass bearing: start from north or south, whichever is nearer, and turn towards east or west. Which is it? Choose one.`
      : `Now the true bearing: the angle clockwise from north. Which is it? Choose one.`, { live:true });
    if(t2c) add("other", "Nearer to north or south?", `${cap(c.tgt)} is nearer to ${FW[co.f]} than to ${co.f === "N" ? "south" : "north"}. From ${FW[co.f]}, turn ${A}° towards ${FW[co.t]}: ${R.cs}.`,
      { dur:1800, dyn:"other", w:[`${eqT2C(R.b)} → ${CB(R.cs)}`] });
    else add("other", "Clockwise from north", `From north, turn clockwise all the way to the same line: ${R.ts}.`,
      { dur:2200, dyn:"other", w:[`${eqC2T(R.b)}`] });
    add("work", "The quarter it is in", t2c ? `${cap(ruleT2C(R.b))}. The compass bearing uses the angle from north or south; the true bearing goes all the way from north.`
      : `${R.ts} is ${quarterWords(R.b)}. ${co.f === "N" && co.t === "E" ? "Between north and east the two angles are the same." : co.f === "S" && co.t === "E" ? `From north round to south is 180°; ${A}° short of south is 180° − ${A}°.` : co.f === "S" ? `From north round to south is 180°; ${A}° past south is 180° + ${A}°.` : `A full turn is 360°; ${A}° short of a full turn is 360° − ${A}°.`}`,
      { dur:900 });
    add("ans", "The answer", t2c ? `The compass bearing of ${c.tgt} from ${c.at} is ${HIDE("v:ans", R.cs)}. Check: ${R.ts} is ${quarterWords(R.b)}, and so is ${R.cs}.`
      : `The true bearing of ${c.tgt} from ${c.at} is ${HIDE("v:ans", R.ts)}. Check: ${R.cs} is ${quarterWords(R.b)}, and so is ${R.ts}.`,
      { dur:900, w:[t2c ? `${TB(R.ts)} = ${CB(HIDE("v:ans", R.cs))}` : `${CB(R.cs)} = ${TB(HIDE("v:ans", R.ts))}`] });
    add("drag", "Your turn", "Drag the pointer anywhere (or press ↑ and ↓; Shift for 10°). The true bearing and the compass bearing change together.",
      { live:true, dur:900, w:[{ live:1 }] });
    add("rose", "The four quarters", "In each quarter the compass angle and the true bearing are linked by 0°, 180° or 360°. Due north, east, south and west are 000°, 090°, 180° and 270°.",
      { dur:900, w:[`${CB("N <i>a</i> E")} = <i>a</i>, &nbsp;${CB("S <i>a</i> E")} = 180° − <i>a</i>`, `${CB("S <i>a</i> W")} = 180° + <i>a</i>, &nbsp;${CB("N <i>a</i> W")} = 360° − <i>a</i>`] });
  }
  function steps2(add, R, set){
    const c = R.c, b = R.b, La = c.La, Lb = c.Lb, low = b < 180;
    add("from", `Stand at ${La}`, `"The bearing of ${c.B} from ${c.A}" means: stand at ${La}, face north and turn clockwise until you face ${Lb}: ${R.ts}.`,
      { dur:2200, w:[`bearing of ${Lb} from ${La} = ${TB(R.ts)}`] });
    add("standB", `Stand at ${Lb}`, `Now stand at ${Lb} and look back at ${La}. Draw a north line at ${Lb} too: north is the same direction everywhere on the map, so the two north lines are parallel.`,
      { dur:1200 });
    if(set.pred) add("guess", "Predict first", `What is the bearing of ${c.A} from ${c.B}? Choose one.`, { live:true });
    if(low) add("par", "Alternate angles", `Extend the north line at ${Lb} down to south. The line ${La}${Lb} crosses the two parallel lines in a Z, so at ${Lb} the angle from south round to ${La} equals the angle at ${La} from north to ${Lb}: ${b}° (alternate angles).`,
      { dur:1800, dyn:"par", w:[`at ${Lb}: ${b}° from south <span class="wt">(alternate angles)</span>`] });
    else add("par", "Alternate angles", `Extend the north line at ${La} down to south: from south, ${La}${Lb} is ${b}° − 180° = ${b - 180}° round. The south line at ${La} and the north line at ${Lb} are parallel, so at ${Lb} the angle from north round to ${La} is also ${b - 180}° (alternate angles).`,
      { dur:1800, dyn:"par", w:[`at ${Lb}: ${b - 180}° from north <span class="wt">(alternate angles)</span>`] });
    add("add", low ? "Add 180°" : "Take away 180°", low ? `From north at ${Lb}, turn clockwise: 180° to face south, then ${b}° more: 180° + ${b}° = ${R.bs}.`
      : `So from north at ${Lb} the bearing of ${La} is ${b}° − 180° = ${R.bs}.`,
      { dur:low ? 2200 : 1000, w:[`bearing of ${La} from ${Lb} = ${b}° ${low ? "+" : "−"} 180° = ${TB(R.bs)}`] });
    if(set.comp) add("compass", "Compass bearings", `In compass bearings only the letters change: ${R.cs} from ${La} becomes ${R.cbs} from ${Lb}. North swaps with south, east with west, and the angle stays.`,
      { dur:900, w:[`${CB(R.cs)} → ${CB(R.cbs)}`] });
    add("ans", "The answer", `The bearing of ${c.A} from ${c.B} is ${HIDE("v:ans", R.bs)}. A back bearing is always 180° different: add 180° to a bearing less than 180°, take 180° away from a bearing more than 180°.`,
      { dur:900, w:[`back bearing = ${TB(HIDE("v:ans", R.bs))}`] });
    add("drag", "Your turn", `Drag ${Lb} around ${La} (or press ↑ and ↓; Shift for 10°). The bearing there and the bearing back always differ by 180°.`,
      { live:true, dur:900, w:[{ live:2 }] });
  }
  /* the question, a clause at a time */
  function clauses(R){
    const c = R.c, u = R.u;
    if(R.kind === "parts"){
      if(c.own) return [`Start at ${c.S}`, ` and travel ${vs(R.d)} ${u} on a bearing of ${R.ts} to ${c.E}.`, ` How far ${R.ew} and how far ${R.ns} of ${c.S} is ${c.E}?`];
      return [`${cap(c.who)} leaves ${c.start} (${c.S})`, ` and ${c.verb} ${vs(R.d)} ${u} on a bearing of ${R.ts}.`, ` How far ${R.ew} and how far ${R.ns} of ${c.start} is ${c.the}?`];
    }
    const a = R.ask, dist = a.includes("dist"), bear = a.includes("bear"), ret = a.includes("ret");
    const endT = c.own ? c.E : c.endT, st = c.own ? c.S : c.start;
    const ask = dist && bear ? ` How far is ${endT} from ${st}, and what is its bearing from ${st}?`
      : dist && ret ? ` How far is ${endT} from ${st}, and on what bearing must ${c.own ? "you" : c.the} travel to go straight back to ${st}?`
      : dist ? ` How far is ${endT} from ${st}?` : bear ? ` What is the bearing of ${endT} from ${st}?` : ` On what bearing must ${c.own ? "you" : c.the} travel to go straight back to ${st}?`;
    if(R.words === "dir") return [`${c.who} leaves ${c.start} (${c.S})`, ` and ${c.verb} ${vs(R.d1)} ${u} ${DIRW[R.b1]}`, `, then ${vs(R.d2)} ${u} ${DIRW[R.b2]} to ${c.end} (${c.E}).`, ask];
    const B1 = legB(R, R.b1), B2 = legB(R, R.b2);
    if(c.own) return [`Start at ${c.S}`, `, travel ${vs(R.d1)} ${u} on a bearing of ${B1} to ${c.M}`, `, then ${vs(R.d2)} ${u} on a bearing of ${B2} to ${c.E}.`, ask];
    return [`${c.who} leaves ${c.start} (${c.S})`, ` and ${c.verb} ${vs(R.d1)} ${u} on a bearing of ${B1} to ${c.mid} (${c.M}).`, ` It then ${c.verb2} ${vs(R.d2)} ${u} on a bearing of ${B2} to ${c.end} (${c.E}).`, ask];
  }
  const qtxt = s => s.replace(/^[ ,]+/, "").replace(/[.?]$/, "");
  /* a leg's bearing as the question gives it: true (060°) or compass (N60°E) */
  const legB = (R, b) => R.words === "comp" ? compS(b) : tb(b);
  const legBH = (R, b) => R.words === "comp" ? CB(compS(b)) : TB(tb(b));
  /* how to draw a leg from its north line */
  function turnWords(R, b, P){
    if(R.words !== "comp") return `from north at ${P}, turn clockwise ${tb(b)}`;
    const co = compOf(b);
    return `from ${FW[co.f]} at ${P}, turn ${Math.round(co.a)}° towards ${FW[co.t]}`;
  }
  /* compass bearings first written as true bearings, for the right angle and the bearing */
  function asTrue(R){
    if(R.words !== "comp") return "";
    return `As true bearings, ${compS(R.b1)} is ${eqC2T(R.b1)} and ${compS(R.b2)} is ${eqC2T(R.b2)}. `;
  }
  function angleTip(R){
    const co = R.comp, A = Math.round(R.al), B = Math.round(R.b);
    const eq = QUART(R.b) === "NE" ? `it is the bearing itself, ${A}°` : QUART(R.b) === "SE" ? `180° − ${B}° = ${A}°` : QUART(R.b) === "SW" ? `${B}° − 180° = ${A}°` : `360° − ${B}° = ${A}°`;
    return `The angle inside the triangle is measured from ${FW[co.f]}, along the north–south line: ${eq}. (It is the angle in the compass bearing ${R.cs}.)`;
  }
  function stepsP(add, R, set, tab){
    const c = R.c, u = R.u, d = vs(R.d), A = Math.round(R.al), Sx = c.S, Ex = c.E, cl = clauses(R), dp = DP();
    if(tab === 3){
      add("start", "Start", `"${qtxt(cl[0])}": mark ${Sx} and draw a north line there.`, { dur:900, w:[`${Sx}: the start, with a north line`] });
      add("leg", "The leg", `"${qtxt(cl[1])}": from north at ${Sx}, turn clockwise ${R.ts} and draw ${d} ${u} in that direction. Mark the end ${Ex}.`,
        { dur:2000, w:[`${Sx}${Ex} = ${d} ${u} on ${TB(R.ts)}`] });
      add("ask", "What is asked", `"${qtxt(cl[2])}": draw the north–south line through ${Sx}, and a line from ${Ex} that meets it at a right angle. The ${R.ns} part runs along the north–south line; the ${R.ew} part runs across.`,
        { dur:1500, w:[`${R.ew} part = ?, &nbsp;${R.ns} part = ?`] });
    } else add("sketch", "Sketch it first", `Sketch it first: ${Sx} with its north line, the ${d} ${u} leg on ${R.ts}, the north–south line through ${Sx}, and the right angle where the line from ${Ex} meets it.`,
      { dur:1800, w:[`${Sx}${Ex} = ${d} ${u} on ${TB(R.ts)}`] });
    if(set.pred && tab === 3) add("guess", "Predict first", `What is the angle at ${Sx} inside the triangle? Choose one.`, { live:true });
    if(set.pred && tab === 4) add("guess", "Predict first", `Which is longer: the ${R.ew} part or the ${R.ns} part? Choose one.`, { live:true });
    add("angle", "The angle in the triangle", angleTip(R), { dur:1500, dyn:"angP", w:[`angle at ${Sx} = ${A}° <span class="wt">from ${FW[R.comp.f]}</span>`] });
    if(tab === 3){
      add("tri", "The right triangle", `The right triangle: the leg (${d} ${u}) is the hypotenuse, the angle at ${Sx} is ${A}°, the ${R.ew} part is opposite it and the ${R.ns} part is adjacent. Solve it (tab 4) finds them with sin and cos.`,
        { dur:1200, w:[{ note:`hypotenuse ${d} ${u}, angle ${A}°: ${R.ew} = opposite, ${R.ns} = adjacent` }] });
      return;
    }
    add("tri", "The right triangle", `Shade the right triangle: the leg ${Sx}${Ex}, the north–south line through ${Sx} and the line across from ${Ex}. The right angle is where those two meet.`, { dur:1100 });
    add("name", "Name the sides from the angle", `From the ${A}° angle: the leg (${d} ${u}) is the hypotenuse, the ${R.ew} part is opposite and the ${R.ns} part is adjacent.`,
      { dur:1100, w:[`${d} ${u} = ${RW("hyp")}, &nbsp;${R.ew} = ${RW("opp")}, &nbsp;${R.ns} = ${RW("adj")}`] });
    const sohN = set.soh ? " (SOH)" : "", cahN = set.soh ? " (CAH)" : "";
    add("east", `How far ${R.ew}`, `Opposite ÷ hypotenuse is sin${sohN}: ${R.ew} = ${d} × sin ${A}°. Press ${keysText(R.kE)} to get ${AB(R.east, dp)[2]}${HIDE("v:e", AB(R.east, dp)[1])} ${u}.`,
      { live:true, keys:R.kE, dur:1100, w:[`sin ${A}° = ${FR(R.ew, d)}`, `${R.ew} = ${d} × sin ${A}° ${AB(R.east, dp)[0]} ${NUM(HIDE("v:e", AB(R.east, dp)[1]))}<span class="un">${u}</span>`, { keys:R.kE, res:HIDE("v:cE", R.cE) }] });
    add("north", `How far ${R.ns}`, `Adjacent ÷ hypotenuse is cos${cahN}: ${R.ns} = ${d} × cos ${A}°. Press ${keysText(R.kN)} to get ${AB(R.north, dp)[2]}${HIDE("v:n", AB(R.north, dp)[1])} ${u}.`,
      { live:true, keys:R.kN, dur:1100, w:[`cos ${A}° = ${FR(R.ns, d)}`, `${R.ns} = ${d} × cos ${A}° ${AB(R.north, dp)[0]} ${NUM(HIDE("v:n", AB(R.north, dp)[1]))}<span class="un">${u}</span>`, { keys:R.kN, res:HIDE("v:cN", R.cN) }] });
    const longer = R.east > R.north ? R.ew : R.ns;
    add("ans", "The answer", `${c.own ? cap(Ex) : cap(c.the)} is about ${HIDE("v:e", fx(R.east, dp))} ${u} ${R.ew} and ${HIDE("v:n", fx(R.north, dp))} ${u} ${R.ns} of ${c.own ? Sx : c.start}. Check: the angle from ${FW[R.comp.f]} is ${A > 45 ? "more" : "less"} than 45°, so the ${longer} part is the longer one.`,
      { dur:1300, dyn:"ansP", w:[`${R.ew} ${AB(R.east, dp)[0]} ${NUM(HIDE("v:e", AB(R.east, dp)[1]))}<span class="un">${u}</span>, &nbsp;${R.ns} ${AB(R.north, dp)[0]} ${NUM(HIDE("v:n", AB(R.north, dp)[1]))}<span class="un">${u}</span>`] });
  }
  /* the angle at the turn: the bearing back along the first leg and the new bearing are 90° apart */
  function rightEq(R){
    const bk = Math.round(backB(R.b1)), b2 = Math.round(R.b2), hi = Math.max(bk, b2), lo = Math.min(bk, b2);
    return hi - lo === 90 ? `${hi}° − ${lo}° = 90°` : `360° − (${hi}° − ${lo}°) = 90°`;
  }
  function stepsL(add, R, set, tab){
    const c = R.c, u = R.u, Sx = c.S, Mx = c.M, Ex = c.E, cl = clauses(R), dp = DP(), d1 = vs(R.d1), d2 = vs(R.d2), dir = R.words === "dir";
    if(tab === 3){
      add("start", "Start", `"${qtxt(cl[0])}": mark ${Sx} and draw a north line there.`, { dur:900, w:[`${Sx}: the start, with a north line`] });
      add("leg1", "The first leg", dir ? `"${qtxt(cl[1])}": draw ${d1} ${u} due ${DIRW[R.b1]}. Mark the corner ${Mx}.`
        : `"${qtxt(cl[1])}": ${turnWords(R, R.b1, Sx)} and draw ${d1} ${u}. Mark ${Mx}.`,
        { dur:2000, w:[`${Sx}${Mx} = ${d1} ${u} ${dir ? DIRW[R.b1] : "on " + legBH(R, R.b1)}`] });
      add("leg2", "The second leg", dir ? `"${qtxt(cl[2])}": turn to face ${DIRW[R.b2]} and draw ${d2} ${u}. Mark ${Ex}.`
        : `"${qtxt(cl[2])}": draw a new north line at ${Mx}, ${turnWords(R, R.b2, Mx).replace(/^from/, "then from")} and draw ${d2} ${u}. Mark ${Ex}.`,
        { dur:2000, w:[`${Mx}${Ex} = ${d2} ${u} ${dir ? DIRW[R.b2] : "on " + legBH(R, R.b2)}`] });
      add("ask", "What is asked", `"${qtxt(cl[3])}": join ${Ex} back to ${Sx}.${R.needAng ? ` The bearing is measured at ${R.ask.includes("bear") ? Sx : Ex}, from its north line.` : ""}`,
        { dur:1400, w:[R.ask.map(a => a === "dist" ? `${Sx}${Ex} = ?` : a === "bear" ? `bearing of ${Ex} from ${Sx} = ?` : `bearing of ${Sx} from ${Ex} = ?`).join(", &nbsp;")] });
    } else add("sketch", "Sketch it first", `Sketch it first: ${Sx} with its north line, the ${d1} ${u} leg ${dir ? DIRW[R.b1] : "on " + legB(R, R.b1)}, a north line at ${Mx}, the ${d2} ${u} leg ${dir ? DIRW[R.b2] : "on " + legB(R, R.b2)}, and the line from ${Ex} back to ${Sx}.`,
      { dur:2000, w:[`${Sx}${Mx} = ${d1} ${u}, &nbsp;${Mx}${Ex} = ${d2} ${u}`] });
    if(set.pred && tab === 3) add("guess", "Predict first", `What is the angle at ${Mx}, between the two legs? Choose one.`, { live:true });
    add("right", "The right angle", dir ? `${cap(DIRW[R.b1])} and ${DIRW[R.b2]} are at right angles, so the angle at ${Mx} is 90° and ${Sx}${Mx}${Ex} is a right triangle.`
      : `${asTrue(R)}At ${Mx}, the bearing back to ${Sx} is ${tb(R.b1)} + 180° = ${tb(backB(R.b1))}${backB(R.b1) < R.b1 ? " (360° taken off)" : ""}, and the new leg is on ${tb(R.b2)}: ${rightEq(R)}. A right angle, so ${Sx}${Mx}${Ex} is a right triangle.`,
      { dur:1500, dyn:"right", w:[dir ? `angle at ${Mx} = 90°` : `angle at ${Mx}: ${rightEq(R)}`] });
    if(tab === 3){
      add("tri", "The right triangle", `The right triangle ${Sx}${Mx}${Ex}: we know both legs, ${d1} and ${d2} ${u}. Pythagoras gives ${Sx}${Ex}; tan gives the angle at ${Sx}, and the angle at ${Sx} turns into the bearing. Solve it (tab 4) does that.`,
        { dur:1200, w:[{ note:`two legs known: Pythagoras for ${Sx}${Ex}, tan for the angle at ${Sx}` }] });
      return;
    }
    if(set.pred && R.needAng) add("guess", "Predict first", `Roughly what is the bearing of ${Ex} from ${Sx}? Choose one.`, { live:true });
    add("tri", "The right triangle", `Shade the right triangle ${Sx}${Mx}${Ex}. ${Sx}${Ex} is the hypotenuse; from the angle θ at ${Sx}, ${Mx}${Ex} (${d2} ${u}) is opposite and ${Sx}${Mx} (${d1} ${u}) is adjacent.`,
      { dur:1200, w:[`${Sx}${Ex} = ${RW("hyp")}, &nbsp;${Mx}${Ex} = ${RW("opp")}, &nbsp;${Sx}${Mx} = ${RW("adj")}`] });
    if(R.ask.includes("dist")) add("dist", "Pythagoras", `${Sx}${Ex} is the hypotenuse: ${Sx}${Ex}² = ${d1}² + ${d2}², so ${Sx}${Ex} = √(${d1}² + ${d2}²). Press ${keysText(R.kD)} to get ${AB(R.dist, dp)[2]}${HIDE("v:dist", AB(R.dist, dp)[1])} ${u}.`,
      { live:true, keys:R.kD, dur:1100, w:[`${Sx}${Ex}² = ${d1}² + ${d2}²`, `${Sx}${Ex} ${AB(R.dist, dp)[0]} ${NUM(HIDE("v:dist", AB(R.dist, dp)[1]))}<span class="un">${u}</span>`, { keys:R.kD, res:HIDE("v:cD", R.cD) }] });
    if(R.needAng){
      add("ang", "The angle at " + Sx, `From the angle at ${Sx}: ${d2} ${u} is opposite and ${d1} ${u} is adjacent, so tan θ = ${d2} ÷ ${d1}${set.soh ? " (TOA)" : ""} and θ = tan⁻¹(${d2} ÷ ${d1}). Press ${keysText(R.kA)} to get θ ≈ ${HIDE("v:a", fx(R.beta, 2))}°.`,
        { live:true, keys:R.kA, dur:1100, w:[`tan ${TH} = ${FR(d2, d1)}`, `${TH} ≈ ${NUM(HIDE("v:a", fx(R.beta, 2)) + "°")}`, { keys:R.kA, res:HIDE("v:cA", R.cA) }] });
      const sg = R.turn > 0 ? "+" : "−", wrapT = R.wrap ? ` That is past a full turn, so ${R.wrap > 0 ? "add" : "take away"} 360°.` : "";
      add("bear", "Into a bearing", `Back on the map${R.words === "comp" ? `, with the first leg as a true bearing (${compS(R.b1)} is ${tb(R.b1)})` : ""}: ${Ex} is ${R.turn > 0 ? "clockwise" : "anticlockwise"} from the first leg, so its bearing from ${Sx} is ${tb(R.b1)} ${sg} θ ≈ ${fx(R.bearRaw, 2)}°.${wrapT} Keep θ in the calculator (Ans), then round: ${HIDE("v:bear", tb(R.bear))}.`,
        { live:true, keys:R.kB, dur:1800, w:[`bearing of ${Ex} from ${Sx} = ${tb(R.b1)} ${sg} ${TH} ≈ ${TB(HIDE("v:bear", tb(R.bear)))}`, { keys:R.kB.concat(R.kB2 || []), res:HIDE("v:cB", calcShow(R.bear)), chain:R.chainB }] });
      if(R.ask.includes("ret")) add("ret", "Turn around", `To go straight back, turn around: ${fx(R.bear, 2)}° ${R.bear < 180 ? "+" : "−"} 180° ≈ ${fx(R.ret, 2)}°, which is ${HIDE("v:ret", tb(R.ret))}.`,
        { live:true, keys:R.kR, dur:1800, w:[`bearing of ${Sx} from ${Ex} ≈ ${TB(HIDE("v:ret", tb(R.ret)))}`, { keys:R.kR, res:HIDE("v:cR", R.cR), chain:R.chainR }] });
    }
    const parts = [];
    if(R.ask.includes("dist")) parts.push(`${c.own ? Ex : cap(c.endT)} is ${AB(R.dist, dp)[2]}${HIDE("v:dist", AB(R.dist, dp)[1])} ${u} from ${c.own ? Sx : c.start}`);
    const withC = set.comp || R.words === "comp";
    if(R.ask.includes("bear")) parts.push(`its bearing from ${c.own ? Sx : c.start} is ${HIDE("v:bear", tb(R.bear))}${withC ? ` (${HIDE("v:bearC", compS(R.bear))})` : ""}`);
    if(R.ask.includes("ret")) parts.push(`the bearing back is ${HIDE("v:ret", tb(R.ret))}${withC ? ` (${HIDE("v:retC", compS(R.ret))})` : ""}`);
    add("ans", "The answer", `${cap(parts.join(", and "))}. Check: ${R.ask.includes("dist") ? `the hypotenuse is longer than both legs; ` : ""}${R.needAng ? `the angle at ${Sx} is ${R.d2 < R.d1 ? "less" : "more"} than 45° because the ${R.d2 < R.d1 ? "opposite" : "adjacent"} leg is the shorter one.` : "the distance is less than the two legs added."}`,
      { dur:1300, dyn:"ansL", w:R.ask.map(a => a === "dist" ? `${Sx}${Ex} ${AB(R.dist, dp)[0]} ${NUM(HIDE("v:dist", AB(R.dist, dp)[1]))}<span class="un">${u}</span>` : a === "bear" ? `bearing of ${Ex} from ${Sx} ≈ ${TB(HIDE("v:bear", tb(R.bear)))}` : `bearing back ≈ ${TB(HIDE("v:ret", tb(R.ret)))}`) });
  }
  /* the choices offered when predicting, and the reactions */
  function predOpts(){
    const q = S.q, R = S.R;
    if(q.tab === 1){
      const b = R.b, co = R.comp, A = Math.round(co.a), B = Math.round(b);
      if(R.dir === "t2c"){
        const opp = { E:"W", W:"E" }, fo = { N:"S", S:"N" };
        const o = [R.cs, `N${B}°${co.t}`, `${fo[co.f]}${A}°${co.t}`, `${co.f}${A}°${opp[co.t]}`, `${co.t}${90 - A}°${co.f}`];
        return uniqOpts(o, 4, R.cs);
      }
      const o = [R.ts, tb(A), tb(180 + A), tb(360 - A), tb(180 - A), tb(90 + A)];
      return uniqOpts(o, 4, R.ts);
    }
    if(q.tab === 2){ const b = R.b, o = [R.bs, tb(b), tb(360 - b), tb(Math.abs(180 - b)), tb(b + 90)]; return uniqOpts(o, 4, R.bs); }
    if(R.kind === "parts"){
      if(q.tab === 3){ const A = Math.round(R.al), B = Math.round(R.b); return uniqOpts([`${A}°`, `${B}°`, `${90 - A}°`, `${180 - A}°`, `${360 - B}°`], 4, `${A}°`); }
      return [{ v:R.ew, h:`the ${R.ew} part`, ok:R.east > R.north }, { v:R.ns, h:`the ${R.ns} part`, ok:R.north >= R.east }];
    }
    if(q.tab === 3) return uniqOpts(["90°", `${Math.round(R.b1)}°`, `${Math.round(R.b2)}°`, "180°", "45°", "60°", "120°"], 4, "90°");
    const r10 = x => tb(Math.round(n360(x) / 10) * 10);
    return uniqOpts([r10(R.bear), r10(R.b1 - R.turn * R.beta), r10(R.b2), r10(backB(R.bear)), r10(R.b1 + R.turn * (90 - R.beta))], 4, r10(R.bear), "about ");
  }
  function uniqOpts(list, n, right, pre){
    const seen = new Set(), out = [];
    list.forEach(v => { if(out.length < n && !seen.has(v)){ seen.add(v); out.push(v); } });
    let seed = 0; for(const ch of qSig(S.q)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    for(let i = out.length - 1; i > 0; i--){ seed = (seed * 1103515245 + 12345) >>> 0; const j = seed % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    return out.map(v => ({ v, h:(pre || "") + v, ok:v === right }));
  }
  function tipOf(s){
    const v = S.vote;
    if(!S.set.pred || v == null || !s.dyn || IDX.guess == null || ST.indexOf(s) < IDX.guess) return s.tip;
    const o = predOpts().find(x => x.v === v), right = o && o.ok;
    const say = right ? ` We chose ${o.h}: right.` : o ? ` We chose ${o.h}${wrongWhy(o.v)}.` : "";
    return s.tip + say;
  }
  function wrongWhy(v){
    const q = S.q, R = S.R;
    if(q.tab === 1 && R.dir === "t2c"){ if(/^N\d+/.test(v) && Math.round(R.b) > 90 && v.startsWith("N" + Math.round(R.b))) return ", but a compass angle is never more than 90°"; if(/^[EW]/.test(v)) return ", but a compass bearing starts from north or south"; return ", but that points into another quarter"; }
    if(q.tab === 1) return v === tb(Math.round(R.comp.a)) ? ", but that is only the compass angle, not from north" : ", but that points into another quarter";
    if(q.tab === 2) return v === R.ts ? ", but that is the bearing the other way" : ", but a back bearing is always 180° different";
    if(R && R.kind === "parts" && q.tab === 3) return v === `${Math.round(R.b)}°` ? ", but that is the bearing, measured from north" : ", but the angle in the triangle is measured from the north–south line";
    if(R && R.kind === "parts") return ", but compare the angle with 45°";
    if(q.tab === 3) return ", but the bearings differ by 90°";
    return ", but check which way the second leg turns";
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M12 12l5 4" stroke-width="2.4"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V9M5 9l-2 3M5 9l2 3"/><path d="M19 15V4M19 4l-2 3M19 4l2 3"/><path d="M5 18 19 8"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l7-9 7 5"/><path d="M4 19V6M11 10V3"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h12V7z"/><path d="M13 20v-3h3"/></svg>`
  };
  const TAG = { 1:"True and compass", 2:"Back bearings", 3:"Draw it from the words", 4:"Solve it" };
  const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  function cardParts(){
    const q = S.q, R = S.R, dp = DP();
    if(q.tab === 1){ const c = R.c;
      const slot = q.own ? (R.dir === "t2c" ? `From A, B is on a bearing of ${R.ts}. What is its compass bearing?` : `From A, B is on a compass bearing of ${R.cs}. What is its true bearing?`)
        : R.dir === "t2c" ? `From ${c.at}, ${R.P[0]} sees ${c.tgt} on a bearing of ${R.ts}. What is its compass bearing?` : `From ${c.at}, ${c.tgt} is on a compass bearing of ${R.cs}. What is its true bearing?`;
      return { t:"True and compass", s:R.dir === "t2c" ? "True bearing to compass bearing" : "Compass bearing to true bearing", slot,
        word:true, note:"Which way do you turn, and where do you start?" }; }
    if(q.tab === 2){ const c = R.c;
      return { t:"Turn around", s:"The back bearing", slot:q.own ? `From A, B is on a bearing of ${R.ts}. What is the bearing of A from B?` : `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a bearing of ${R.ts}. What is the bearing of ${c.A} from ${c.B}?`, word:true,
        note:"Where do you stand, and which way is north there?" }; }
    const cl = clauses(R);
    return { t:q.tab === 3 ? "Draw it from the words" : "Solve it", s:R.kind === "parts" ? "One leg: how far each way" : "Two legs at right angles", slot:cl.join(""), word:true,
      note:q.tab === 3 ? "Sketch it a clause at a time, then find the right triangle." : `Give lengths ${dpWords(dp)} and bearings to the nearest degree.` };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. Arcs grow from a hidden zero-width copy, and a
     counting label counts with them. A plan view: north is up the page, every point that a bearing is
     measured from gets its own north line. Colours: north navy, true bearings purple, compass bearings teal,
     what is shared (alternate angles, the right angle) green, the unknown pink; once named, opposite orange and
     adjacent blue.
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

  Object.assign(COL, { nav:"#1e3a8a", tru:"#7c3aed", cmp:"#0e7490", shr:"#16a34a", ax:"#cbd5e1", gridL:"#dbeafe" });
  const FILL = { tru:"rgba(124,58,237,.10)", cmp:"rgba(14,116,144,.11)", shr:"rgba(22,163,74,.12)", unk:"rgba(219,39,119,.08)" };
  /* a bearing as a screen angle: 000° is up the page, angles grow clockwise */
  const rad = b => (b - 90) * D2R;
  const pAt = (C, b, r) => [C[0] + r * sinD(b), C[1] - r * cosD(b)];
  /* the bearing whose value is nearest ref (so a pointer turns the short way, or the way it turned before) */
  const nearAng = (b, ref) => { let v = b; while(v - ref > 180) v -= 360; while(ref - v > 180) v += 360; return v; };
  /* an arc from bearing b0, turning sw degrees (clockwise when sw > 0), radius r */
  function bArc(key, C, b0, sw, r, c, o){
    o = o || {};
    const s = Math.abs(sw) < 1e-4 ? (sw < 0 ? -1e-4 : 1e-4) : sw;
    return { t:"arc", k:key, x:C[0], y:C[1], r, a1:rad(b0), a2:rad(b0 + s), c, fillA:o.fill, dash:o.dash, o:o.o == null ? 1 : o.o, z:1 };
  }
  function fmtCnt(f, v){
    if(f === "b") return tb(v);
    if(f === "a") return Math.round(Math.abs(v)) + "°";
    if(f && f[0] === "c"){ const p = f.split(":"); return `${p[1]}${Math.round(Math.abs(v))}°${p[2]}`; }
    return String(v);
  }
  /* a label that sits just outside an arc, halfway round, and counts as the arc grows */
  function cntLab(key, C, b0, sw, r, fmt, cnt, c, o){
    o = o || {};
    const ab = Math.abs(sw), fs = o.fs || G.u * .98, m = o.mid ? sw / 2 : (sw < 0 ? -1 : 1) * (ab < 28 ? 14 : ab <= 44 ? ab / 2 : ab - 22), pa = rad(b0 + m);
    const w = txW(o.wref || "000°", fs, "mt"), pr = r + fs * .55 + w * .5 * Math.abs(Math.cos(pa)) + fs * .35 * Math.abs(Math.sin(pa));
    const at = (rr, aa) => ({ x:C[0] + rr * Math.cos(aa), y:C[1] + rr * Math.sin(aa) + fs * .34, a:"middle", rot:0 });
    const d1 = 16 * D2R, d2 = 32 * D2R, alts = [at(pr, pa + d1), at(pr, pa - d1), at(pr + fs * 1.1, pa), at(pr + fs * 1.1, pa + d1), at(pr + fs * 1.1, pa - d1),
      at(pr, pa + d2), at(pr, pa - d2), at(pr + fs * 2.2, pa), at(pr + fs * 2.2, pa + d2), at(pr + fs * 2.2, pa - d2)];
    if(r > fs * 3.2) alts.push(at(r - fs * 1.15, pa));
    return Object.assign({ t:"tx", k:key, px:C[0], py:C[1], pr, pa, cnt, fmt, h:o.h || fmtCnt(fmt, cnt),
      fs, cls:"mt", c, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 5, alts, drop:!!o.drop }, at(pr, pa));
  }
  const nlS = (key, P, len, o) => Object.assign({ t:"nl", k:key, x:P[0], y:P[1], len, c:COL.nav, o:1, z:1 }, o || {});
  function northSp(sp, key, P, len, op, o){
    o = o || {};
    sp.push(nlS(key, P, len, { o:op }));
    sp.push(txS(key + "N", P[0], P[1] - len - G.u * .42, "N", { cls:"ui", fs:G.u * .92, c:COL.nav, o:op, pri:6 }));
    if(o.south) sp.push({ t:"ln", k:key + "S", x1:P[0], y1:P[1], x2:P[0], y2:P[1] + o.south, c:COL.nav, sw:2, dash:"6 5", o:op * (o.so == null ? 1 : o.so), z:1 });
  }
  const legS = (key, p, q, o) => Object.assign({ t:"leg", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.ink, sw:3, o:1, z:1 }, o || {});
  const rayS = (key, C, ang, len, o) => Object.assign({ t:"ray", k:key, x:C[0], y:C[1], ang, len, c:COL.nav, sw:4, o:1, z:2 }, o || {});
  const dotS = (key, P, o) => Object.assign({ t:"ci", k:key, x:P[0], y:P[1], r:G.u * .3, fill:COL.ink, st:"#fff", sw:1.6, o:1, z:2 }, o || {});
  /* a point's letter (and a small name under it), placed away from dir */
  function ptLab(sp, key, P, letter, name, away, op){
    const u = G.u, n = norm(away), fs = u * 1.08, d = u * 1.05;
    const pos = (nx, ny) => {
      const x = P[0] + nx * d, y = P[1] + ny * d, a = Math.abs(nx) > .45 ? (nx > 0 ? "start" : "end") : "middle";
      return { x, y:y + (a === "middle" ? (ny > 0 ? fs * .8 : -fs * .05) : fs * .34), a, rot:0 };
    };
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const tries = [0, .7, -.7, 1.4, -1.4, 2.2, -2.2, Math.PI].map(a => rot(n, a)).map(v => pos(v[0], v[1]));
    sp.push(Object.assign({ t:"tx", k:key + "L", h:letter, fs, cls:"mt it", c:COL.ink, o:op, z:2, halo:true, pri:5, alts:tries.slice(1) }, tries[0]));
    if(name){
      const nm = tries.map(t => Object.assign({}, t, { y:t.y + fs * .78, a:t.a }));
      sp.push(Object.assign({ t:"tx", k:key + "M", h:name, fs:u * .64, cls:"ui lbl", c:COL.muted, o:op, z:2, halo:true, pri:1, drop:true, alts:nm.slice(1) }, nm[0]));
    }
  }
  /* words along a line, kept upright, on the side away from cen (or above it) */
  function sideLab(key, p, q, cen, h, c, o){
    o = o || {};
    const fs = o.fs || G.u * .86, t = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let rot = o.upright ? 0 : Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const d = norm(sub2(q, p)); let n = [-d[1], d[0]];
    if(cen){ if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]]; } else if(n[1] > 0) n = [-n[0], -n[1]];
    if(o.flip) n = [-n[0], -n[1]];
    const off = fs * (o.off || (o.upright ? 1.05 : .92)), x = m[0] + n[0] * off, y = m[1] + n[1] * off;
    const place = (tt, sg) => { const mm = [p[0] + (q[0] - p[0]) * tt, p[1] + (q[1] - p[1]) * tt], xx = mm[0] + n[0] * off * sg, yy = mm[1] + n[1] * off * sg; return { x:xx, y:yy + fs * .34, rx:xx, ry:yy, rot }; };
    const alts = [place(t, -1), place(.3, 1), place(.7, 1), place(.3, -1), place(.7, -1), place(t, 2), place(t, -2), place(.3, 2), place(.7, 2)];
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:o.cls || "mt", c, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 3, alts:o.noAlt ? null : alts };
  }
  const gridS = () => ({ t:"grid", k:"grid", o:S.set.grid ? 1 : 0, z:0 });
  const plainName = s => String(s || "").replace(/^(the|a|an|its)\s+/i, "");

  /* ---------------- tab 1: one bearing on a compass rose ---------------- */
  function rose1(res){
    const box = boxFor({ l:2, r:2, t:1.15, b:.9, top:res.top, right:res.right, bot:res.bot });
    const C = [box.x + box.w / 2, box.y + box.h / 2], Rr = Math.max(G.u * 4, Math.min(box.w / 2 - G.u * 2.6, box.h / 2 - G.u * 1.95));
    return { C, Rr };
  }
  function roseSp(sp, C, Rr){
    const u = G.u;
    sp.push({ t:"ring", k:"ring", x:C[0], y:C[1], r:Rr, o:1, z:0 });
    [[90, "E", "090°"], [180, "S", "180°"], [270, "W", "270°"]].forEach(([b, L, n]) => {
      const p = pAt(C, b, Rr);
      sp.push({ t:"ln", k:"ax" + L, x1:C[0], y1:C[1], x2:p[0], y2:p[1], c:COL.ax, sw:1.6, o:1, z:0 });
      const q = pAt(C, b, Rr + u * 1.1);
      sp.push(txS("axL" + L, q[0], q[1] + u * .38, L, { cls:"ui", fs:u * 1.05, c:COL.muted, pri:6 }));
      const nb = b === 180 ? { x:q[0] + u * .95, y:q[1] + u * .34, a:"start" } : { x:q[0], y:q[1] + u * 1.35, a:"middle" };
      sp.push(txS("axN" + L, nb.x, nb.y, n, { fs:u * .66, c:COL.soft, a:nb.a, pri:2, drop:true }));
    });
    sp.push(nlS("nC", C, Rr + u * .5, { o:1 }));
    sp.push(txS("nCN", C[0], C[1] - Rr - u * 1.05, "N", { cls:"ui", fs:u * 1.15, c:COL.nav, pri:6 }));
    sp.push(txS("axNN", C[0] + u * .95, C[1] - Rr - u * 1.12, "000°", { fs:u * .66, c:COL.soft, a:"start", pri:2, drop:true }));
  }
  function quartPts(C, q0, r){ const o = [C[0], C[1]]; for(let a = 0; a <= 90; a += 6){ const p = pAt(C, q0 + a, r); o.push(p[0], p[1]); } return o; }
  const Q0 = { NE:0, SE:90, SW:180, NW:270 };
  function liveInit(t){ if(!S.live || S.live.tab !== t) S.live = { tab:t, b:S.R.b }; }
  function sc1(k){
    const R = S.R, u = G.u, sp = [gridS()], res = resFor(k), co = R.comp, t2c = R.dir === "t2c", c = R.c;
    const { C, Rr } = rose1(res);
    G.lv = { kind:"rose", C };
    roseSp(sp, C, Rr);
    const live = atS(k, "drag");
    if(live) liveInit(1);
    const repB = !t2c && co.f === "N" && co.t === "W" ? R.b - 360 : R.b;
    const bL = live ? nearAng(S.live.b, repB) : repB, bN = n360(bL), cL = compOf(bN);
    /* the target and the line to it */
    const T = pAt(C, bN, Rr * .86), measured = t2c ? atS(k, "turn") : atS(k, "comp");
    sp.push({ t:"ln", k:"OT", x1:C[0], y1:C[1], x2:T[0], y2:T[1], c:COL.ink, sw:measured ? 2.6 : 2, dash:measured ? null : "6 6", o:1, z:1 });
    sp.push(dotS("T", T));
    ptLab(sp, "T", T, live ? "" : c.T, live ? "" : c.nm, [sinD(bN), -cosD(bN)], 1);
    sp.push(dotS("O", C, { r:u * .26, fill:COL.nav }));
    const awB = bN <= 180 ? bN / 2 + 180 : bN / 2;
    ptLab(sp, "O", C, c.A, "", [sinD(awB), -cosD(awB)], k >= 1 ? 1 : 0);
    /* where you face */
    let pa = 0;
    if(t2c){ if(atS(k, "turn")) pa = bL; } else { if(atS(k, "comp")) pa = bL; else if(atS(k, "face")) pa = 180; }
    sp.push(rayS("ptr", C, pa, Rr * .5, { o:k >= 1 ? 1 : 0, sw:4.4 }));
    if(!t2c && co.f === "S" && !live) sp.push({ t:"ln", k:"cAx", x1:C[0], y1:C[1], x2:pAt(C, 180, Rr)[0], y2:pAt(C, 180, Rr)[1], c:COL.cmp, sw:3, o:atS(k, "face") ? 1 : 0, z:1 });
    /* the true bearing: clockwise from north */
    const tOn = t2c ? atS(k, "turn") : atS(k, "other"), tSw = tOn ? bN : 0, ansT = isS(k, "ans") && !t2c;
    sp.push(bArc("tArc", C, 0, tSw, Rr * .3, COL.tru, { fill:FILL.tru, o:tOn ? 1 : 0 }));
    sp.push(cntLab("tLab", C, 0, tSw, Rr * .3, "b", tSw, COL.tru, { o:tOn || (t2c && atS(k, "north")) ? 1 : 0, fs:u * (ansT ? 1.2 : 1) }));
    /* the compass bearing: from north or south, towards east or west */
    const cOn = (t2c ? atS(k, "other") : atS(k, "comp")) && !cL.axis, cs0 = cL.f === "S" ? 180 : 0, sg = (cL.f === "N") === (cL.t === "E") ? 1 : -1, ansC = isS(k, "ans") && t2c;
    const cSw = cOn ? sg * cL.a : sg * 1e-4;
    sp.push(bArc("cArc", C, cs0, cSw, Rr * .62, COL.cmp, { fill:FILL.cmp, o:cOn ? 1 : 0 }));
    sp.push(cntLab("cLab", C, cs0, cSw, Rr * .62, `c:${cL.f}:${cL.t}`, cOn ? cL.a : 0, COL.cmp, { o:cOn ? 1 : 0, wref:"N88°W", fs:u * (ansC ? 1.2 : 1) }));
    /* the quarter it is in */
    if(atS(k, "work") && !cL.axis){
      const qn = QUART(bN);
      sp.push({ t:"pg", k:"quart", pts:quartPts(C, Q0[qn], Rr), fill:"rgba(30,58,138,.06)", st:"none", sw:0, o:1, z:0 });
      let qb = Q0[qn] + 45; if(Math.abs(bN - qb) < 20) qb += bN < qb ? 24 : -24;
      const qp = pAt(C, qb, Rr + u * 1.3);
      sp.push(txS("quartL", qp[0], qp[1] + u * .34, qn, { cls:"ui", fs:u * .9, c:COL.nav, pri:5 }));
    }
    return sp;
  }

  /* ---------------- tab 2: the bearing there and the bearing back ---------------- */
  function sc2(k){
    const R = S.R, u = G.u, sp = [gridS()], res = resFor(k), c = R.c, live = atS(k, "drag");
    if(live) liveInit(2);
    const b = live ? S.live.b : R.b, bk = backB(b), low = b < 180;
    const Bm = vecOf(b, 1);
    const N0 = live ? .34 : .5, pts = live ? [[-1.02, -1.04], [1.02, 1.36]] : low ? [[0, 0], Bm, [0, N0], [Bm[0], Bm[1] + N0], [Bm[0], Bm[1] - N0]] : [[0, 0], Bm, [0, N0], [0, -N0], [Bm[0], Bm[1] + N0]];
    const F = fitTo(pts, boxFor({ l:4.4, r:4.4, t:2, b:1.6, top:res.top, right:res.right, bot:res.bot }));
    const A = F.P([0, 0]), B = F.P(Bm), nlen = F.s * N0, r = clamp(F.s * .19, u * 1.7, u * 3.4);
    G.lv = { kind:"back", C:A, F };
    const from = atS(k, "from"), standB = atS(k, "standB") || live, par = atS(k, "par") && !live, add = atS(k, "add") || live;
    northSp(sp, "nA", A, nlen, 1, { south:nlen, so:!low && par ? 1 : 0 });
    northSp(sp, "nB", B, nlen, standB ? 1 : 0, { south:nlen, so:low && par ? 1 : 0 });
    sp.push(legS("AB", A, from ? B : A, { o:from ? 1 : 0 }));
    sp.push(dotS("A", A)); ptLab(sp, "A", A, c.La, live ? "" : c.an, [-sinD(b), cosD(b)], 1);
    sp.push(dotS("B", B)); ptLab(sp, "B", B, c.Lb, live ? "" : c.bn, [sinD(b), -cosD(b)], 1);
    /* at A: the bearing of B */
    sp.push(bArc("aA", A, 0, from ? b : 0, r, COL.tru, { fill:FILL.tru, o:from ? 1 : 0 }));
    sp.push(cntLab("aAL", A, 0, from ? b : 0, r, "b", from ? b : 0, COL.tru, { o:from ? 1 : 0 }));
    /* the question at B */
    const rB = r * 1.45;
    if(standB && !add) sp.push(cntLab("qB", B, 0, bk, rB, "b", bk, COL.unk, { h:"?", fs:u * 1.3, pri:6 }));
    /* alternate angles */
    if(par){
      const g = low ? { P:B, b0:180, sw:b } : { P:A, b0:180, sw:b - 180 };
      sp.push(bArc("gArc", g.P, g.b0, g.sw, r * .78, COL.shr, { fill:FILL.shr }));
      sp.push(cntLab("gL", g.P, g.b0, g.sw, r * .78, "a", g.sw, COL.shr, { pri:4 }));
      if(!low){ sp.push(bArc("gArc2", B, 0, b - 180, r * .78, COL.shr, { fill:FILL.shr })); sp.push(cntLab("gL2", B, 0, b - 180, r * .78, "a", b - 180, COL.shr, { pri:4 })); }
      [A, B].forEach((P, i) => sp.push({ t:"pm", k:"pm" + i, x:P[0], y:P[1] - nlen * .55, s:u * .42, c:COL.shr, o:1, z:2 }));
    }
    /* at B: the bearing back */
    sp.push(bArc("bB", B, 0, add ? bk : 0, rB, COL.tru, { fill:live ? FILL.tru : null, o:add ? 1 : 0 }));
    sp.push(cntLab("bBL", B, 0, add ? bk : 0, rB, "b", add ? bk : 0, COL.tru, { o:add ? 1 : 0, fs:u * (isS(k, "ans") ? 1.2 : 1) }));
    if(atS(k, "compass") && !live){
      const pA = pAt(A, (b + 360) / 2, u * 2.8), pB = pAt(B, (bk + 360) / 2, u * 2.8);
      const ring = (P, bb) => [3.8, 2.8, 4.8].flatMap(rr => [0, 25, -25].map(d => { const p = pAt(P, bb + d, u * rr); return { x:p[0], y:p[1] + u * .34, a:"middle", rot:0 }; })).slice(1);
      sp.push(txS("cA", pA[0], pA[1] + u * .34, compS(b), { c:COL.cmp, fs:u * .92, pri:4, alts:ring(A, (b + 360) / 2) }));
      sp.push(txS("cB", pB[0], pB[1] + u * .34, compS(bk), { c:COL.cmp, fs:u * .92, pri:4, alts:ring(B, (bk + 360) / 2) }));
    }
    return sp;
  }

  /* ---------------- tabs 3 and 4: a journey ---------------- */
  function onDraw(k, id){ return S.q.tab === 3 ? atS(k, id) : atS(k, "sketch"); }
  function sc34(k){ return S.R.kind === "parts" ? scP(k) : scL(k); }
  function res34(k){ const r = resFor(k); if(S.q.tab === 3 && k > 0 && G.sentH) r.top = Math.max(r.top, G.sentH + G.u * .7); return r; }
  function scL(k){
    const R = S.R, u = G.u, sp = [gridS()], res = res34(k), tab = S.q.tab, c = R.c, dir = R.words === "dir", U = R.u;
    const zoom = tab === 4 && atS(k, "tri");
    const F = fitTo([R.S, R.M, R.E], boxFor({ l:zoom ? 4.4 : 5, r:zoom ? 4.4 : 5, t:4.7, b:3, top:res.top, right:res.right, bot:res.bot }));
    const Sp = F.P(R.S), Mp = F.P(R.M), Ep = F.P(R.E), cen = cenOf(Sp, Mp, Ep), nlen = u * 3.1;
    const vS = onDraw(k, "start"), v1 = onDraw(k, "leg1"), v2 = onDraw(k, "leg2"), vA = onDraw(k, "ask");
    const tri = atS(k, "tri"), right = atS(k, "right");
    const r1 = clamp(Math.min(dist(Sp, Mp), dist(Sp, Ep)) * .2, u * 1.6, u * 2.5);
    const asks = R.ask, aB = asks.includes("bear"), aR = asks.includes("ret");
    const dB = tab === 4 && atS(k, "bear"), dR = tab === 4 && atS(k, "ret"), dD = tab === 4 && atS(k, "dist"), dA = tab === 4 && atS(k, "ang");
    /* north lines */
    northSp(sp, "nS", Sp, nlen, vS ? 1 : 0);
    if(!dir) northSp(sp, "nM", Mp, nlen, v2 ? (tri ? .35 : 1) : 0);
    northSp(sp, "nE", Ep, nlen, (vA && aR) || dR ? 1 : 0);
    /* the legs */
    const triO = tab === 4 && tri;
    sp.push(legS("SM", Sp, v1 ? Mp : Sp, { o:v1 ? 1 : 0, c:triO ? COL.adj : COL.ink, sw:triO ? 3.4 : 3 }));
    sp.push(legS("ME", Mp, v2 ? Ep : Mp, { o:v2 ? 1 : 0, c:triO ? COL.opp : COL.ink, sw:triO ? 3.4 : 3 }));
    const w1 = `${vs(R.d1)} ${U}` + (dir ? ` ${DIRW[R.b1]}` : ""), w2 = `${vs(R.d2)} ${U}` + (dir ? ` ${DIRW[R.b2]}` : "");
    sp.push(sideLab("SMl", Sp, Mp, cen, w1, triO ? COL.adjD : COL.ink, { o:v1 ? 1 : 0 }));
    sp.push(sideLab("MEl", Mp, Ep, cen, w2, triO ? COL.oppD : COL.ink, { o:v2 ? 1 : 0 }));
    if(tri){
      sp.push({ t:"poly", k:"triF", ax:Sp[0], ay:Sp[1], bx:Mp[0], by:Mp[1], cx:Ep[0], cy:Ep[1], fill:FILL.shr, o:1, z:0 });
      const L = [["hypN", Sp, Ep, "hypotenuse", COL.hyp], ["adjN", Sp, Mp, tab === 4 ? "adjacent" : "", COL.adjD], ["oppN", Mp, Ep, tab === 4 ? "opposite" : "", COL.oppD]];
      L.forEach(([key, p, q, h, cc]) => { if(!h) return; const s = inLab(key, p, q, cen, h, cc); if(s) sp.push(s); });
    }
    /* the bearings of the legs */
    if(!dir){
      const o1 = v1 ? (dB ? .45 : 1) : 0, o2 = v2 ? (tri ? .3 : 1) : 0;
      legArc(sp, "b1", Sp, R.b1, v1, r1, o1, R.words === "comp");
      legArc(sp, "b2", Mp, R.b2, v2, r1, o2, R.words === "comp");
      if(isS(k, "right")){
        const bk = backB(R.b1);
        sp.push(bArc("bk", Mp, 0, bk, r1 * 1.55, COL.tru, { dash:"5 5" }));
        sp.push(cntLab("bkL", Mp, 0, bk, r1 * 1.55, "b", bk, COL.tru, { fs:u * .82, pri:2, drop:true }));
      }
    }
    /* the points */
    sp.push(dotS("S", Sp)); ptLab(sp, "S", Sp, c.S, c.own ? "" : plainName(c.start), sub2(Sp, cen), 1);
    sp.push(dotS("M", Mp, { o:v1 ? 1 : 0 })); ptLab(sp, "M", Mp, c.M, dir || c.own ? "" : plainName(c.mid), sub2(Mp, cen), v1 ? 1 : 0);
    sp.push(dotS("E", Ep, { o:v2 ? 1 : 0 })); ptLab(sp, "E", Ep, c.E, c.own ? "" : plainName(c.endT), sub2(Ep, cen), v2 ? 1 : 0);
    /* what is asked */
    sp.push({ t:"ln", k:"ES", x1:Ep[0], y1:Ep[1], x2:Sp[0], y2:Sp[1], c:dD ? COL.ans : COL.unk, sw:dD ? 3.2 : 2.6, dash:dD ? null : "8 6", o:vA ? 1 : 0, z:1 });
    const hypH = dD ? `${AB(R.dist, DP())[0]} ${HIDE("v:dist", AB(R.dist, DP())[1])} ${U}` : asks.includes("dist") ? "?" : "";
    if(hypH) sp.push(sideLab("hypL", Sp, Ep, cen, hypH, dD ? COL.ans : COL.unk, { o:vA ? 1 : 0, fs:u * (dD ? .95 : 1.15), pri:4, upright:hypH === "?" }));
    const rB = r1 * 1.6;
    if(aB && vA && !dB && !dA) sp.push(bArc("bQ", Sp, 0, R.bear, rB, COL.unk, { dash:"5 5" }), cntLab("bQL", Sp, 0, R.bear, rB, "b", R.bear, COL.unk, { h:"?", fs:u * 1.2 }));
    if(aR && vA && !dR) sp.push(bArc("rQ", Ep, 0, R.ret, r1 * 1.3, COL.unk, { dash:"5 5", o:.75 }), cntLab("rQL", Ep, 0, R.ret, r1 * 1.3, "b", R.ret, COL.unk, { h:"?", fs:u * 1.2 }));
    /* the right angle */
    if(right){
      sp.push(raSp("raM", Mp, Sp, Ep, 1));
      if(tab === 3 || !atS(k, "tri")){
        const bi = norm(addV(norm(sub2(Sp, Mp)), norm(sub2(Ep, Mp)))), at = d => ({ x:Mp[0] + bi[0] * u * d, y:Mp[1] + bi[1] * u * d + u * .34, a:"middle", rot:0 });
        sp.push(Object.assign(txS("raL", 0, 0, "90°", { c:COL.shr, fs:u * .92, pri:5, alts:[at(3), at(3.9)] }), at(2.1)));
      }
    }
    /* solve it: the angle at the start, then the bearings */
    if(tab === 4 && R.needAng){
      if(dA){
        const th = isS(k, "ang") ? `θ ≈ ${HIDE("v:a", fx(R.beta, 1))}°` : "θ";
        sp.push(bArc("th", Sp, R.b1, R.turn * R.beta, r1 * 1.05, COL.shr, { fill:FILL.shr }));
        sp.push(cntLab("thL", Sp, R.b1, R.turn * R.beta, r1 * 1.05, "a", R.beta, COL.shr, { h:th, wref:th, mid:true, fs:u * .9, pri:5 }));
      }
      const bOn = dB, sw = bOn ? R.bear : R.b1;
      sp.push(bArc("bS", Sp, 0, sw, rB, COL.tru, { o:bOn ? 1 : 0 }));
      sp.push(cntLab("bSL", Sp, 0, sw, rB, "b", sw, COL.tru, { o:bOn ? 1 : 0, fs:u * 1.08, pri:6, h:bOn ? HIDE("v:bear", fmtCnt("b", sw)) : undefined }));
      if(aR){
        const rOn = dR;
        sp.push(bArc("rE", Ep, 0, rOn ? R.ret : 0, r1 * 1.3, COL.tru, { o:rOn ? 1 : 0 }));
        sp.push(cntLab("rEL", Ep, 0, rOn ? R.ret : 0, r1 * 1.3, "b", rOn ? R.ret : 0, COL.tru, { o:rOn ? 1 : 0, fs:u * 1.08, pri:6, h:rOn ? HIDE("v:ret", fmtCnt("b", R.ret)) : undefined }));
      }
    }
    return sp;
  }
  /* a leg's bearing at its start: purple from north (true), or teal from north or south (compass) */
  function legArc(sp, key, P, b, on, r, op, comp){
    const u = G.u;
    if(!comp){
      sp.push(bArc(key, P, 0, on ? b : 0, r, COL.tru, { fill:FILL.tru, o:op }));
      sp.push(cntLab(key + "L", P, 0, on ? b : 0, r, "b", on ? b : 0, COL.tru, { o:op, fs:u * .9 }));
      return;
    }
    const co = compOf(b), b0 = co.f === "S" ? 180 : 0, sg = (co.f === "N") === (co.t === "E") ? 1 : -1, sw = on ? sg * co.a : sg * 1e-4;
    sp.push(bArc(key, P, b0, sw, r, COL.cmp, { fill:FILL.cmp, o:op }));
    sp.push(cntLab(key + "L", P, b0, sw, r, `c:${co.f}:${co.t}`, on ? co.a : 0, COL.cmp, { o:op, fs:u * .9, wref:"N88°W" }));
  }
  function scP(k){
    const R = S.R, u = G.u, sp = [gridS()], res = res34(k), tab = S.q.tab, c = R.c, U = R.u, co = R.comp;
    const F = fitTo([R.S, R.P, R.F, [0, R.F[1] * 1.12]], boxFor({ l:5, r:5, t:co.f === "N" ? 3.2 : 4.7, b:3.2, top:res.top, right:res.right, bot:res.bot }));
    const Sp = F.P(R.S), Pp = F.P(R.P), Fp = F.P(R.F), cen = cenOf(Sp, Pp, Fp), nlen = u * 3.1;
    const vS = onDraw(k, "start"), vL = onDraw(k, "leg"), vA = onDraw(k, "ask"), ang = atS(k, "angle"), tri = atS(k, "tri");
    const named = tab === 4 && atS(k, "name"), dE = tab === 4 && atS(k, "east"), dN = tab === 4 && atS(k, "north");
    const r1 = clamp(dist(Sp, Pp) * .2, u * 1.7, u * 2.5);
    /* going north, the north line runs up past F, so N is not in the middle of the triangle */
    northSp(sp, "nS", Sp, R.north > 0 && co.f === "N" ? Math.max(nlen, dist(Sp, Fp) + u * 1.7) : nlen, vS ? 1 : 0);
    /* the north–south line and the line across */
    const Fx = F.P([0, R.F[1] * 1.12]);
    sp.push({ t:"ln", k:"NSl", x1:Sp[0], y1:Sp[1], x2:Fx[0], y2:Fx[1], c:COL.soft, sw:2, dash:"7 6", o:vA ? 1 : 0, z:0 });
    sp.push({ t:"ln", k:"FP", x1:Fp[0], y1:Fp[1], x2:Pp[0], y2:Pp[1], c:named ? COL.opp : COL.soft, sw:named ? 3.4 : 2, dash:named ? null : "7 6", o:vA ? 1 : 0, z:1 });
    sp.push({ t:"ln", k:"SF", x1:Sp[0], y1:Sp[1], x2:Fp[0], y2:Fp[1], c:named ? COL.adj : COL.soft, sw:named ? 3.4 : 2, o:named ? 1 : 0, z:1 });
    if(vA) sp.push(raSp("raF", Fp, Sp, Pp, 1));
    if(tri){
      sp.push({ t:"poly", k:"triF", ax:Sp[0], ay:Sp[1], bx:Fp[0], by:Fp[1], cx:Pp[0], cy:Pp[1], fill:FILL.shr, o:1, z:0 });
      if(tab === 3 || named) [["hypN", Sp, Pp, "hypotenuse", COL.hyp], ["oppN", Fp, Pp, "opposite", COL.oppD], ["adjN", Sp, Fp, "adjacent", COL.adjD]].forEach(([key, p, q, h, cc]) => { const s = inLab(key, p, q, cen, h, cc); if(s) sp.push(s); });
    }
    /* the leg and its bearing */
    sp.push(legS("SP", Sp, vL ? Pp : Sp, { o:vL ? 1 : 0, c:COL.ink, sw:named ? 3.6 : 3 }));
    sp.push(sideLab("SPl", Sp, Pp, cen, `${vs(R.d)} ${U}`, COL.ink, { o:vL ? 1 : 0 }));
    const oB = vL ? (ang ? .4 : 1) : 0;
    sp.push(bArc("bP", Sp, 0, vL ? R.b : 0, r1 * (ang ? 1.5 : 1), COL.tru, { fill:FILL.tru, o:oB }));
    sp.push(cntLab("bPL", Sp, 0, vL ? R.b : 0, r1 * (ang ? 1.5 : 1), "b", vL ? R.b : 0, COL.tru, { o:oB, fs:u * .9 }));
    /* the angle inside the triangle, from north or south */
    const c0 = co.f === "S" ? 180 : 0, sg = (co.f === "N") === (co.t === "E") ? 1 : -1;
    sp.push(bArc("aP", Sp, c0, ang ? sg * R.al : sg * 1e-4, r1, COL.cmp, { fill:FILL.cmp, o:ang ? 1 : 0 }));
    sp.push(cntLab("aPL", Sp, c0, ang ? sg * R.al : sg * 1e-4, r1, "a", ang ? R.al : 0, COL.cmp, { o:ang ? 1 : 0, fs:u * 1.02, pri:6 }));
    /* the points */
    sp.push(dotS("S", Sp)); ptLab(sp, "S", Sp, c.S, c.own ? "" : plainName(c.start), sub2(Sp, cen), 1);
    sp.push(dotS("P", Pp, { o:vL ? 1 : 0 })); ptLab(sp, "P", Pp, c.E, c.own ? "" : plainName(c.the), sub2(Pp, cen), vL ? 1 : 0);
    sp.push(dotS("F", Fp, { r:u * .2, fill:COL.soft, o:vA ? 1 : 0 }));
    /* the parts asked for */
    const eH = dE ? `${AB(R.east, DP())[0]} ${HIDE("v:e", AB(R.east, DP())[1])} ${U}` : `${R.ew} ?`, nH = dN ? `${AB(R.north, DP())[0]} ${HIDE("v:n", AB(R.north, DP())[1])} ${U}` : `${R.ns} ?`;
    sp.push(sideLab("ewL", Fp, Pp, cen, eH, dE ? COL.ans : named ? COL.oppD : COL.unk, { o:vA ? 1 : 0, fs:u * .95, pri:4 }));
    sp.push(sideLab("nsL", Sp, Fp, cen, nH, dN ? COL.ans : named ? COL.adjD : COL.unk, { o:vA ? 1 : 0, fs:u * .95, pri:4 }));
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
    (G.obst || []).forEach(q => placed.push(q));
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
  /* the cards on top of the board are in the way of words on it */
  function obstacles(k){
    const u = G.u, out = [];
    ovFor(k).forEach(o => {
      const el = OVS[o.key], h = el && el.offsetHeight ? el.offsetHeight : 0; if(!h) return;
      let x0, y0, w;
      if(o.place === KIND_TOP){ w = Math.min(G.W - 16, 900); x0 = (G.W - w) / 2; y0 = u * .35; }
      else if(G.wide){ w = G.cw; x0 = G.W - u * .4 - w; y0 = u * .5; }
      else { x0 = 8; w = G.W - 16; y0 = G.H - u * .3 - h; }
      out.push([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]);
    });
    return out;
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.obst = obstacles(k);
    const sp = declutter(q.tab === 1 ? sc1(k) : q.tab === 2 ? sc2(k) : sc34(k));
    /* a counting label that had to move keeps its new place as it glides */
    sp.forEach(s => { if(s.pa != null){ const y = s.y - (s.fs || G.u) * .34; s.pr = Math.hypot(s.x - s.px, y - s.py); s.pa = Math.atan2(y - s.py, s.x - s.px); } });
    return sp;
  }

  /* ---------------- blending: numbers glide, lists of points glide point by point, counting labels count ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "len", "ang", "px", "py", "pr", "pa", "cnt"];
  function blend(A, B, e){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      ["pts", "rects"].forEach(p => { if(Array.isArray(a[p]) && Array.isArray(b[p])){ if(a[p].length === b[p].length) m[p] = b[p].map((v, i) => lerp(a[p][i], v, e)); else m[p] = e < .5 ? a[p] : b[p]; } });
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(b.pa != null && a.pa != null){ m.x = m.px + m.pr * Math.cos(m.pa); m.y = m.py + m.pr * Math.sin(m.pa) + (m.fs || G.u) * .34; }
      if(b.cnt != null && a.cnt != null && b.fmt === a.fmt && !(b.h === "?" || a.h === "?")) m.h = fmtCnt(b.fmt, m.cnt);
      else if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    return blend(sceneAt(k - 1), sceneAt(k), ease(S.pr));
  }

  /* ---------------- drawing ---------------- */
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
      case "pg": { const p = s.pts, pts = []; for(let i = 0; i + 1 < p.length; i += 2) pts.push(f1(p[i]) + "," + f1(p[i + 1]));
        return `<${s.open ? "polyline" : "polygon"} points="${pts.join(" ")}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""} opacity="${o.toFixed(3)}"/>`; }
      case "ci": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(.5, s.r))}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "rs": { const r = s.rects || []; let h = `<g fill="${s.fill}" opacity="${o.toFixed(3)}">`; for(let i = 0; i + 3 < r.length; i += 4) if(r[i + 2] > .6 && r[i + 3] > .6) h += `<rect x="${f1(r[i])}" y="${f1(r[i + 1])}" width="${f1(r[i + 2])}" height="${f1(r[i + 3])}"/>`; return h + `</g>`; }
      case "eye": { const e = s.s; return `<g opacity="${o.toFixed(3)}" transform="translate(${f1(s.x)} ${f1(s.y)})"><path d="M${f1(-e)} 0 Q0 ${f1(-e * .78)} ${f1(e)} 0 Q0 ${f1(e * .78)} ${f1(-e)} 0Z" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><circle r="${f1(e * .34)}" fill="#0f172a"/></g>`; }
      case "nl": case "leg": case "ray": case "ring": case "pm": case "grid": return renderMore(s);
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
  /* the extra sprites this board draws */
  function arrowHead(x, y, ux, uy, s, c, op){
    const px = -uy, py = ux, b = [x - ux * s, y - uy * s];
    return `<path d="M${f1(x)} ${f1(y)} L${f1(b[0] + px * s * .55)} ${f1(b[1] + py * s * .55)} L${f1(b[0] - px * s * .55)} ${f1(b[1] - py * s * .55)} Z" fill="${c}" opacity="${op.toFixed(3)}"/>`;
  }
  function renderMore(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "nl": { const top = s.y - s.len; return `<line x1="${f1(s.x)}" y1="${f1(s.y)}" x2="${f1(s.x)}" y2="${f1(top + u * .2)}" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" opacity="${o.toFixed(3)}"/>` + arrowHead(s.x, top - u * .1, 0, -1, u * .62, s.c, o); }
      case "leg": {
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 1) return "";
        let h = `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 3).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
        if(L > u * 3) h += arrowHead(s.x1 + dx * .64 + dx / L * u * .3, s.y1 + dy * .64 + dy / L * u * .3, dx / L, dy / L, u * .62, s.c, o);
        return h;
      }
      case "ray": {
        const ex = s.x + s.len * sinD(s.ang), ey = s.y - s.len * cosD(s.ang), ux = sinD(s.ang), uy = -cosD(s.ang);
        return `<line x1="${f1(s.x)}" y1="${f1(s.y)}" x2="${f1(ex - ux * u * .5)}" y2="${f1(ey - uy * u * .5)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="round" opacity="${o.toFixed(3)}"/>` + arrowHead(ex, ey, ux, uy, u * .85, s.c, o);
      }
      case "ring": {
        let h = `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" fill-opacity=".55" stroke="#94a3b8" stroke-width="1.6"/><path d="`;
        for(let b = 0; b < 360; b += 10){ const t = b % 90 === 0 ? u * .9 : b % 30 === 0 ? u * .55 : u * .3, p = pAt([s.x, s.y], b, s.r), q = pAt([s.x, s.y], b, s.r - t); h += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
        return h + `" stroke="#94a3b8" stroke-width="1.3" fill="none"/></g>`;
      }
      case "pm": { const a = s.s; return `<path d="M${f1(s.x - a)} ${f1(s.y + a * .7)} L${f1(s.x)} ${f1(s.y - a * .3)} L${f1(s.x + a)} ${f1(s.y + a * .7)}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`; }
      case "grid": {
        const g = u * 2.4; let d = "";
        for(let x = g; x < G.W; x += g) d += `M${f1(x)} 0V${f1(G.H)}`;
        for(let y = g; y < G.H; y += g) d += `M0 ${f1(y)}H${f1(G.W)}`;
        return `<path d="${d}" stroke="${COL.gridL}" stroke-width="1" fill="none" opacity="${o.toFixed(3)}"/>`;
      }
    }
    return "";
  }

  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  function calcCard(keys, res, title, play){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator, in degrees (DEG)"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${(play || keys).join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  function askText(){
    const q = S.q, R = S.R;
    if(q.tab === 1) return R.dir === "t2c" ? "The compass bearing is…" : "The true bearing is…";
    if(q.tab === 2) return `The bearing of ${R.c.La} from ${R.c.Lb} is…`;
    if(R.kind === "parts") return q.tab === 3 ? `The angle at ${R.c.S} in the triangle is…` : "The longer part is…";
    return q.tab === 3 ? `The angle at ${R.c.M} is…` : `The bearing of ${R.c.E} from ${R.c.S} is…`;
  }
  const RULES = [["NE", "N <i>a</i> E", "<i>a</i>"], ["SE", "S <i>a</i> E", "180° − <i>a</i>"], ["SW", "S <i>a</i> W", "180° + <i>a</i>"], ["NW", "N <i>a</i> W", "360° − <i>a</i>"]];
  function liveCard1(id){
    const b = Math.round(n360(S.live.b)) % 360, co = compOf(b), fz = (G.u * .92).toFixed(1), qn = co.axis ? "" : QUART(b);
    let h = `<div class="ovCard" style="font-size:${fz}px">` +
      `<div class="lvRow"><span class="ovNote">true bearing</span><span class="num cTru">${tb(b)}</span></div>` +
      `<div class="lvRow"><span class="ovNote">compass bearing</span><span class="num cCmp">${compS(b)}</span></div>` +
      `<div class="ovNote" style="margin-top:.45em">${co.axis ? `${tb(b)} is ${AXW[co.f]}.` : cap(ruleT2C(b)) + "."}</div>`;
    if(id === "rose") h += `<div class="ruleGrid" style="margin-top:.6em">` + RULES.map(([q, c, t]) => `<span class="rq"${q === qn ? ` style="color:var(--tru)"` : ""}>${q}</span><span${q === qn ? ` style="color:var(--tru)"` : ""}>${c} &rarr; ${t}</span>`).join("") + `</div>`;
    return h + `</div>`;
  }
  function liveCard2(){
    const R = S.R, b = Math.round(n360(S.live.b)) % 360, bk = backB(b), fz = (G.u * .92).toFixed(1), c = R.c;
    return `<div class="ovCard" style="font-size:${fz}px">` +
      `<div class="lvRow"><span class="ovNote">${c.Lb} from ${c.La}</span><span class="num cTru">${tb(b)}</span></div>` +
      `<div class="lvRow"><span class="ovNote">${c.La} from ${c.Lb}</span><span class="num cTru">${tb(bk)}</span></div>` +
      (S.set.comp ? `<div class="lvRow"><span class="ovNote">compass</span><span class="num cCmp">${compS(b)} · ${compS(bk)}</span></div>` : "") +
      `<div class="ovNote" style="margin-top:.45em">The difference is always 180°.</div></div>`;
  }
  function clauseIdx(id){
    const R = S.R;
    if(R.kind === "parts") return { start:0, leg:1, ask:2 }[id] != null ? { start:0, leg:1, ask:2 }[id] : 3;
    return { start:0, leg1:1, leg2:2, ask:3 }[id] != null ? { start:0, leg1:1, leg2:2, ask:3 }[id] : 4;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh, on) => out.push({ key, place:KIND_SIDE, html, hh, on:on !== false });
    if(id === "guess"){
      const v = S.vote, c = o => `<button type="button" class="ovChip${v === o.v ? " pick" : ""}" data-act="vote" data-v="${o.v}">${o.h}</button>`;
      top("vote", `<div class="ovRow"><span class="ovAsk">${askText()}</span>${predOpts().map(c).join("")}</div>`);
      return out;
    }
    if(q.tab === 1 && (id === "drag" || id === "rose")){ liveInit(1); side("live1", liveCard1(id), G.u * 8); }
    if(q.tab === 2 && id === "drag"){ liveInit(2); side("live2", liveCard2(), G.u * 7); }
    if(q.tab === 3 && id !== "card"){
      const ci = clauseIdx(id), cl = clauses(R);
      top("sent", `<div class="ovCard sentCard" style="font-size:${(G.u * .95).toFixed(1)}px">` + cl.map((s, i) => `<span class="cl ${i < ci ? "past" : i === ci ? "now" : "fut"}">${s}</span>`).join("") + `</div>`);
    }
    if(q.tab === 4){
      if(id === "east") side("calc", calcCard(R.kE, HIDE("v:cE", R.cE)), G.u * 8);
      if(id === "north") side("calc", calcCard(R.kN, HIDE("v:cN", R.cN)), G.u * 8);
      if(id === "dist") side("calc", calcCard(R.kD, HIDE("v:cD", R.cD), "On the calculator (√ opens a box: type both squares inside it)"), G.u * 8);
      if(id === "ang") side("calc", calcCard(R.kA, HIDE("v:cA", R.cA)), G.u * 8);
      if(id === "bear") side("calc", calcCard(R.kB.concat(R.kB2 || []), HIDE("v:cB", calcShow(R.bear)), "Straight after θ, so Ans holds θ", R.chainB), G.u * 8);
      if(id === "ret") side("calc", calcCard(R.kR, HIDE("v:cR", R.cR), "Straight after the bearing, so Ans holds it", R.chainR), G.u * 8);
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

  const renderOverlay0 = renderOverlay;
  renderOverlay = function(){ renderOverlay0(); if(OVS.sent && OVS.sent.offsetHeight) G.sentH = OVS.sent.offsetHeight; };
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get AB(){ return AB; },
      get AXW(){ return AXW; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTX1(){ return CTX1; },
      get CTX2(){ return CTX2; },
      get CTXB(){ return CTXB; },
      get CTXD(){ return CTXD; },
      get CTXOWN(){ return CTXOWN; },
      get CTXP(){ return CTXP; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DIRW(){ return DIRW; },
      get DP(){ return DP; },
      get FILL(){ return FILL; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FW(){ return FW; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAME(){ return NAME; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PEOPLE(){ return PEOPLE; },
      get Q0(){ return Q0; },
      get QUART(){ return QUART; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get RCOL(){ return RCOL; },
      get RLAB(){ return RLAB; },
      get ROLES(){ return ROLES; },
      get RULES(){ return RULES; },
      get RW(){ return RW; },
      get S(){ return S; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TH(){ return TH; },
      get TRIPLES(){ return TRIPLES; },
      get TW(){ return TW; },
      get UNIT(){ return UNIT; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get addV(){ return addV; },
      get angKeys(){ return angKeys; },
      get angS(){ return angS; },
      get angV(){ return angV; },
      get angleTip(){ return angleTip; },
      get ap4(){ return ap4; },
      get arcSp(){ return arcSp; },
      get arrowHead(){ return arrowHead; },
      get asTrue(){ return asTrue; },
      get asinD(){ return asinD; },
      get askText(){ return askText; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bArc(){ return bArc; },
      get backB(){ return backB; },
      get bearTo(){ return bearTo; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cenOf(){ return cenOf; },
      get clamp(){ return clamp; },
      get clauseIdx(){ return clauseIdx; },
      get clauses(){ return clauses; },
      get cntLab(){ return cntLab; },
      get compOf(){ return compOf; },
      get compS(){ return compS; },
      get cosD(){ return cosD; },
      get ctxOf(){ return ctxOf; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get eqC2T(){ return eqC2T; },
      get eqT2C(){ return eqT2C; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get fmtCnt(){ return fmtCnt; },
      get frame(){ return frame; },
      get fromAngle(){ return fromAngle; },
      get fromComp(){ return fromComp; },
      get fromSides(){ return fromSides; },
      get fx(){ return fx; },
      get gridS(){ return gridS; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get legArc(){ return legArc; },
      get legB(){ return legB; },
      get legBH(){ return legBH; },
      get legS(){ return legS; },
      get lerp(){ return lerp; },
      get liveCard1(){ return liveCard1; },
      get liveCard2(){ return liveCard2; },
      get liveInit(){ return liveInit; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ34(){ return makeQ34; },
      get mid(){ return mid; },
      get n360(){ return n360; },
      get nearAng(){ return nearAng; },
      get nearestMin(){ return nearestMin; },
      get niceIn(){ return niceIn; },
      get nlS(){ return nlS; },
      get norm(){ return norm; },
      get northSp(){ return northSp; },
      get numKeys(){ return numKeys; },
      get obstacles(){ return obstacles; },
      get offAxis(){ return offAxis; },
      get okQ(){ return okQ; },
      get onDraw(){ return onDraw; },
      get oneText(){ return oneText; },
      get oneTri(){ return oneTri; },
      get orientInv(){ return orientInv; },
      get otherRole(){ return otherRole; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get pAt(){ return pAt; },
      get pick(){ return pick; },
      get plainName(){ return plainName; },
      get predOpts(){ return predOpts; },
      get ptLab(){ return ptLab; },
      get qSig(){ return qSig; },
      get qtxt(){ return qtxt; },
      get quartPts(){ return quartPts; },
      get quarterWords(){ return quarterWords; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get rad(){ return rad; },
      get ratioFor(){ return ratioFor; },
      get rayS(){ return rayS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderMore(){ return renderMore; },
      get renderOverlay(){ return renderOverlay; },
      get renderOverlay0(){ return renderOverlay0; },
      get renderSprite(){ return renderSprite; },
      get res34(){ return res34; },
      get resFor(){ return resFor; },
      get rightEq(){ return rightEq; },
      get rnd(){ return rnd; },
      get rose1(){ return rose1; },
      get roseSp(){ return roseSp; },
      get roundAng(){ return roundAng; },
      get rulSp(){ return rulSp; },
      get ruleT2C(){ return ruleT2C; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc34(){ return sc34; },
      get scL(){ return scL; },
      get scP(){ return scP; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get sinD(){ return sinD; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get stepsL(){ return stepsL; },
      get stepsP(){ return stepsP; },
      get sub2(){ return sub2; },
      get tanD(){ return tanD; },
      get tb(){ return tb; },
      get tipOf(){ return tipOf; },
      get toDMS(){ return toDMS; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get turnWords(){ return turnWords; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uniqOpts(){ return uniqOpts; },
      get vecOf(){ return vecOf; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wrongWhy(){ return wrongWhy; }
  };
})(HOOK);

/* =====================================================================
   PICTURES ON THE CARD (tools/trig-b-quiz/pics.js; shared with the two
   worksheets). Three drawings, each searched for the largest size that
   keeps it (labels and all) inside its frame:
     PB.sight(o)  a side view: an eye (or the top of a cliff), the dashed
                  horizontal, the line of sight, the object, the angle,
                  the measurements; marked angles with letters (which is
                  the angle of elevation?); and the wrong sketches a
                  student might draw (from the vertical, at the wrong
                  corner, from the ground instead of the eye).
     PB.plan(o)   a plan view: points with their north lines, legs with
                  arrows, bearing arcs measured clockwise from north (or
                  from north or south for a compass bearing), right angles.
     PB.rose(o)   a compass rose: N E S W, ticks every 10° or 30° (or
                  none), a ray to read, an arc, and the pointer the student
                  drags to set a bearing.
   Colours by role, as the tools: elevation purple, depression teal, the
   horizontal grey and dashed, north navy, true bearings purple, compass
   bearings teal, the unknown pink, the answer green.
   ===================================================================== */
const PB = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", hz:"#64748b", el:"#7c3aed", dep:"#0e7490", unk:"#db2777", ans:"#15803d", bad:"#dc2626",
    nav:"#1e3a8a", tru:"#7c3aed", cmp:"#0e7490", mark:"#334155", ground:"#a3a3a3", sea:"#e0f2fe", seaLine:"#7dd3fc", obj:"#64748b", objF:"#e2e8f0", leaf:"#86efac", leafS:"#16a34a", trunk:"#92400e" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const D2R = Math.PI / 180;
  /* rough width of a label at size fs */
  const tw = (s, fs) => { const t = String(s); const marks = (t.match(/[′″°.]/g) || []).length; return (t.length - marks) * fs * .56 + marks * fs * .3; };
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zθα]$/.test(s) || o.it;
    return `<text x="${f1(x)}" y="${f1(y + fs * .35)}" text-anchor="${o.anchor || "middle"}" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}" font-weight="${o.w || 750}"${o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : ""}${o.cls ? ` class="${o.cls}"` : ""}>${escT(s)}</text>`;
  };
  const line = (p, q, col, w, o) => { o = o || {}; return `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null ? ` opacity="${o.op}"` : ""}/>`; };
  /* an arc at V from screen angle a1 to a2 (radians, y down), the short way round */
  function arcD(V, a1, a2, r){
    let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    const e1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], e2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
    return { d:`M${f1(e1[0])} ${f1(e1[1])} A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}`, mid:a1 + d / 2, sw:d };
  }
  const ang = (V, P) => Math.atan2(P[1] - V[1], P[0] - V[0]);
  /* a box's place for an angle label: along the bisector, far enough out to clear both arms */
  function angLabAt(V, a1, a2, r, w, h){
    let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    const half = Math.abs(d) / 2, bi = a1 + d / 2;
    const need = (Math.max(w, h) / 2 + 3) / Math.max(.12, Math.sin(half));
    const dd = Math.max(r + h * .7 + 2, Math.min(need, r + 70));
    return [V[0] + Math.cos(bi) * dd, V[1] + Math.sin(bi) * dd];
  }
  /* search the largest scale for which layout(s) fits w × h (layout returns { bb, svg }) */
  function fit(layout, W, H, pad, hi){
    let lo = 1e-6, best = null; hi = hi || 50;
    for(let k = 0; k < 32; k++){
      const s = (lo + hi) / 2, L = layout(s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; best = L; } else hi = s;
    }
    return best || layout(lo);
  }
  const bbOf = (pts, boxes) => {
    const xs = pts.map(p => p[0]).concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = pts.map(p => p[1]).concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };

  /* =====================================================================
     SIGHT — a side view. o: { look:"up"|"down", obj, d, H, e (eye height, up only),
       lab:{ d, H, Hx (height above eye level), L, e, ang }, angCol,
       marks:[{ k, lab }] (identification: elev, vert, top, feet | dep, face, boat, boatv),
       variant: "vert" | "top" | "ground" | "boatv" (a wrong sketch), names:{ E, T } (letters),
       W, H (frame), fs, cls, aria }
     ===================================================================== */
  function sight(o){
    o = o || {};
    const W = o.W || 440, Hf = o.Hh || 260, fs = o.fs || 15, up = o.look !== "down", obj = o.obj || (up ? "tree" : "cliff");
    const d = o.d, Ht = o.H, e = up ? (o.e || 0) : 0, lab = o.lab || {}, v = o.variant || "", marks = o.marks || [];
    const acol = o.angCol || (up ? COL.el : COL.dep);
    /* model extents (metres): the object's width, the structure behind the observer */
    const span = Math.max(d, Ht);
    const bw = obj === "building" ? Math.min(d * .5, Ht * .32) : obj === "tower" ? Ht * .12 : obj === "tree" ? Ht * .26 : 0;
    const back = up ? (e ? span * .07 : span * .05) : obj === "plane" ? span * .08 : span * .16;
    function layout(s){
      const boxes = [], out = [];
      /* model → screen (origin at the foot of the observer) */
      const P = p => [p[0] * s, -p[1] * s];
      const F0 = P([0, 0]);
      /* an eye height is drawn at least a sixth of the height: 1.5 m under a 40 m tree would vanish, and the sketch is about where it sits */
      const eD = e ? Math.max(e, Ht * .16) : 0;
      const E = up ? P([0, eD]) : P([0, Ht]);                  /* the eye: on the ground, at eye height, or at the top */
      const Tg = up ? P([d, Ht]) : P([d, 0]);                 /* what is looked at */
      const Cr = up ? P([d, eD]) : P([0, 0]);                  /* the right angle */
      const foot = P([d, 0]);
      const xR = P([d + bw, 0])[0], xL = P([-back, 0])[0];
      const pts = [F0, E, Tg, Cr, foot, [xR, F0[1]], [xL, F0[1]], P([d * 1.06 + bw, 0])];
      if(up && obj === "kite") pts.push(P([d + Ht * .08, Ht + Ht * .1]));
      if(up && obj === "flag") pts.push(P([d + Ht * .22, Ht]));
      const add = (c, w, h) => { boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]); return c; };
      /* the measurements */
      const dimY = F0[1] + fs * 1.05 + (up ? 0 : 4);
      if(lab.d) out.push({ t:"dim", a:[up ? E[0] : 0, dimY], b:[foot[0], dimY], at:add([(F0[0] + foot[0]) / 2, dimY + fs * .95], tw(lab.d, fs), fs), s:lab.d, c:lab.dc });
      const hx = up ? (obj === "building" || obj === "tower" ? xR + fs * .9 : foot[0] + fs * .9 + (obj === "tree" ? bw * s * .55 : 0)) : E[0] - fs * .2;
      if(up){
        if(lab.H){ const x = hx + (lab.Hx ? fs * 1.1 + tw(lab.Hx, fs) : 0); out.push({ t:"vdim", x, a:F0[1], b:Tg[1], at:add([x + tw(lab.H, fs) / 2 + 7, (F0[1] + Tg[1]) / 2], tw(lab.H, fs), fs), s:lab.H, c:lab.Hc }); }
        if(lab.Hx) out.push({ t:"vdim", x:hx, a:Cr[1], b:Tg[1], at:add([hx + tw(lab.Hx, fs) / 2 + 7, (Cr[1] + Tg[1]) / 2], tw(lab.Hx, fs), fs), s:lab.Hx, c:lab.Hxc });
        if(e && lab.e) out.push({ t:"vdim", x:E[0] - fs * 1.1, a:F0[1], b:E[1], at:add([E[0] - fs * 1.1 - tw(lab.e, fs) / 2 - 7, (F0[1] + E[1]) / 2], tw(lab.e, fs), fs), s:lab.e });
      } else if(lab.H){
        const x = E[0] - fs * .6;
        out.push({ t:"vdim", x, a:F0[1], b:E[1], at:add([x - tw(lab.H, fs) / 2 - 7, (F0[1] + E[1]) / 2], tw(lab.H, fs), fs), s:lab.H, c:lab.Hc });
      }
      if(lab.L){
        const m = [(E[0] + Tg[0]) / 2, (E[1] + Tg[1]) / 2], dx = Tg[0] - E[0], dy = Tg[1] - E[1], l = Math.hypot(dx, dy) || 1;
        let n = [dy / l, -dx / l]; if(n[1] > 0) n = [-n[0], -n[1]];
        const w = tw(lab.L, fs), dd = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs / 2 + 6;
        out.push({ t:"lab", at:add([m[0] + n[0] * dd, m[1] + n[1] * dd], w, fs), s:lab.L, c:lab.Lc });
      }
      /* the angle (or a wrong one) */
      const r = Math.max(18, Math.min(34, Math.hypot(Tg[0] - E[0], Tg[1] - E[1]) * .2));
      const hzDir = 0;                                         /* the horizontal points right, towards the object */
      const arcAt = (V, a1, a2, txt, col, rr) => {
        const A = arcD(V, a1, a2, rr || r), w = tw(txt || "", fs);
        const at = txt ? add(angLabAt(V, a1, a1 + A.sw, rr || r, w, fs), w, fs) : null;
        out.push({ t:"arc", V, a1, sw:A.sw, r:rr || r, at, s:txt, c:col });
      };
      const losE = ang(E, Tg), losT = ang(Tg, E);
      let G = null;                                            /* the ground-sight line (the wrong sketch from the feet) */
      if(lab.ang != null && v !== "ground"){
        if(v === "vert") arcAt(E, up ? -Math.PI / 2 : Math.PI / 2, losE, lab.ang, acol);
        else if(v === "top") arcAt(Tg, up ? Math.PI / 2 : -Math.PI / 2, losT, lab.ang, acol);
        else if(v === "boatv") arcAt(Tg, -Math.PI / 2, losT, lab.ang, acol);
        else arcAt(E, hzDir, losE, lab.ang, acol);
      }
      if(v === "ground" && lab.ang != null){ G = true; arcAt(F0, 0, ang(F0, Tg), lab.ang, acol); }
      /* marked angles with letters */
      marks.forEach((mk, i) => {
        const rr = r * (1 + i * .12), lt = mk.lab;
        if(mk.k === "elev" || mk.k === "dep") arcAt(E, 0, losE, lt, COL.mark, rr);
        else if(mk.k === "vert") arcAt(E, -Math.PI / 2, losE, lt, COL.mark, rr);
        else if(mk.k === "face") arcAt(E, Math.PI / 2, losE, lt, COL.mark, rr);
        else if(mk.k === "top") arcAt(Tg, Math.PI / 2, losT, lt, COL.mark, rr);
        else if(mk.k === "feet") arcAt(F0, 0, ang(F0, Tg), lt, COL.mark, rr);
        else if(mk.k === "boat") arcAt(Tg, Math.PI, losT, lt, COL.mark, rr);
        else if(mk.k === "boatv") arcAt(Tg, -Math.PI / 2, losT, lt, COL.mark, rr);
      });
      const needV = v === "vert" && up || marks.some(m => m.k === "vert"), needF = G || marks.some(m => m.k === "feet"), needBV = v === "boatv" || marks.some(m => m.k === "boatv");
      if(o.names){ const nm = o.names; if(nm.E) out.push({ t:"let", at:add([E[0] - fs * .9, E[1] - fs * .9], fs, fs), s:nm.E }); if(nm.T) out.push({ t:"let", at:add([Tg[0] + fs * .9, Tg[1] - fs * .8], fs, fs), s:nm.T }); }
      const allPts = pts.concat(needV ? [[E[0], E[1] - r * 2.2]] : []);
      return { bb:bbOf(allPts, boxes), F0, E, Tg, Cr, foot, xR, xL, out, s, P, r, needV, needF, needBV, G };
    }
    const L = fit(layout, W, Hf, 6);
    const dx = (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0], dy = (Hf - (L.bb[3] - L.bb[1])) / 2 - L.bb[1];
    const m = p => [p[0] + dx, p[1] + dy];
    const { F0, E, Tg, Cr, foot, s } = { F0:m(L.F0), E:m(L.E), Tg:m(L.Tg), Cr:m(L.Cr), foot:m(L.foot), s:L.s };
    const P = p => m(L.P(p)), gx0 = 2, gx1 = W - 2, gy = F0[1];
    let h = `<svg class="pcPic pbSight${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${Hf}" role="img" aria-label="${escT(o.aria || (up ? "Looking up at an object" : "Looking down from a height"))}">`;
    /* the ground (or the sea) */
    const sea = !up && /cliff|lighthouse/.test(obj);
    if(sea) h += `<rect x="${f1(F0[0])}" y="${f1(gy)}" width="${f1(gx1 - F0[0])}" height="${f1(Math.max(4, Hf - gy))}" fill="${COL.sea}"/>` + line([F0[0], gy], [gx1, gy], COL.seaLine, 2);
    h += line([gx0, gy], [sea ? F0[0] : gx1, gy], COL.ground, 2.2);
    /* the object or the structure */
    const H0 = Ht;
    if(up){
      const fx = foot[0];
      if(obj === "tree"){ const tr = Math.max(3, H0 * .05 * s); h += `<rect x="${f1(fx - tr / 2)}" y="${f1(P([0, H0 * .45])[1])}" width="${f1(tr)}" height="${f1(gy - P([0, H0 * .45])[1])}" fill="${COL.trunk}"/>`;
        const cr = H0 * .27 * s; h += `<ellipse cx="${f1(fx)}" cy="${f1(Tg[1] + cr * 1.05)}" rx="${f1(cr * .95)}" ry="${f1(cr * 1.05)}" fill="${COL.leaf}" stroke="${COL.leafS}" stroke-width="1.5"/>`; }
      else if(obj === "building" || obj === "tower"){ const w = (obj === "tower" ? H0 * .12 : Math.min(d * .5, H0 * .32)) * s; h += `<rect x="${f1(fx)}" y="${f1(Tg[1])}" width="${f1(w)}" height="${f1(gy - Tg[1])}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.6"/>`;
        if(obj === "building"){ const nx = Math.max(1, Math.floor(w / 16)), ny = Math.max(1, Math.floor((gy - Tg[1]) / 18)); for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) h += `<rect x="${f1(fx + 4 + i * (w - 6) / nx)}" y="${f1(Tg[1] + 5 + j * (gy - Tg[1] - 8) / ny)}" width="${f1(Math.max(2, (w - 6) / nx - 5))}" height="${f1(Math.max(2, (gy - Tg[1] - 8) / ny - 7))}" fill="#bfdbfe" opacity=".8"/>`; } }
      else if(obj === "flag"){ h += line([fx, gy], Tg, COL.obj, 2.6) + `<path d="M${f1(fx)} ${f1(Tg[1])} l${f1(H0 * .2 * s)} ${f1(H0 * .06 * s)} l${f1(-H0 * .2 * s)} ${f1(H0 * .12 * s)}z" fill="#f87171"/>`; }
      else if(obj === "kite"){ const k = Math.max(7, H0 * .07 * s); h += `<path d="M${f1(Tg[0])} ${f1(Tg[1] - k)} L${f1(Tg[0] + k * .7)} ${f1(Tg[1])} L${f1(Tg[0])} ${f1(Tg[1] + k * 1.3)} L${f1(Tg[0] - k * .7)} ${f1(Tg[1])}z" fill="#fde68a" stroke="#d97706" stroke-width="1.5"/>`; h += line([fx, gy], Tg, COL.soft, 1.2, { dash:"3 4" }); }
      else if(obj === "drone"){ const k = 9; h += `<rect x="${f1(Tg[0] - k)}" y="${f1(Tg[1] - 3)}" width="${f1(2 * k)}" height="6" rx="3" fill="#334155"/>` + line([Tg[0] - k - 4, Tg[1] - 5], [Tg[0] - k + 5, Tg[1] - 5], "#334155", 2) + line([Tg[0] + k - 5, Tg[1] - 5], [Tg[0] + k + 4, Tg[1] - 5], "#334155", 2); h += line([fx, gy], Tg, COL.soft, 1.2, { dash:"3 4" }); }
      /* the person (or a point on the ground) */
      if(e){ const hd = Math.min(7, Math.max(3.5, (gy - E[1]) * .18)), by = E[1] + hd; h += `<circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="${f1(hd)}" fill="#fff" stroke="${COL.ink}" stroke-width="1.6"/>`
        + line([E[0], by], [E[0], gy - (gy - by) * .42], COL.ink, 1.8) + line([E[0], gy - (gy - by) * .42], [E[0] - hd * .8, gy], COL.ink, 1.8) + line([E[0], gy - (gy - by) * .42], [E[0] + hd * .8, gy], COL.ink, 1.8)
        + line([E[0] - hd, by + (gy - by) * .22], [E[0] + hd, by + (gy - by) * .22], COL.ink, 1.6); }
      else h += `<circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="3.6" fill="${COL.ink}"/>`;
    } else {
      const x0 = m([L.xL, 0])[0];
      if(obj === "cliff" || obj === "lookout"){ h += `<path d="M${f1(x0 - 4)} ${f1(gy + 2)} L${f1(F0[0])} ${f1(gy + 2)} L${f1(E[0])} ${f1(E[1])} L${f1(x0 - 4)} ${f1(E[1] - 3)}z" fill="#d6d3d1" stroke="#78716c" stroke-width="1.6"/>`; }
      else if(obj === "lighthouse"){ const w = Math.max(10, (F0[0] - x0) * .7); h += `<path d="M${f1(F0[0] - w)} ${f1(gy)} L${f1(F0[0])} ${f1(gy)} L${f1(E[0] - w * .1)} ${f1(E[1])} L${f1(F0[0] - w * .9)} ${f1(E[1])}z" fill="#fff" stroke="${COL.obj}" stroke-width="1.6"/>`
        + `<rect x="${f1(F0[0] - w * .95)}" y="${f1(E[1] - 11)}" width="${f1(w * .9)}" height="11" fill="#fde68a" stroke="${COL.obj}" stroke-width="1.4"/>`; }
      else if(obj === "balcony"){ h += `<rect x="${f1(x0)}" y="${f1(E[1] - 6)}" width="${f1(F0[0] - x0)}" height="${f1(gy - E[1] + 6)}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.6"/>` + line([E[0], E[1] - 2], [E[0] + 10, E[1] - 2], COL.obj, 2); }
      else if(obj === "plane"){ h += `<path d="M${f1(E[0] - 16)} ${f1(E[1])} L${f1(E[0] + 10)} ${f1(E[1] - 2)} L${f1(E[0] + 14)} ${f1(E[1] + 2)} L${f1(E[0] - 16)} ${f1(E[1] + 4)}z" fill="#334155"/>` + line(E, F0, COL.soft, 1.3, { dash:"4 4" }); }
      else { h += `<rect x="${f1(x0)}" y="${f1(E[1])}" width="${f1(F0[0] - x0)}" height="${f1(gy - E[1])}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.6"/>`; }
      /* the target */
      const tg = o.target || (obj === "balcony" ? "car" : obj === "plane" ? "runway" : obj === "lookout" ? "tent" : "boat");
      if(tg === "boat" || tg === "ship"){ const k = 10; h += `<path d="M${f1(Tg[0] - k)} ${f1(Tg[1] - 5)} L${f1(Tg[0] + k)} ${f1(Tg[1] - 5)} L${f1(Tg[0] + k * .6)} ${f1(Tg[1] + 1)} L${f1(Tg[0] - k * .6)} ${f1(Tg[1] + 1)}z" fill="#475569"/>` + line([Tg[0] - 2, Tg[1] - 5], [Tg[0] - 2, Tg[1] - 16], "#475569", 1.6) + `<path d="M${f1(Tg[0] - 1)} ${f1(Tg[1] - 15)} L${f1(Tg[0] + 7)} ${f1(Tg[1] - 7)} L${f1(Tg[0] - 1)} ${f1(Tg[1] - 7)}z" fill="#fff" stroke="#475569" stroke-width="1"/>`; }
      else if(tg === "car"){ h += `<rect x="${f1(Tg[0] - 11)}" y="${f1(Tg[1] - 8)}" width="22" height="6" rx="2" fill="#2563eb"/><rect x="${f1(Tg[0] - 6)}" y="${f1(Tg[1] - 12)}" width="12" height="5" rx="2" fill="#2563eb"/>`; }
      else if(tg === "tent"){ h += `<path d="M${f1(Tg[0] - 10)} ${f1(Tg[1])} L${f1(Tg[0])} ${f1(Tg[1] - 12)} L${f1(Tg[0] + 10)} ${f1(Tg[1])}z" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/>`; }
      else if(tg === "runway"){ h += line([Tg[0], Tg[1]], [Math.min(W - 4, Tg[0] + 60), Tg[1]], "#334155", 4); }
      h += `<circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="3.4" fill="${COL.ink}"/>`;
    }
    /* the horizontal at eye level (or at the top) and the line of sight */
    const hzEnd = up ? [Math.max(Cr[0], Tg[0]) + (L.xR - L.foot[0]) + 10, E[1]] : [Math.max(Tg[0] + 14, Tg[0] + (Tg[0] - E[0]) * .06), E[1]];
    if(!(L.G)) h += line(E, hzEnd, COL.hz, 1.8, { dash:"7 5" });
    else h += line(F0, [hzEnd[0], F0[1]], COL.hz, 1.8, { dash:"7 5" });
    if(L.needV) h += line(E, [E[0], E[1] - L.r * 2.4], COL.soft, 1.4, { dash:"3 3" });
    if(L.needBV) h += line(Tg, [Tg[0], Tg[1] - L.r * 2.4], COL.soft, 1.4, { dash:"3 3" });
    if(L.needF && !(L.G)) h += line(F0, Tg, COL.soft, 1.4, { dash:"3 3" });
    h += L.G ? line(F0, Tg, COL.ink, 2.4) : line(E, Tg, COL.ink, 2.4);
    /* the right angle (where the vertical through the target meets the horizontal) */
    if(o.right !== false && !L.G){ const q = 9, a = up ? [-1, 0] : [1, 0], b = up ? [0, 1] : [0, -1], C = up ? Cr : Cr;
      if(up && Math.abs(Cr[1] - gy) < 2) {} else if(up || obj !== "plane") h += `<path d="M${f1(C[0] + a[0] * q)} ${f1(C[1] + a[1] * q)} L${f1(C[0] + a[0] * q + b[0] * q)} ${f1(C[1] + a[1] * q + b[1] * q)} L${f1(C[0] + b[0] * q)} ${f1(C[1] + b[1] * q)}" fill="none" stroke="#475569" stroke-width="1.4"/>`;
      if(up && e && !(o.right === "ground")) h += line(foot, Cr, COL.soft, 1, { dash:"2 3" }); }
    L.out.forEach(it => {
      const mv = p => p ? m(p) : p;
      if(it.t === "arc"){ h += `<path d="${arcD(m(it.V), it.a1, it.a1 + it.sw, it.r).d}" fill="none" stroke="${it.c}" stroke-width="2.2"/>`;
        if(it.at){ const c = mv(it.at); h += tx(c[0], c[1], it.s, fs, it.c, { halo:true }); } }
      else if(it.t === "dim"){ const a = mv(it.a), b = mv(it.b), c = mv(it.at); h += line(a, b, COL.muted, 1.2) + line([a[0], a[1] - 4], [a[0], a[1] + 4], COL.muted, 1.2) + line([b[0], b[1] - 4], [b[0], b[1] + 4], COL.muted, 1.2) + tx(c[0], c[1], it.s, fs, it.c || COL.ink); }
      else if(it.t === "vdim"){ const x = it.x + dx, a = it.a + dy, b = it.b + dy, c = mv(it.at); h += line([x, a], [x, b], COL.muted, 1.2) + line([x - 4, a], [x + 4, a], COL.muted, 1.2) + line([x - 4, b], [x + 4, b], COL.muted, 1.2) + tx(c[0], c[1], it.s, fs, it.c || COL.ink, { halo:true }); }
      else if(it.t === "lab"){ const c = mv(it.at); h += tx(c[0], c[1], it.s, fs, it.c || COL.ink, { halo:true }); }
      else if(it.t === "let"){ const c = mv(it.at); h += tx(c[0], c[1], it.s, fs, COL.muted, { it:true }); }
    });
    return h + `</svg>`;
  }

  /* =====================================================================
     PLAN — a plan view. o: { pts:{ K:[x, y] } (y is north), names:{ K:"S" }, segs:[{ a, b, lab, arrow, dash, col, w }],
       norths:[K] (a north line at each), souths:[K] (carried on to south, dashed), arcs:[{ at, b0, sw, lab, col }]
       (b0 a bearing, sw clockwise degrees; negative = anticlockwise), rights:[[at, a, b]], W, H, fs, nl (north line px), cls, aria }
     ===================================================================== */
  function plan(o){
    o = o || {};
    const W = o.W || 400, Hf = o.Hh || 300, fs = o.fs || 15, pts = o.pts, keys = Object.keys(pts);
    const NL = o.nl || Math.min(W, Hf) * .26;
    const cen0 = [keys.reduce((t, k) => t + pts[k][0], 0) / keys.length, keys.reduce((t, k) => t + pts[k][1], 0) / keys.length];
    function layout(s){
      const P = {}; keys.forEach(k => { P[k] = [pts[k][0] * s, -pts[k][1] * s]; });
      const boxes = [], all = keys.map(k => P[k]), out = [];
      const add = (c, w, h) => { boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]); return c; };
      const cen = [cen0[0] * s, -cen0[1] * s];
      (o.norths || []).forEach(k => { all.push([P[k][0], P[k][1] - NL - fs * 1.1]); add([P[k][0], P[k][1] - NL - fs * .7], fs, fs); });
      (o.souths || []).forEach(k => { all.push([P[k][0], P[k][1] + NL * .8]); });
      (o.segs || []).forEach(g => { if(!g.lab) return; const a = P[g.a], b = P[g.b], mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dxs = b[0] - a[0], dys = b[1] - a[1], l = Math.hypot(dxs, dys) || 1;
        let n = [-dys / l, dxs / l]; if((mm[0] - cen[0]) * n[0] + (mm[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
        if(g.side === "in") n = [-n[0], -n[1]];
        const w = tw(g.lab, fs), dd = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs / 2 + 5; out.push({ t:"slab", g, at:add([mm[0] + n[0] * dd, mm[1] + n[1] * dd], w, fs) }); });
      /* lines a label must keep off: the legs and the north lines */
      const lines = [];
      (o.segs || []).forEach(g => lines.push([P[g.a], P[g.b]]));
      (o.norths || []).forEach(k => lines.push([P[k], [P[k][0], P[k][1] - NL]]));
      const segD = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1; let t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2; t = Math.max(0, Math.min(1, t)); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
      const clash = (c, w, h) => { const B = [c[0] - w / 2 - 2, c[1] - h / 2 - 1, c[0] + w / 2 + 2, c[1] + h / 2 + 1];
        if(boxes.some(b => B[0] < b[2] && B[2] > b[0] && B[1] < b[3] && B[3] > b[1])) return true;
        return lines.some(([a, b]) => segD(c, a, b) < Math.min(w, h) / 2 + 1 || [[B[0], B[1]], [B[2], B[1]], [B[0], B[3]], [B[2], B[3]]].some(q => segD(q, a, b) < 1.5)); };
      /* the first place, in order of preference, that clashes with nothing (else the first) */
      const place = (cands, w, h) => add(cands.find(c => !clash(c, w, h)) || cands[0], w, h);
      (o.arcs || []).forEach(A => { const V = P[A.at], r = A.r || Math.min(34, NL * .62), w = tw(A.lab || "", fs);
        const a1 = (A.b0 - 90) * D2R, mid = (A.b0 + A.sw / 2 - 90) * D2R, ab = Math.abs(A.sw) * D2R;
        const dd = Math.max(r + fs * .9, Math.min(r + 60, (Math.max(w, fs) / 2 + 3) / Math.max(.15, Math.sin(Math.min(Math.PI / 2, ab / 2))) ));
        let at = null;
        if(A.lab){ const cands = [];
          for(const k of [0, 1, 2, 3]) for(const f of [0, .28, -.28, .45, -.45]){ const an = mid + f * Math.min(1, ab / 2 + .2) * Math.sign(A.sw || 1), R0 = dd + k * fs * .6; cands.push([V[0] + Math.cos(an) * R0, V[1] + Math.sin(an) * R0]); }
          at = place(cands, w, fs); }
        out.push({ t:"arc", A, V, r, at, a1 }); });
      keys.forEach(k => { const nm = (o.names || {})[k]; if(!nm) return; let dir = [P[k][0] - cen[0], P[k][1] - cen[1]]; const l = Math.hypot(dir[0], dir[1]);
        dir = l < 1 ? [-.7, .7] : [dir[0] / l, dir[1] / l]; if(dir[1] < -.5 && (o.norths || []).includes(k)) dir = [dir[0] < 0 ? -1 : 1, 0];
        const a0 = Math.atan2(dir[1], dir[0]), cands = [];
        for(const f of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) for(const R0 of [1.05, 1.5]) cands.push([P[k][0] + Math.cos(a0 + f) * fs * R0, P[k][1] + Math.sin(a0 + f) * fs * R0]);
        out.push({ t:"name", k, at:place(cands, fs * 1.1, fs) }); });
      return { bb:bbOf(all, boxes), P, out, s };
    }
    const L = fit(layout, W, Hf, 6, 400);
    /* o.tight crops the picture to what is drawn (sketches side by side: no empty margins to shrink them) */
    const pad = 8, Wv = o.tight ? Math.ceil(L.bb[2] - L.bb[0] + 2 * pad) : W, Hv = o.tight ? Math.ceil(L.bb[3] - L.bb[1] + 2 * pad) : Hf;
    const dx = o.tight ? pad - L.bb[0] : (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0], dy = o.tight ? pad - L.bb[1] : (Hf - (L.bb[3] - L.bb[1])) / 2 - L.bb[1];
    const m = p => [p[0] + dx, p[1] + dy], P = {}; keys.forEach(k => { P[k] = m(L.P[k]); });
    let h = `<svg class="pcPic pbPlan${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${Wv} ${Hv}" role="img" aria-label="${escT(o.aria || "A plan view with north lines")}">`;
    if(o.grid){ for(let x = 20; x < W; x += 20) h += line([x, 0], [x, Hf], "#eef2f7", 1); for(let y = 20; y < Hf; y += 20) h += line([0, y], [W, y], "#eef2f7", 1); }
    (o.souths || []).forEach(k => { h += line(P[k], [P[k][0], P[k][1] + NL * .8], COL.nav, 1.4, { dash:"5 4", op:.7 }); });
    (o.norths || []).forEach(k => { const a = P[k], b = [a[0], a[1] - NL]; h += line(a, b, COL.nav, 1.8) + `<path d="M${f1(b[0])} ${f1(b[1] - 7)} L${f1(b[0] - 4.5)} ${f1(b[1] + 2)} L${f1(b[0] + 4.5)} ${f1(b[1] + 2)}z" fill="${COL.nav}"/>` + tx(b[0], b[1] - fs * .75 - 4, "N", fs * .9, COL.nav, { w:850 }); });
    (o.rights || []).forEach(([c, a, b]) => { const C = P[c], u = (k) => { const v = [P[k][0] - C[0], P[k][1] - C[1]], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }, ua = u(a), ub = u(b), q = 9;
      h += `<path d="M${f1(C[0] + ua[0] * q)} ${f1(C[1] + ua[1] * q)} L${f1(C[0] + ua[0] * q + ub[0] * q)} ${f1(C[1] + ua[1] * q + ub[1] * q)} L${f1(C[0] + ub[0] * q)} ${f1(C[1] + ub[1] * q)}" fill="none" stroke="#475569" stroke-width="1.4"/>`; });
    L.out.filter(x => x.t === "arc").forEach(it => { const A = it.A, V = P[A.at], a1 = it.a1, a2 = (A.b0 + A.sw - 90) * D2R, r = it.r, big = Math.abs(A.sw) > 180 ? 1 : 0;
      const e1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], e2 = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
      h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(r)} ${f1(r)} 0 ${big} ${A.sw > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${A.col || COL.tru}" stroke-width="2.2"/>`;
      if(it.at){ const c = m(it.at); h += tx(c[0], c[1], A.lab, fs, A.col || COL.tru, { halo:true }); } });
    (o.segs || []).forEach(g => { const a = P[g.a], b = P[g.b], col = g.col || COL.ink; h += line(a, b, col, g.w || 2.6, { dash:g.dash });
      if(g.arrow){ const mm = [a[0] + (b[0] - a[0]) * .6, a[1] + (b[1] - a[1]) * .6], an = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 8;
        h += `<path d="M${f1(mm[0] + Math.cos(an) * k)} ${f1(mm[1] + Math.sin(an) * k)} L${f1(mm[0] + Math.cos(an + 2.6) * k)} ${f1(mm[1] + Math.sin(an + 2.6) * k)} L${f1(mm[0] + Math.cos(an - 2.6) * k)} ${f1(mm[1] + Math.sin(an - 2.6) * k)}z" fill="${col}"/>`; } });
    L.out.filter(x => x.t === "slab").forEach(it => { const c = m(it.at); h += tx(c[0], c[1], it.g.lab, fs, it.g.lc || COL.ink, { halo:true }); });
    keys.forEach(k => { h += `<circle cx="${f1(P[k][0])}" cy="${f1(P[k][1])}" r="3.8" fill="${COL.ink}"/>`; });
    L.out.filter(x => x.t === "name").forEach(it => { const c = m(it.at); h += tx(c[0], c[1], o.names[it.k], fs * 1.02, COL.ink, { w:850, halo:true }); });
    return h + `</svg>`;
  }

  /* =====================================================================
     ROSE — a compass rose. o: { r (px), ticks: 10 | 30 | 90 | 0, step5 (minor ticks every 5°), nums (000, 090… on the 30° ticks),
       letters (N E S W; default on), ray:{ b, lab, col }, arc:{ b0, sw, lab, col }, ptr (a bearing for the pointer, or null),
       ptrCol, hint (a faint pointer at north), north (only the north arrow and a dot: draw your own), blank (nothing but a dot),
       key:{ b, lab } (paper key: the line drawn in green), cls, aria, live (a pointer the student drags) }
     ===================================================================== */
  function rose(o){
    o = o || {};
    const r = o.r || 92, fs = o.fs || 14, pad = fs * 2.2, S = 2 * (r + pad), c = [S / 2, S / 2];
    const at = (b, rr) => [c[0] + rr * Math.sin(b * D2R), c[1] - rr * Math.cos(b * D2R)];
    let h = `<svg class="pcPic pbRose${o.cls ? " " + o.cls : ""}${o.live ? " live" : ""}" viewBox="0 0 ${f1(S)} ${f1(S)}" role="img" aria-label="${escT(o.aria || "A compass rose")}">`;
    if(o.blank){ h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3.2" fill="${COL.ink}"/>`; }
    else if(o.north){ h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3.2" fill="${COL.ink}"/>` + line(c, at(0, r), COL.nav, 1.8) + `<path d="M${f1(c[0])} ${f1(c[1] - r - 8)} l-4.5 9 h9z" fill="${COL.nav}"/>` + tx(c[0], c[1] - r - fs * 1.15, "N", fs, COL.nav, { w:850 }); }
    else {
      h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>`;
      const T = o.ticks == null ? 10 : o.ticks;
      if(T){ for(let b = 0; b < 360; b += (o.step5 ? 5 : T)){ const major = b % 90 === 0, mid = b % 30 === 0, k = major ? 12 : mid ? 9 : b % 10 === 0 ? 6 : 3.5;
        h += line(at(b, r), at(b, r - k), major ? "#475569" : "#94a3b8", major ? 1.8 : 1.1);
        if(o.nums && mid && !major) { const p = at(b, r - k - fs * .75); h += tx(p[0], p[1], String(b).padStart(3, "0"), fs * .62, COL.muted, { w:700 }); } } }
      h += line(at(0, r * .12), at(0, r), "#cbd5e1", 1) + line(at(90, r * .12), at(90, r), "#cbd5e1", 1) + line(at(180, r * .12), at(180, r), "#cbd5e1", 1) + line(at(270, r * .12), at(270, r), "#cbd5e1", 1);
      if(o.letters !== false){ [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(([L0, b]) => { const p = at(b, r + fs * .95); h += tx(p[0], p[1], L0, fs, b === 0 ? COL.nav : COL.muted, { w:850 }); }); }
      h += `<path d="M${f1(c[0])} ${f1(c[1] - r - 1)} l-4 -0.5 4 -9 4 9z" fill="${COL.nav}"/>`;
      h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3.2" fill="${COL.ink}"/>`;
    }
    if(o.arc){ const A = o.arc, rr = A.r || r * .42, a1 = (A.b0 - 90) * D2R, a2 = (A.b0 + A.sw - 90) * D2R, big = Math.abs(A.sw) > 180 ? 1 : 0;
      const e1 = [c[0] + rr * Math.cos(a1), c[1] + rr * Math.sin(a1)], e2 = [c[0] + rr * Math.cos(a2), c[1] + rr * Math.sin(a2)];
      h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(rr)} ${f1(rr)} 0 ${big} ${A.sw > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${A.col || COL.tru}" stroke-width="2.4"/>`;
      if(A.from != null) h += line(c, at(A.from, r * .98), A.col || COL.tru, 1.2, { dash:"4 4" });
      if(A.lab){ const mid = A.b0 + A.sw / 2, w = tw(A.lab, fs), dd = rr + fs * .75 + w * .5 * Math.abs(Math.sin(mid * D2R)) + 2;
        const p = at(mid, Math.min(dd, r - fs * .6)); h += tx(p[0], p[1], A.lab, fs, A.col || COL.tru, { halo:true }); } }
    if(o.ray){ const R0 = o.ray, end = at(R0.b, r * (o.blank || o.north ? .95 : .98)); h += line(c, end, R0.col || COL.ink, 2.6) + `<circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="4" fill="${R0.col || COL.ink}"/>`;
      if(R0.lab){ const p = at(R0.b, r * .98 + fs * (Math.abs(Math.sin(R0.b * D2R)) > .3 ? 1.25 : .95)); const q = at(R0.b + (R0.b % 90 < 10 || R0.b % 90 > 80 ? 9 : 0), r + fs * 1.1); h += tx((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, R0.lab, fs, R0.col || COL.ink, { w:850, it:true, halo:true }); } }
    /* the key: one line (o.key) or several (o.keys), drawn in green; arc:{ b0, sw } for a compass bearing (from north or south) */
    (o.keys || (o.key ? [o.key] : [])).forEach((K, ki) => { const end = at(K.b, r * .98); h += line(c, end, COL.ans, 2.6) + `<circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="3.6" fill="${COL.ans}"/>`;
      if(K.arc !== false){ const b0 = K.arc && K.arc.b0 != null ? K.arc.b0 : 0, sw = K.arc && K.arc.sw != null ? K.arc.sw : K.b, rr = r * (.3 + ki * .1);
        const a1 = (b0 - 90) * D2R, a2 = (b0 + sw - 90) * D2R, big = Math.abs(sw) > 180 ? 1 : 0, e1 = [c[0] + rr * Math.cos(a1), c[1] + rr * Math.sin(a1)], e2 = [c[0] + rr * Math.cos(a2), c[1] + rr * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(rr)} ${f1(rr)} 0 ${big} ${sw > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${COL.ans}" stroke-width="1.8"/>`; }
      if(K.lab){ const p = at(K.b, r + fs * 1.25); h += tx(p[0], p[1], K.lab, fs * .9, COL.ans, { halo:true, w:850 }); } });
    if(o.live){
      if(o.ptr != null){ const end = at(o.ptr, r * .92); h += line(c, end, o.ptrCol || COL.unk, 3.4) + `<circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="7.5" fill="${o.ptrCol || COL.unk}" stroke="#fff" stroke-width="2" class="rKnob"/>`; }
      else { const end = at(0, r * .92); h += line(c, end, "#f9a8d4", 2.4, { dash:"5 5" }); }
      h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r + pad * .6)}" fill="transparent" class="rHit"/>`;
    }
    return h + `</svg>`;
  }
  /* the bearing from the rose's centre to a point in its viewBox (for dragging) */
  function roseBearing(svg, clientX, clientY){
    const vb = svg.viewBox.baseVal, rc = svg.getBoundingClientRect();
    const x = (clientX - rc.left) / rc.width * vb.width, y = (clientY - rc.top) / rc.height * vb.height;
    return (Math.atan2(x - vb.width / 2, -(y - vb.height / 2)) / D2R + 360) % 360;
  }
  return { sight, plan, rose, roseBearing, COL, tw, tx, line, f1, arcD, angLabAt };
})();

/* @@ENGINE-NAMES@@ */
const LU = ENG.lul, WW = ENG.wwb;
const { toDMS, nearestMin, angS, angV, vs, fx, ap4, calcShow, numKeys, angKeys, RAT, NAME, FN, INV, sinD, cosD, tanD, atanD, otherRole, ratioFor, isInt,
  niceIn, fromAngle, fromSides, roundAng, QROLE, QW, LOOKW, CTX2I } = LU;
const { tb, compOf, compS, fromComp, backB, vecOf, QUART, eqT2C, eqC2T, n360, offAxis, AB, TRIPLES, DIRW } = WW;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x and θ in italics, a fraction */
const XV = `<i class="mv cUnk">x</i>`, TH = `<i class="mv">θ</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const FNW = { sin:"sine", cos:"cosine", tan:"tangent" };
const ratioWords = fn => `${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}`;
/* a bearing in its colours: true purple, compass teal */
const TBH = b => `<span class="cTru">${tb(b)}</span>`, CBH = b => `<span class="cCmp">${compS(b)}</span>`;
const dpWords = dp => dp === 0 ? "to the nearest whole number" : dp === 1 ? "to 1 decimal place" : "to 2 decimal places";

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "").replace(/^\$/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };
/* an angle typed into the degrees box all at once: 38°41′, 38° 41, 38 41 */
function splitDMS(raw){
  const m = String(raw || "").replace(/[\s ]+/g, " ").trim().match(/^(\d{1,2})\s*(?:°|\s)\s*(\d{1,2}(?:\.\d+)?)\s*[′'’]?$/);
  return m ? { d:+m[1], m:+m[2] } : null;
}

/* =====================================================================
   QUESTIONS — the sightings and the journeys come from the teaching
   tools' own makeQ and derive (the same contexts, angles, lengths and
   calculator keys), so the answer and the model agree. An item:
   { cat, eng ("lul", "wwb" or null), mq (the tool's question, or null),
   R (the tool's derive of it), stop (the step the model stops at before
   checking), start (the step it opens on), set (the tool's settings for
   the model), maskV (values hidden until the question is checked), q (the
   question), pic (a picture on the card), lines (the answer line, with
   @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? (o.eng || "lul") : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "" };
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
/* a choice: the right one first, shuffled (keep: in the order given); pics: the choices are pictures */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* a true bearing: drag the pointer on a compass rose, or type three digits.
   o: { ans (whole degrees), slips:[{ x, msg }] (bearings), roseOnly (set the pointer: the box is hidden, the pointer snaps to o.step), step, pre,
        ref:{ b, lab } (a grey line already on the rose), readout:"true"|"comp" (the pointer's bearing shown under the rose as it turns), keyLab } */
const bDiff = (a, b) => { const d = Math.abs(n360(a) - n360(b)) % 360; return Math.min(d, 360 - d); };
function BEAR(o){
  const st = stepOf(o.cat, "bear", { ans:n360(Math.round(o.ans)), slips:(o.slips || []).filter(s => isFinite(s.x) && bDiff(s.x, o.ans) >= .5).map(s => ({ x:n360(s.x), msg:s.msg })),
    roseOnly:!!o.roseOnly, snap:o.step || 1, tol:o.tol || 0, ptr:null, val:"", why:o.why, rose:o.rose === true || !!o.roseOnly, pre:o.pre || "",
    ref:o.ref || null, readout:o.readout || "", keyLab:o.keyLab || "" });
  return itemOf(o, [], st);
}
/* a compass bearing: N or S, the angle, E or W. o: { b (the bearing it is), slips:[{ f, a, t, msg }] } */
function COMP(o){
  const c = compOf(o.b);
  return itemOf(o, [], stepOf(o.cat, "comp", { cf:c.f, ca:Math.round(c.a), ct:c.t, slips:o.slips || [], cv:{ f:"", a:"", t:"" }, why:o.why }));
}

/* ---------- the tools' settings for the model: no class votes, estimates or drags (they need the class) ---------- */
const luSet = (tab, o) => Object.assign({ tab, look:"mix", find:"mix", eye:"mix", kind:"mix", ang:"deg", dp:1, ar:"deg", pred:false, est:false, wrong:true, soh:false }, o || {});
const wwSet = (tab, o) => Object.assign({ tab, conv:"mix", prob:"mix", legs:"mix", find:"mix", dp:1, pred:false, comp:true, grid:true, soh:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way on a calculator: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
const edgyMin = x => { const t = (x * 60) % 1; return Math.abs(t - .5) < .04; };
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
const EARLYMSG = w => `Very close, but you rounded ${w} before you finished. Keep the calculator's full value (or use Ans) and round only at the end.`;
const radV = { sin:Math.sin, cos:Math.cos, tan:Math.tan };
const radInv = { sin:Math.asin, cos:Math.acos, tan:Math.atan };
const R2D = 180 / Math.PI;
/* =====================================================================
   ELEVATION AND DEPRESSION — "identify and describe angles of elevation
   and depression" and "solve practical problems". The sightings are the
   Look Up, Look Down tool's own (its contexts, its numbers, its keys).
   The model: the tool's tab 1 (up or down, from the horizontal, alternate
   angles) for ANOTHER sighting when the question is about naming the
   angle; the tool's tab 2 (sketch it, find the right triangle, move the
   angle in, lift it out, solve it) or tab 3 (two sightings) for THIS
   question, stopping before the answer, whose figures read "?".
   ===================================================================== */
const LUC = q => LU.CTX2I[q.ctx];
/* a sighting from the tool: o = { look, find, eye ("yes" | "no" | "mix"), ang ("deg" | "min"), dp, not:[ctx ids], only:[ctx ids], test(q, R) } */
function gen2(o){
  o = o || {};
  const set = luSet(2, { look:o.look || "mix", find:o.find || "mix", eye:o.eye || "mix", ang:o.ang || "deg", dp:o.dp || 1, ar:o.ar || "deg" });
  for(let t = 0; t < 300; t++){
    const q = LU.makeQ(2, set);
    if(!q || q.tab !== 2 || !LU.okQ(q).ok) continue;
    if(o.find && o.find !== "mix" && q.find !== o.find) continue;
    if(o.not && o.not.includes(q.ctx)) continue;
    if(o.only && !o.only.includes(q.ctx)) continue;
    if(o.eye === "yes" && !q.e) continue;
    if(o.eye === "no" && q.e) continue;
    const R = LU.derive(q);
    /* never an answer that is already a number in the words: it reads as an echo, and the model would show it */
    const ansS = q.find === "side" ? r10(R.ans, set.dp).toFixed(set.dp) : String(Math.round(R.ans));
    if(new RegExp("(^|[^\\d.])" + ansS.replace(".", "\\.") + "(?![\\d])").test(String(R.c.text(R)).replace(/<[^>]+>/g, " "))) continue;
    if(q.find === "side"){ if(edgy(R.ans, set.dp)) continue; if(R.ans >= 1000 && set.dp > 1) continue; }
    else if(set.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
const lookW = R => R.c.look === "up" ? "elevation" : "depression";
/* the picture of a sighting, from the tool's numbers: the known lengths, ? for what is asked, the angle or θ */
function sightOf(R, o){
  o = o || {};
  const up = R.c.look === "up", e = up ? (R.e || 0) : 0, T = R.T, lab = {}, u = R.u ? " " + R.u : "", kn = R.kn || {};
  Object.keys(kn).forEach(k => { lab[k] = vs(kn[k]) + u; });
  if(R.find === "side"){ lab[R.wq] = "?"; lab[R.wq + "c"] = PB.COL.unk; lab.ang = R.as; }
  else { lab.ang = "θ"; }
  if(e) lab.e = vs(e) + u;
  const obj = R.c.scene, target = { lighthouse:"ship", balcony:"car", plane:"runway", lookout:"tent" }[obj] || "boat";
  return PB.sight(Object.assign({ fs:18, look:R.c.look, obj, target, d:T.adj, H:up ? T.opp + e : T.opp, e, lab, angCol:o.wrong ? PB.COL.mark : null,
    aria:`A side view: ${up ? "looking up at" : "looking down at"} ${up ? R.c.top : "the " + R.c.tgt}, with the angle of ${lookW(R)}` }, o));
}
/* which side of the sighting's triangle is which, in words (the tool's) */
const sw = (R, r) => LU.sideWord(R, r);
/* ---------- the working, in words ---------- */
function edSideWhy(R, dp){
  const A = R.as, fn = R.fn, kT = vs(R.kvT), u = R.u ? " " + R.u : "", xr = fx(R.x, dp), down = R.c.look === "down", e = R.e;
  let t = "";
  if(R.subE) t += `The triangle starts at eye level: its vertical side is ${vs(R.kv)} − ${vs(e)} = ${kT}${u}. `;
  if(down) t += `The angle of depression moves down to the ${R.c.tgt} (alternate angles), inside the triangle. `;
  t += `From the ${A} angle, ${sw(R, R.kr)} (${kT}${u}) is the ${NAME[R.kr]} and ${sw(R, R.wr)} is the ${NAME[R.wr]}: ${ratioWords(fn)} is ${fn}. `;
  t += R.mode === "mul" ? `${fn} ${A} = x ÷ ${kT}, so x = ${kT} × ${fn} ${A} ≈ ${xr}${u}.` : `${fn} ${A} = ${kT} ÷ x, so x = ${kT} ÷ ${fn} ${A} ≈ ${xr}${u}.`;
  if(R.addE) t += ` That is the height above ${R.hand ? "the hand" : "eye level"}: add the ${vs(e)}${u} below it, ${fx(R.x, 2)} + ${vs(e)} ≈ ${fx(R.ans, dp)}${u}.`;
  return t;
}
function edAngWhy(R, ar){
  const fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), u = R.u ? " " + R.u : "", e = R.e;
  let t = "";
  if(R.subE){ const H = R.byR.opp; t += `The triangle starts at eye level: its vertical side is ${vs(H.v)} − ${vs(e)} = ${vs(H.t)}${u}. `; }
  t += `From θ, ${sw(R, R.top)} (${vt}${u}) is the ${NAME[R.top]} and ${sw(R, R.bot)} (${vb}${u}) is the ${NAME[R.bot]}, so ${fn} θ = ${vt} ÷ ${vb} and θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(R.ans, 2)}°`;
  t += ar === "min" ? `, which is ${angS(nearestMin(R.ans))} to the nearest minute.` : `, which is ${Math.round(R.ans)}° to the nearest degree.`;
  return t + ` The angle of ${lookW(R)} is measured from the horizontal.`;
}
/* ---------- the usual slips ---------- */
function edSideSlips(R){
  const a = R.av, kT = R.kvT, fn = R.fn, mul = R.mode === "mul", e = R.e || 0, add = R.addE ? e : 0, f = R.fv, A = R.as;
  const val = (ff, k) => (mul ? k * ff : k / ff) + add;
  const slips = [];
  slips.push({ x:val(FN[fn](90 - a), kT), msg:`That uses 90° − ${A}, the angle from the vertical. Angles of elevation and depression are measured from the horizontal.` });
  slips.push({ x:(mul ? kT / f : kT * f) + add, msg:mul ? `You divided. x is on top: ${fn} ${A} = x ÷ ${vs(kT)}, so multiply.` : `You multiplied. x is underneath: ${fn} ${A} = ${vs(kT)} ÷ x, so x = ${vs(kT)} ÷ ${fn} ${A}.` });
  slips.push({ x:f / kT + add, msg:`That's ${fn} ${A} ÷ ${vs(kT)}: the ratio upside down.` });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => slips.push({ x:val(FN[g](a), kT), msg:`That uses ${g}. From the ${A} angle the two sides here are the ${NAME[R.kr]} and the ${NAME[R.wr]}: that's ${fn}.` }));
  if(R.addE){ slips.push({ x:R.x, msg:`That's the height above ${R.hand ? "the hand" : "eye level"}. Add the ${vs(e)} m below it.` }); slips.push({ x:R.x - e, msg:`The ${R.hand ? "hand" : "eye"} height is added on, not taken away: the triangle sits on top of it.` }); }
  if(R.subE) slips.push({ x:val(f, R.kv), msg:`The triangle starts at eye level, so its vertical side is ${vs(R.kv)} − ${vs(e)} = ${vs(kT)} m, not ${vs(R.kv)} m.` });
  const nudges = [{ x:val(radV[fn](a), kT), msg:RADMSG }];
  const f2 = rd(f, 2); if(f2 > 0) nudges.push({ x:val(f2, kT), msg:EARLYMSG(`${fn} ${A}`) });
  return { slips, nudges };
}
function edAngSlips(R){
  const r = R.rv, fn = R.fn, th = R.ans, slips = [], nudges = [];
  slips.push({ x:90 - th, msg:"That's the angle from the vertical (90° − θ). Angles of elevation and depression are measured from the horizontal." });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => { if(g !== "tan" && r > 1) return; slips.push({ x:INV[g](r), msg:`That's ${g}⁻¹. The two sides you have are the ${NAME[R.top]} and the ${NAME[R.bot]}: that's ${fn}, so use ${fn}⁻¹.` }); });
  if(R.subE){ const B = R.byR, vt = B[R.top].q === "H" ? B[R.top].v : R.vt, vb = B[R.bot].q === "H" ? B[R.bot].v : R.vb;
    if(fn === "tan" || vt / vb <= 1) slips.push({ x:INV[fn](vt / vb), msg:`The triangle starts at eye level: take the eye height off the height first (${vs(B.opp.v)} − ${vs(R.e)} = ${vs(B.opp.t)} m).` }); }
  const rad = fn === "tan" ? Math.atan(r) : r <= 1 ? radInv[fn](r) : NaN;
  if(isFinite(rad)) nudges.push({ x:rad, msg:RADMSG });
  const r2 = rd(r, 2); if(r2 > 0 && (fn === "tan" || r2 <= 1)) nudges.push({ x:INV[fn](r2), msg:EARLYMSG(`${vs(R.vt)} ÷ ${vs(R.vb)}`) });
  return { slips, nudges };
}
/* the model for a sighting question */
const stopSide = level => level === "sweet" ? "calc" : "eq";
const modelED = (g, level, stop) => ({ eng:"lul", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, est:false }), stop:stop || stopSide(level),
  maskV:["x", "cres", "ans", "rA", "dms", "a1"], view:"Find the triangle, then solve it", ctx:g.q.ctx });
/* the model on ANOTHER sighting (tab 1: up or down, from the horizontal) */
/* tab 1's own angles must never be the question's answer, or the picture hands it over */
const modelTab1 = (stop, avoid) => { let q; for(let t = 0; t < 60; t++){ q = LU.makeQ(1, luSet(1)); const R0 = LU.derive(q);
    if(avoid == null || ([R0.up.a, R0.dn.a].every(v => Math.abs(Math.round(v) - avoid) >= 4)
      && ![R0.up.H, R0.up.d, R0.dn.h, R0.dn.d].some(v => Math.round(v) === avoid))) break; }
  return { eng:"lul", mq:q, R:LU.derive(q), set:luSet(1), stop:stop || "last", view:"Up or down: from the horizontal" }; };

/* ---------- which angle is it? (marked angles, letters) ---------- */
const UPOBJ = { tree:"tree", building:"building", flag:"flagpole" };
function edName(level){
  const up = level === "sweet" ? Math.random() < .7 : Math.random() < .5, P = pick(LU.PEOPLE), N = P[0];
  let pic, q, why, right;
  if(up){
    const obj = pick(["tree", "building", "flag"]), e = pick([1.5, 1.6, 1.7]), H = obj === "building" ? rnd(8, 11) : rnd(6, 9), d = rnd(Math.round(H * .9), Math.round(H * 1.4));
    const kinds = level === "sweet" ? ["elev", "vert", "top"] : ["elev", "vert", "top", "feet"];
    const L = {}, ls = "ABCD".slice(0, kinds.length).split(""), map = shuffle(ls); kinds.forEach((k, i) => { L[k] = map[i]; });
    pic = PB.sight({ look:"up", obj, d, H, e, lab:{}, marks:kinds.map(k => ({ k, lab:L[k] })), aria:`${N} looks up at the top of a ${UPOBJ[obj]}; angles ${ls.join(", ")} are marked` });
    q = `${N} looks up at the top of the ${UPOBJ[obj]}. Which angle is the angle of elevation?`;
    right = L.elev;
    why = `The angle of elevation is measured from the horizontal (the dashed line at eye level) up to the line of sight: angle ${L.elev}. Angle ${L.vert} is from the vertical; angle ${L.top} is at the top of the ${UPOBJ[obj]}${L.feet ? `; angle ${L.feet} starts at the ground, not at the eyes` : ""}.`;
    return MC(Object.assign({ cat:"ed-name", q, pic, opts:ls, right:ls.indexOf(right), keep:true, row:true, why:() => why }, level === "sweet" || level === "mild" ? modelTab1() : {}));
  }
  const obj = pick(["cliff", "lighthouse"]), H = rnd(30, 60), d = rnd(Math.round(H * 1.3), Math.round(H * 2.4)), tgt = obj === "cliff" ? "boat" : "ship";
  const kinds = ["dep", "face", "boat"], ls = ["A", "B", "C"], map = shuffle(ls), L = {}; kinds.forEach((k, i) => { L[k] = map[i]; });
  const fromBoat = level !== "sweet" && Math.random() < .45;
  pic = PB.sight({ look:"down", obj, d, H, lab:{}, marks:kinds.map(k => ({ k, lab:L[k] })), aria:`${N} looks down from a ${obj} at a ${tgt}; angles A, B and C are marked` });
  if(!fromBoat){
    q = `${N} looks down from the top of the ${obj} at a ${tgt}. Which angle is the angle of depression?`;
    right = L.dep;
    why = `The angle of depression is measured from the horizontal at the top down to the line of sight: angle ${L.dep}. Angle ${L.face} is from the vertical (the ${obj === "cliff" ? "cliff face" : "lighthouse wall"}); angle ${L.boat} is the angle of elevation from the ${tgt} (it is equal to the angle of depression, by alternate angles, but it is not the angle of depression).`;
  } else {
    q = `Someone on the ${tgt} looks up at ${N} on top of the ${obj}. Which angle is the angle of elevation?`;
    right = L.boat;
    why = `From the ${tgt}, the angle of elevation is measured from the horizontal there (the ${obj === "cliff" ? "sea" : "water"}) up to the line of sight: angle ${L.boat}. Angle ${L.dep} is ${N}'s angle of depression (the same size, by alternate angles); angle ${L.face} is from the vertical.`;
  }
  return MC(Object.assign({ cat:"ed-name", q, pic, opts:ls, right:ls.indexOf(right), keep:true, row:true, why:() => why }, level === "sweet" || level === "mild" ? modelTab1() : {}));
}
/* ---------- the angle of depression equals the angle of elevation from below ---------- */
function edEqual(level){
  const reason = level !== "sweet" && Math.random() < .5;
  const ctx = pick([
    { obj:"cliff", top:"the top of a cliff", tgt:"a boat", tgtT:"the boat", topT:"the top of the cliff", H:[25, 80] },
    { obj:"lighthouse", top:"the lamp room of a lighthouse", tgt:"a ship", tgtT:"the ship", topT:"the lamp room", H:[25, 55] },
    { obj:"balcony", top:"a balcony", tgt:"a parked car", tgtT:"the car", topT:"the balcony", H:[8, 30] },
    { obj:"lookout", top:"a lookout", tgt:"a tent", tgtT:"the tent", topT:"the lookout", H:[60, 200] }]);
  const a = rnd(12, 58), H = rnd(ctx.H[0], ctx.H[1]), d = H / tanD(a), dep = Math.random() < .6;
  const marks = [{ k:dep ? "boat" : "dep", lab:"?" }];
  const lab = dep ? { ang:`${a}°` } : {};
  const pic = PB.sight({ look:"down", obj:ctx.obj, d, H, lab:dep ? lab : {}, marks:dep ? marks : [{ k:"dep", lab:"?" }], aria:"A side view looking down from a height" });
  const pic2 = !dep ? PB.sight({ look:"down", obj:ctx.obj, d, H, lab:{}, marks:[{ k:"dep", lab:"?" }, { k:"boat", lab:`${a}°` }] }) : pic;
  if(reason){
    const pr = PB.sight({ look:"down", obj:ctx.obj, d, H, lab:{}, marks:[{ k:"dep", lab:"p" }, { k:"boat", lab:"q" }] });
    return MC(Object.assign({ cat:"ed-equal", q:`From ${ctx.top}, the angle of depression of ${ctx.tgt} is p. From ${ctx.tgtT}, the angle of elevation of ${ctx.topT} is q. Why is p = q?`, pic:pr,
      opts:["Alternate angles: the two horizontals are parallel", "Vertically opposite angles", "Corresponding angles on the two verticals", "The angles in a triangle add to 180°"], two:true,
      why:() => "The horizontal at the top and the horizontal at the bottom are parallel. The line of sight crosses both, in a Z, so p and q are alternate angles, and alternate angles on parallel lines are equal." }, modelTab1("swap")));
  }
  const q = dep ? `From ${ctx.top}, the angle of depression of ${ctx.tgt} is ${a}°. What is the angle of elevation of ${ctx.topT} from ${ctx.tgtT}?`
    : `From ${ctx.tgt}, the angle of elevation of ${ctx.top} is ${a}°. What is the angle of depression of ${ctx.tgtT} from ${ctx.topT}?`;
  return ONE(Object.assign({ cat:"ed-equal", q, pic:level === "sweet" || level === "mild" ? (dep ? pic : pic2) : "", ans:a, dp:0, int:true, unit:"°",
    slips:[{ x:90 - a, msg:`That's 90° − ${a}°, the angle from the vertical. Both angles are measured from a horizontal.` }, { x:180 - a, msg:`That's 180° − ${a}°. The two horizontals are parallel, so the angles are alternate angles: equal.` }],
    why:() => `The two horizontals are parallel and the line of sight crosses both, so the angle of depression and the angle of elevation are alternate angles: equal, ${a}°.` }, modelTab1("swap", a)));
}
/* ---------- which sketch matches the words? ---------- */
function edSketch(level){
  const up = Math.random() < .55, g = gen2({ look:up ? "up" : "down", find:"mix", eye:up ? (level === "sweet" ? "no" : "mix") : "mix", not:["plane"] }), R = g.R;
  const words = R.c.text(R);
  const base = { W:300, Hh:200, fs:20 };
  const opts = [sightOf(R, base)], kinds = up ? (R.e ? ["vert", "ground", "top"] : ["vert", "top"]) : ["vert", "boatv"];
  kinds.forEach(k => opts.push(sightOf(R, Object.assign({ variant:k }, base))));
  const at = R.hand ? "hand" : "eyes";
  const what = up ? (R.e ? `at the ${at}, between the dashed horizontal and the line of sight` : "on the ground, between the horizontal and the line of sight")
    : `at the top, between the horizontal and the line of sight down to the ${R.c.tgt}`;
  const other = gen2({ look:R.c.look, find:"side", eye:R.e ? "yes" : "no", not:[R.c.id] }) || g;
  return MC(Object.assign({ cat:"ed-sketch", q:`Which sketch matches the words? <span class="qCtx">“${words}”</span>`, opts, pics:true, two:true,
    why:() => `The angle of ${lookW(R)} is ${what}${R.e ? `. The triangle starts at the ${at}, with the ${R.hand ? "hand" : "eye"} height underneath` : ""}. Never from the vertical.` },
    level === "sweet" || level === "mild" ? Object.assign(modelED(other, level, "lift"), { view:"Sketch it first (another sighting)" }) : {}));
}
/* ---------- find a height or a distance ---------- */
function edSide(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen2({ find:"side", look:o.look, eye:o.eye, ang:o.ang || "deg", dp, not:o.not }), R = g.R, sl = edSideSlips(R);
  const showPic = o.pic != null ? o.pic : level === "sweet";
  return ONE(Object.assign({ cat:R.subE || R.addE ? "ed-eye" : "ed-side", q:`${R.c.text(R)} Give your answer ${dpWords(dp)}.`, pic:showPic ? sightOf(R) : "",
    ans:rd(R.ans, dp), dp, unit:R.u, slips:sl.slips, nudges:sl.nudges, why:() => edSideWhy(R, dp) }, modelED(g, level)));
}
/* ---------- find the angle ---------- */
function edAng(level, o){
  o = o || {};
  const ar = o.ar || "deg", g = gen2({ find:"ang", look:o.look, eye:o.eye, ar, not:o.not }), R = g.R, sl = edAngSlips(R);
  const showPic = o.pic != null ? o.pic : level === "sweet";
  const q = `${R.c.text(R)} Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.`;
  const base = Object.assign({ cat:"ed-ang", q, pic:showPic ? sightOf(R) : "", slips:sl.slips, nudges:sl.nudges, why:() => edAngWhy(R, ar) }, modelED(g, level, level === "sweet" ? "inv" : "ratio"));
  if(ar === "min") return DMS(Object.assign(base, { v:R.ans, pre:`angle of ${lookW(R)} ≈` }));
  return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:`angle of ${lookW(R)} ≈` }));
}
/* ---------- which equation finds x? ---------- */
function edEq(level){
  const g = gen2({ find:"side", eye:"no", look:level === "sweet" ? "up" : "mix" }), R = g.R, A = R.as, kT = vs(R.kvT), fn = R.fn, comp = { d:90 - R.a.d - (R.a.m ? 1 : 0), m:R.a.m ? 60 - R.a.m : 0 };
  const E = (op, f, aS) => M(`<i>x</i> = ${op === "×" ? `${kT} × ${f} ${aS}` : op === "÷" ? `${kT} ÷ ${f} ${aS}` : `${f} ${aS} ÷ ${kT}`}`);
  const mul = R.mode === "mul", other = pick(["sin", "cos", "tan"].filter(x => x !== fn));
  const opts = distinct([E(mul ? "×" : "÷", fn, A), E(mul ? "×" : "÷", fn, angS(comp)), E(mul ? "÷" : "×", fn, A), E(mul ? "×" : "÷", other, A)]);
  return MC(Object.assign({ cat:"ed-eq", q:`${R.c.text(R)} Which equation finds the answer, x?`, pic:level === "sweet" || level === "mild" ? sightOf(R) : "", opts, two:true,
    why:() => edSideWhy(R, 1) + ` (${angS(comp)} would be the angle from the vertical.)` }, modelED(g, level, "name")));
}
/* ---------- two sightings that share a side ---------- */
function luCard(q, R, dp){ LU.S.q = q; LU.S.R = R; LU.S.set.dp = dp; return LU.cardParts().slot; }
function edTwo(level, o){
  o = o || {};
  const dp = o.dp || 1, ang = o.ang || "deg";
  let q, R;
  for(let t = 0; t < 200; t++){
    q = LU.makeQ(3, luSet(3, { kind:o.kind || "mix", ang })); R = LU.derive(q);
    if(LU.okQ(q).ok && !edgy(R.ans, dp) && (!o.kind || q.kind === o.kind)) break;
  }
  const set = luSet(3, { kind:q.kind, ang, dp }), u = " m", v = R.vals, slips = [];
  if(q.kind === "walk"){
    slips.push({ x:R.h, msg:"That's the height of the tower, from triangle A. Now use it in triangle B, then take B's distance from A's." });
    slips.push({ x:R.xB, msg:"That's B's distance from the tower. A to B is A's distance take away B's." });
    slips.push({ x:R.D + R.xB, msg:"B is between A and the tower: take B's distance away from A's, don't add it." });
    const h1 = rd(R.h, 1), x1 = h1 / tanD(angV(q.a2)); slips.push({ x:R.D - x1, msg:`You rounded the height to ${V(h1)} before using it again, and that moves the answer. Keep it in the calculator (Ans).` });
  } else if(q.kind === "boats"){
    slips.push({ x:R.d1, msg:"That's the nearer boat's distance from the cliff. Find the further boat's too, then take one from the other." });
    slips.push({ x:R.d2, msg:"That's the further boat's distance from the cliff. The gap between the boats is the difference of the two distances." });
    slips.push({ x:R.d1 + R.d2, msg:"The boats are on the same side of the cliff: the gap is the difference of their distances, not the sum." });
    slips.push({ x:rd(R.d2, 1) - rd(R.d1, 1), msg:"You rounded each distance first, and that moves the answer. Do it in one line, or keep the full values." });
  } else {
    slips.push({ x:R.up, msg:"That's only the part of the second building above the horizontal. Add the first building's height (the part below)." });
    slips.push({ x:R.H1 - R.up, msg:"The top of the second building is above the horizontal: add the part above, don't take it away." });
    slips.push({ x:R.d, msg:"That's the width of the street, from the lower triangle. Use it in the upper triangle next." });
    const d1 = rd(R.d, 1); slips.push({ x:R.H1 + d1 * tanD(angV(q.a2)), msg:`You rounded the street's width to ${V(d1)} before using it again, and that moves the answer. Keep it in the calculator (Ans).` });
  }
  const why = q.kind === "walk" ? `Triangle A: h = ${vs(R.D)} × tan ${R.a1s} ≈ ${fx(R.h, 2)} m. Triangle B: x = h ÷ tan ${R.a2s} ≈ ${fx(R.xB, 2)} m. AB = ${vs(R.D)} − x ≈ ${fx(R.ans, dp)} m.`
    : q.kind === "boats" ? `Each angle of depression moves down to its boat (alternate angles). d₁ = ${vs(R.H)} ÷ tan ${R.a1s} ≈ ${fx(R.d1, 2)} m and d₂ = ${vs(R.H)} ÷ tan ${R.a2s} ≈ ${fx(R.d2, 2)} m, so the boats are d₂ − d₁ ≈ ${fx(R.ans, dp)} m apart.`
    : `Lower triangle: d = ${vs(R.H1)} ÷ tan ${R.a1s} ≈ ${fx(R.d, 2)} m. Upper triangle: h = d × tan ${R.a2s} ≈ ${fx(R.up, 2)} m. The second building is ${vs(R.H1)} + h ≈ ${fx(R.ans, dp)} m tall.`;
  return ONE({ cat:"ed-two", q:`${luCard(q, R, dp)} Give your answer ${dpWords(dp)}.`, pic:"", ans:rd(R.ans, dp), dp, unit:"m", slips, nudges:[], why:() => why,
    eng:"lul", mq:q, R, set, stop:"t2", maskV:["h1", "h2", "c1", "c2", "c3", "ans"], view:"Two right triangles that share a side" });
}
/* ---------- spot the mistake ---------- */
function edMis(level){
  const g = gen2({ find:"side", eye:"mix", dp:1 }), R = g.R, A = R.as, fn = R.fn, kT = vs(R.kvT), mul = R.mode === "mul", who = pick(NAMESP), u = R.u ? " " + R.u : "", e = R.e;
  const kinds = ["vert", "upside", "rad"].concat(R.addE || R.subE ? ["eye", "eye"] : [], level === "spicy" ? ["op"] : []);
  const kind = pick(kinds), comp = angS({ d:90 - R.a.d - (R.a.m ? 1 : 0), m:R.a.m ? 60 - R.a.m : 0 });
  const add = R.addE ? e : 0, ok = mul ? `${kT} × ${fn} ${A}` : `${kT} ÷ ${fn} ${A}`;
  let work;
  if(kind === "vert"){ const v = (mul ? R.kvT * FN[fn](90 - R.av) : R.kvT / FN[fn](90 - R.av)) + add; work = `x = ${mul ? `${kT} × ${fn} ${comp}` : `${kT} ÷ ${fn} ${comp}`}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(kind === "upside"){ const v = R.fv / R.kvT + add; work = `x = ${fn} ${A} ÷ ${kT}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 3)}${u}`; }
  else if(kind === "rad"){ const v = (mul ? R.kvT * radV[fn](R.av) : R.kvT / radV[fn](R.av)) + add; work = `x = ${ok}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(kind === "op"){ const v = (mul ? R.kvT / R.fv : R.kvT * R.fv) + add; work = `x = ${mul ? `${kT} ÷ ${fn} ${A}` : `${kT} × ${fn} ${A}`}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(R.addE) work = `x = ${ok} ≈ ${fx(R.x, 1)}${u}, so the answer is ${fx(R.x, 1)}${u}`;
  else { const v = mul ? R.kv * R.fv : R.kv / R.fv; work = `x = ${mul ? `${vs(R.kv)} × ${fn} ${A}` : `${vs(R.kv)} ÷ ${fn} ${A}`} ≈ ${fx(v, 1)}${u}`; }
  const W = { vert:"The angle was measured from the vertical, not the horizontal", upside:"The ratio is upside down", rad:"The calculator was in radians, not degrees",
    eye:R.addE ? "The eye height was left off" : "The eye height wasn't taken off the height first", op:"Multiplying where it should divide (or the other way round)" };
  const pool = ["vert", "upside", "rad", "op"].concat(R.addE || R.subE ? ["eye"] : []).filter(k => k !== kind);
  const opts = [W[kind]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"ed-mis", q:`${who} answered this question: <span class="qCtx">“${R.c.text(R)}”</span> ${who}'s working: <span class="wk">${work}</span>. What went wrong?`, pic:"", opts,
    why:() => edSideWhy(R, 1) }, level === "medium" ? modelED(g, level, "eq") : {}));
}
/* =====================================================================
   BEARINGS — "identify and interpret true bearings and compass
   bearings", "explain the difference and convert between them" and
   "solve practical problems". The journeys are the Which Way? tool's own
   (its contexts, its numbers, its keys). The model: the tool's tab 1
   (true and compass), tab 2 (turn around) or tab 3 (draw it from the
   words) for ANOTHER bearing in the same quarter when the question asks
   for a conversion, a back bearing or a sketch; the tool's tab 4 (solve
   it) for THIS journey, stopping before the answer, whose figures read
   "?".
   ===================================================================== */
const PPL = () => pick(WW.PEOPLE);
/* a whole-degree bearing in the same quarter as b, at least 10° away from it */
function sameQ(b, step){
  for(let t = 0; t < 200; t++){ let c = offAxis(8); if(step) c = Math.round(c / step) * step; if(QUART(c) === QUART(b) && bDiff(c, b) >= 10 && c % 90 !== 0) return c; }
  return n360(b + (b % 90 < 45 ? 20 : -20));
}
const bearIn = (lo, hi, step) => { for(;;){ const b = offAxis(lo); if(!step || b % step === 0) if(b % 90 <= 90 - lo) return b; } };
/* the model on ANOTHER bearing (tab 1: true and compass; tab 2: turn around) */
function modelConv(b, dir, otherQ){
  let b2 = sameQ(b); if(otherQ) for(let t = 0; t < 100; t++){ b2 = offAxis(10); if(QUART(b2) !== QUART(b)) break; }
  const q = { tab:1, dir, b:b2, c:rnd(0, WW.CTX1.length - 1), P:PPL() };
  return { eng:"wwb", mq:q, R:WW.derive(q), set:wwSet(1, { conv:dir, pred:false }), stop:"last", view:`True and compass: ${dir === "t2c" ? tb(b2) : compS(b2)} (another bearing)` };
}
function modelBk(b){
  let b2; for(let t = 0; t < 100; t++){ b2 = offAxis(8); if((b2 < 180) === (b < 180) && bDiff(b2, b) >= 15) break; }
  const q = { tab:2, b:b2, c:rnd(0, WW.CTX2.length - 1) };
  return { eng:"wwb", mq:q, R:WW.derive(q), set:wwSet(2, { pred:false }), stop:"last", view:`Turn around: ${tb(b2)} (another bearing)` };
}
/* a journey from the tool: o = { prob:"parts" | "legs", legs:"bear" | "comp" | "dir", find:"dist" | "bear" | "ret", tab, test } */
function gen34(o){
  const set = wwSet(o.tab || 4, { prob:o.prob, legs:o.legs || "bear", find:o.find || "dist", dp:o.dp || 1 });
  for(let t = 0; t < 300; t++){
    const q = WW.makeQ34(o.tab || 4, set);
    if(!q || q.kind !== o.prob || !WW.okQ(q).ok) continue;
    if(o.prob === "legs" && q.words !== set.legs) continue;
    const R = WW.derive(q);
    if(o.prob === "parts" && (edgy(R.east, set.dp) || edgy(R.north, set.dp) || R.al < 12 || R.al > 78)) continue;
    if(o.prob === "legs" && o.find === "dist" && edgy(R.dist, set.dp)) continue;
    if(o.prob === "legs" && (o.find === "bear" || o.find === "ret") && (edgy(R.bear, 0) || edgy(R.ret, 0))) continue;
    if(o.test && !o.test(q, R)) continue;
    /* no answer that is already a number in the words (it reads as an echo) */
    const words = WW.clauses(R).join("").replace(/<[^>]+>/g, " ");
    const echo = x => new RegExp("(^|[^\\d.])" + x.replace(".", "\\.") + "(?![\\d])").test(words);
    if(o.prob === "legs" && o.find === "dist" && (echo(String(Math.round(R.dist))) || echo(R.dist.toFixed(set.dp)))) continue;
    if(o.prob === "legs" && (o.find === "bear" || o.find === "ret") && [R.bear, R.ret].some(b => echo(String(Math.round(b)).padStart(3, "0")) || echo(String(Math.round(b))))) continue;
    if(o.prob === "parts" && [R.east, R.north].some(v => echo(v.toFixed(set.dp)))) continue;
    return { q, R, set };
  }
  return null;
}
const qText = R => WW.clauses(R).join("");
/* an arc for a leg's bearing on a plan: from north clockwise (true), or from north or south towards east or west (compass) */
function legArcOf(at, b, comp, col){
  if(!comp) return { at, b0:0, sw:b, lab:tb(b), col:col || PB.COL.tru };
  const c = compOf(b), sw = c.f === "N" ? (c.t === "E" ? c.a : -c.a) : (c.t === "E" ? -c.a : c.a);
  return { at, b0:c.f === "N" ? 0 : 180, sw, lab:compS(b), col:col || PB.COL.cmp };
}
/* the plan of a journey: o = { ask (the line back, dashed), askLab, arcs (false: none), parts (the east and north parts, dashed),
   bad: { b1, b2, arcs:[{ b0, sw }, …] } (a wrong sketch: the legs drawn on these bearings, each arc measured this way, labelled with the bearing given) } */
function planOf(R, o){
  o = o || {};
  const c = R.c, u = R.u ? " " + R.u : "", pts = {}, names = {}, segs = [], arcs = [], norths = [], rights = [], bad = o.bad || null;
  const lab = b => R.words === "comp" ? compS(b) : tb(b);
  const arcFor = (at, b, i) => { const A = legArcOf(at, b, R.words === "comp"); if(bad && bad.arcs && bad.arcs[i]){ A.b0 = bad.arcs[i].b0; A.sw = bad.arcs[i].sw; } return A; };
  if(R.kind === "parts"){
    const P = vecOf(bad ? bad.b1 : R.b, R.d);
    pts.S = [0, 0]; pts.P = P; names.S = c.S; names.P = c.E;
    segs.push({ a:"S", b:"P", lab:o.lens === false ? "" : `${vs(R.d)}${u}`, arrow:true });
    norths.push("S");
    if(o.arcs !== false){ const A = arcFor("S", bad ? bad.b1 : R.b, 0); A.lab = tb(R.b); arcs.push(A); }
    if(o.parts){ pts.F = [0, P[1]]; segs.push({ a:"S", b:"F", dash:"5 4", col:"#1d4ed8", w:2 }, { a:"F", b:"P", dash:"5 4", col:"#c2410c", w:2 }); rights.push(["F", "S", "P"]); }
    return PB.plan({ pts, names, segs, norths, arcs, rights, W:o.W || 380, Hh:o.Hh || 280, fs:o.fs || 14, grid:o.grid, tight:o.tight, nl:o.nl, aria:"A plan of the journey with a north line at the start" });
  }
  const b1 = bad ? bad.b1 : R.b1, b2 = bad ? bad.b2 : R.b2, M = vecOf(b1, R.d1), V2 = vecOf(b2, R.d2), E = [M[0] + V2[0], M[1] + V2[1]];
  pts.S = [0, 0]; pts.M = M; pts.E = E; names.S = c.S; names.M = c.M; names.E = c.E;
  const dir = R.words === "dir";
  segs.push({ a:"S", b:"M", lab:o.lens === false ? "" : `${vs(R.d1)}${u}`, arrow:true }, { a:"M", b:"E", lab:o.lens === false ? "" : `${vs(R.d2)}${u}`, arrow:true });
  if(o.ask) segs.push({ a:"E", b:"S", dash:"7 5", col:PB.COL.unk, lab:o.askLab || "", lc:PB.COL.unk });
  if(!dir){
    norths.push("S", "M");
    if(o.arcs !== false){ const A1 = arcFor("S", b1, 0), A2 = arcFor("M", b2, 1); A1.lab = lab(R.b1); A2.lab = lab(R.b2); arcs.push(A1, A2); }
  }
  if(o.right !== false && !bad) rights.push(["M", "S", "E"]);
  return PB.plan({ pts, names, segs, norths, arcs, rights, W:o.W || 380, Hh:o.Hh || 290, fs:o.fs || 14, grid:o.grid, tight:o.tight, nl:o.nl, aria:"A plan of the journey: two legs with a north line at each turn" });
}
/* ---------- read a bearing from a compass rose ---------- */
function brRead(level){
  const step = level === "sweet" ? 5 : 1, b = bearIn(level === "sweet" ? 10 : 6, 0, step), co = compOf(b);
  const fromEW = level !== "sweet" && Math.random() < .45;
  let arc, said;
  if(fromEW){ const toE = b < 180, b0 = toE ? 90 : 270, sw = b - b0, a = Math.abs(sw); arc = { b0, sw, lab:`${a}°`, col:PB.COL.cmp }; said = `${a}° from ${toE ? "east" : "west"}, towards ${sw > 0 ? (toE ? "south" : "north") : (toE ? "north" : "south")}`; }
  else { const a = Math.round(co.a), b0 = co.f === "N" ? 0 : 180, sw = co.f === "N" ? (co.t === "E" ? a : -a) : (co.t === "E" ? -a : a); arc = { b0, sw, lab:`${a}°`, col:PB.COL.cmp }; said = `${a}° from ${co.f === "N" ? "north" : "south"}, towards ${co.t === "E" ? "east" : "west"}`; }
  const pic = PB.rose({ r:96, ticks:level === "sweet" ? 10 : 30, ray:{ b, lab:"P" }, arc, aria:`A compass rose: P is ${said}` });
  const a = Math.abs(arc.sw);
  const slips = [{ x:a, msg:`That's only the angle marked, ${a}°. A true bearing is measured clockwise all the way from north.` }, { x:360 - b, msg:"That's measured anticlockwise from north. True bearings turn clockwise." },
    { x:backB(b), msg:"That's the opposite direction (180° away). Turn from north to P." }];
  return BEAR(Object.assign({ cat:"br-read", q:`What is the true bearing of P from O, the centre of the compass?`, pic, ans:b, slips, rose:false,
    why:() => `${cap(said)} is ${tb(b)} clockwise from north: ${eqC2T(b) ? (fromEW ? (b < 180 ? `90° ${arc.sw > 0 ? "+" : "−"} ${a}° = ${tb(b)}` : `270° ${arc.sw > 0 ? "+" : "−"} ${a}° = ${tb(b)}`) : eqC2T(b)) : tb(b)}.` }, level === "sweet" || level === "mild" ? modelConv(b, "c2t") : {}));
}
/* ---------- set the pointer to a bearing ---------- */
function brSet(level){
  const b = bearIn(10, 0, 5), comp = level !== "sweet" && Math.random() < .5;
  const given = comp ? CBH(b) : TBH(b);
  const slips = [{ x:360 - b, msg:"That's measured anticlockwise from north. Bearings turn clockwise from north." }, { x:backB(b), msg:"That points the opposite way, 180° round." }];
  if(comp){ const c = compOf(b); slips.push({ x:fromComp(c.f === "N" ? "S" : "N", c.a, c.t), msg:`Start from ${c.f === "N" ? "north" : "south"}: the first letter says where to start.` }, { x:fromComp(c.f, c.a, c.t === "E" ? "W" : "E"), msg:`Turn towards ${c.t === "E" ? "east" : "west"}: the last letter says which way.` }); }
  else slips.push({ x:n360(90 - b), msg:"That's measured from east, anticlockwise (as in maths class). Bearings start at north and turn clockwise." });
  return BEAR(Object.assign({ cat:"br-set", q:`Drag the pointer to show ${comp ? "the compass bearing" : "a bearing of"} ${given}.`, ans:b, slips, roseOnly:true, step:5,
    why:() => comp ? `${compS(b)}: face ${compOf(b).f === "N" ? "north" : "south"}, then turn ${Math.round(compOf(b).a)}° towards ${compOf(b).t === "E" ? "east" : "west"}. As a true bearing that is ${tb(b)}.` : `Face north, then turn clockwise ${b}°: ${b < 90 ? "between north and east" : b < 180 ? "past east, before south" : b < 270 ? "past south, before west" : "past west, before north"}.` },
    level === "sweet" || level === "mild" ? modelConv(b, "t2c", true) : {}));
}
/* ---------- true bearing to compass bearing, and back ---------- */
function brT2C(level){
  const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a), B = Math.round(b), P = PPL();
  const slips = [{ f:"N", a:B, t:"E", msg:"A compass angle is never more than 90°: start from north or south, whichever is nearer." },
    { f:co.f, a:90 - A, t:co.t, msg:`That's the angle from ${co.t === "E" ? "east" : "west"}. A compass bearing starts from north or south.` },
    { f:co.f === "N" ? "S" : "N", a:A, t:co.t, msg:`The angle is right but it starts from ${co.f === "N" ? "south" : "north"}. ${tb(b)} is nearer to ${co.f === "N" ? "north" : "south"}.` },
    { f:co.f, a:A, t:co.t === "E" ? "W" : "E", msg:`The angle is right but it turns towards ${co.t === "E" ? "west" : "east"}. ${tb(b)} is on the ${co.t === "E" ? "east" : "west"} side.` }];
  const pic = level === "sweet" ? PB.rose({ r:90, ticks:10, ray:{ b, lab:c.T }, arc:{ b0:0, sw:b, lab:tb(b), col:PB.COL.tru, r:30 }, aria:`A compass rose with a bearing of ${tb(b)}` }) : "";
  return COMP(Object.assign({ cat:"br-conv", q:`From ${c.at}, ${P[0]} sees ${c.tgt} on a bearing of ${TBH(b)}. What is its compass bearing?`, pic, b, slips,
    why:() => `${tb(b)} is ${({ NE:"between north and east", SE:"between east and south", SW:"between south and west", NW:"between west and north" })[QUART(b)]}: ${WW.ruleT2C(b)}, so ${compS(b)}.` },
    level === "sweet" || level === "mild" || level === "medium" ? modelConv(b, "t2c") : {}));
}
function brC2T(level){
  const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a);
  const slips = [{ x:A, msg:`That's only the compass angle, ${A}°, measured from ${co.f === "N" ? "north" : "south"}. A true bearing goes clockwise all the way from north.` },
    { x:360 - b, msg:"That's measured anticlockwise from north. True bearings turn clockwise." },
    { x:co.f === "S" ? (co.t === "E" ? 180 + A : 180 - A) : (co.t === "E" ? 360 - A : A), msg:`That turns the wrong way from ${co.f === "N" ? "north" : "south"}. ${compS(b)} turns towards ${co.t === "E" ? "east" : "west"}.` }];
  const pic = level === "sweet" ? PB.rose({ r:90, ticks:10, ray:{ b, lab:c.T }, arc:legArcOf(null, b, true), aria:`A compass rose with a compass bearing of ${compS(b)}` }) : "";
  return BEAR(Object.assign({ cat:"br-conv", q:`From ${c.at}, ${c.tgt} is on a compass bearing of ${CBH(b)}. What is its true bearing?`, pic, ans:b, slips,
    why:() => `${compS(b)}: ${eqC2T(b)}.` }, level === "sweet" || level === "mild" || level === "medium" ? modelConv(b, "c2t") : {}));
}
/* ---------- turn around: the back bearing ---------- */
function brBack(level, o){
  o = o || {};
  const drag = level === "sweet" || level === "mild";
  const b = drag ? bearIn(10, 0, 5) : bearIn(8), c = WW.CTX2[rnd(0, WW.CTX2.length - 1)], back = backB(b), comp = !!o.comp;
  const pic = !drag && level !== "spicy" ? PB.plan({ pts:{ A:[0, 0], B:vecOf(b, 1) }, names:{ A:c.La, B:c.Lb }, segs:[{ a:"A", b:"B", arrow:true }], norths:["A", "B"],
    arcs:[comp ? legArcOf("A", b, true) : { at:"A", b0:0, sw:b, lab:tb(b) }], W:340, Hh:260, fs:14, aria:`${c.Lb} on a bearing of ${tb(b)} from ${c.La}, with a north line at each` }) : "";
  const q = comp ? `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a compass bearing of ${CBH(b)}. What is the compass bearing of ${c.A} from the ${c.bn}?`
    : `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a bearing of ${TBH(b)}. What is the bearing of ${c.A} from the ${c.bn}?`;
  const why = () => `Stand at ${c.Lb} and face north: the north lines at ${c.La} and ${c.Lb} are parallel, so the turn back is 180° different (alternate angles). ${tb(b)} ${b < 180 ? "+" : "−"} 180° = ${tb(back)}${comp ? `, and in compass form only the letters swap: ${compS(b)} becomes ${compS(back)}` : ""}.`;
  /* Sweet and Mild: turn round on the rose. The pointer's bearing shows as it turns (in compass form for a compass question);
     at Sweet a grey line already shows the way you face on arriving at the second place, so turning round is pointing straight back along it. */
  if(drag){
    const co = compOf(b), gv = comp ? CBH(b) : TBH(b), back$ = comp ? compS(back) : tb(back);
    const slips = [{ x:b, msg:`That's the way you were facing when you arrived at ${c.Lb} (${comp ? compS(b) : tb(b)}). Turn right round to look back at ${c.La}.` },
      { x:n360(b + 90), msg:"That's only a quarter turn. Looking back means turning right round: 180°." }, { x:n360(b - 90), msg:"That's only a quarter turn. Looking back means turning right round: 180°." },
      { x:360 - b, msg:"That's the bearing reflected in the north line. A back bearing points straight back, 180° round." }];
    if(comp) slips.unshift({ x:fromComp(co.f === "N" ? "S" : "N", Math.round(co.a), co.t), msg:"Only north and south swapped. Turning round swaps both: north ↔ south and east ↔ west." },
      { x:fromComp(co.f, Math.round(co.a), co.t === "E" ? "W" : "E"), msg:"Only east and west swapped. Turning round swaps both: north ↔ south and east ↔ west." });
    const qd = `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on ${comp ? "a compass bearing" : "a bearing"} of ${gv}. Standing at ${c.Lb}, drag the pointer to show the ${comp ? "compass bearing" : "bearing"} of ${c.A}.`
      + (level === "sweet" ? ` The grey line is the way you face when you arrive at ${c.Lb}.` : "");
    /* no plan here: the rose is the picture of standing at the second place, drawn large (the model on the right has both north lines) */
    return BEAR(Object.assign({ cat:"br-back", q:qd, pic:"", ans:back, slips, why, roseOnly:true, step:5, readout:comp ? "comp" : "true", keyLab:back$,
      ref:level === "sweet" ? { b, lab:comp ? compS(b) : tb(b), col:"#94a3b8" } : null }, modelBk(b)));
  }
  if(comp){ const co = compOf(b);
    return COMP(Object.assign({ cat:"br-back", q, pic, b:back, slips:[{ f:co.f, a:Math.round(co.a), t:co.t, msg:"That's the same bearing, from the first place. Turn around: north swaps with south and east with west." },
      { f:co.f === "N" ? "S" : "N", a:Math.round(co.a), t:co.t, msg:"Swap both letters: north ↔ south and east ↔ west." }, { f:co.f, a:Math.round(co.a), t:co.t === "E" ? "W" : "E", msg:"Swap both letters: north ↔ south and east ↔ west." }], why },
      level !== "spicy" ? modelBk(b) : {})); }
  const slips = [{ x:b, msg:`That's the bearing of ${c.Lb} from ${c.La}. Stand at ${c.Lb} and look back.` }, { x:360 - b, msg:"That's 360° take away the bearing. A back bearing is 180° different." },
    { x:Math.abs(180 - b), msg:"That's the bearing taken from 180°. A back bearing is the bearing plus or minus 180°." }, { x:n360(b + 90), msg:"A back bearing points straight back: 180° different, not 90°." }];
  return BEAR(Object.assign({ cat:"br-back", q, pic, ans:back, slips, why }, level !== "spicy" ? modelBk(b) : {}));
}
/* ---------- which sketch matches the words? ---------- */
function brSketch(level){
  const two = level !== "sweet" && Math.random() < .6;
  const even = (q, R2) => R2.d2 / R2.d1 > .55 && R2.d2 / R2.d1 < 1.8;
  const g = two ? gen34({ prob:"legs", legs:"bear", find:"dist", tab:3, test:even }) : gen34({ prob:"parts", tab:3 }), R = g.R, base = { W:230, Hh:180, fs:16, tight:true, lens:false, right:false };
  let opts;
  const B = (b1, b2, arcs) => planOf(R, Object.assign({ bad:{ b1, b2, arcs } }, base));
  if(!two){ const b = R.b; opts = [planOf(R, base), B(n360(360 - b), 0, [{ b0:0, sw:-b }]), B(n360(90 - b), 0, [{ b0:90, sw:-b }]), B(n360(90 + b), 0, [{ b0:90, sw:b }])]; }
  else opts = [planOf(R, base), B(n360(360 - R.b1), n360(360 - R.b2), [{ b0:0, sw:-R.b1 }, { b0:0, sw:-R.b2 }]), B(R.b1, n360(360 - R.b2), [null, { b0:0, sw:-R.b2 }]),
    B(n360(90 - R.b1), n360(90 - R.b2), [{ b0:90, sw:-R.b1 }, { b0:90, sw:-R.b2 }])];
  opts = opts.filter((x, i, a) => a.indexOf(x) === i);
  const other = gen34({ prob:R.kind, legs:"bear", find:"dist", tab:3, test:(q, R2) => (R2.kind === "parts" ? QUART(R2.b) !== QUART(R.b) : true) }) || g;
  return MC(Object.assign({ cat:"br-sketch", q:`Which sketch matches the words? <span class="qCtx">“${qText(R)}”</span>`, opts, pics:true, two:true,
    why:() => two ? `Each leg starts with a north line at its own starting point and turns clockwise from north: ${tb(R.b1)} at ${R.c.S}, then ${tb(R.b2)} at ${R.c.M}.` : `The leg starts with a north line at ${R.c.S} and turns clockwise from north to ${tb(R.b)}.` },
    level === "sweet" || level === "mild" ? { eng:"wwb", mq:other.q, R:other.R, set:wwSet(3, { pred:false, legs:"bear" }), stop:"last", view:"Draw it from the words (another journey)" } : {}));
}
/* ---------- how far east and how far north ---------- */
function brParts(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen34({ prob:"parts", dp }), R = g.R, al = R.al, d = R.d;
  const sl = [[{ x:d * cosD(al), msg:`That's ${vs(d)} × cos ${Math.round(al)}°, the ${R.ns} part. The ${R.ew} part is opposite the angle: sin.` }, { x:d * sinD(R.b), msg:"Use the angle inside the triangle (from the north–south line), not the bearing." }],
    [{ x:d * sinD(al), msg:`That's ${vs(d)} × sin ${Math.round(al)}°, the ${R.ew} part. The ${R.ns} part is next to the angle: cos.` }, { x:d * cosD(R.b), msg:"Use the angle inside the triangle (from the north–south line), not the bearing." }]];
  const nu = [[{ x:d * Math.sin(al), msg:RADMSG }], [{ x:d * Math.cos(al), msg:RADMSG }]];
  const showPic = o.pic != null ? o.pic : level !== "medium" && level !== "spicy";
  return MULTI(Object.assign({ cat:"br-parts", q:`${qText(R)} Give each ${dpWords(dp)}.`, pic:showPic ? planOf(R, { parts:true }) : "", ans:[rd(R.east, dp), rd(R.north, dp)], dp,
    labs:[`${cap(R.ew)}:`, `${cap(R.ns)}:`], units:[R.u, R.u], slips:sl, nudges:nu,
    why:() => `The angle inside the triangle is measured from the north–south line: ${Math.round(al)}° (it is the angle in ${R.cs}). The leg (${vs(d)} ${R.u}) is the hypotenuse, so ${R.ew} = ${vs(d)} × sin ${Math.round(al)}° ≈ ${fx(R.east, dp)} ${R.u} and ${R.ns} = ${vs(d)} × cos ${Math.round(al)}° ≈ ${fx(R.north, dp)} ${R.u}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "north" : "name", maskV:["e", "n", "cE", "cN"], view:"Solve it: the leg split into two parts" }));
}
/* ---------- two legs at right angles: the distance, the bearing, the bearing back ---------- */
const legsWhyStart = R => R.words === "dir" ? `${cap(DIRW[R.b1])} and ${DIRW[R.b2]} are at right angles. ` : `${R.words === "comp" ? `As true bearings the legs are ${tb(R.b1)} and ${tb(R.b2)}. ` : ""}At ${R.c.M} the bearing back to ${R.c.S} is ${tb(backB(R.b1))} and the new leg is on ${tb(R.b2)}: they are 90° apart, so the turn is a right angle. `;
function brDist(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen34({ prob:"legs", legs:o.legs || "bear", find:"dist", dp }), R = g.R, d1 = R.d1, d2 = R.d2, exact = Math.abs(R.dist - Math.round(R.dist)) < 1e-9;
  const showPic = o.pic != null ? o.pic : level === "sweet";
  return ONE(Object.assign({ cat:"br-dist", q:`${qText(R)} Give your answer ${exact ? "exactly" : dpWords(dp)}.`, pic:showPic ? planOf(R, { ask:true, askLab:"?" }) : "",
    ans:exact ? R.dist : rd(R.dist, dp), dp:exact ? null : dp, unit:R.u,
    slips:[{ x:d1 + d2, msg:`That's the two legs added. ${R.c.S} to ${R.c.E} is a straight line: the hypotenuse of the right triangle (Pythagoras).` }, { x:Math.abs(d1 - d2), msg:"That's one leg take away the other. Use Pythagoras: the distance is the hypotenuse." },
      { x:d1 * d1 + d2 * d2, msg:"That's the square of the distance: take the square root." }],
    why:() => legsWhyStart(R) + `${R.c.S}${R.c.E}² = ${vs(d1)}² + ${vs(d2)}², so ${R.c.S}${R.c.E} = √(${vs(d1)}² + ${vs(d2)}²) ${exact ? "=" : "≈"} ${exact ? V(R.dist) : fx(R.dist, dp)} ${R.u}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "dist" : "tri", maskV:["dist", "cD"], view:"Solve it: Pythagoras for the distance" }));
}
function brBear(level, o){
  o = o || {};
  const g = gen34({ prob:"legs", legs:o.legs || "bear", find:"bear" }), R = g.R, th = R.beta, sg = R.turn > 0 ? "+" : "−";
  const showPic = o.pic != null ? o.pic : level === "sweet" || level === "mild";
  return BEAR(Object.assign({ cat:"br-bear", q:`${qText(R)} Give the bearing to the nearest degree.`, pic:showPic ? planOf(R, { ask:true }) : "", ans:Math.round(R.bear), rose:false,
    slips:[{ x:th, msg:`That's θ, the angle at ${R.c.S} inside the triangle. Turn it into a bearing: start from the first leg's bearing, ${tb(R.b1)}.` },
      { x:R.b1 - R.turn * th, msg:`That turns the wrong way from the first leg. ${R.c.E} is ${R.turn > 0 ? "clockwise" : "anticlockwise"} from ${R.c.M}, seen from ${R.c.S}.` },
      { x:R.b1 + R.turn * (90 - th), msg:`That uses the other angle of the triangle (90° − θ). The angle at ${R.c.S} is tan⁻¹(${vs(R.d2)} ÷ ${vs(R.d1)}).` },
      { x:R.ret, msg:`That's the bearing back from ${R.c.E} to ${R.c.S}. The question asks for the bearing of ${R.c.E} from ${R.c.S}.` }, { x:R.b2, msg:"That's the second leg's bearing." }],
    why:() => legsWhyStart(R) + `At ${R.c.S}, tan θ = ${vs(R.d2)} ÷ ${vs(R.d1)}, so θ ≈ ${fx(th, 2)}°. ${R.c.E} is ${R.turn > 0 ? "clockwise" : "anticlockwise"} from the first leg, so its bearing is ${tb(R.b1)} ${sg} ${fx(th, 2)}° ≈ ${tb(R.bear)}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "ang" : "tri", maskV:["a", "cA", "bear", "cB", "bearC"], view:"Solve it: tan, then turn the angle into a bearing" }));
}
function brRet(level, o){
  o = o || {};
  const g = gen34({ prob:"legs", legs:o.legs || "bear", find:"ret" }), R = g.R;
  return BEAR(Object.assign({ cat:"br-ret", q:`${qText(R)} Give the bearing to the nearest degree.`, pic:level === "mild" ? planOf(R, { ask:true }) : "", ans:Math.round(R.ret), rose:false,
    slips:[{ x:R.bear, msg:`That's the bearing of ${R.c.E} from ${R.c.S}. To go back, turn around: 180° different.` }, { x:backB(R.b1), msg:`That's the way back along the first leg only, from ${R.c.M}.` },
      { x:n360(R.bear + 90), msg:"Turning around is 180°, not 90°." }, { x:360 - R.bear, msg:"A back bearing is the bearing plus or minus 180°, not 360° take away the bearing." }],
    why:() => legsWhyStart(R) + `θ = tan⁻¹(${vs(R.d2)} ÷ ${vs(R.d1)}) ≈ ${fx(R.beta, 2)}°, so the bearing of ${R.c.E} from ${R.c.S} is ${tb(R.b1)} ${R.turn > 0 ? "+" : "−"} θ ≈ ${fx(R.bear, 2)}°. To go straight back, turn around: ${fx(R.bear, 2)}° ${R.bear < 180 ? "+" : "−"} 180° ≈ ${tb(R.ret)}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:"bear", maskV:["ret", "cR", "retC"], hideNums:[fx(R.ret, 2)], view:"Solve it: the bearing, then turn around" }));
}
/* ---------- spot the mistake ---------- */
function brMis(level){
  const who = pick(NAMESP), kind = pick(["anti", "east", "back", "comp", "parts"]);
  let q, opts, why;
  const W = { anti:"The bearing was measured anticlockwise", east:"The bearing was measured from east, not north", back:"The bearing wasn't turned around (± 180°)",
    comp:"A compass angle can't be more than 90°", parts:"The east and north parts were swapped (sin and cos)", noturn:"The angle in the triangle was given as the bearing" };
  if(kind === "anti" || kind === "east"){ const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a), wrong = kind === "anti" ? n360(360 - b) : n360(90 - b);
    q = `From ${c.at}, ${c.tgt} is on a compass bearing of ${compS(b)}. ${who} says its true bearing is ${tb(wrong)}.`; why = `${compS(b)}: ${eqC2T(b)}. ${kind === "anti" ? `${tb(wrong)} is ${b}° measured anticlockwise.` : `${tb(wrong)} is measured from east, anticlockwise, as angles are in maths class.`} Bearings start at north and turn clockwise.`; }
  else if(kind === "back"){ const b = bearIn(8), c = WW.CTX2[rnd(0, WW.CTX2.length - 1)];
    q = `From ${c.A}, ${c.B} is on a bearing of ${tb(b)}. ${who} says the bearing of ${c.A} from the ${c.bn} is also ${tb(b)}.`; why = `Stand at ${c.Lb} and look back: the back bearing is 180° different, ${tb(b)} ${b < 180 ? "+" : "−"} 180° = ${tb(backB(b))}.`; }
  else if(kind === "comp"){ const b = bearIn(10, 0); let bb = b; if(b < 90) bb = n360(b + 90); const c = WW.CTX1[rnd(0, WW.CTX1.length - 1)];
    q = `From ${c.at}, ${c.tgt} is on a bearing of ${tb(bb)}. ${who} writes its compass bearing as N${Math.round(bb)}°E.`; why = `A compass bearing starts from north or south, whichever is nearer, so its angle is never more than 90°. ${tb(bb)} is ${compS(bb)}.`; }
  else { const g = gen34({ prob:"parts" }), R = g.R;
    q = `${qText(R)} ${who} works out: ${R.ew} = ${vs(R.d)} × cos ${Math.round(R.al)}° ≈ ${fx(R.d * cosD(R.al), 1)} ${R.u}, ${R.ns} = ${vs(R.d)} × sin ${Math.round(R.al)}° ≈ ${fx(R.d * sinD(R.al), 1)} ${R.u}.`;
    why = `The angle at ${R.c.S} is measured from the north–south line, so the ${R.ew} part is opposite it (sin) and the ${R.ns} part is next to it (cos): ${R.ew} ≈ ${fx(R.east, 1)} ${R.u}, ${R.ns} ≈ ${fx(R.north, 1)} ${R.u}.`; }
  const pool = ["anti", "east", "back", "comp", "parts", "noturn"].filter(k => k !== kind);
  opts = [W[kind]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC({ cat:"br-mis", q:`${q} What went wrong?`, pic:"", opts, why:() => why });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Elevation and depression: which angle and why the two are equal, then
   a picture to match, then a side or an angle with the picture drawn
   (Sweet), the eye height and looking down (Mild), words only, minutes
   and two sightings (Medium), two sightings and mistakes (Spicy).
   Bearings: read and set a bearing on a rose and convert (Sweet); back
   bearings, sketches and one leg (Mild); journeys from the words, two
   legs, compass legs (Medium); the bearing back and mistakes (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  ed:{
    sweet:[() => edName("sweet"), () => edEqual("sweet"), () => edSketch("sweet"), () => edSide("sweet", { look:"up", eye:"no" }), () => edEq("sweet"),
      () => edAng("sweet", { look:"up", eye:"no" }), () => edName("sweet"), () => edSide("sweet", { look:"down" }), () => edAng("sweet", { look:"down" }), () => edSide("sweet", { eye:"no" })],
    mild:[() => edName("mild"), () => edEqual("mild"), () => edSketch("mild"), () => edSide("mild", { look:"up", eye:"yes", pic:true }), () => edSide("mild", { look:"down" }),
      () => edAng("mild"), () => edEq("mild"), () => edSide("mild", { eye:"yes", dp:2 }), () => edAng("mild", { look:"up", eye:"yes" }), () => edSide("mild", { look:"down", pic:true })],
    medium:[() => edEqual("medium"), () => edSide("medium", { eye:"yes", dp:2 }), () => edAng("medium", { ar:"min" }), () => edSide("medium", { look:"down", dp:2 }), () => edTwo("medium", { kind:"walk" }),
      () => edAng("medium", { eye:"yes" }), () => edSide("medium", { ang:"min" }), () => edTwo("medium", { kind:"boats" }), () => edMis("medium"), () => edAng("medium", { ar:"min", look:"down" })],
    spicy:[() => edTwo("spicy", { kind:"walk", dp:2 }), () => edSide("spicy", { eye:"yes", dp:2, ang:"min" }), () => edAng("spicy", { ar:"min", eye:"yes" }), () => edTwo("spicy", { kind:"across" }), () => edMis("spicy"),
      () => edSide("spicy", { look:"down", dp:2, ang:"min" }), () => edAng("spicy", { ar:"min" }), () => edTwo("spicy", { kind:"boats", ang:"min", dp:2 }), () => edMis("spicy"), () => edSide("spicy", { dp:2 })]
  },
  br:{
    sweet:[() => brRead("sweet"), () => brSet("sweet"), () => brT2C("sweet"), () => brC2T("sweet"), () => brRead("sweet"),
      () => brBack("sweet"), () => brSketch("sweet"), () => brParts("sweet"), () => brSet("sweet"), () => brDist("sweet", { legs:"dir" })],
    mild:[() => brRead("mild"), () => brT2C("mild"), () => brC2T("mild"), () => brBack("mild"), () => brSet("mild"),
      () => brSketch("mild"), () => brParts("mild"), () => brDist("mild"), () => brBear("mild", { legs:"dir" }), () => brBack("mild", { comp:true })],
    medium:[() => brC2T("medium"), () => brT2C("medium"), () => brBack("medium", { comp:Math.random() < .5 }), () => brParts("medium"), () => brDist("medium", { dp:2 }),
      () => brBear("medium"), () => brRet("medium"), () => brBear("medium", { legs:"comp" }), () => brParts("medium", { dp:2 }), () => brMis("medium")],
    spicy:[() => brBack("spicy", { comp:true }), () => brParts("spicy", { dp:2 }), () => brDist("spicy", { legs:"comp", dp:2 }), () => brBear("spicy", { legs:"comp" }), () => brRet("spicy"),
      () => brMis("spicy"), () => brRet("spicy", { legs:"comp" }), () => brBear("spicy"), () => brMis("spicy"), () => brDist("spicy", { dp:2 })]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    let i = left.findIndex(x => x.cat !== prev);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].ans != null ? it.steps[0].ans : "") + "|" + String(it.pic).length;
const MIXPAT = ["ed", "br", "ed", "br", "ed", "br", "ed", "br", "ed", "br"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["ed", "br"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map((k, i) => take[k].splice(Math.min(take[k].length - 1, rnd(0, 1)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__TBQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: a tool's engine (Look Up, Look Down or Which
   Way?), its steps, its board, and the cards it puts on top of the board
   (the working, the calculator's keys). The steps that need the class
   (a vote, an estimate to drag, a drone or a pointer to drag) aren't
   part of the model.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* steps that need the class (a vote, sorting, filling the gaps) aren't part of the model */
const DROP = { lul:new Set(["guess", "drag", "pick", "est"]), wwb:new Set(["guess", "drag"]) };
function dropSteps(eng){
  const st = E.ST, keep = st.filter(s => !DROP[eng].has(s.id));
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, { vote:null, live:null, est:null, drag:null, tw:null, calc:false });
  E.buildSteps(); dropSteps(it.eng); if(E.reset) E.reset();
  $("boardCard").dataset.eng = it.eng;
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard();
  try{ E.renderOverlay(); } catch(e){ if(window.__TBQ_DEBUG__) console.error(e); }
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const tipText = s => { try{ return E.tipOf ? E.tipOf(s) : s.tip; } catch(e){ return s.tip; } };
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${tipText(s) || ""}${i >= lim && lim < lastStepM() && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  /* a taller hint takes room from the board: size the board again */
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStepM(), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("bOv").hidden = true; $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && /data-same/.test(it.pic));
  $("gate").hidden = !g;
  $("bOv").hidden = g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
/* the model's "Press them on the calculator" (shown once the question is checked) plays the keys on the docked calculator */
$("bOv").addEventListener("click", e => {
  const b = e.target.closest('[data-act="keys"]'); if(!b || !MQ || !MQ.settled) return;
  Calc.play(b.dataset.keys.split(","));
});

/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked. A nudge and an unreadable or unfinished answer are free
   (the calculator in radians, a ratio rounded too early, decimal degrees
   where minutes were asked, minutes not rounded, a bearing without its
   three digits); a slip that matches a known mistake (from the vertical,
   the eye height left off, anticlockwise, from east, not turned around,
   the angle in the triangle given as the bearing) says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x)) return { invalid:"Type a whole number." };
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  }
  /* a slip or a nudge matches at the places the student typed, or at the places asked */
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
const LBL_FIX = (tags, right) => {
  const g = Object.keys(right), hypG = g.find(k => right[k] === "hyp");
  if(tags[hypG] !== "hyp") return "The hypotenuse faces the right angle: it's the longest side. ";
  return "The opposite side is across from the angle (it doesn't touch it); the adjacent side touches the angle and isn't the hypotenuse. ";
};
function markFrac(s){
  const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
  if(a.err === "empty" || b.err === "empty") return { invalid:"Fill in both boxes: the top and the bottom of the fraction." };
  if(a.err || b.err) return { invalid:"Type a number in each box." };
  if(b.x === 0) return { invalid:"The bottom of a fraction can't be 0." };
  const v = a.x / b.x, F = s.frac;
  if(eqv(v, F.n / F.d)) return { ok:true, marks:[true, true] };
  const sl = (F.slips || []).find(o => eqv(v, o.n / o.d));
  return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
}
function markDms(s){
  const D0 = s.dms;
  let rawD = s.vals[0], rawM = s.vals[1];
  const sp = splitDMS(rawD); if(sp && empty(rawM)){ rawD = String(sp.d); rawM = String(sp.m); }
  const D = readNum(rawD), Mi = readNum(rawM);
  if(D.err === "empty" && Mi.err === "empty") return { invalid:"Type the degrees and the minutes." };
  if(D.err) return { invalid:D.err === "empty" ? "Type the degrees too." : "Type a number of degrees, like 38." };
  if(!Number.isInteger(D.x)){
    if(Mi.err === "empty" || Mi.x === 0){
      if(Math.abs(D.x - D0.v) < Math.max(.006, Math.pow(10, -D.dpW) * .6)) return { nudge:`That's the angle in decimal degrees. Write it in degrees and minutes: ${Math.floor(D0.v)}° and ${V(rd(D0.v - Math.floor(D0.v), 4))} of a degree, and a degree has 60 minutes.` };
      const nd = (D0.nudges || []).find(o => Math.abs(D.x - o.x) < .006); if(nd) return { nudge:nd.msg };
      const sl = (D0.slips || []).find(o => Math.abs(D.x - o.x) < .006);
      return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
    }
    return { invalid:"Type a whole number of degrees, then the minutes in the second box." };
  }
  if(Mi.err === "empty") return { invalid:"Type the minutes too (0 if there are none)." };
  if(Mi.err) return { invalid:"Type a number of minutes, like 41." };
  if(Mi.x < 0 || Mi.x >= 60) return { invalid:"The minutes must be from 0 to 59: a degree has 60 minutes." };
  const sv = D.x + Mi.x / 60, near = nearestMin(sv);
  if(!Number.isInteger(Mi.x)){
    if(near.d === D0.d && near.m === D0.m) return { nudge:"Nearly: round the minutes to a whole number." };
  }
  if(D.x === D0.d && Mi.x === D0.m) return { ok:true, marks:[true, true] };
  const same = o => { const n = nearestMin(o.x); return n.d === near.d && n.m === near.m; };
  const nd = (D0.nudges || []).find(same); if(nd) return { nudge:nd.msg };
  const sl = (D0.slips || []).find(same);
  const trunc = D.x === D0.d && Number.isInteger(Mi.x) && Mi.x === Math.floor((D0.v - D0.d) * 60 + 1e-9) && Mi.x !== D0.m;
  const msg = sl ? sl.msg : trunc ? `Round the minutes, don't just cut them off: ${V(rd((D0.v - D0.d) * 60, 2))}′ rounds to ${D0.m}′.` : "";
  return { ok:false, marks:[D.x === D0.d, Mi.x === D0.m], fix:(msg ? msg + " " : "") + s.why() };
}
/* a true bearing, typed (060, 60°, 060T) or set with the pointer */
function readBear(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[°\s]/g, "").replace(/T$/i, "");
  if(!s) return { err:"empty" };
  if(!/^\d{1,3}(\.\d+)?$/.test(s)) return { err:"num" };
  return { x:parseFloat(s), digits:s.split(".")[0].length };
}
function markBear(s){
  const raw = s.roseOnly ? (s.ptr == null ? "" : String(s.ptr)) : s.vals[0];
  if(empty(raw)) return { invalid:s.roseOnly ? "Drag the pointer first (or click the rose and use the arrow keys)." : "Type the bearing, or drag the pointer." };
  const r = readBear(raw);
  if(r.err) return { invalid:"Type a bearing as three digits, like 060 or 235." };
  if(r.x === 360) return { nudge:"360° points the same way as 000°: write north as 000°." };
  if(r.x > 360) return { invalid:"A true bearing is from 000° to 359°." };
  const near = x => bDiff(r.x, x) <= Math.max(s.tol || 0, .5);
  if(near(s.ans)){
    if(!Number.isInteger(r.x)) return { nudge:"Nearly: give the bearing to the nearest degree." };
    if(!s.roseOnly && r.digits < 3) return { nudge:`Write a true bearing with three digits: ${tb(s.ans)}, not ${Math.round(r.x)}°.` };
    return { ok:true, marks:[true] };
  }
  const sl = s.slips.find(o => near(o.x));
  return { ok:false, marks:[false], fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* a compass bearing: N or S, the angle, E or W */
function markComp(s){
  const v = s.cv;
  if(!v.f || !v.t || empty(v.a)) return { invalid:"Choose N or S, type the angle, and choose E or W." };
  const r = readNum(v.a);
  if(r.err) return { invalid:"Type the angle as a number of degrees, like 50." };
  const ok = v.f === s.cf && v.t === s.ct && Math.abs(r.x - s.ca) < .5;
  if(ok && !Number.isInteger(r.x)) return { nudge:"Nearly: give the angle to the nearest degree." };
  const marks = [v.f === s.cf, Math.abs(r.x - s.ca) < .5, v.t === s.ct];
  if(ok) return { ok:true, marks };
  const sl = s.slips.find(o => o.f === v.f && o.t === v.t && Math.abs(r.x - o.a) < .5);
  const big = r.x > 90 ? "A compass angle is never more than 90°: start from north or south, whichever is nearer. " : "";
  return { ok:false, marks, fix:(sl ? sl.msg + " " : big) + s.why() };
}
function markStep(it, s){
  if(s.t === "bear") return markBear(s);
  if(s.t === "comp") return markComp(s);
  if(s.t === "label"){
    const t = s.tags, gs = Object.keys(s.right);
    if(gs.some(g => !t[g])) return { invalid:"Name all three sides first: click a side to change its name." };
    if(new Set(gs.map(g => t[g])).size < 3) return { nudge:"Each side has a different name: one hypotenuse, one opposite and one adjacent." };
    const marks = {}; gs.forEach(g => { marks[g] = t[g] === s.right[g]; });
    const ok = gs.every(g => marks[g]);
    return { ok, marks, fix:ok ? null : LBL_FIX(t, s.right) + s.why() };
  }
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a side first." };
    const ok = s.sel === s.ans;
    return { ok, marks:null, fix:ok ? null : s.why() };
  }
  if(s.frac) return markFrac(s);
  if(s.dms) return markDms(s);
  if(s.t === "gaps"){
    if(s.gaps.some((g, j) => s.vals[j] == null || s.vals[j] === "")) return { invalid:"Choose a word for every gap." };
    const marks = s.gaps.map((g, j) => g.opts[+s.vals[j]] === g.ok), ok = marks.every(Boolean);
    return { ok, marks, fix:ok ? null : s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x)) return { nudge:"Right numbers, the wrong way round." };
    }
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(s.sum != null){ const tot = s.fields.reduce((t, f2) => t + (readNum(s.vals[f2.base]).x || 0), 0); if(Math.abs(tot - s.sum) > 1e-9 && !res.every(r => r.ok)) return { nudge:`Your shares add up to ${V(tot)}, not ${s.sum}: the shares must add up to the whole sample.` }; }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).replace(/^The /, "").replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model: ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function gapsHTML(s){
  const locked = s.last || s.skipped;
  return `<div class="gapS">` + s.tpl.split(/@G(\d+)@/).map((part, k) => {
    if(k % 2 === 0) return part;
    const j = +part, g = s.gaps[j], v = s.vals[j], m = markCls(s, j);
    return `<select class="gapSel${m}${v == null || v === "" ? " empty" : ""}" data-g="${j}" aria-label="gap ${j + 1}"${locked ? " disabled" : ""}><option value="">choose…</option>${g.opts.map((o, i) => `<option value="${i}"${String(v) === String(i) ? " selected" : ""}>${o}</option>`).join("")}</select>`;
  }).join("") + `</div>`;
}
/* a true bearing: the compass rose to drag (and the box to type three digits); once settled, the answer in green */
const roseSVG = (s, o) => PB.rose(Object.assign({ r:100, ticks:10, step5:s.snap === 5, ray:s.ref, aria:"A compass rose to set a bearing" }, o || {}));
/* the pointer's bearing in words, for the readout under the rose: true (three digits) or compass form; due north, east, south and west by name */
const ptrWords = (s, v) => v == null ? "–" : v % 90 === 0 ? `due ${["north", "east", "south", "west"][v / 90]} (${tb(v)})` : s.readout === "comp" ? compS(v) : tb(v);
const readHTML = s => s.readout && !(s.last || s.skipped) ? `<div class="roseRead" aria-live="polite">your pointer: <b>${ptrWords(s, s.ptr)}</b></div>` : "";
function bearHTML(s){
  const locked = s.last || s.skipped, ok = s.first === true || s.last;
  let h = `<div class="bearIn${s.rose ? "" : " noRose"}${locked ? " locked" : ""}">`;
  if(s.rose) h += `<div class="roseBox" tabindex="${locked ? -1 : 0}" role="slider" aria-label="Compass rose: drag the pointer, or use the arrow keys" aria-valuemin="0" aria-valuemax="359" aria-valuenow="${s.ptr == null ? 0 : s.ptr}">`
    + roseSVG(s, { live:!locked, ptr:s.ptr, key:locked ? { b:s.ans, lab:s.keyLab || tb(s.ans), arc:false } : null, ptrCol:locked && !ok ? PB.COL.bad : null })
    + (locked && s.ptr != null && !ok ? `<span class="roseYours">your pointer: ${s.readout ? ptrWords(s, s.ptr) : tb(s.ptr)}</span>` : "") + `</div>` + readHTML(s);
  if(!s.roseOnly){
    const m = s.marks ? (s.marks[0] ? " right" : " wrong") : "";
    h += `<div class="eqLine bearLine"><span class="ansW">${s.pre || "bearing ="}</span> <input class="cell ans dec bearBox${m}" data-v="0" data-bear inputmode="numeric" maxlength="6" autocomplete="off" value="${s.vals[0] == null ? "" : esc(s.vals[0])}"${locked ? " readonly" : ""} aria-label="The true bearing, three digits"><span class="unitS">°</span></div>`;
  } else if(!locked) h += `<div class="typeHint">Drag the pointer (it moves in steps of ${s.snap}°), or click the rose and use the arrow keys.</div>`;
  return h + `</div>`;
}
/* a compass bearing: N or S, the angle, E or W */
function compHTML(s){
  const locked = s.last || s.skipped, v = s.cv, mk = i => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
  const sel = (key, a, b, i) => `<select class="gapSel compSel${mk(i)}${v[key] ? "" : " empty"}" data-comp="${key}"${locked ? " disabled" : ""} aria-label="${a} or ${b}"><option value="">${a}/${b}</option><option value="${a}"${v[key] === a ? " selected" : ""}>${a}</option><option value="${b}"${v[key] === b ? " selected" : ""}>${b}</option></select>`;
  return `<div class="eqLine compIn"><span class="ansW">compass bearing:</span> ${sel("f", "N", "S", 0)}<input class="cell ans short${mk(1)}" data-comp="a" inputmode="numeric" autocomplete="off" value="${esc(v.a || "")}"${locked ? " readonly" : ""} aria-label="The angle in degrees"><span class="dU">°</span>${sel("t", "E", "W", 2)}</div>`
    + (locked ? "" : `<div class="typeHint">Start from north or south, the angle (never more than 90°), then towards east or west: like S50°E.</div>`);
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "bear") return bearHTML(s);
  if(s.t === "comp") return compHTML(s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(s.frac) h += `<div class="typeHint">Type the top and the bottom of the fraction.</div>`;
  else if(s.dms) h += `<div class="typeHint">Degrees in the first box, minutes in the second. On the calculator, °′″ turns a decimal angle into degrees, minutes and seconds.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `: ${dpWord(f0.dp)} where it says ≈` : ""}.</div>`;
  else if(f0.dp === 0 && /°/.test(it.lines[0])) h += `<div class="typeHint">Give the angle to the nearest degree.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const triA = s.t === "bear" && s.rose;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${triA ? " triAns" : ""}${it.pic || triA ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + ((s.t === "fields" || (s.t === "bear" && !s.roseOnly)) && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its graph gives up the room (never below 200px) */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  if(!side) $("qCard").classList.remove("fbTight");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit, .triIn > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin"); card.style.removeProperty("--pcH");
  const rep = [...card.querySelectorAll(".qPic .pcRep, .qPic .pcTab")].find(e => e.getClientRects().length);
  if(rep) rep.style.removeProperty("--rf");
  if(window.innerWidth <= 980) return;
  /* a report or a table shrinks its type first (down to 11px): the graph inside a report shrinks with it */
  if(rep) for(let f = 14; f >= 11 && document.documentElement.scrollHeight - window.innerHeight > 0; f--) rep.style.setProperty("--rf", f + "px");
  /* the cards stretch to the same row height, so what counts is what is inside them: both must end where the page allows */
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(120, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* sketches to choose from: they shrink together, never below 90px (the labels must still read) */
  if(card.querySelector(".mcList.pics")) for(let h = 160; h >= 90 && document.documentElement.scrollHeight - window.innerHeight > 0; h -= 10) card.style.setProperty("--pcH", h + "px");
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && body0.classList.contains("isMC") && pic && pic.getClientRects().length
     && ![...body0.querySelectorAll(".mcOpt")].some(o => o.textContent.trim().length > 44)
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  /* still a few pixels over (long choices on a plain card): tighter type, then tighter again */
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  /* last: a long explanation after checking is set a little smaller */
  if(document.documentElement.scrollHeight - window.innerHeight > 2) card.classList.add("fbTight");
}
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("select[data-g]").forEach(sel => sel.addEventListener("change", () => {
    s.vals[+sel.dataset.g] = sel.value; sel.classList.toggle("empty", sel.value === ""); sel.classList.remove("right", "wrong");
  }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  bindBear(); bindComp();
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
/* the compass rose: drag the pointer (pointer capture on the box, so redrawing the rose doesn't drop it), or the arrow keys */
function setBear(s, v, typed){
  v = ((Math.round(v / s.snap) * s.snap) % 360 + 360) % 360;
  s.ptr = v; s.marks = null; s.nudgeText = null;
  if(!s.roseOnly && !typed){ s.vals[0] = String(v).padStart(3, "0"); const inp = $("qCard").querySelector("input[data-bear]"); if(inp){ inp.value = s.vals[0]; inp.classList.remove("right", "wrong"); } }
  const box = $("qCard").querySelector(".roseBox");
  if(box){ box.innerHTML = roseSVG(s, { live:true, ptr:s.ptr }); box.setAttribute("aria-valuenow", String(v)); box.setAttribute("aria-valuetext", ptrWords(s, v)); }
  const rd = $("qCard").querySelector(".roseRead b"); if(rd) rd.textContent = ptrWords(s, v);
}
function bindBear(){
  const it = cur(), s = it.steps[0];
  if(s.t !== "bear" || s.last || s.skipped) return;
  const box = $("qCard").querySelector(".roseBox"), inp = $("qCard").querySelector("input[data-bear]");
  if(box){
    let drag = false;
    const at = e => { const svg = box.querySelector("svg"); if(svg) setBear(s, PB.roseBearing(svg, e.clientX, e.clientY)); };
    box.addEventListener("pointerdown", e => { drag = true; box.setPointerCapture(e.pointerId); at(e); e.preventDefault(); box.focus({ preventScroll:true }); });
    box.addEventListener("pointermove", e => { if(drag) at(e); });
    const end = () => { drag = false; setPrompt("", ""); };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    box.addEventListener("keydown", e => {
      const k = e.key, st = (e.shiftKey ? 10 : 1) * (s.snap === 5 ? 5 : 1);
      if(k === "ArrowUp" || k === "ArrowRight"){ setBear(s, (s.ptr == null ? 0 : s.ptr) + st); e.preventDefault(); }
      else if(k === "ArrowDown" || k === "ArrowLeft"){ setBear(s, (s.ptr == null ? 0 : s.ptr) - st); e.preventDefault(); }
      else if(k === "Enter"){ e.preventDefault(); check(); }
    });
  }
  if(inp) inp.addEventListener("input", () => {
    s.vals[0] = inp.value; inp.classList.remove("right", "wrong");
    const r = readBear(inp.value);
    if(!r.err && r.x < 360 && box){ s.ptr = r.x; box.innerHTML = roseSVG(s, { live:true, ptr:r.x }); }
  });
}
function bindComp(){
  const it = cur(), s = it.steps[0];
  if(s.t !== "comp" || s.last || s.skipped) return;
  $("qCard").querySelectorAll("[data-comp]").forEach(el => {
    const ev = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(ev, () => { s.cv[el.dataset.comp] = el.value; el.classList.remove("right", "wrong"); if(el.tagName === "SELECT") el.classList.toggle("empty", !el.value); s.marks = null; });
    if(el.tagName === "INPUT") el.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); check(); } });
  });
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), select[data-g]:not([disabled]), select[data-comp]:not([disabled]), .roseBox[tabindex=\"0\"]");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq || Q.levelKey === "spicy") return;
  const keep = MS.step;
  loadModel(it, true);
  if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height && window.innerWidth > 700) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). It is the
   same calculator as the teaching tool's, so the keys the model shows
   are the keys on screen. "Put in answer" copies the result into the box
   (an angle in degrees, minutes and seconds goes into the two boxes).
   ===================================================================== */
const CALC_KEY = "mmt.trigBQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const frame = () => $("calcFrame");
  const api = () => { try{ const w = frame().contentWindow; return w && w.MMTCalc ? w.MMTCalc : null; } catch(e){ return null; } };
  function size(){
    const el = $("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const low = innerHeight < 520; el.querySelectorAll(".cTitle, .calcNote").forEach(x => { x.style.display = low ? "none" : ""; }); el.querySelector(".calcHead").style.justifyContent = low ? "space-between" : "";
    const h = Math.round(Math.min(innerHeight - (el.offsetHeight - frame().offsetHeight) - 24, clamp((small ? innerHeight * .62 : innerHeight - 150), 360, 640)));
    el.style.setProperty("--ch", h + "px");
    el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){
    if(!allowed) return;
    const b = $("calcPut"); if(b) b.disabled = !lastInput || lastInput.readOnly || !document.contains(lastInput);
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* the model's keys, pressed on this calculator */
  function play(keys){
    if(!allowed) return;
    if(!open) toggle(true);
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, deg:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    const pair = lastInput.closest(".dmsIn");
    if(pair && s.dms){
      const ins = pair.querySelectorAll("input[data-v]"), a = Math.abs(v), d = Math.floor(a + 1e-12), m = Math.round((a - d) * 60 * 100) / 100;
      set(ins[0], String(d)); set(ins[1], String(m));
    } else set(lastInput, String(+v.toPrecision(10)));
    if(lastInput.dataset.bear != null && s.t === "bear"){ const r = readBear(lastInput.value); if(!r.err && r.x < 360){ s.ptr = r.x; const box = $("qCard").querySelector(".roseBox"); if(box) box.innerHTML = PB.rose({ r:100, ticks:10, step5:s.snap === 5, live:true, ptr:r.x }); } }
    lastInput.focus({ preventScroll:true });
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("calcPut").addEventListener("mousedown", e => e.preventDefault());
    $("calcPut").addEventListener("click", putInAnswer);
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !$("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, play, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = {
  "ed-name":"Which angle is it?", "ed-equal":"Depression equals elevation", "ed-sketch":"Sketch it first (elevation and depression)", "ed-eq":"Which equation finds x?",
  "ed-side":"Find a height or a distance", "ed-eye":"With the eye height", "ed-ang":"Find the angle", "ed-two":"Two sightings", "ed-mis":"Spot the mistake (elevation and depression)",
  "br-read":"Read a bearing", "br-set":"Set a bearing", "br-conv":"True and compass bearings", "br-back":"Back bearings", "br-sketch":"Draw it from the words",
  "br-parts":"How far east and north", "br-dist":"Two legs: the distance", "br-bear":"Two legs: the bearing", "br-ret":"The bearing back", "br-mis":"Spot the mistake (bearings)"
};
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement-space",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  ed:{ sweet:`Which angle is the angle of elevation (from the horizontal, not the vertical), why depression equals elevation, which sketch matches the words, then a height, a distance or an angle with the picture drawn. Whole metres, the nearest degree. The model beside.`,
    mild:`Looking down too, the eye height taken off or added back, which equation finds x, answers to 1 or 2 decimal places. The model beside.`,
    medium:`Words only (sketch it yourself), angles to the nearest minute, two sightings that share a side (walk towards a tower, two boats). The model on request.`,
    spicy:`Two sightings, the eye height and minutes together, spot the mistake. No model.` },
  br:{ sweet:`Read a bearing on a compass rose, set the pointer to a bearing, true to compass and back, the back bearing, which sketch matches the words, how far east and north. The model beside.`,
    mild:`Bearings measured from east or west, compass back bearings, two legs at right angles (the distance and the bearing). The model beside.`,
    medium:`Journeys from the words with no picture, two legs given as compass bearings, the bearing back, spot the mistake. The model on request.`,
    spicy:`Compass legs, the bearing back, two decimal places, spot the mistake. No model.` },
  mix:{ sweet:`Angles of elevation and depression and bearings, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`Both, with words only, minutes and two legs. The models on request.`, spicy:`The hardest of both. No model.` }
};
const SUB = { ed:"Ten questions on angles of elevation and depression: from the horizontal, alternate angles, sketches, heights, distances and angles, and two sightings.",
  br:"Ten questions on true and compass bearings: read, set and convert them, back bearings, journeys from the words, and two legs at right angles.",
  mix:"Ten questions: angles of elevation and depression and bearings, in turn." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar (in degrees). To set a bearing, drag the pointer on the compass rose or type three digits.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag core">Core</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__TBQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, readBear, markBear, markComp, setBear,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PB, rd, startIdx, nearestMin, tb, compS, compOf,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
