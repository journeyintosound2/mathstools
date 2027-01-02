  const D_GAP = .56;   /* how far apart the two unrolled halves wait before they fit together */
  /* ------------------------------------------------------------ geometry (radius 1) */
  const gCache = new Map();
  function geo(n){
    if(gCache.has(n)) return gCache.get(n);
    const th = 2 * PI / n, m = n / 2, c = 2 * Math.sin(th / 2), H = Math.cos(th / 2);
    const g = { n, th, m, c, H, bump:1 - H, len:m * c };
    gCache.set(n, g); return g;
  }
  /* one half as a hinged chain, corner 0 at the origin; sgn +1 = top half, −1 = bottom half.
     Each slice: apex P, axis angle phi (apex → middle of its arc), arc from phi + a0 to phi + a1. */
  function chain(g, sgn, f){
    const pcs = [], pts = [[0, 0]];
    let x = 0, y = 0;
    for(let i = 0; i < g.m; i++){
      const dir = f * sgn * (PI / 2 - (i + .5) * g.th), nx = x + g.c * Math.cos(dir), ny = y + g.c * Math.sin(dir);
      const mx = (x + nx) / 2, my = (y + ny) / 2, inA = dir - sgn * PI / 2;
      pcs.push({ P:[mx + g.H * Math.cos(inA), my + g.H * Math.sin(inA)], phi:inA + PI, a0:-g.th / 2, a1:g.th / 2, i, tone:sgn > 0 ? "top" : "bot" });
      x = nx; y = ny; pts.push([x, y]);
    }
    const mid = g.m % 2 === 0 ? pts[g.m / 2] : [(pts[(g.m - 1) / 2][0] + pts[(g.m + 1) / 2][0]) / 2, (pts[(g.m - 1) / 2][1] + pts[(g.m + 1) / 2][1]) / 2];
    return { pcs, pts, mid };
  }
  const arcPt = (pc, a) => [pc.P[0] + Math.cos(pc.phi + a), pc.P[1] + Math.sin(pc.phi + a)];
  /* where every slice is, for unroll u, fit-together z and the half-slice move e (each 0..1) */
  function arrange(n, q, O){
    const g = geo(n);
    const fl = 1 - ease(span01(q.unr, [.18, 1])), tr = ease(span01(q.unr, [0, .85]));
    const X0 = O.SC[0] - g.len / 2 - g.c / 4, yc = O.SC[1];
    const zs = ease(span01(q.zip, [0, .4])), zq = ease(span01(q.zip, [.45, 1]));
    const out = [], A = {};
    const parts = [1, -1].map(sgn => {
      const ch = chain(g, sgn, fl), ch1 = chain(g, sgn, 1);
      const Ac = [O.C0[0] - 1 + ch1.mid[0], O.C0[1] + ch1.mid[1]];
      const Af = [X0 + g.len / 2 + (sgn < 0 ? zs * g.c / 2 : 0), yc + sgn * (g.H / 2 + D_GAP) - sgn * zq * D_GAP];
      const a = [lerp(Ac[0], Af[0], tr), lerp(Ac[1], Af[1], tr)];
      /* how far the half reaches towards the other half, from its own middle */
      let reach = sgn > 0 ? 1e9 : -1e9;
      ch.pcs.forEach(pc => { [pc.P, ...[0, .25, .5, .75, 1].map(u => arcPt(pc, lerp(pc.a0, pc.a1, u)))].forEach(qq => {
        const r = qq[1] - ch.mid[1]; reach = sgn > 0 ? Math.min(reach, r) : Math.max(reach, r); }); });
      return { sgn, ch, a, reach };
    });
    /* while a half is part-way open its end slices swing further than its middle: if the halves
       would touch, push them apart (a little more than touching once they have left the circle) */
    if(q.zip <= 0){
      const T0 = parts[0], B0 = parts[1], need = (B0.a[1] + B0.reach) + .03 * span01(q.unr, [0, .15]) - (T0.a[1] + T0.reach);
      if(need > 0){ T0.a[1] += need / 2; B0.a[1] -= need / 2; }
    }
    parts.forEach(({ sgn, ch, a }) => {
      const dx = a[0] - ch.mid[0], dy = a[1] - ch.mid[1];
      ch.pcs.forEach(pc => { pc.P = [pc.P[0] + dx, pc.P[1] + dy]; out.push(pc); });
      A[sgn > 0 ? "top" : "bot"] = a;
    });
    /* the end slice cut in half, and the half carried round to the other end */
    let mover = null;
    if(q.ev >= .3){
      const k = out.findIndex(pc => pc.tone === "bot" && pc.i === g.m - 1), pc = out[k];
      const left = Object.assign({}, pc, { a0:-g.th / 2, a1:0 }), right = Object.assign({}, pc, { a0:0, a1:g.th / 2, moved:true });
      /* picked up (it grows a little and casts a shadow), slid across, set down */
      const s = span01(q.ev, [.34, 1]);
      right.P = [pc.P[0] - g.len * ease(span01(s, [.16, .86])), pc.P[1]];
      right.lift = ease(span01(s, [0, .16])) * (1 - ease(span01(s, [.86, 1])));
      out.splice(k, 1, left, right); mover = right;
    }
    return { g, pcs:out, X0, yc, A, fl, tr, mover };
  }

