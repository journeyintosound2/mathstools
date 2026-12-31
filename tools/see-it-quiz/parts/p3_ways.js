/* =====================================================================
   HOW EACH PATTERN CAN BE SEEN, in numbers. The colours of a way of
   seeing are the library's (g[] in patterns.js). Here is what they say:
   each part is [groups, size, words, what is asked about it], where
   groups and size are [a, b] for a × figure number + b. {g} and {s} are
   the two numbers for the figure. A check (tests) counts every coloured
   part against these, for figures 1 to 8.
   ===================================================================== */
const N1 = [1, 0], N0 = k => [0, k], WAY = {
  dotArray:{ 0:[[N1, N0(3), "{g} columns of 3", "columns of 3"]], 1:[[N0(3), N1, "3 rows of {s}", "in each of the 3 rows"]] },
  pinwheel:{ 0:[[N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N1, N0(4), "{g} rings of 4", "rings of 4"]] },
  lshape:{ 0:[[N0(1), N0(1), "1 in the corner", "in the corner"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]], 1:[[N0(1), [1, 1], "a column of {s}", "in the column"], [N0(1), N1, "a row of {s}", "in the row"]] },
  dominoes:{ 0:[[N1, N0(2), "{g} columns of 2", "columns of 2"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"]] },
  sqDots:{ 0:[[N0(4), N1, "4 groups of {s}, one along each side", "in each of the 4 groups"]], 1:[[N0(4), N0(1), "4 corners", "corners"], [N0(4), [1, -1], "4 sides with {s} between the corners", "between the corners on each side"]] },
  triDots:{ 0:[[N0(3), N1, "3 groups of {s}, one along each side", "in each of the 3 groups"]], 1:[[N0(3), N0(1), "3 corners", "corners"], [N0(3), [1, -1], "3 sides with {s} between the corners", "between the corners on each side"]] },
  dice:{ 0:[[N1, N0(5), "{g} groups of 5", "groups of 5"]], 1:[[N1, N0(1), "{g} middle dots", "middle dots"], [N1, N0(4), "{g} sets of 4 corners", "sets of 4 corners"]] },
  caterpillar:{ 0:[[N0(1), N0(3), "3 for the head and feelers", "for the head and feelers"], [N0(1), N1, "a body of {s}", "in the body"]] },
  twoRows:{ 0:[[N0(2), [1, 1], "2 rows of {s}", "in each of the 2 rows"]], 1:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(2), "{g} more columns of 2", "more columns of 2"]] },
  sepSquares:{ 0:[[N1, N0(4), "{g} squares of 4", "squares of 4"]] },
  cubeTrain:{ 0:[[N0(1), N0(2), "a chimney of 2", "in the chimney"], [N0(1), N1, "a row of {s}", "in the row"]] },
  tables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(3), "3 seats for each of the {g} tables", "tables with 3 seats each"]], 1:[[N0(1), N0(5), "5 seats at the first table", "at the first table"], [[1, -1], N0(3), "3 more seats for each of the {g} other tables", "other tables with 3 more seats each"]] },
  squareTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(2), "2 seats for each of the {g} tables", "tables with 2 seats each"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "2 end seats", "end seats"]] },
  triTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N0(1), N1, "1 seat for each of the {s} tables", "tables with 1 seat each"]] },
  matchSquares:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(3), "3 sticks for each of the {g} squares", "squares with 3 sticks each"]], 1:[[N0(1), N0(4), "4 sticks for the first square", "for the first square"], [[1, -1], N0(3), "3 more sticks for each of the {g} other squares", "other squares with 3 more sticks each"]], 2:[[N0(2), N1, "2 rows of {s} flat sticks", "flat sticks in each of the 2 rows"], [N0(1), [1, 1], "{s} upright sticks", "upright sticks"]] },
  matchTriangles:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(2), "2 sticks for each of the {g} triangles", "triangles with 2 sticks each"]], 1:[[N0(1), [1, 1], "{s} slanted sticks", "slanted sticks"], [N0(1), N1, "{s} flat sticks", "flat sticks"]] },
  arch:{ 0:[[N0(1), N0(6), "6 that are always there", "always there"], [N0(1), N1, "{s} in the middle", "in the middle"]], 1:[[N0(1), [1, 2], "a top row of {s}", "in the top row"], [N0(1), N0(4), "4 for the legs", "for the legs"]] },
  growT:{ 1:[[N0(1), N0(4), "a column of 4", "in the column"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]] },
  comb:{ 0:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(3), "{g} groups of 3", "groups of 3"]], 1:[[N0(1), [2, 1], "a spine of {s}", "in the spine"], [N0(1), [1, 1], "{s} teeth", "teeth"]] },
  snake:{ 0:[[N0(1), N0(1), "1 at the start", "at the start"], [N1, N0(2), "{g} steps of 2", "steps of 2"]] },
  uShape:{ 0:[[N0(1), N0(3), "a base of 3", "in the base"], [N0(2), N1, "2 sides of {s}", "in each of the 2 sides"]], 1:[[N0(2), [1, 1], "2 columns of {s}", "in each of the 2 columns"], [N0(1), N0(1), "1 in the middle", "in the middle"]] },
  train:{ 0:[[N0(1), N0(5), "an engine of 5", "in the engine"], [N1, N0(3), "{g} wagons of 3", "wagons of 3"]] },
  mountain:{ 0:[[N0(1), N0(1), "1 at the start", "at the start"], [N1, N0(2), "{g} groups of 2", "groups of 2"]], 1:[[N0(1), [1, 1], "{s} along the bottom", "along the bottom"], [N0(1), N1, "{s} peaks", "peaks"]] },
  cubeWall:{ 0:[[N1, N0(2), "{g} columns of 2", "columns of 2"], [N0(1), N0(1), "1 on top", "on top"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"], [N0(1), N0(1), "1 on top", "on top"]] },
  cubeBench:{ 0:[[N0(1), N0(4), "4 that are always there", "always there"], [N0(1), N1, "{s} in the middle", "in the middle"]], 1:[[N0(1), [1, 2], "a seat of {s}", "in the seat"], [N0(2), N0(1), "2 legs", "legs"]] },
  plus:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N0(1), [2, 1], "a column of {s}", "in the column"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]], 2:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N1, N0(4), "{g} rings of 4", "rings of 4"]] },
  xTiles:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N0(1), [2, 1], "one diagonal of {s}", "in the longer diagonal"], [N0(1), [2, 0], "another {s} on the other diagonal", "more on the other diagonal"]] },
  frame:{ 0:[[N0(4), N0(1), "4 corners", "corners"], [N0(4), N1, "4 sides with {s} between the corners", "between the corners on each side"]], 1:[[N0(4), [1, 1], "4 groups of {s}, one along each side", "in each of the 4 groups"]], 2:[[N0(2), [1, 2], "2 long rows of {s}", "in each of the 2 long rows"], [N0(2), N1, "2 short sides of {s}", "in each of the 2 short sides"]] },
  pool1:{ 0:[[N0(1), N0(6), "6 around the ends", "around the ends"], [N1, N0(2), "2 for each of the {g} metres of pool", "metres of pool, with 2 tiles each"]], 1:[[N0(2), [1, 2], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "1 at each end", "at the ends"]] },
  pool2:{ 0:[[N0(1), N0(8), "8 around the ends", "around the ends"], [N1, N0(2), "2 for each of the {g} metres of pool", "metres of pool, with 2 tiles each"]], 1:[[N0(2), [1, 2], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(2), "2 at each end", "at each end"]] },
  ringChain:{ 0:[[N0(1), N0(3), "a column of 3", "in the first column"], [N1, N0(5), "5 for each of the {g} rings", "rings with 5 more each"]], 1:[[[1, 1], N0(3), "{g} columns of 3", "columns of 3"], [N1, N0(2), "{g} pairs, top and bottom", "pairs, top and bottom"]] },
  cubes:{ 0:[[N0(1), N0(1), "1 in the corner", "in the corner"], [N0(3), N1, "3 arms of {s}", "in each of the 3 arms"]], 1:[[N0(1), [1, 1], "a tower of {s}", "in the tower"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]] },
  cubeStar:{ 1:[[N0(2), [2, 1], "2 layers of {s}", "in each of the 2 layers"]] },
  sun:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(6), N1, "6 rays of {s}", "in each of the 6 rays"]] },
  houses:{ 0:[[N0(1), N0(1), "1 wall at the start", "at the start"], [N1, N0(5), "5 sticks for each of the {g} houses", "houses with 5 sticks each"]], 1:[[N0(1), [3, 1], "a row of squares made of {s}", "in the row of squares"], [N1, N0(2), "{g} roofs of 2", "roofs of 2"]] },
  fence:{ 0:[[N0(1), N0(1), "1 post at the start", "at the start"], [N1, N0(4), "{g} groups of 4", "groups of 4"]], 1:[[N0(1), [1, 1], "{s} posts", "posts"], [N1, N0(3), "3 rails in each of the {g} gaps", "gaps with 3 rails each"]] },
  panes:{ 0:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(5), "{g} groups of 5", "groups of 5"]], 1:[[N0(3), N1, "3 rows of {s}", "in each of the 3 rows"], [[1, 1], N0(2), "{g} columns of 2", "columns of 2"]] },
  hexChain:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(5), "5 sticks for each of the {g} hexagons", "hexagons with 5 sticks each"]], 1:[[N0(1), N0(6), "6 sticks for the first hexagon", "for the first hexagon"], [[1, -1], N0(5), "5 more sticks for each of the {g} other hexagons", "other hexagons with 5 more sticks each"]] },
  hexTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(4), "4 seats for each of the {g} tables", "tables with 4 seats each"]], 1:[[N0(2), [2, 0], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "2 end seats", "end seats"]] },
  vdots:{ 0:[[N0(1), N0(1), "1 at the point", "at the point"], [N0(2), [1, -1], "2 arms of {s}", "in each of the 2 arms"]], 1:[[N0(1), N1, "a long arm of {s}", "in the long arm"], [N0(1), [1, -1], "a short arm of {s}", "in the short arm"]] },
  xDots:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), [1, -1], "4 arms of {s}", "in each of the 4 arms"]] },
  stairOutline:{ 0:[[N0(4), N1, "{s} each for the floor, the wall, the treads and the risers", "in each of the 4 parts"]] },
  /* these don’t grow by the same number each time */
  squares:{ 0:[[N1, N1, "{g} rows of {s}", "in each row"]] },
  rects:{ 0:[[N1, [1, 1], "{g} rows of {s}", "in each row"]], 1:[[N1, N1, "a square of {g} rows of {s}", "in each row of the square"], [N0(1), N1, "1 more column of {s}", "in the extra column"]] },
  squareTail:{ 0:[[N1, N1, "a square of {g} rows of {s}", "in each row of the square"], [N0(1), [1, 1], "a tail of {s}", "in the tail"]] }
};
const PAT = Object.fromEntries(VP.PATTERNS.map(p => [p.id, p])), at = (z, n) => z[0] * n + z[1];
const cntP = (p, n) => VP.countOf(p, n), slP = p => VP.slope(p), icP = p => VP.intercept(p);
/* what each part has in figure n: { g, s, v } · the whole sum “1 + 4 × 3” · the words */
const partsW = (id, w, n) => WAY[id][w].map(z => { const g = at(z[0], n), s = at(z[1], n); return { g, s, v:g * s, z }; });
const prodT = (g, s) => g === 1 ? String(s) : s === 1 ? String(g) : `${g} × ${s}`;
const sumW = (id, w, n) => partsW(id, w, n).map(q => prodT(q.g, q.s)).join(" + "), sumV = (id, w, n) => partsW(id, w, n).reduce((a, q) => a + q.v, 0);
const phr = (z, g, s) => z[2].replace(/\{g\}/g, g).replace(/\{s\}/g, s);
const sayW = (id, w, n) => listAnd(partsW(id, w, n).map(q => phr(q.z, q.g, q.s)));
/* the same for any figure: 1 + 4n, 4(n + 1), 3(n − 1) */
const linN = ([a, b]) => a === 0 ? String(b) : `${a === 1 ? "" : a}n${b ? ` ${b < 0 ? MINUS : "+"} ${absI(b)}` : ""}`;
const prodN = z => { const [G1, S1] = z, c = G1[0] === 0 ? G1[1] : S1[0] === 0 ? S1[1] : null, o = G1[0] === 0 ? S1 : G1; if(c == null) return G1.join() === S1.join() && !G1[1] ? "n²" : null; if(o[0] === 0) return String(c * o[1]); if(c === 1) return linN(o); return o[1] === 0 ? `${c * o[0]}n` : `${c}(${linN(o)})`; };
const exprW = (id, w) => { const L = WAY[id][w].map(prodN); return L.some(z => z == null) ? null : L.length > 1 ? L.map(t => /^\d*n [+−]/.test(t) ? `(${t})` : t).join(" + ") : L[0]; };
const exLin = p => { const m = slP(p), b = icP(p); return `${m === 1 ? "" : m}n${b ? ` ${b < 0 ? MINUS : "+"} ${absI(b)}` : ""}`; };
/* letters in italics, on the page */
const NX = t => `<span class="nw eqn">${String(t).replace(/n/g, '<i class="lv xL">n</i>')}</span>`;
const nounP = (p, k) => k === 1 ? p.noun[0] : p.noun[1];
const LINP = VP.PATTERNS.filter(p => !p.nonlinear), byLev = { sweet:["sweet"], mild:["mild"], medium:["medium", "mild"], spicy:["medium", "spicy"] };
/* a pattern that suits this level and this question; one that hasn’t been on the paper yet if there is one */
let usedP = new Set();
const patFor = (level, ok, o) => { const L = shuffle((o && o.all ? VP.PATTERNS : LINP).filter(p => (o && o.spice || byLev[level]).includes(p.spice) && (!ok || ok(p)))); if(!L.length) return null; const p = L.find(q => !usedP.has(q.id)) || L[0]; usedP.add(p.id); return p; };
const wayFor = (p, ok) => { const L = shuffle(Object.keys(WAY[p.id] || {}).map(Number).filter(w => !ok || ok(p, w))); return L.length ? L[0] : null; };
