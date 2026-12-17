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
