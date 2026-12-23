/* =====================================================================
   WHAT EVERY PAGE SHARES: a question of the tool's own, its model and its
   picture, and the squared-paper drawings.
   ===================================================================== */
const sSet = { s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", s6:"mix", num:"whole", giv:"r" };
/* a question of the tool's own, of a size that suits a quiz */
function sQ(tab, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const q = SF.makeQ(tab, Object.assign({}, sSet, o.set || {})); if(!q) continue;
    if(o.u) q.u = o.u; if(o.fix) o.fix(q);
    if(!SF.okQ(q).ok || (o.ok && !o.ok(q, SF.derive(q)))) continue;
    return q;
  }
  return null;
}
const n1 = x => SF.vs(x), u2S = R => R.u + "²", u3S = R => R.u + "³";
const sEarly = level => level === "sweet" || level === "mild";
const sModel = (q, R, stop, start, o) => modelOf("saf", q, R, stop, start, "Stack and Fill", o || {});
const sPic = (q, step, o) => ePic(q, step || "solid", o || {});
const IV = s => `<i class="mv">${s}</i>`;
const unitN = u => ({ cm:"centimetre", m:"metre", mm:"millimetre" })[u] || "unit";
const inU = R => `Every length is in ${unitN(R.u)}s.`;
/* ---------- drawings on squared paper ---------- */
const SQ0 = 26;
/* squares "x,y" on a grid nx by ny. o: grid (empty squares drawn), ground (a line under it), nums ({ "x,y": n }), fill, lab (words under it), side (words beside it) */
function gPic(cells, nx, ny, o){
  o = o || {}; const m = 5, c = SQ0, W = nx * c, H = ny * c, X = x => m + x * c, Y = y => m + H - y * c, has = new Set(cells); let h = "";
  if(o.grid) for(let x = 0; x < nx; x++) for(let y = 0; y < ny; y++) h += `<rect x="${X(x)}" y="${Y(y + 1)}" width="${c}" height="${c}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
  cells.forEach(s => { const [x, y] = s.split(",").map(Number); h += `<rect x="${X(x)}" y="${Y(y + 1)}" width="${c}" height="${c}" fill="${o.fill || "#c4d9fc"}" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>`; });
  if(o.nums) Object.keys(o.nums).forEach(s => { const [x, y] = s.split(",").map(Number); h += `<text x="${X(x + .5)}" y="${Y(y + .5) + 6.5}" font-size="18" text-anchor="middle" fill="#0f172a">${o.nums[s]}</text>`; });
  if(o.ground) h += `<path d="M${m - 3} ${Y(0)}H${m + W + 3}" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/>`;
  let bot = H + 2 * m, rt = W + 2 * m, lf = 0;
  if(o.lab){ h += `<text x="${m + W / 2}" y="${Y(0) + 19}" font-size="13.5" text-anchor="middle" fill="#0f766e" class="ui" font-weight="800">${o.lab}</text>`; bot += 18; const w = o.lab.length * 7.4; if(w > W + 10){ lf = -(w - W - 10) / 2; rt = W + 10 - 2 * lf; } }
  if(o.side){ h += `<text x="${m + W + 8}" y="${Y(ny / 2) + 5}" font-size="13.5" fill="#0f766e" class="ui" font-weight="800">${o.side}</text>`; rt += 6 + o.side.length * 7.4; }
  return svgOf(h, [lf, 0, Math.round(rt), Math.round(bot)], o.aria || "A drawing on squared paper", o.mw || 1.6, "gp");
}
/* what each view of a building looks like, as squares: rows of H go from front to back, columns from left to right */
const upTo = L => L.flatMap((h, x) => Array.from({ length:h }, (z, y) => x + "," + y));
const topOf = H => H.flatMap((r, i) => r.flatMap((h, c) => h ? [c + "," + i] : []));
const VWS = {
  front:H => upTo(SF.colMax(H)), right:H => upTo(SF.rowMax(H)), back:H => upTo(SF.colMax(H).slice().reverse()), left:H => upTo(SF.rowMax(H).slice().reverse()), top:H => topOf(H)
};
const VWN = { front:"from the front", right:"from the right-hand side", top:"from above", back:"from behind", left:"from the left-hand side" };
const flipX = L => { const m = Math.max(...L.map(s => +s.split(",")[0])); return L.map(s => { const [x, y] = s.split(",").map(Number); return (m - x) + "," + y; }); };
/* a building with every stack in sight (the tool's own rule) */
function inSight(H){ return !SF.cubeList(H).some(([r, c, z]) => { const n = SF.seesOut(H, r, c, z), top = z === H[r][c] - 1; return n > 0 && n < 16 || !n && top; }); }
const cubQ = H => ({ tab:1, k:"cb", H, u:"cm" });
/* the tool's makers give up to 16 cubes: fewer at Sweet */
function bld(level, ok){
  for(let t = 0; t < 400; t++){ const H = SF.building(), n = SF.sumH(H); if(level === "sweet" && n > 10 || level === "mild" && n > 13) continue; if(ok && !ok(H)) continue; return H; }
  return null;
}
const bPic = (H, o) => ePic(cubQ(H), "solid", Object.assign({ aria:"A building made of cubes, seen from a corner. Arrows show the front and the right-hand side." }, o || {}));
