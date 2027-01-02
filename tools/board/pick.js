/* ================= tools/board/pick.js: things that are picked up and put down somewhere (2 January 2027) =================
   After board.js and bars.js. A tab says what there is and where; this does the holding. Each thing is { id, x, y (its middle), w, h, t what a screen reader says, d(x, y, up) → its picture }.
     const H = PICK({ items(s, V, B) → [things], put(s, B, it, x, y, D) when it is let go (D.n is 0 for a press), key(s, B, it, dx, dy) for the arrow keys, over(s, x, y, B) what it is above, lift(s, B, it) })
     in the tab: draw(){ const Q = H.show(s, V, B); … zones:Q.zones, over:… + Q.over } · grab:H.grab · drag:H.drag · drop:H.drop · nudge:H.nudge
   A handle that isn’t a thing goes on to the tab’s own grabH, dragH, dropH, nudgeH. s.h is what is being held, or null. */
function PICK(o){
  const H = { o };
  H.show = (s, V, B) => { const L = o.items(s, V, B), h = s.h; B.things = L; let v = "", top = ""; const zones = L.map(z => { const up = h && h.id === z.id, x = up ? h.x : z.x, y = up ? h.y : z.y; if(up) top = `<g style="filter:drop-shadow(0 5px 5px rgba(15,23,42,.28))">${z.d(x, y, 1)}</g>`; if(!up || z.stay) v += z.d(z.x, z.y, 0); return { id:z.id, d:`M${f1(x - z.w / 2)} ${f1(y - z.h / 2)}h${f1(z.w)}v${f1(z.h)}h${f1(-z.w)}Z`, t:z.t }; }); return { zones, over:v + top }; };
  H.grab = (id, p, s, B) => { const z = (B.things || []).find(q => q.id === id); if(!z) return o.grabH ? o.grabH(id, p, s, B) : null; s.msg = ""; s.h = { id, x:z.x, y:z.y, dx:z.x - p[0], dy:z.y - p[1], it:z }; s.on = null; if(o.lift) o.lift(s, B, z); return s.h; };
  H.drag = (id, p, m, s, B) => { if(!s.h){ if(o.dragH) o.dragH(id, p, m, s, B); return; } s.h.x = clampN(p[0] + s.h.dx, 6, B.V.W - 6); s.h.y = clampN(p[1] + s.h.dy, 6, B.V.H - 6); s.on = o.over ? o.over(s, s.h.x, s.h.y, B) : null; };
  H.drop = (id, m, s, B, D) => { if(!s.h){ if(o.dropH) o.dropH(id, m, s, B, D); return; } const h = s.h; s.h = null; s.on = null; o.put(s, B, h.it, h.x, h.y, D); };
  H.nudge = (id, dx, dy, s, B) => { const z = (B.things || []).find(q => q.id === id); s.msg = ""; if(!z){ if(o.nudgeH) o.nudgeH(id, dx, dy, s, B); return; } if(o.key) o.key(s, B, z, dx, dy); };
  return H;
}
/* a card with something written on it, a shelf along the bottom, and how wide some words are */
const wdT = (t, f) => String(t).replace(/<[^>]+>/g, "").length * f * .56, cardP = (x, y, w, h, t, c, f, o) => { o = o || {}; return rectS(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, c[0], c[1], o.w || 2.2, o.r == null ? 8 : o.r).replace("/>", o.dash ? ` stroke-dasharray="6 4"/>` : "/>") + (t === "" ? "" : tx(x, y, t, { f:Math.min(f, (w - 6) / Math.max(1, wdT(t, 1))), c:c[2] || c[1], h:0 })); }, shelfS = (V, y) => rectS(0, y, V.W, V.H - y, "#f1f5f9") + lineS(0, y, V.W, y, "#cbd5e1", 2);
/* letters have a colour of their own, the same one on every board of a tool */
const LTC = { n:["#ede9fe", "#6d28d9"], x:["#ede9fe", "#6d28d9"], a:["#ede9fe", "#6d28d9"], m:["#ccfbf1", "#0f766e"], y:["#ccfbf1", "#0f766e"], b:["#ccfbf1", "#0f766e"], num:["#dbeafe", "#1d4ed8"], op:["#f1f5f9", "#475569"], r:["#ffedd5", "#c2410c"] };
/* a row of equal places along the shelf, in one line or two */
const rowsOf = (n, W, w, gap) => { const per = Math.min(n, Math.max(1, Math.floor((W - 16 + gap) / (w + gap)))), R = Math.ceil(n / per), k = Math.ceil(n / R); return { per:k, rows:R, at:i => { const r = Math.floor(i / k), m = Math.min(k, n - r * k); return [W / 2 + ((i % k) - (m - 1) / 2) * (w + gap), r]; } }; };
