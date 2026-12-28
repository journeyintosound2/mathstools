  /* ================= chance/stage4.js: small things that every tool in the Stage 4 Probability series uses =================
     After chance.js, play.js, share.js and say.js. (Are You In? was built first and has its own copies, so don't include this file there.)
       sw(L, id, d) what a hands-on step keeps for this question · idC(k) the step the board shows, with the first step behind the question card
       cE(n, d) a chance as it is counted, and its other name: 3/8 = 37.5% · pL(what, n, d, o) a line of working, P(red) = 3/8 · tQ(q) a chance in a sentence on the board (½, 0.5 or 50%), hQ(q) the same as HTML
       askF a question whose choices are chances, no two worth the same · askZ whole numbers, smallest first, nought allowed · askK choices that keep their order: askK(q, [[words, reason], …], which is right, o)
       TEAM, TMK, TMC, tmT(points), tmN(i) the two teams · low, uw a first letter in lower or upper case
       seedR(…), pkR(r, list), shR(r, list) a random number maker that is the same for the same words, a pick and a shuffle · aboveB(box, top, bottom) what is left of a box
     ================= */
  const sw = (L, id, d) => L.P[id] || (L.P[id] = Object.assign({ on:[], ok:0, msg:"", good:0, tries:0 }, d || {}));
  const idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k);
  const cE = (n, d) => { const q = rat(n, d), f = S.set.form; return `${FR(n, d)}${f !== "f" && ends10(q) ? ` = ${cT(q)}` : q.d === 1 ? ` = ${q.n}` : q.d < d ? ` = ${FR(q.n, q.d)}` : ""}`; };
  const pL = (what, n, d, o) => LINE(`P(${what}) = ${cE(n, d)}`, o), low = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s, uw = s => s.charAt(0).toUpperCase() + s.slice(1);
  const tQ = q => formOf(q) === "f" ? VF[`${q.n}/${q.d}`] || cT(q, "f") : cT(q), hQ = q => cH(q);
  /* the value of a choice (a fraction, a decimal or a percentage), so that 6/12 and 1/2 are never both there */
  const valH = h => { const t = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "").split("=")[0].trim(); let m = t.match(/^([\d.]+)\/([\d.]+)$/); if(m) return +m[1] / +m[2]; m = t.match(/^([\d.]+)(%?)$/); return m ? +m[1] / (m[2] ? 100 : 1) : null; };
  const askF = (q, L, o) => { const V = []; return askD(q, L.filter(z => { if(!z) return false; const v = valH(z[0]); if(v == null) return true; if(!isFinite(v) || V.some(w => Math.abs(w - v) < 1e-9)) return false; V.push(v); return true; }), o); };
  function askZ(q, L, o){ const seen = [], keep = []; L.forEach(z => { if(!z || z[0] < 0 || !isInt(z[0]) || seen.includes(z[0]) || keep.length >= 3) return; seen.push(z[0]); keep.push(z); }); const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}; s.forEach((z, i) => { why["abc"[i]] = z[1]; }); return Object.assign({ q, opts:s.map((z, i) => ["abc"[i], vs(z[0])]), ok:"abc"[s.indexOf(keep[0])], why, keep:true, ms:1700 }, o || {}); }
  const askK = (q, L, i, o) => { const why = {}; L.forEach((z, j) => { why["abc"[j]] = z[1]; }); return Object.assign({ q, opts:L.map((z, j) => ["abc"[j], z[0]]), ok:"abc"[i], why, keep:true, ms:1300 }, o || {}); };
  const TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"], TMC = ["p", "t"], tmT = P => `<div class="tiles">${tile(`${TMK[0]} Star`, P[0], "tm0")}${tile(`${TMK[1]} Moon`, P[1], "tm1")}</div>`, tmN = i => `<b class="tm${i}" style="white-space:nowrap">${TMK[i]} ${TEAM[i].slice(5)}</b>`;
  const aboveB = (b, H, up) => ({ x:b.x, y:b.y + H, w:b.w, h:Math.max(30, b.h - H - up) });
  const seedR = (...a) => sRng(hashS(a.join("|"))), pkR = (r, a) => a[Math.floor(r() * a.length)], shR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
