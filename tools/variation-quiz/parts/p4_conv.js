/* =====================================================================
   CONVERSION GRAPHS. The pairs of units, their scales and the sentences
   come from the teaching tool One Line, Two Units (its PAIRS, ZERO, UN).
   Here: money (the rate is always in the question, so it never goes out of
   date), a grid with big and small squares, and a guide line to read with.
   ===================================================================== */
const { PAIRS:UPR, ZERO:UZ, UN:UU, uv:uvC } = OL || ENG.old;
const AUD = { n:"Australian dollars", one:"Australian dollar", s:"" };
/* [the money, one of them, what 100 Australian dollars bought, up the side: numbers every, small squares every, the top] */
const CURS = [["euros", "euro", 60, 100, 20, 600], ["US dollars", "US dollar", 65, 100, 20, 700], ["British pounds", "British pound", 50, 100, 20, 500], ["New Zealand dollars", "New Zealand dollar", 110, 200, 50, 1200], ["Singapore dollars", "Singapore dollar", 90, 200, 50, 1000], ["Fijian dollars", "Fijian dollar", 150, 200, 50, 1600], ["Japanese yen", "Japanese yen", 9000, 20000, 5000, 100000], ["Chinese yuan", "Chinese yuan", 500, 1000, 200, 5000], ["Thai baht", "Thai baht", 2400, 5000, 1000, 25000], ["Indian rupees", "Indian rupee", 5500, 10000, 2000, 60000]];
const curP = z => ({ id:"cur" + z[2], $:true, own:true, ex:true, a:AUD, b:{ n:z[0], one:z[1], s:"" }, f:[100, z[2]], gx:[200, 50], gy:[z[3], z[4]], Y:z[5] });
const CPR = CURS.map(curP), curBy = n => CPR.find(P => P.b.n === n);
const kC = P => P.f[1] / P.f[0], XC = P => 10 * P.f[0], onSq = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-6;
/* an amount in a sentence, and the one fact a graph is made from */
const amC = (u, v, dp) => uvC(u, v, dp), abC = P => P.ex ? "" : "about ", factC = P => P.$ ? `On one day, ${amC(P.a, P.f[0])} bought ${amC(P.b, P.f[1])}` : `${amC(P.a, P.f[0])} is ${abC(P)}${amC(P.b, P.f[1])}`;
const axC = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");
/* the grid: numbers on the big squares. gx, gy [numbers every, small squares every] */
function plC(P, o){
  o = o || {}; const X = o.X || XC(P), Y = o.Y || P.Y, [GX, sx] = o.gx || P.gx, [GY, sy] = o.gy || P.gy, big = [], c = "#aebccd";
  for(let x = GX; x <= X + 1e-6; x += GX) if(GX > sx) big.push({ pts:[[x, 0], [x, Y]], c, sw:1.1 }); for(let y = GY; y <= Y + 1e-6; y += GY) if(GY > sy) big.push({ pts:[[0, y], [X, y]], c, sw:1.1 });
  /* its name goes beside the axis, clear of the arrow */
  const xt = o.xt === undefined ? axC(P.a) : o.xt; if(xt) big.push({ pts:[[X / 2, 0], [X / 2, 0]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${xt}</tspan>`, a:"middle", dx:0, dy:32 });
  const yt = o.yt === undefined ? axC(P.b) : o.yt; if(yt) big.push({ pts:[[0, Y], [0, Y]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${yt}</tspan>`, a:"start", dx:10, dy:-11 });
  return Object.assign({ win:[0, X, 0, Y], xg:sx, yg:sy, xe:Math.round(GX / sx), ye:Math.round(GY / sy), sq:(o.W || 470) / (X / sx), sqy:(o.H || 320) / (Y / sy), fs:13.5, xt:xt ? "\u00a0" : null, yt:yt ? "\u00a0" : null, lines:big }, o.x || {});
}
const CTEA = "#0f766e", CORA = "#c2410c", CPUR = "#6d28d9", CGRN = "#15803d";
const lnC = (m, c, col, o) => Object.assign({ fn:x => (c || 0) + m * x, c:col || CTEA, sw:3 }, o || {});
/* a reading drawn on the graph: from one axis to the line, and on to the other one */
const rdC = (p, back, col) => ({ raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), x0 = g.X(0), y0 = g.Y(0), c = col || CORA, L = back ? [[x0, y], [x, y], [x, y0]] : [[x, y0], [x, y], [x0, y]], H = back ? [x, y0, 0, 1] : [x0, y, -1, 0]; return `<path d="M${L.map(q => `${f1q(q[0])} ${f1q(q[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="7 5"/><path d="M${f1q(H[0])} ${f1q(H[1])}l${H[2] ? "9 -5v10z" : "-5 -9h10z"}" fill="${c}"/>${endQ(x, y, "c", c, 4.6)}`; } });
