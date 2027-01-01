/* Words and choices for whole numbers, shared by the tools from Same Number, New Name on.
   NU.U(k, c) "34 hundreds" · NU.N(v) digits · NU.near(ok, lower, higher) three choices, small to large, with the right one
   dealt first, middle and last in turn · NU.deal(ok, wrong) the same for choices that have no size. */
var NU = (function(){
const { fmt, R, one, mix } = PK, T = k => Math.pow(10, k), nb = h => `<span class="nb">${h}</span>`;
const UNIT = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions"];
const u1 = (k, c) => c === 1 ? UNIT[k].slice(0, -1) : UNIT[k], u = (k, c) => `${fmt(c)} ${u1(k, c)}`, U = (k, c) => nb(u(k, c)), N = v => nb(fmt(v));
const list = (a, j) => a.filter(x => x[1]).map(x => U(x[0], x[1])).join(j || ", ");          /* [[place, count], …] */
const and = a => { const b = a.map(x => U(x[0], x[1])); return b.length < 2 ? b.join("") : b.slice(0, -1).join(", ") + " and " + b[b.length - 1]; };
const val = a => a.reduce((s, x) => s + x[1] * T(x[0]), 0);
let deck = []; const place = () => { if(!deck.length) deck = mix([0, 1, 2]); return deck.pop(); };
/* ok: { h, v }, lower and higher: [{ h, v, r }, …], the best one first. Anything equal to another choice, below 1 or a fraction is left out. */
function near(ok, lower, higher){
  const seen = new Set([ok.v]), clean = a => a.filter(x => x && Number.isInteger(x.v) && x.v > 0 && !seen.has(x.v) && seen.add(x.v)), lo = clean(lower.filter(x => x && x.v < ok.v)), hi = clean(higher.filter(x => x && x.v > ok.v));
  let p = place(); while(p > lo.length) p--; while(2 - p > hi.length) p++;
  return [...lo.slice(0, p), Object.assign({ ok:1 }, ok), ...hi.slice(0, 2 - p)].sort((a, b) => a.v - b.v);
}
const deal = (ok, wrong) => { const o = mix(wrong).slice(0, 2); o.splice(place(), 0, Object.assign({ ok:1 }, ok)); return o; };
/* ten times smaller and larger than the answer */
const tens = (ans, reply, show, top) => { const f = v => ({ h:(show || N)(v), v, r:reply(v) }); return near(f(ans), [f(ans / 10), f(ans / 100)], [ans * 10, ans * 100].filter(v => !top || v <= top).map(f)); };
/* two different digits that are not 0 */
const two = (lo, hi) => { let v; do v = R(lo, hi); while(v % 10 === 0 || v % 11 === 0); return v; };
return { T, nb, UNIT, u, U, u1, N, list, and, val, near, deal, tens, two };
})();
