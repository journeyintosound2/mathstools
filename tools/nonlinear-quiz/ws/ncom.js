  /* =====================================================================
     THE PAPER, NON-LINEAR (tools/nonlinear-quiz/ws/ncom.js): what Which
     Relationship? and Parabolas and Exponentials share on paper: curves on
     planes in mm, tables to fill in, a table with its steps and its
     multipliers. The card, the scaffolds and the answer key are the linear
     family's (tools/linear-quiz/ws/common.js, above).
     ===================================================================== */
  const NONE = "None of these", KW3 = ["Linear", "Quadratic", "Exponential"], KIX = { lin:0, quad:1, exp:2, none:3 }, SMW = ["the step", "the change in the step", "the multiplier"];
  const gK = v => `<b class="gK">${v}</b>`, W_ = t => `<span class="wt">${t}</span>`, tn = v => typeof v === "number" ? ansH(v) : v;
  const sameQ = q => ({ q, steps:[{}] });
  const uniq = (used, f, key) => { for(let t = 0; t < 80; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } return f(); };
  /* a plane with curves on it. mm: the width of one square; gs: [{ R, c, sw, dash, h, a, b }] */
  const CP = (o, mm, gs, inner, maxW) => { const w = Object.assign({ sq:20, fs:11 }, o), [x0, , y0] = w.win, b = x0 < 0 && y0 < 0, g = b ? planeGeo(w) : null;
    if(x0 < 0 && y0 === 0 && !w.yf) w.yf = v => v === 0 ? "" : vs(v);
    const end = b ? `<text x="${g.X(x0).toFixed(1)}" y="${(g.Y(0) + g.f * 1.16).toFixed(1)}" font-size="${g.f}" text-anchor="middle" class="halo" fill="${PLN.num}">${vs(x0)}</text><text x="${(g.X(0) - 5).toFixed(1)}" y="${(g.Y(y0) + g.f * .2).toFixed(1)}" font-size="${g.f}" text-anchor="end" class="halo" fill="${PLN.num}">${vs(y0)}</text>` : "";
    return mmW(gridR(w, gs || [], end + (inner || "")), (mm || 5) / (o.sq || 20) * DK(), maxW); };
  const CDASH = ["", "8 5", "2.5 4.5"], CC3 = [PLN.teal, PLN.purple, PLN.orange];
  /* a table: rows [{ h, v:[…], b: true (every value is for the student) or a list }] */
  const TB = (rows, key, cls) => `<table class="tq valT${cls ? " " + cls : ""}">${rows.map(r => `<tr><th>${r.h}</th>${r.v.map((v, i) => { const b = r.b === true || !!(r.b && r.b[i]); return `<td>${b ? key ? gK(tn(v)) : "" : tn(v)}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const TBi = (rows, key, cls) => `<div class="ind">${TB(rows, key, cls)}</div>`;
  /* the numbers, their steps, the change in the step, and the multipliers: a box between every two */
  const mulW = m => { if(m == null) return "–"; const g = m < 1 && [[1, 2, "½"], [1, 3, "⅓"], [2, 3, "⅔"], [1, 4, "¼"], [3, 4, "¾"], [1, 5, "⅕"]].find(z => Math.abs(z[0] / z[1] - m) < 1e-9); return g ? `× ${g[2]}` : isInt(r10(m * 100)) ? `× ${vs(r10(m))}` : `× ${vs(Math.floor(m * 100) / 100)}…`; }, sg0 = v => v === 0 ? "0" : sgn(v);
  function ladder(xs, ys, key, o){
    o = o || {}; const n = ys.length, s = stepsL(ys), d = s.slice(1).map((v, i) => r6(v - s[i])), m = multsL(ys), cell = (r, c, h, cls) => `<span class="ld ${cls || ""}" style="grid-row:${r};grid-column:${c} / span 2">${h}</span>`, lab = (r, t) => `<span class="ldL" style="grid-row:${r}">${t}</span>`, bx = v => key ? gK(v) : "";
    let r = 1, h = lab(r, X_) + xs.map((x, i) => cell(r, 2 + 2 * i, vs(x), "x")).join(""); r++; h += lab(r, Y_) + ys.map((y, i) => cell(r, 2 + 2 * i, tn(y), "y")).join("");
    r++; h += lab(r, "step") + s.map((v, i) => cell(r, 3 + 2 * i, o.first && !i ? NW(sgn(v)) : bx(NW(sgn(v))), "b")).join("");
    if(o.change !== false){ r++; h += lab(r, "change in the step") + d.map((v, i) => cell(r, 4 + 2 * i, bx(NW(sg0(v))), "b")).join(""); }
    r++; h += lab(r, "multiplier") + m.map((v, i) => cell(r, 3 + 2 * i, o.first && !i ? NW(mulW(v)) : bx(NW(mulW(v))), "b")).join("");
    return `<div class="lad ind" style="--n:${n}">${h}</div>`;
  }
  /* words to circle, with the right one ringed in the key */
  const RING = (lab, list, ok, key) => `<div class="ptAns ind ring${lab.length > 9 ? " up" : ""}"><span class="wt">${lab}</span><span class="rgC">${CW(list, key ? ok : -1)}</span></div>`;
  const KRING = (k, key, none) => RING("It is", none ? KW3.concat(["None"]) : KW3, KIX[k], key);
  /* a line to write on, or its answer in the key */
  const PLK = (lab, v, key, tail) => key ? row(W_(lab), `<b class="gK wdK">${v}</b>`) : PLINE(lab, tail);
  const lcN = s => s.charAt(0).toLowerCase() + s.slice(1);
  const drawnQ = (sig, o) => Object.assign({ it:sameQ(sig), sigK:sig }, o);
  /* never the same question twice on a paper: a section stops when it has run out of different ones */
  const onceOnly = (k, make) => { const f = mk(make); return (level, i, n, opts, used) => { for(let t = 0; t < 14; t++){ const q = f(level, i, n, opts, used); if(!q) return q; const s = "1x" + k + (q.sigK || q.it && (q.it.sig || q.it.q) || q.ask); if(used.has(s)) continue; used.add(s); return q; } return null; }; };
  /* a value in dollars or on its own */
  const inY = (y, v, r) => y.$ ? money(r || Math.abs(v) >= 1000 ? Math.round(v) : v) : y.dp ? vs(Math.round(v * Math.pow(10, y.dp)) / Math.pow(10, y.dp)) : vs(Math.round(v));
