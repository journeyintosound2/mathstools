  /* ================= chance/tries.js: things you have to try, and what we got (the Stage 4 Probability series) =================
     After onebar.js, stage4.js and shares.js, with things.js and luck.js. Nobody can count the chance of these: the ways they land are not equally likely. A tool may make up a chance to try them with,
     but it never shows that chance: only results are ever shown.
       TRY[kind] cup, cap, brick: { nm, the, W: the ways it lands in words, sh: short words, C: a colour for each (from SHC) } · landH(kind, x, y, s, way, turn) one of them, its middle at (x, y); a turn while it falls · footL(kind, way) how far its middle is above the ground, for s = 1
       rowsR(box, n, o) rows that share one line from 0 to 1, with room for their names on the left: { X, x, w, lab, y(i), h } · gotR(sp, key, F, y, h, k, n, o) what we got: a striped bar, k of n · expR what we expect: solid · blankR a chance nobody can count · nameR the name of a row · endsR 0 and 1 under them
       icoH(kind, x, y, s) small pictures for sorting: coin, die, wheel, card, bagO (you can see in), bagS (shut), days, cup, cap, brick, hoop, seed, bus, tape (a die with a coin taped inside), rain, kid
       typ(P, m) m typical results for a list of exact chances (the middle of each 1/m) · shr(P, lo, hi) the chance of a share from lo to hi · numS a line of results as small tiles
     ================= */
  const TRY = {
    cup:{ nm:"a paper cup", the:"the cup", W:["the right way up", "upside down", "on its side"], sh:["up", "upside down", "on its side"], C:["b", "y", "r"] },
    cap:{ nm:"a bottle cap", the:"the cap", W:["top up", "top down"], sh:["top up", "top down"], C:["b", "r"] },
    brick:{ nm:"a building brick", the:"the brick", W:["studs up", "studs down", "on its side"], sh:["studs up", "studs down", "on its side"], C:["b", "y", "r"] }
  };
  const footL = (kind, way) => kind === "cup" ? (way === 2 ? .305 : .42) : kind === "cap" ? .13 : way === 2 ? .27 : .245;
  function landH(kind, x, y, s, way, turn){
    const w = way || 0, ink = "#7c2d12", sw = 4; let g = "", r = turn == null ? 0 : turn;
    if(kind === "cup"){
      const body = `<path d="M-30 -36L-21 38Q0 44 21 38L30 -36Z" fill="#fff7ed" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M-27.200 -13L-23.700 16Q0 22 23.700 16L27.200 -13Q0 -7 -27.200 -13Z" fill="#fb923c"/>`;
      if(w === 1 && turn == null) g = `<g transform="scale(1 -1)"><path d="M-30 -36L-21 38H21L30 -36Q0 -46 -30 -36Z" fill="#fff7ed" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M-27.200 -13L-23.700 16Q0 10 23.700 16L27.200 -13Q0 -19 -27.200 -13Z" fill="#fb923c"/><ellipse cx="0" cy="38" rx="21" ry="5" fill="#ffedd5" stroke="${ink}" stroke-width="${sw}"/></g>`;
      else { g = body + `<ellipse cx="0" cy="-36" rx="30" ry="8" fill="#fdba74" stroke="${ink}" stroke-width="${sw}"/><ellipse cx="0" cy="-35" rx="24" ry="5" fill="#9a3412" opacity=".35"/>`; if(turn == null && w === 2) r = 97; }
    } else if(kind === "cap"){
      const rid = [-24, -16, -8, 0, 8, 16, 24].map(v => `M${v} -6L${(v * 1.08).toFixed(1)} 11`).join("");
      g = `<path d="M-30 -8L-33 12H33L30 -8Q0 -16 -30 -8Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="${sw}" stroke-linejoin="round"/><path d="${rid}" stroke="#1e3a8a" stroke-width="2" fill="none"/>`; if(w === 1 && turn == null) g = `<g transform="scale(1 -1)">${g.replace(/#60a5fa/, "#93c5fd")}</g><ellipse cx="0" cy="-12" rx="33" ry="8" fill="#dbeafe" stroke="#1e3a8a" stroke-width="${sw}"/><ellipse cx="0" cy="-11" rx="24" ry="4.500" fill="#1e3a8a" opacity=".25"/>`; else if(turn == null) g += `<ellipse cx="0" cy="-8" rx="30" ry="6" fill="#93c5fd" stroke="#1e3a8a" stroke-width="${sw}"/>`;
    } else {
      const st = [-22, 0, 22].map(v => `<rect x="${v - 8}" y="-24" width="16" height="12" rx="2" fill="#f87171" stroke="#7f1d1d" stroke-width="${sw * .8}"/>`).join(""), bx = `<rect x="-36" y="-14" width="72" height="38" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="${sw}"/>`;
      g = w === 2 && turn == null ? `<rect x="-36" y="-26" width="72" height="52" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="${sw}"/>${[-22, 0, 22].map(v => [-12, 12].map(z => `<circle cx="${v}" cy="${z}" r="7.500" fill="#f87171" stroke="#7f1d1d" stroke-width="3"/>`).join("")).join("")}` : w === 1 && turn == null ? `<g transform="scale(1 -1)">${st}${bx}</g>` : st + bx;
    }
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})${r ? ` rotate(${f1(r)})` : ""}">${g}</g>`;
  }

  /* ---------------- rows on one line from 0 to 1 ---------------- */
  /* the rows sit at the bottom of the box. o = { lab: room for the names, rh: the height of a row, h: how thick a bar is, big: [rows that are thicker], bot: room for 0 and 1 } (in units of the text) */
  function rowsR(b, n, o){ const u = G.u, lab = u * o.lab, rh = u * (o.rh || 1.5), pad = u * .5, x = b.x + lab, w = b.w - lab - pad, bot = u * (o.bot == null ? 1.55 : o.bot), Y = []; let y = b.y + b.h - bot; for(let i = n - 1; i >= 0; i--){ y -= rh * (o.big && o.big.includes(i) ? 1.45 : 1); Y[i] = y; } return { x, w, lab, b, top:y, base:b.y + b.h - bot, X:v => x + v * w, y:i => Y[i], h:i => rh * (o.big && o.big.includes(i) ? 1.45 : 1) - u * .34, rh }; }
  const hgtR = (n, o) => n * (o.rh || 1.5) + (o.big ? o.big.length * .45 * (o.rh || 1.5) : 0) + (o.bot == null ? 1.55 : o.bot);
  function nameR(sp, key, F, i, t, o){ o = o || {}; const fs = Math.min(ft(.95), (F.lab - G.u * .5) / txW(t, 1, "ui")); sp.push(txS(key, F.x - G.u * .4, F.y(i) + F.h(i) / 2 + fs * .36, t, { a:"end", cls:"ui", fs, c:o.c || COL.line, fix:true, own:true, halo:false, o:o.o })); }
  function gotR(sp, key, F, i, k, n, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const u = G.u, y = F.y(i), h = F.h(i), c = SHC[o.c || "r"], v = n ? k / n : 0, x1 = F.X(v), fs = Math.min(ft(.92), h * .92), t = o.t != null ? o.t : n ? `${kn(k)} of ${kn(n)}` : "", w = txW(t, fs, "ui"), out = x1 + u * .45 + w < F.x + F.w || w + u * .6 > x1 - F.x; let l = ""; for(let x = F.x - h; x < x1; x += 7){ const a = Math.max(x, F.x), z = Math.min(x + h, x1); if(z > a) l += `M${f1(a)} ${f1(y + h - (a - x))}L${f1(z)} ${f1(y + h - (z - x))}`; }
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>${n ? `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="3" fill="#fff" stroke="${c[1]}" stroke-width="2"/><path d="${l}" stroke="${c[1]}" stroke-width="2" opacity=".75"/>` : ""}`, { z:1, o:op }));
    if(!t) return; if(!out) sp.push(rawS(key + "p", `<rect x="${f1(x1 - u * .55 - w)}" y="${f1(y + 2)}" width="${f1(w + u * .4)}" height="${f1(h - 4)}" rx="3" fill="#fff" opacity=".88"/>`, { z:2, o:op })); sp.push(txS(key + "t", out ? x1 + u * .45 : x1 - u * .35, y + h / 2 + fs * .36, t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:out, cnt:true, o:op }));
  }
  /* solid: what we expect. o = { t: the words, c, N: cut into N parts } */
  function expR(sp, key, F, i, v, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const u = G.u, y = F.y(i), h = F.h(i), c = SHC[o.c || "r"], x1 = F.X(v), fs = Math.min(ft(.92), h * .92), w = o.t ? txW(o.t, fs, "ui") : 0, out = x1 + u * .45 + w < F.x + F.w; let l = ""; if(o.N && F.w / o.N > 4) for(let j = 1; j < o.N; j++) l += `M${f1(F.X(j / o.N))} ${f1(y)}v${f1(h)}`;
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#fff" stroke="${COL.line}" stroke-width="1.6"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>${l ? `<path d="${l}" stroke="#94a3b8" stroke-width="1.1"/>` : ""}`, { z:1, o:op }));
    if(o.t && !out) sp.push(rawS(key + "p", `<rect x="${f1(x1 - u * .5 - w)}" y="${f1(y + 2)}" width="${f1(w + u * .35)}" height="${f1(h - 4)}" rx="3" fill="#fff" opacity=".9"/>`, { z:2, o:op * (o.no == null ? 1 : o.no) })); if(o.t) sp.push(txS(key + "t", out ? x1 + u * .45 : x1 - u * .35, y + h / 2 + fs * .36, o.t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:out, o:op * (o.no == null ? 1 : o.no) }));
  }
  function blankR(sp, key, F, i, t, o){ const y = F.y(i), h = F.h(i), fs = Math.min(ft(.92), h * .92, (F.w - G.u) / txW(t, 1, "ui")); sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#fdf2f8" stroke="#db2777" stroke-width="1.8" stroke-dasharray="7 5"/>`, { z:1, o:o && o.o }), txS(key + "t", F.x + F.w / 2, y + h / 2 + fs * .36, t, { cls:"ui", fs, c:"#be185d", fix:true, own:true, halo:false, o:o && o.o })); }
  function endsR(sp, key, F, o){ const u = G.u, y = F.base + u * 1.15, H = S.set.form === "p" ? ["0%", "50%", "100%"] : S.set.form === "d" ? ["0", "0.5", "1"] : ["0", "½", "1"], fs = ft(.98); sp.push(rawS(key, [0, .5, 1].map(v => `<path d="M${f1(F.X(v))} ${f1(F.base - u * .2)}v${f1(u * .45)}" stroke="${COL.line}" stroke-width="2"/>`).join("") + `<path d="M${f1(F.X(.5))} ${f1(F.y(o && o.from || 0))}V${f1(F.base)}" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="3 5"/>`, { z:0, o:o && o.o })); H.forEach((t, i) => o && o.hide && o.hide(i / 2) ? 0 : sp.push(txS(key + i, i === 2 ? F.x + F.w + u * .3 : F.X(i / 2), y, t, { a:i === 2 ? "end" : "middle", fs, c:COL.line, fix:true, own:true, halo:false, o:o && o.o }))); }

  /* ---------------- small pictures to sort ---------------- */
  function icoH(k, x, y, s){
    const P = g => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})" stroke-linejoin="round" stroke-linecap="round">${g}</g>`, L = "#334155";
    if(TRY[k]) return landH(k, x, y, s * 1.05, k === "cup" ? 2 : 0); if(k === "coin") return coinH(x, y, s * .42, "H"); if(k === "die") return dieH(x, y, s * .8, 6); if(k === "wheel") return spinH(x, y, s * .45, ["", "", "", ""], ["#93c5fd", "#fde047", "#86efac", "#fca5a5"], 30); if(k === "hoop") return hoopH(x, y - s * .22, s * .95);
    const card = (t, c) => P(`<rect x="-30" y="-42" width="60" height="84" rx="8" fill="#fff" stroke="${c || L}" stroke-width="4"/><text y="16" font-size="46" text-anchor="middle" class="ui" fill="${c || L}">${t}</text>`);
    return { card:() => card("7"), days:() => P(`<rect x="-38" y="-32" width="76" height="70" rx="8" fill="#fff" stroke="${L}" stroke-width="4"/><path d="M-38 -14H38" stroke="${L}" stroke-width="4"/><rect x="-38" y="-32" width="76" height="18" rx="7" fill="#f87171" stroke="${L}" stroke-width="4"/><path d="M-22 -40V-24M22 -40V-24" stroke="${L}" stroke-width="5"/><text y="26" font-size="30" text-anchor="middle" class="ui" fill="${L}">Tu</text>`),
      bagO:() => P(`<path d="M-30 -24C-46 0 -44 40 -30 42H30C44 40 46 0 30 -24Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="4"/><path d="M-32 -26H32" stroke="#0369a1" stroke-width="6"/><circle cx="-14" cy="24" r="10" fill="#ef4444"/><circle cx="12" cy="26" r="10" fill="#3b82f6"/><circle cx="0" cy="4" r="10" fill="#ef4444"/>`),
      bagS:() => P(`<path d="M-14 -20C-48 0 -44 40 -30 42H30C44 40 48 0 14 -20Z" fill="#a16207" stroke="#713f12" stroke-width="4"/><path d="M-20 -40Q0 -32 20 -40L14 -20H-14Z" fill="#ca8a04" stroke="#713f12" stroke-width="4"/><text y="30" font-size="42" text-anchor="middle" class="ui" fill="#fff">?</text>`),
      tape:() => dieH(x, y, s * .8, 6) + P(`<circle cx="34" cy="-32" r="15" fill="#fde68a" stroke="#b45309" stroke-width="4"/><path d="M22 -44L48 -18" stroke="#94a3b8" stroke-width="7" opacity=".8"/>`),
      seed:() => P(`<path d="M-38 34H38L30 44H-30Z" fill="#a16207" stroke="#713f12" stroke-width="3"/><path d="M0 34V-6" stroke="#15803d" stroke-width="6" fill="none"/><path d="M0 0Q-32 -6 -30 -34Q-2 -32 0 0Z" fill="#86efac" stroke="#15803d" stroke-width="4"/><path d="M0 8Q30 2 30 -24Q4 -22 0 8Z" fill="#86efac" stroke="#15803d" stroke-width="4"/>`),
      bus:() => P(`<rect x="-44" y="-28" width="88" height="54" rx="9" fill="#fbbf24" stroke="${L}" stroke-width="4"/><path d="M-34 -16H-12V4H-34ZM-4 -16H16V4H-4ZM24 -16H36V4H24Z" fill="#e0f2fe" stroke="${L}" stroke-width="3"/><circle cx="-24" cy="28" r="11" fill="#475569" stroke="${L}" stroke-width="3"/><circle cx="24" cy="28" r="11" fill="#475569" stroke="${L}" stroke-width="3"/>`),
      rain:() => P(`<path d="M-30 6A20 20 0 0 1 -26 -30A26 26 0 0 1 22 -30A19 19 0 0 1 32 6Z" fill="#cbd5e1" stroke="${L}" stroke-width="4"/><path d="M-20 18L-26 36M2 18L-4 36M24 18L18 36" stroke="#2563eb" stroke-width="6"/>`),
      kid:() => figH(x, y, s * .95, [["#a78bfa", "#6d28d9"]]) }[k]();
  }

  /* ---------------- many goes ---------------- */
  /* m results that are typical for these exact chances: the middle of each 1/m, so the picture never depends on luck */
  function typ(P, m){ const o = []; let a = 0, j = 0; P.forEach((p, v) => { a += p; while(j < m && (j + .5) / m <= a + 1e-12) o[j++] = v; }); while(j < m) o[j++] = P.length - 1; return o; }
  const shr = (P, lo, hi) => P.reduce((a, p, k) => { const v = k / (P.length - 1); return a + (v >= lo - 1e-9 && v <= hi + 1e-9 ? p : 0); }, 0);
  /* a block of small tiles. L: what is on each; on(i): is it picked out? n: how many have arrived */
  function numS(sp, key, F, L, n, o){ sp.push(rawS(key, L.slice(0, n).map((v, i) => { const s = seat(F, i), w = F.p * .88, c = o.on(i, v) ? o.c || YESC : ["#fff", "#94a3b8"], t = String(v), fs = Math.min(F.p * .56, w * .86 / txW(t, 1, "ui")); return `<rect x="${f1(s.x - w / 2)}" y="${f1(s.y - w / 2)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(w * .16)}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${f1(Math.max(1, w * .05))}"/>${fs > 5 && t ? `<text x="${f1(s.x)}" y="${f1(s.y + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${o.on(i, v) ? c[1] : "#475569"}">${t}</text>` : ""}`; }).join(""), { z:2, o:o.o })); }
  const YESC = ["#bbf7d0", "#15803d"];
