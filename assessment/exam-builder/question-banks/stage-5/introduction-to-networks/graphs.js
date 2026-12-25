/*
  Mills Maths Tools — Introduction to Networks: random graphs
  -----------------------------------------------------------
  question-banks/stage-5/introduction-to-networks/graphs.js

  A graph here is { n, E: [[a, b], …] } with vertices 0, 1, 2 … An edge
  [a, a] is a loop, and the same pair twice is a double edge. P holds the
  places of its vertices, from 0 to 1. Used by varied.js.
*/
import { randInt, choice, shuffle } from "../../_shared/bank-helpers.js";

export const L = "ABCDEFGH";
export const range = n => [...Array(n).keys()];
export const degreesOf = G => { const d = Array(G.n).fill(0); G.E.forEach(([a, b]) => { d[a] += 1; d[b] += 1; }); return d; };
export const oddOf = G => { const d = degreesOf(G); return range(G.n).filter(v => d[v] % 2); };
export const joinedIn = (G, a, b) => G.E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const plusEdge = (G, e) => ({ n: G.n, E: G.E.concat([[Math.min(...e), Math.max(...e)]]) });
export const minusEdge = (G, i) => ({ n: G.n, E: G.E.filter((x, j) => j !== i) });
export const edgeName = e => `${L[Math.min(...e)]}–${L[Math.max(...e)]}`;
export const listOf = items => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
export const lettersOf = vs => listOf(vs.map(v => L[v]));
export const degreeText = G => degreesOf(G).map((d, v) => `${L[v]} ${d}`).join(", ");

/* which piece each vertex is in, and how many pieces there are */
export function piecesOf(G) {
  const p = Array(G.n).fill(-1); let c = 0;
  for (let s = 0; s < G.n; s++) {
    if (p[s] >= 0) continue;
    const st = [s]; p[s] = c;
    while (st.length) { const v = st.pop(); G.E.forEach(([a, b]) => { const w = a === v ? b : b === v ? a : -1; if (w >= 0 && p[w] < 0) { p[w] = c; st.push(w); } }); }
    c += 1;
  }
  return { p, c };
}

/* ---------- where the vertices go ---------- */
const dist = (p, q) => Math.hypot((p[0] - q[0]) * 1.6, p[1] - q[1]);
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
function toEdge(p, a, b) {
  const A = [a[0] * 1.6, a[1]], B = [b[0] * 1.6, b[1]], Q = [p[0] * 1.6, p[1]], dx = B[0] - A[0], dy = B[1] - A[1], m = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((Q[0] - A[0]) * dx + (Q[1] - A[1]) * dy) / m));
  return Math.hypot(Q[0] - A[0] - t * dx, Q[1] - A[1] - t * dy);
}
export function crossingsOf(G, P) {
  let k = 0;
  G.E.forEach(([a, b], i) => G.E.slice(0, i).forEach(([c, d]) => { if (a !== b && c !== d && new Set([a, b, c, d]).size === 4 && crosses(P[a], P[b], P[c], P[d])) k += 1; }));
  return k;
}
/* no vertex near another one, or near an edge that isn't its own */
export function clear(G, P, room = 0.16) {
  for (let i = 0; i < G.n; i++) for (let j = 0; j < i; j++) if (dist(P[i], P[j]) < 0.34) return false;
  return G.E.every(([a, b]) => a === b || range(G.n).every(v => v === a || v === b || toEdge(P[v], P[a], P[b]) > room));
}
export const ringPlaces = (n, turn = 0) => range(n).map(i => { const t = -Math.PI / 2 + turn + i * 2 * Math.PI / n; return [0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)]; });
const randomPlaces = n => { const P = []; for (let k = 0; k < 300 && P.length < n; k++) { const p = [Math.random(), Math.random()]; if (P.every(q => dist(p, q) > (n > 6 ? 0.36 : 0.42))) P.push(p); } return P.length === n ? spread(P) : null; };
const spread = P => { const f = i => { const v = P.map(p => p[i]), lo = Math.min(...v), hi = Math.max(...v); return x => hi - lo < 0.05 ? 0.5 : (x - lo) / (hi - lo); }, X = f(0), Y = f(1); return P.map(p => [X(p[0]), Y(p[1])]); };
/* places with from lo to hi crossings, or null */
export function placesFor(G, lo = 0, hi = 0, tries = 500) {
  for (let t = 0; t < tries; t++) {
    const P = t % 3 === 0 ? shuffle(ringPlaces(G.n, Math.random() * 0.6)) : randomPlaces(G.n);
    if (!P || !clear(G, P)) continue;
    const c = crossingsOf(G, P);
    if (c >= lo && c <= hi) return P;
  }
  return null;
}

/* ---------- random graphs ---------- */
/* in one piece, n vertices and m edges, with no loops or double edges */
export function connectedGraph(n, m, most = 4) {
  for (let t = 0; t < 400; t++) {
    const o = shuffle(range(n)), E = [];
    for (let i = 1; i < n; i++) { const a = o[i], b = o[randInt(Math.max(0, i - 3), i - 1)]; E.push([Math.min(a, b), Math.max(a, b)]); }
    const rest = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!E.some(e => e[0] === a && e[1] === b)) rest.push([a, b]);
    shuffle(rest).forEach(e => { if (E.length < m) E.push(e); });
    const G = { n, E };
    if (E.length === m && Math.max(...degreesOf(G)) <= most) return G;
  }
  return null;
}
/* one that passes a test, with a drawing that has from lo to hi crossings. If none turns up, ask for another size */
export function drawnGraph(sizes, { lo = 0, hi = 0, most = 4, ok = () => true } = {}) {
  for (let t = 0; t < 300; t++) {
    const [n, m] = choice(sizes), G = connectedGraph(n, m, most);
    if (!G || !ok(G)) continue;
    const P = placesFor(G, lo, hi, 60);
    if (P) return { G, P };
  }
  throw new Error("No graph like that turned up");
}

/* ---------- walks ---------- */
export const nextTo = (G, v) => { const out = []; G.E.forEach(([a, b], i) => { if (a === v) out.push([i, b]); else if (b === v) out.push([i, a]); }); return out; };
/* a route along every edge once: null if there isn't one */
export function eulerRoute(G) {
  const odd = oddOf(G); if (odd.length > 2 || piecesOf(G).c > 1) return null;
  const used = new Set(), st = [odd.length ? odd[0] : 0], out = [];
  while (st.length) { const v = st[st.length - 1], n = nextTo(G, v).find(([i]) => !used.has(i)); if (n) { used.add(n[0]); st.push(n[1]); } else out.push(st.pop()); }
  return out;
}
/* the name that says the most about a walk */
export function nameOf(G, W) {
  const E = W.slice(1).map((v, i) => [W[i], v].sort().join("-")), twice = new Set(E).size < E.length, closed = W[0] === W[W.length - 1], inner = closed ? W.slice(0, -1) : W, again = new Set(inner).size < inner.length;
  return twice ? "walk" : closed ? (again ? "circuit" : "cycle") : again ? "trail" : "path";
}
export function walkNamed(G, name, lo, hi) {
  for (let t = 0; t < 4000; t++) {
    const W = [randInt(0, G.n - 1)], m = randInt(lo, hi);
    while (W.length <= m) { const back = W[W.length - 2], opts = nextTo(G, W[W.length - 1]).filter(z => W.length < 2 || z[1] !== back || Math.random() < 0.2); if (!opts.length) break; W.push(choice(opts)[1]); }
    if (W.length === m + 1 && nameOf(G, W) === name) return W;
  }
  return null;
}
export const walkText = W => W.map(v => L[v]).join(", ");

/* ---------- pictures ---------- */
/* box: { x, y, w, h }. blank: no letters */
export function pictureOf(G, P, { box = { x: 130, y: 70, w: 460, h: 280 }, blank = false } = {}) {
  const seen = {};
  return {
    nodes: range(G.n).map(v => ({ id: L[v], ...(blank ? { label: "" } : {}), x: Math.round(box.x + P[v][0] * box.w), y: Math.round(box.y + P[v][1] * box.h), ...(blank ? { r: 9, fill: "#111827" } : {}) })),
    edges: G.E.map(([a, b]) => { const k = a + "-" + b, all = G.E.filter(e => e[0] === a && e[1] === b).length, i = seen[k] = (seen[k] || 0) + 1; return all > 1 ? { from: L[a], to: L[b], curve: (i - (all + 1) / 2) * 62 } : { from: L[a], to: L[b] }; })
  };
}
export const LEFT = { x: 55, y: 95, w: 245, h: 235 }, RIGHT = { x: 420, y: 95, w: 245, h: 235 };
