/* =====================================================================
   READING A PROTRACTOR — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   The teaching tool's protractor: drag it by its body, turn it with the red
   handle; it snaps onto the vertex and to 5°. Show me puts it on for you —
   centre on the vertex, one arm on 0, ring that 0 — but never reads the
   other arm: that is the student's to read.
   Reworded 2027-01-02 (Jeff): the size of an angle is the DIFFERENCE between
   the two numbers its arms are on. 0 is the easiest place to start, and either
   row will do, so nothing here says "the right scale".
     Sweet   one arm along the bottom, tens, the protractor already in place.
     Mild    fives, the protractor beside the angle: put it on yourself.
     Medium  arms at any angle: drag AND turn it. Angle types too.
     Spicy   reflex angles: measure the other side, take it from 360°.
   An answer that is only the number on one arm gets its own feedback: what the
   other arm is on, and the difference.
   ===================================================================== */
(() => {
"use strict";
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const range = (a, b, s) => { const o = []; for(let v = a; v <= b; v += s) o.push(v); return o; };
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const n180 = d => ((d + 180) % 360 + 360) % 360 - 180, n360 = d => ((d % 360) + 360) % 360;
const polar = (r, th) => ({ x:Math.cos(rad(th)) * r, y:-Math.sin(rad(th)) * r });
const from = (o, b, l) => ({ x:o.x + Math.cos(rad(b)) * l, y:o.y + Math.sin(rad(b)) * l });
const eq = s => `<span class="eq">${s}</span>`;
/* the world the board draws (scaled to fit) */
const WW = 1000, WH = 760;
const PRO = { r:300, hole:58, a1:102, a2:184, a3:262, lo:243, li:208 };
const VERTEX = { x:560, y:420 }, ARM = 370;
const SIDE = { x:310, y:735, rot:0 };

function nonFlat(d){ const v = Math.abs(n180(d)); return v > 8 && Math.abs(v - 180) > 8; }
function makeAngle(level, used){
  for(let t = 0; t < 300; t++){
    let ans = level === "sweet" ? pick(range(20, 160, 10)) : pick(range(10, 170, 5)), reflex = false;
    if(level === "spicy" && Math.random() < .6){ ans = pick(range(195, 345, 5)); reflex = true; }
    if(used.has(ans) && t < 200) continue; used.add(ans);
    let a1 = 0, a2 = -ans;
    if(level === "medium" || level === "spicy"){
      for(let k = 0; k < 300; k++){ const b = pick([-75, -60, -50, -40, -30, -20, 15, 25, 35]); if(nonFlat(b) && nonFlat(b - ans) && Math.sin(rad(b - ans)) <= .3 && Math.sin(rad(b)) <= .6){ a1 = b; a2 = b - ans; break; } }
      if(a1 === 0) continue;
    }
    return { ans, reflex, a1, a2 };
  }
  return { ans:60, reflex:false, a1:0, a2:-60 };
}
const typeOf = a => a < 90 ? "Acute" : a === 90 ? "Right" : a < 180 ? "Obtuse" : a === 180 ? "Straight" : "Reflex";

/* the numbers the two arms are on, one row at a time, where the student left the protractor; null if its centre isn't on the vertex or an arm is off the scale */
function armsOn(it){
  const P = it.pro, g = it.g; if(!P || Math.hypot(P.x - VERTEX.x, P.y - VERTEX.y) > 4) return null;
  const a = Math.round(n360(P.rot - g.a1)) % 360, b = Math.round(n360(P.rot - g.a2)) % 360; return a > 180 || b > 180 ? null : [[a, b], [180 - a, 180 - b]];
}
/* ---------------------------------------------------------- questions */
function qMeasure(level, used){
  const g = makeAngle(level, used);
  const placed = level === "sweet";
  const it = { level, kind:"measure", g, model:true,
    pro:placed ? { x:VERTEX.x, y:VERTEX.y, rot:g.a1 } : { x:SIDE.x, y:SIDE.y, rot:0 },
    q:g.reflex ? "Measure the purple angle. It is <b>reflex</b>." : placed ? "Read the protractor. How big is the purple angle?" : "Put the protractor on the angle, then measure the purple angle.",
    step:{ t:"num", cat:g.reflex ? "pa-reflex" : "pa-measure", fields:[{ lab:"Angle:", ans:g.ans, unit:"°", check:raw => { const v = parseFloat(String(raw).replace(/[−–]/g, "-").replace(/[^0-9.\-]/g, "")); if(!isFinite(v)) return { invalid:"Type the size of the angle in degrees." }; it.lastV = v; it.arms = armsOn(it); return Math.abs(v - g.ans) < 1e-9; } }],
      why:() => {
        const v = it.lastV, sm = g.reflex ? 360 - g.ans : g.ans, other = 180 - sm, D = (a, b) => `from ${Math.min(a, b)} to ${Math.max(a, b)} is ${Math.abs(a - b)}°`;
        if(g.reflex) return `The purple angle is more than half a turn. The protractor measures the other side: ${eq(sm + "°")}, so the purple angle is ${eq("360° − " + sm + "° = " + g.ans + "°")}.` + (v === sm ? " You measured the other side. Take it from 360°." : "");
        /* only the number on one arm: say what the other arm is on, in the same row */
        const row = (it.arms || [[0, sm], [180, other]]).find(w => v !== 0 && w.includes(v) && Math.abs(w[0] - w[1]) === sm), o = row && (row[0] === v ? row[1] : row[0]), say = v !== sm && row ? `${eq(v + "°")} is only the number on one arm. In that row the other arm is on ${o}, and ${D(v, o)}. ` : `The size is the difference between the two numbers. Put one arm on 0, and ${D(0, sm)}. `;
        return say + `It is ${typeOf(g.ans).toLowerCase()}, so the answer must be ${g.ans === 90 ? "exactly" : g.ans < 90 ? "less than" : "more than"} 90°.`;
      } } };
  return it;
}
function qType(level, used){
  const g = makeAngle(level === "spicy" ? "spicy" : "medium", used);
  if(level !== "spicy" && Math.random() < .2){ g.ans = 90; g.a2 = g.a1 - 90; }
  const kinds = ["Acute", "Right", "Obtuse", "Reflex"];
  return { level, kind:"type", g, model:true, noPro:true, q:"What type of angle is the purple angle?",
    step:{ t:"mc", two:true, cat:"pa-type", opts:kinds.map(k => ({ h:k, ok:k === typeOf(g.ans) })),
      why:() => `It is ${eq(g.ans + "°")}: ${typeOf(g.ans).toLowerCase()} (acute < 90° < obtuse < 180° < reflex < 360°).` } };
}
const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"One arm along the bottom, angles in tens, and the protractor already in place. Read both arms, and find the difference." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"Angles in fives. The protractor is beside the angle. Drag it on, and it snaps to the vertex." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"Arms at any angle: drag the protractor on AND turn it with the red handle. Name the angle types too." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"Reflex angles: measure the other side and take it from 360°." }
};
const PAPERS = {
  sweet:  [qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure],
  mild:   [qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure, qMeasure],
  medium: [qMeasure, qType, qMeasure, qMeasure, qMeasure, qType, qMeasure, qMeasure, qMeasure, qMeasure],
  spicy:  [qMeasure, qMeasure, qType, qMeasure, qMeasure, qMeasure, qType, qMeasure, qMeasure, qMeasure]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the board */
function stepsOf(it){
  if(it.noPro) return ["The angle"];
  const s = ["Your turn"];
  if(it.level !== "sweet") s.push("Centre on the vertex");
  if(it.level === "medium" || it.level === "spicy") s.push("Put one arm on 0");
  s.push("This arm is on 0");
  if(it.g.reflex) s.push("The other side");
  return s;
}
const lerp = (a, b, u) => a + (b - a) * u;
function proAt(it, k, t){
  /* the model moves the protractor from wherever the student left it */
  const st = stepsOf(it), u = x => Math.max(0, Math.min(1, x)), e = x => x * x * (3 - 2 * x);
  const iC = st.indexOf("Centre on the vertex"), iL = st.indexOf("Put one arm on 0");
  let p = { x:it.pro.x, y:it.pro.y, rot:it.pro.rot };
  const at = i => i < 0 ? 1 : k > i ? 1 : k === i ? e(u(t)) : 0;
  const c = at(iC), l = at(iL);
  if(iC >= 0){ p.x = lerp(p.x, VERTEX.x, c); p.y = lerp(p.y, VERTEX.y, c); }
  if(iL >= 0){ const d = n180(it.g.a1 - p.rot); p.rot = p.rot + d * l; }
  return p;
}
function draw(ctx, it, k, t){
  const { w, h, el, svg } = ctx, g = it.g, settled = it.settled;
  const s = Math.min(w / WW, h / WH), ox = (w - WW * s) / 2, oy = (h - WH * s) / 2;
  const root = el("g", { transform:`translate(${ox} ${oy}) scale(${s})` });
  const toWorld = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * w, y = (e.clientY - r.top) / r.height * h; return { x:(x - ox) / s, y:(y - oy) / s }; };
  const E = (tag, a, p) => el(tag, a, p || root);
  const p1 = from(VERTEX, g.a1, ARM), p2 = from(VERTEX, g.a2, ARM), m = n360(g.a1 - g.a2), rr = m > 180 ? 120 : 95;
  const drawAngle = () => {
  /* the angle */
  const pts = []; for(let i = 0; i <= 40; i++) pts.push(from(VERTEX, g.a1 - m * i / 40, rr));
  E("path", { d:`M ${VERTEX.x} ${VERTEX.y} ` + pts.map(p => `L ${p.x} ${p.y}`).join(" ") + " Z", class:"sec", "pointer-events":"none" });
  E("line", { x1:VERTEX.x, y1:VERTEX.y, x2:p1.x, y2:p1.y, class:"arm", "pointer-events":"none" });
  E("line", { x1:VERTEX.x, y1:VERTEX.y, x2:p2.x, y2:p2.y, class:"arm", "pointer-events":"none" });
  E("circle", { cx:VERTEX.x, cy:VERTEX.y, r:6, class:"vx" });
  };
  if(it.noPro){ drawAngle(); return; }
  /* the protractor */
  const P = proAt(it, k, t), gp = E("g", { transform:`translate(${P.x} ${P.y}) rotate(${P.rot})` });
  const arc = r => { const a = polar(r, 180), b = polar(r, 0); return `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`; };
  const body = E("path", { d:`${arc(PRO.r)} L ${polar(PRO.hole, 0).x} 0 A ${PRO.hole} ${PRO.hole} 0 0 0 ${polar(PRO.hole, 180).x} 0 Z`, class:"pf", "fill-rule":"evenodd" }, gp);
  [PRO.a1, PRO.a2, PRO.a3, PRO.r, PRO.hole].forEach(r => E("path", { d:arc(r), class:"pa" }, gp));
  E("line", { x1:-PRO.r, y1:0, x2:PRO.r, y2:0, class:"pa" }, gp);
  for(let th = 0; th <= 180; th++){
    const big = th % 10 === 0, mid = th % 5 === 0 && !big, len = big ? 25 : mid ? 17 : 9;
    const a = polar(PRO.r, th), b = polar(PRO.r - len, th);
    E("line", { x1:a.x, y1:a.y, x2:b.x, y2:b.y, class:big ? "tM" : mid ? "tm" : "tn" }, gp);
    if(big){ const c = polar(PRO.hole, th), d = polar(PRO.a2 - 8, th); E("line", { x1:c.x, y1:c.y, x2:d.x, y2:d.y, class:"r10" }, gp); }
  }
  for(let th = 0; th <= 180; th += 10){
    const a = polar(PRO.lo, th), b = polar(PRO.li, th), rot = 90 - th;
    const t1 = E("text", { class:"pl", "font-size":th === 90 ? 30 : 21, transform:`translate(${a.x} ${a.y}) rotate(${rot})` }, gp); t1.textContent = String(180 - th);
    const t2 = E("text", { class:"pl", "font-size":th === 90 ? 22 : 18, transform:`translate(${b.x} ${b.y}) rotate(${rot})` }, gp); t2.textContent = String(th);
  }
  E("line", { x1:-24, y1:0, x2:24, y2:0, class:"tM" }, gp); E("line", { x1:0, y1:0, x2:0, y2:-32, class:"tM" }, gp);
  /* ring the 0 that an arm is on */
  const iZ = stepsOf(it).indexOf("This arm is on 0");
  if(!settled ? k >= iZ : true){
    const onA1 = Math.abs(n180(P.rot - g.a1)) < 3, onA1f = Math.abs(n180(P.rot - g.a1 - 180)) < 3;
    const onA2 = Math.abs(n180(P.rot - g.a2)) < 3, onA2f = Math.abs(n180(P.rot - g.a2 - 180)) < 3;
    let zr = null;
    if(onA1 || onA2) zr = polar(PRO.li, 0); else if(onA1f || onA2f) zr = polar(PRO.lo, 180);
    if(zr && Math.hypot(P.x - VERTEX.x, P.y - VERTEX.y) < 4) E("circle", { cx:zr.x, cy:zr.y, r:24, class:"zero", opacity:k === iZ && !settled ? Math.min(1, t * 1.5) : 1 }, gp);
  }
  drawAngle();
  /* the turn handle */
  const hd = E("g", {}, gp);
  E("circle", { cx:PRO.r + 18, cy:0, r:17, class:"rr" }, hd);
  const hHit = E("circle", { cx:PRO.r + 18, cy:0, r:34, class:"rh" }, hd);
  if(Math.hypot(P.x - VERTEX.x, P.y - VERTEX.y) < 4) E("circle", { cx:VERTEX.x, cy:VERTEX.y, r:30, class:"halo" });
  /* dragging — only while the protractor is the student's (step 0) */
  if(!settled && k === 0 && !ctx.gated){
    const start = (e, type) => {
      e.preventDefault(); e.stopPropagation();
      const p0 = toWorld(e), pr0 = { ...it.pro }, b0 = deg(Math.atan2(p0.y - it.pro.y, p0.x - it.pro.x));
      const mv = ev => {
        const p = toWorld(ev);
        if(type === "move"){ it.pro.x = pr0.x + p.x - p0.x; it.pro.y = pr0.y + p.y - p0.y; if(Math.hypot(it.pro.x - VERTEX.x, it.pro.y - VERTEX.y) < 30){ it.pro.x = VERTEX.x; it.pro.y = VERTEX.y; } }
        else { const raw = pr0.rot + n180(deg(Math.atan2(p.y - it.pro.y, p.x - it.pro.x)) - b0), sn = Math.round(raw / 5) * 5; it.pro.rot = Math.abs(raw - sn) < 3 ? sn : raw; }
        ctx.redraw();
      };
      const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    };
    body.addEventListener("pointerdown", e => start(e, "move"));
    hHit.addEventListener("pointerdown", e => start(e, "turn"));
  }

}

QuizFrame({
  tool:"reading-a-protractor-student-quiz", title:"Reading a Protractor", mastery:"reading-a-protractor", topic:"Reading a Protractor",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy"],
  levelSub:"Ten angles to measure. Put the protractor's centre on the vertex. Each arm is on a number, and the size of the angle is the <b>difference</b> between them. Put one arm on 0, and there's nothing to take away. On every level <b>Show me</b> puts the protractor on for you. Reading it is your job.",
  buildPaper,
  cats:{ "pa-measure":"Measure an angle", "pa-reflex":"Reflex angles", "pa-type":"Angle types" },
  board:{
    show:() => true,
    tag:it => it.noPro ? "The angle" : "Drag to move · red handle to turn",
    steps:stepsOf, dur:() => 900, draw,
    note:(it, k) => it.g && it.g.reflex && (it.settled || k >= stepsOf(it).indexOf("The other side")) ? `<span class="eq" style="font-size:1.35rem;color:#0f172a">The purple angle = 360° − ${it.settled ? (360 - it.g.ans) + "° = " + it.g.ans + "°" : "(the other side)"}</span>` : ""
  },
  hint:it => it.kind === "type" ? null : it.level === "sweet" ? "What number is each arm on, in the same row? How far apart are they?" : "Drag the protractor by its body; turn it with the red handle."
});
})();
