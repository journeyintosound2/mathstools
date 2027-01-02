/* ================= tools/board/groups.js: piles of bars, each bar one group and as long as the group is big (2 January 2027) =================
   After board.js and bars.js. A pile is drawn from (x, y) down; one bar is h high. */
const GC = { a:["#bfdbfe", "#2563eb"], b:["#fed7aa", "#c2410c"], n:["#fecaca", "#b91c1c"], z:["#f1f5f9", "#94a3b8"] };
/* n bars from (x, y), each w wide, with its size written on it */
function pile(x, y, n, w, h, c, lab, f, o){ o = o || {}; let s = ""; for(let i = 0; i < n; i++){ const Y = y + i * h; s += `<rect x="${f1(x)}" y="${f1(Y + 1.5)}" width="${f1(w)}" height="${f1(h - 3)}" rx="5" fill="${GC[c][0]}" stroke="${GC[c][1]}" stroke-width="2"${o.dash ? ` stroke-dasharray="5 4"` : ""}${o.o != null ? ` opacity="${o.o}"` : ""}/>`; if(lab !== "" && w > 20 && h > 11) s += tx(x + w / 2, Y + h / 2, lab, { f:Math.min(f, h * .78), c:GC[c][1], h:0, o:o.o }); } return s; }
const boxD = (x, y, w, h) => `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(Math.max(1, h))}h${f1(-w)}Z`, cfx = (n, x) => n === 1 ? x : n === -1 ? "−" + x : nT(n) + x, grW = n => n === 1 ? "group" : "groups";
