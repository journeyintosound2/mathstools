/* =====================================================================
   WHAT EVERY PAGE SHARES: a question of the tool's own, of a size that
   suits the level
   ===================================================================== */
const mult5 = v => v % 5 === 0;
/* try a maker until the question fits */
function tryQ(f, ok, n){ for(let i = 0; i < (n || 900); i++){ const q = f(); if(q && AC.okQ(q).ok && (!ok || ok(q))) return q; } return null; }
const PTS = s => PTN(s);
const AN = s => ANGN(s);
const degH = v => `${vsN(v)}°`;
/* ---------- the reasons that connect two angles at the crossings of a transversal ----------
   a, b: "pUR", "qLL" and so on. par: the lines are parallel. Returns the reasons that are true for the pair */
function linkOf(a, b, par){
  const [ka, sa] = [a[0], a.slice(1)], [kb, sb] = [b[0], b.slice(1)], out = [];
  if(ka === kb){ const opp = { UR:"LL", LL:"UR", UL:"LR", LR:"UL" }; if(sa === sb) return []; return opp[sa] === sb ? ["vert"] : ["line"]; }
  if(!par) return [];
  const [sp, sq] = ka === "p" ? [sa, sb] : [sb, sa];
  ["corr", "alt", "coint"].forEach(k => { if(AC.PAIRS[k].some(([x, y]) => x === sp && y === sq)) out.push(k); });
  return out;
}
/* a figure of parallel lines and a transversal, in the tool's tab 6 format. secs: { key:{ s:"pUR", show, name } } */
function transFig(T, secs, o){
  o = o || {}; const hC = o.hC || 0, geo = AC.transGeo(0, hC, T), pts = AC.transPts(geo), ang = {};
  Object.keys(secs).forEach(k => { const z = secs[k], [a, b] = AC.RAYS[z.s[0]][z.s.slice(1)]; ang[k] = { v:z.s[0].toUpperCase(), a, b, val:AC.sizeAt(z.s.slice(1), z.s[0] === "q" ? hC : 0, T), show:z.show, name:z.name }; });
  return { pts, lab:["A", "B", "C", "D", "E", "F"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "P", "Q", "F"]], par:o.par === false ? [] : [["A", "B", 1], ["C", "D", 1]], ang };
}
/* the crossing angle: whole, a multiple of 5 at Sweet, never close to 90° */
const crossT = (level, lo, hi) => { let t; do { t = rnd(lo || 45, hi || 135); if(level === "sweet") t = Math.round(t / 5) * 5; } while(Math.abs(t - 90) < 8); return t; };
/* how far a figure is turned at each level */
const turnBy = level => lvAt(level, [0, rnd(-10, 10), pick([-1, 1]) * rnd(12, 32), pick([-1, 1]) * rnd(15, 38)]);
