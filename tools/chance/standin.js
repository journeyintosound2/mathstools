  /* ================= chance/standin.js: things that stand in for a chance: a coin, a die, digits, a spinner (the Probability series) =================
     After things.js and share.js. A stand-in gives one of n equally likely results, numbered 0 to n − 1.
       DEV[kind] = { n, one, many, use, take, face(i) }: coin, die, digit (0 to 9), two (00 to 99), spin3, spin4, spin5
       faceH(kind, x, y, s, i, c) one result drawn s tall; c = [fill, edge] when it has a meaning, null when it hasn’t
       YES / NO the colours for “it came off” and “it didn’t” · rollD(kind) one real random result
       faceF(box, kind) where every result goes when they are all laid out, and facesS draws them, o = { on(i) → true / false / null, g from 0 to 1 }
       stickerH(i, x, y, s, o) ten stickers to collect, the last one a gold crown; o.ghost for one that is still missing
     ================= */
  const pad2 = i => String(i).padStart(2, "0"), DEV = {
    coin:{ n:2, one:"flip", many:"flips", use:"a coin", take:"Flip a coin", face:i => ["heads", "tails"][i] },
    die:{ n:6, one:"roll", many:"rolls", use:"a die", take:"Roll a die", face:i => String(i + 1) },
    digit:{ n:10, one:"digit", many:"digits", use:"the digits 0 to 9", take:"Take a digit from 0 to 9", face:i => String(i) },
    two:{ n:100, one:"number", many:"numbers", use:"the numbers 00 to 99", take:"Take a number from 00 to 99", face:pad2 },
    spin3:{ n:3, one:"spin", many:"spins", use:"a spinner with 3 equal parts", take:"Spin a spinner with 3 equal parts", face:i => String(i + 1) },
    spin4:{ n:4, one:"spin", many:"spins", use:"a spinner with 4 equal parts", take:"Spin a spinner with 4 equal parts", face:i => String(i + 1) },
    spin5:{ n:5, one:"spin", many:"spins", use:"a spinner with 5 equal parts", take:"Spin a spinner with 5 equal parts", face:i => String(i + 1) }
  };
  const YES = ["#bbf7d0", "#15803d"], NO = ["#ffffff", "#94a3b8"], rollD = kind => Math.floor(luck() * DEV[kind].n);
  const tileH = (x, y, s, t, c) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${f1(Math.max(1, s * .06))}"/><text x="${f1(x)}" y="${f1(y + s * (t.length > 1 ? .2 : .24))}" font-size="${f1(s * (t.length > 1 ? .56 : .7))}" text-anchor="middle" class="ui" font-weight="800" fill="${c[1] === NO[1] ? "#475569" : c[1]}">${t}</text>`;
  function faceH(kind, x, y, s, i, c){
    const k = c || NO; if(kind === "coin") return coinH(x, y, s * .48, i ? "T" : "H") + (c ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .56)}" fill="none" stroke="${c[1]}" stroke-width="${f1(Math.max(1.4, s * .07))}"/>` : "");
    if(kind === "die") return dieH(x, y, s, i + 1, k[1] === NO[1] ? "#64748b" : k[1]).replace(`fill="#fff"`, `fill="${k[0]}"`); if(kind.startsWith("spin")) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .48)}" fill="${k[0]}" stroke="${k[1]}" stroke-width="${f1(Math.max(1.2, s * .07))}"/><text x="${f1(x)}" y="${f1(y + s * .22)}" font-size="${f1(s * .62)}" text-anchor="middle" class="ui" font-weight="800" fill="${k[1] === NO[1] ? "#475569" : k[1]}">${i + 1}</text>`;
    return tileH(x, y, s, DEV[kind].face(i), k);
  }
  /* every result laid out: one row or two, or a square of a hundred, or a spinner’s parts */
  function faceF(b, kind, o){
    o = o || {}; const u = G.u, n = DEV[kind].n; if(kind.startsWith("spin")){ const r = Math.min(b.w, b.h) / 2 * .96, x = b.x + b.w / 2, y = b.y + b.h / 2; return { spin:1, n, r, cx:x, cy:y, s:r * .5, at:i => { const a = ((i + .5) / n * 2 - .5) * Math.PI; return [x + r * .62 * Math.cos(a), y + r * .62 * Math.sin(a)]; }, hit:p => { const dx = p[0] - x, dy = p[1] - y; if(Math.hypot(dx, dy) > r) return -1; return Math.floor(((Math.atan2(dy, dx) / Math.PI + .5 + 2) % 2) / 2 * n); } }; }
    const mx = kind === "two" ? u * 2.4 : o.max || u * 4.6, F = (kind === "two" ? [10] : n === 10 ? [10, 5] : n === 6 ? [6, 3] : [n]).map(c => blockIn(b, n, { max:mx, cols:c })).reduce((a, z) => z.p > a.p + 1e-6 ? z : a), at = i => { const s = seat(F, i), last = n - F.cols * Math.floor((n - 1) / F.cols), row = Math.floor(i / F.cols); return [s.x + (row === F.rows - 1 && kind !== "two" ? (F.cols - last) * F.p / 2 : 0), s.y]; }; return { n, s:F.p * (kind === "two" ? .94 : .84), p:F.p, F, at, hit:p => { for(let i = 0; i < n; i++){ const a = at(i); if(Math.abs(p[0] - a[0]) <= F.p / 2 && Math.abs(p[1] - a[1]) <= F.p / 2) return i; } return -1; } };
  }
  function facesS(sp, key, F, kind, o){
    let s = ""; if(F.spin){ for(let i = 0; i < F.n; i++){ const a = (i / F.n * 2 - .5) * Math.PI, z = ((i + 1) / F.n * 2 - .5) * Math.PI, v = o.on(i), c = v == null ? ["#f1f5f9", "#475569"] : v ? YES : ["#ffffff", "#475569"], m = F.at(i); s += `<path d="M${f1(F.cx)} ${f1(F.cy)}L${f1(F.cx + F.r * Math.cos(a))} ${f1(F.cy + F.r * Math.sin(a))}A${f1(F.r)} ${f1(F.r)} 0 0 1 ${f1(F.cx + F.r * Math.cos(z))} ${f1(F.cy + F.r * Math.sin(z))}Z" fill="${c[0]}" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>${o.num === false ? "" : `<text x="${f1(m[0])}" y="${f1(m[1] + F.r * .1)}" font-size="${f1(F.r * .3)}" text-anchor="middle" class="ui" font-weight="800" fill="${c[1]}">${i + 1}</text>`}`; } sp.push(rawS(key, s, { z:1, o:o.o })); return; }
    for(let i = 0; i < F.n; i++){ const a = F.at(i), v = o.on(i); s += faceH(kind, a[0], a[1], F.s, i, v ? YES : v == null ? null : NO); } sp.push(rawS(key, s, { z:1, o:o.o }));
  }
  /* a spinner’s pointer, stopped in part i (z from 0 to 1 says where in it); t from 0 to 1 while it turns */
  const pointH = (x, y, r, n, i, z, t) => { const e = 1 - Math.pow(1 - clamp(t, 0, 1), 2.4), q = ((i + .2 + .6 * z) / n * 360 + 720) * e, a = (q - 90) * Math.PI / 180, nx = -Math.sin(a) * r * .07, ny = Math.cos(a) * r * .07; return `<path d="M${f1(x + r * .9 * Math.cos(a))} ${f1(y + r * .9 * Math.sin(a))}L${f1(x + nx)} ${f1(y + ny)}L${f1(x - nx)} ${f1(y - ny)}Z" fill="#0f172a"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .1)}" fill="#0f172a"/>`; };

  /* ---------------- stickers ---------------- */
  const pet = [0, 1, 2, 3, 4].map(i => { const a = (i / 5 * 2 - .5) * Math.PI; return `<circle cx="${f1(20 * Math.cos(a))}" cy="${f1(20 * Math.sin(a))}" r="14"/>`; }).join(""), ray = [...Array(8).keys()].map(i => { const a = i / 4 * Math.PI; return `M${f1(25 * Math.cos(a))} ${f1(25 * Math.sin(a))}L${f1(36 * Math.cos(a))} ${f1(36 * Math.sin(a))}`; }).join("");
  const STK = [
    ["star", "#facc15", "#a16207", `<path d="M${[...Array(10).keys()].map(i => { const a = (i / 5 - .5) * Math.PI, k = i % 2 ? 16 : 36; return `${f1(k * Math.cos(a))} ${f1(k * Math.sin(a) + 3)}`; }).join("L")}Z"/>`], ["heart", "#f87171", "#b91c1c", `<path d="M0 34C-44 4 -36 -30 -16 -30Q-4 -30 0 -16Q4 -30 16 -30C36 -30 44 4 0 34Z"/>`],
    ["moon", "#a5b4fc", "#4338ca", `<path d="M10 -34A34 34 0 1 0 32 18A30 30 0 0 1 10 -34Z"/>`], ["leaf", "#86efac", "#15803d", `<path d="M-26 24Q-34 -26 32 -32Q36 28 -12 26Z"/><path d="M-32 32L8 -8" fill="none"/>`],
    ["fish", "#7dd3fc", "#0369a1", `<path d="M-16 0L-38 -20V20Z"/><ellipse cx="6" cy="0" rx="28" ry="19"/><circle cx="19" cy="-5" r="2.500" fill="#0c4a6e" stroke="none"/>`], ["sun", "#fdba74", "#c2410c", `<circle r="17"/><path d="${ray}" fill="none"/>`],
    ["flower", "#d8b4fe", "#7e22ce", `${pet}<circle r="10" fill="#fef08a"/>`], ["drop", "#67e8f9", "#0e7490", `<path d="M0 -36Q26 2 26 12A26 24 0 0 1 -26 12Q-26 2 0 -36Z"/>`], ["kite", "#f9a8d4", "#be185d", `<path d="M0 -36L22 -8L0 24L-22 -8Z"/><path d="M0 24Q12 28 2 34Q-8 38 4 42" fill="none"/>`],
    ["crown", "#fbbf24", "#92400e", `<path d="M-32 24V-18L-15 2L0 -28L15 2L32 -18V24Z"/>`]
  ];
  function stickerH(i, x, y, s, o){ o = o || {}; const k = STK[i], g = o.ghost; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o.o)}><circle r="46" fill="${g ? "#f8fafc" : "#fff"}" stroke="${g ? "#94a3b8" : k[2]}" stroke-width="${g ? 3 : 4.5}"${g ? ` stroke-dasharray="10 8"` : ""}/><g transform="scale(.82)" fill="${g ? "#e2e8f0" : k[1]}" stroke="${g ? "#cbd5e1" : k[2]}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round">${g ? k[3].replace(/fill="#[^"]+"/g, `fill="#cbd5e1"`) : k[3]}</g></g>`; }
  /* a packet from the lucky dip, torn open when open is 1 */
  const packH = (x, y, s, open) => { const w = s * .36, h = s * .46; return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M${f1(-w)} ${f1(-h)}${[...Array(8).keys()].map(i => `L${f1(-w + (i + .5) * w / 4)} ${f1(-h + (i % 2 ? 0 : s * .05))}`).join("")}L${f1(w)} ${f1(-h)}V${f1(h)}H${f1(-w)}Z" fill="#c4b5fd" stroke="#6d28d9" stroke-width="${f1(Math.max(1.2, s * .035))}" stroke-linejoin="round"/><path d="M${f1(-w)} ${f1(-h * .62)}H${f1(w)}M${f1(-w)} ${f1(h * .7)}H${f1(w)}" stroke="#6d28d9" stroke-width="${f1(Math.max(.8, s * .02))}" stroke-dasharray="${f1(s * .05)} ${f1(s * .04)}"/><text y="${f1(s * .15)}" font-size="${f1(s * .42)}" text-anchor="middle" class="ui" font-weight="900" fill="#fff" stroke="#6d28d9" stroke-width="${f1(s * .02)}">${open ? "" : "?"}</text></g>`; };
