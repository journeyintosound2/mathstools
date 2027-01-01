  /* ================= relate/collect.js: terms that count groups, and collecting the like ones (1 January 2027) =================
     After letters.js and tilecol.js. An expression is a list of terms in the order they are written: [{ n:3, g:"x" }, { n:-2, g:"y" }, { n:5, g:"1" }] is 3x − 2y + 5.
       a term     n how many groups (below 0: taken away) · g what one group is: a letter, two letters, a power ("x^2"), "2x" for a group that is 2x long, "1" for a plain number, or "#7" for a group of 7 · f how it was typed (ba for ab) · box "n" its count is still to be found, "t" all of it is
       reading    gK(g) the same key for the same kind (ab and ba) · colT(T) the like terms joined, in the order they first come, with nothing left out (n may be 0) · tidT(T) the same without the zeros · sameT(A, B) the same expression, whatever the order
                  valT(T, L) what it is worth · szT(g, L) the size of one group · readC("3x + 2y − x") or readC("3 × 7 + 2 × 7") → { T } or { err }
       writing    tH(T, o) for the page, tB(T, o) a board label, tP(T) plain words. o.L puts numbers in (3 × 5), o.c colours the counts blue and the groups purple or teal, o.s colours a term that is taken away, o.w lets a long one go onto two lines
                  CNOT.v how a group of a number is written: "x" 3 × 7, "of" 3 groups of 7, "br" 3(7) · CNOT.KD the kinds in the order of their colours (purple, teal, amber), so that x stays purple wherever it is; without it, the order they come in */
  const CNOT = { v:"x" }, isH = g => g[0] === "#", isO = g => g === "1";
  const gK = g => isH(g) || isO(g) || /^\d/.test(g) ? g : (g.match(/[a-z](?:\^\d)?/gi) || []).sort().join("");
  const colT = T => { const O = []; T.forEach(t => { const k = gK(t.g), o = O.find(z => gK(z.g) === k); if(o) o.n += t.n; else O.push({ n:t.n, g:t.g }); }); return O; }, tidT = T => colT(T).filter(t => t.n);
  const sameT = (A, B) => { const p = Z => tidT(Z).map(t => t.n + gK(t.g)).sort().join("|"); return p(A) === p(B); };
  const szT = (g, L) => isH(g) ? +g.slice(1) : isO(g) ? 1 : vA(g, L || {}), valT = (T, L) => r6(T.reduce((a, t) => a + t.n * szT(t.g, L), 0));
  /* one term, without its sign: [the count, the sign between, the group] */
  function partsT(t, L){
    const n = t.box ? 2 : Math.abs(t.n), g = t.f || t.g; if(t.box === "t") return { bx:1 }; if(isO(g)) return { one:vs(n) };
    if(isH(g)){ const s = g.slice(1); return n === 1 && !t.one ? { g:s } : CNOT.v === "of" ? { n:vs(n), m:n === 1 ? " group of " : " groups of ", g:s } : CNOT.v === "br" ? { n:vs(n), m:"(", g:s, e:")" } : { n:vs(n), m:" × ", g:s }; }
    if(/^\d/.test(g)) return n === 1 ? { g:L ? vs(vA(g, L)) : g } : { n:vs(n), m:" × ", g:L ? vs(vA(g, L)) : g };
    if(L){ const P = (g.match(/[a-z](?:\^\d)?/gi) || []), v = P.map(z => { const k = L[z[0]], s = k < 0 ? `(${vs(k, 4)})` : vs(k, 4); return [s, z.slice(2), z[0]]; }); return n === 1 ? { v } : { n:vs(n), m:" × ", v }; }
    return n === 1 ? { g } : { n:vs(n), m:"", g };
  }
  const sgT = (t, i) => i ? t.n < 0 ? ` ${MINUS} ` : " + " : t.n < 0 ? MINUS : "", kcT = (T, o) => { const K = (CNOT.KD || []).slice(); T.forEach(t => { const k = gK(t.g); if(!isO(k) && !K.includes(k)) K.push(k); }); return g => o && o.c ? "pto"[K.indexOf(gK(g))] || "p" : ""; };
  const lets = g => g.replace(/\^(\d)/g, "\u0001$1");
  function tH(T, o){
    o = o || {}; const kc = kcT(T, o), neg = tileOf(-1); if(!T.length) return `<span class="nw eqn">0</span>`;
    const w = T.map((t, i) => { const p = partsT(t, o.L), c = kc(t.g), C = { p:"xL", t:"yL", o:"zL", "":"" }[c], it = s => lets(s).replace(/[a-z]/gi, l => `<i class="lv ${C}">${l}</i>`).replace(/\u0001(\d)/g, "<sup>\u200b$1</sup>"), nb = s => o.c ? `<b class="ctN">${s}</b>` : s;
      const GB = `<span class="gapB"></span>`, body = p.bx ? GB : t.box ? GB + p.m + (isH(t.g) ? p.g : it(p.g)) + (p.e || "") : p.one ? p.one : p.v ? (p.n ? nb(p.n) + p.m : "") + p.v.map(z => `<b class="xV ${C}">${z[0]}</b>${z[1] ? `<sup>\u200b${z[1]}</sup>` : ""}`).join(" × ") : (p.n ? nb(p.n) + p.m : "") + (isH(t.g) ? o.c ? `<b class="grN">${p.g}</b>` : p.g : it(p.g)) + (p.e || "");
      const s = o.w && i ? sgT(t, i).trim() + "\u00a0" : sgT(t, i), on = o.s && t.n < 0; return on ? `${i ? " " : ""}<span style="color:${neg.c}">${i ? `${MINUS} ` : MINUS}${body.replace(/class="lv[^"]*"/g, `class="lv" style="color:inherit"`)}</span>` : o.w ? `<span class="nw eqn">${s}${body}</span>` : s + body; }).join(o.w ? " " : "");
    return o.w ? `<span class="eqW">${w}</span>` : `<span class="nw eqn">${w}</span>`;
  }
  const tB1 = (t, o, kc) => { const p = partsT(t, o.L), c = kc(t.g), a = c ? `[${c}]` : "", z = c ? "[/]" : "", nb = s => o.c ? `[b]${s}[/]` : s, it = s => lets(s).replace(/[a-z]/gi, l => `~${l}~`).replace(/\u0001(\d)/g, "^{$1}"); return p.bx ? "[e]?[/]" : t.box ? "[e]?[/]" + p.m + a + (isH(t.g) ? p.g : it(p.g)) + z + (p.e || "") : p.one ? p.one : p.v ? (p.n ? nb(p.n) + p.m : "") + p.v.map(v => a + v[0] + z + (v[1] ? `^{${v[1]}}` : "")).join(" × ") : (p.n ? nb(p.n) + p.m : "") + a + (isH(t.g) ? p.g : it(p.g)) + z + (p.e || ""); };
  const tB = (T, o) => { o = o || {}; const kc = kcT(T, o); return T.length ? T.map((t, i) => sgT(t, i) + tB1(t, o, kc)).join("") : "0"; };
  const tP = T => plain(tB(T)).replace(/\^\{2\}/g, "²").replace(/\^\{3\}/g, "³"), gB = (g, c) => isH(g) ? g.slice(1) : isO(g) ? "1" : lets(g).replace(/[a-z]/gi, l => `~${l}~`).replace(/\u0001(\d)/g, "^{$1}"), gH = g => isH(g) ? g.slice(1) : isO(g) ? "1" : `<span class="nw eqn">${lets(g).replace(/[a-z]/gi, l => `<i class="lv">${l}</i>`).replace(/\u0001(\d)/g, "<sup>\u200b$1</sup>")}</span>`;
  /* what one group is called in a sentence: groups of 7, groups of x, ones */
  const grW = (n, g) => isO(g) ? n === 1 ? "one" : "ones" : `${Math.abs(n) === 1 ? "group" : "groups"} of ${gH(g)}`;
  /* typed: 3x + 2y − x, 3 × 7 + 2 × 7, 4(6) + 6, 3 groups of 7, 3ab + 2ba, 4x² */
  function readC(raw, o){
    o = Object.assign({ n:12, tot:40, terms:6 }, o || {}); let s = String(raw || "").trim().toLowerCase().replace(/\u00a0/g, " ").replace(/[\u2212\u2013\u2014]/g, "-").replace(/groups?\s+of/g, "×").replace(/[*⋅·]/g, "×").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\s+/g, ""); const er = err => ({ err });
    if(!s) return er("Type an expression first, such as 3x + 2y − x."); if(/=/.test(s)) return er("Type an expression, with no = sign, such as 3x + 2y − x."); if(/(\d)x(\d)/.test(s)) s = s.replace(/(\d)x(?=\d)/g, "$1×"); if(/[^\da-z+\-×().^]/.test(s)) return er(`“${esc(/[^\da-z+\-×().^]/.exec(s)[0])}” can’t be used here. Use letters, numbers, + and −.`); if(/[a-z]{4,}/.test(s)) return er("Use letters, not words, such as 3x + 2y."); if(/\./.test(s)) return er("Use whole numbers of groups."); if(/\([^)]*[+-]/.test(s)) return er("Use brackets only for the size of a group, such as 3(7)."); if((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length) return er("A bracket isn’t closed.");
    if(!/^[+-]/.test(s)) s = "+" + s; const P = s.match(/[+-][^+-]+/g); if(!P || P.join("") !== s) return er("There is a sign missing, or one too many. Try 3x + 2y − x."); if(P.length > o.terms) return er(`Use ${o.terms} terms or fewer.`);
    const T = [], num = /×|\(/.test(s); let lone = []; for(const p of P){ const sg = p[0] === "-" ? -1 : 1, b = p.slice(1); let m, n, g;
      if((m = /^(\d+)(?:×(\d+)|\((\d+)\))$/.exec(b))){ n = +m[1]; const v = +(m[2] || m[3]); if(v < 1 || v > 99) return er("Use groups of 1 to 99."); g = "#" + v; }
      else if((m = /^(\d*)(?:×|\()?((?:[a-z](?:\^\d)?){1,3})\)?$/.exec(b))){ n = m[1] === "" ? 1 : +m[1]; g = m[2]; const L = g.match(/[a-z]/g); if(new Set(L).size < L.length) return er(`Write ${esc(g)} with a power, such as x².`); if(/\^[^23]/.test(g)) return er("Use a power of 2 or 3."); }
      else if((m = /^(\d+)$/.exec(b))){ n = +m[1]; g = "1"; lone.push(T.length); }
      else return er(`I can’t read “${esc(b.replace(/\^2/g, "²").replace(/\^3/g, "³"))}”. Write each term like 3x, or 5 × 7.`);
      if(!n) return er("A term with 0 in front has no groups to draw."); T.push({ n:sg * n, g }); }
    /* 4 × 6 + 6: a number on its own that is the same size as a group is one of them */
    if(num) lone.forEach(i => { const v = Math.abs(T[i].n); if(T.some(t => t.g === "#" + v)) T[i] = { n:Math.sign(T[i].n), g:"#" + v }; });
    if(T.some(t => isH(t.g)) && T.some(t => !isH(t.g) && !isO(t.g))) return er("Use groups of numbers, or letters, but not both."); if(T.some(t => Math.abs(t.n) > o.n)) return er(`Use ${o.n} groups or fewer in each term.`); if(T.reduce((a, t) => a + Math.abs(t.n), 0) > o.tot) return er(`That is too many to draw. Use ${o.tot} groups or fewer altogether.`);
    T.forEach(t => { if(!isH(t.g) && !isO(t.g)){ const k = T.find(z => z !== t && gK(z.g) === gK(t.g)); if(k && k.g !== t.g) t.f = t.g; } }); return { T };
  }
