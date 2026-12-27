  /* ================= relate/brk.js: a row of numbers and signs, and where its brackets are (the Integers series) =================
     After parts.js and ints.js.  A row is E = { N:[−3, 5, −2, 4], O:["+", "*", "-"], B:[[0, 1]] }: the numbers, what is between them, and the pairs of brackets (from number 0 to number 1). A value
     is exact: a whole number, or { n, d }. Dividing by 0 gives null. A negative number’s own brackets are not in B; they are written when they are needed.
       what it says   bkTree(E) which two parts are joined, and when: a join is { i, j, k, op, a, b, lv } · bkJoins(E) the joins in the order they are done · bkV(E) its value · bkFold(E, join) the row with that join done
                      bkRows(E) every row down to the answer · bkSame(E, F) are they equal whatever the numbers are? · bkNeed(E, m) does it need pair m? · bkPlaces(n, most) every way to put brackets in
       writing        bkT(E) on the board · bkH(E, value) in a card, with the brackets in purple, and a line may break before a sign · bkTuck(html) keeps a full stop with its row · bkVT, bkVH a value · bkTok(E) the pieces, one by one · bkRead("(−8 + 2) / −3") → E or { err }
       the picture    bkLay(E, x, y, fs) where each piece goes · bkRowS draws them, bkMix(A, L, t) glides from one row to another · joinS the joins under them: o.t how many are done, o.ask the one with a ? */
  const BK = { "+":"+", "-":MINUS, "*":"×", "/":"÷" }, bkF = (n, d) => { if(!d) return null; if(d < 0){ n = -n; d = -d; } const g = gcd(absI(n), d) || 1; return { n:n / g || 0, d:d / g }; }, bkQ = v => typeof v === "number" ? { n:v, d:1 } : v, bkN = q => q && q.d === 1 ? q.n : q;
  const bkDo = (op, x, y) => { x = bkQ(x); y = bkQ(y); return !x || !y ? null : bkN(op === "+" ? bkF(x.n * y.d + y.n * x.d, x.d * y.d) : op === "-" ? bkF(x.n * y.d - y.n * x.d, x.d * y.d) : op === "*" ? bkF(x.n * y.n, x.d * y.d) : bkF(x.n * y.d, x.d * y.n)); };
  const bkNum = v => typeof v === "number" ? v : v ? v.n / v.d : NaN, bkEq = (a, b) => a == null || b == null ? a == b : bkNum(a) === bkNum(b);
  /* a pair that says nothing: round one number, or round the whole row */
  const bkTidy = E => { const n = E.N.length, seen = new Set(); return { N:E.N, O:E.O, B:(E.B || []).filter(([a, b]) => { const k = a + "," + b; if(a >= b || a === 0 && b === n - 1 || seen.has(k)) return false; seen.add(k); return true; }) }; };
  function bkTree(E){
    const go = (lo, hi, whole) => {
      const it = [], op = []; let i = lo;
      while(i <= hi){ const g = E.B.filter(b => b[0] === i && b[1] <= hi && !(b[0] === lo && b[1] === hi && whole)).sort((a, b) => b[1] - a[1])[0]; if(g){ it.push(go(g[0], g[1], true)); i = g[1] + 1; } else { it.push({ i, j:i, leaf:true, lv:0, v:E.N[i] }); i++; } if(i <= hi) op.push(i - 1); }
      const run = S1 => { for(let z = 0; z < op.length;){ if(S1.includes(E.O[op[z]])){ const a = it[z], b = it[z + 1], k = op[z], o = E.O[k]; it.splice(z, 2, { i:a.i, j:b.j, k, op:o, a, b, lv:1 + Math.max(a.lv, b.lv), v:bkDo(o, a.v, b.v) }); op.splice(z, 1); } else z++; } };
      run(["*", "/"]); run(["+", "-"]); return it[0];
    };
    return go(0, E.N.length - 1, true);
  }
  const bkJoins = E => { const L = [], go = t => { if(t.leaf) return; go(t.a); go(t.b); L.push(t); }; go(bkTree(E)); return L; }, bkV = E => bkTree(E).v;
  const bkFold = (E, t) => { const d = t.j - t.i, mv = x => x <= t.i ? x : x >= t.j ? x - d : t.i; return bkTidy({ N:[...E.N.slice(0, t.i), t.v, ...E.N.slice(t.j + 1)], O:[...E.O.slice(0, t.i), ...E.O.slice(t.j)], B:E.B.map(([a, b]) => [mv(a), mv(b)]) }); };
  const bkRows = E => { const L = [E]; let x = E; while(x.N.length > 1){ const J = bkJoins(x)[0]; if(J.v == null) break; x = bkFold(x, J); L.push(x); } return L; };
  /* equal whatever the numbers are: tried with three sets of numbers, worked out mod a prime */
  const BKP = 1000003, bkMul = (a, b) => a * b % BKP, bkInv = a => { let r = 1, e = BKP - 2; a %= BKP; while(e){ if(e & 1) r = bkMul(r, a); a = bkMul(a, a); e >>= 1; } return r; }, BKR = [[7, 31, 113, 577, 1009, 40009], [90001, 17, 5003, 271, 65537, 11], [401, 77777, 19, 30011, 5, 123457]];
  const bkMod = (E, R) => { const go = t => { if(t.leaf) return R[t.i]; const x = go(t.a), y = go(t.b); return t.op === "+" ? (x + y) % BKP : t.op === "-" ? (x - y + BKP) % BKP : t.op === "*" ? bkMul(x, y) : bkMul(x, bkInv(y)); }; return go(bkTree(E)); };
  const bkSame = (E, F) => E.N.length === F.N.length && BKR.every(R => bkMod(E, R) === bkMod(F, R)), bkOff = (E, m) => ({ N:E.N, O:E.O, B:E.B.filter((x, i) => i !== m) }), bkNeed = (E, m) => !bkSame(E, bkOff(E, m)), bkOn = (E, B) => ({ N:E.N, O:E.O, B });
  const bkX = (a, b) => a[0] < b[0] && b[0] <= a[1] && a[1] < b[1] || b[0] < a[0] && a[0] <= b[1] && b[1] < a[1];   // two pairs that cross
  const PLM = new Map();
  function bkPlaces(n, most){
    const key = n + "/" + most; if(PLM.has(key)) return PLM.get(key); const P = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) if(j - i < n - 1) P.push([i, j]);
    const out = [[]], go = (from, B) => { if(B.length >= most) return; for(let z = from; z < P.length; z++){ if(B.some(b => bkX(b, P[z]))) continue; const C = B.concat([P[z]]); out.push(C); go(z + 1, C); } }; go(0, []); PLM.set(key, out); return out;
  }

  /* ---------------- writing it ---------------- */
  const bkVT = v => v == null ? "?" : typeof v === "number" ? vs(v) : ratT({ n:v.n, d:v.d, v:v.n / v.d }), bkVH = v => v == null ? "?" : typeof v === "number" ? IN(v) : `<span class="nw">${v.n < 0 ? MINUS : ""}${absI(v.n) > v.d ? vs(Math.floor(absI(v.n) / v.d)) : ""}${FR(vs(absI(v.n) % v.d), vs(v.d))}</span>`;
  /* the pieces in order: { t the words, k "(" ")" "n" or "o", i which number or sign, p which pair }. A pair with another pair inside it is written [ ] */
  function bkTok(E){
    const T = [], big = E.B.map(b => E.B.some(c => c !== b && c[0] >= b[0] && c[1] <= b[1])), L = E.B.map((b, p) => ({ b, p, w:b[1] - b[0] }));
    E.N.forEach((v, i) => {
      const op = L.filter(z => z.b[0] === i).sort((a, b) => b.w - a.w), cl = L.filter(z => z.b[1] === i).sort((a, b) => a.w - b.w); op.forEach(z => T.push({ t:big[z.p] ? "[" : "(", k:"(", p:z.p, i }));
      const own = bkNum(v) < 0 && i > 0 && !op.length; T.push({ t:own ? `(${bkVT(v)})` : bkVT(v), k:"n", i, own }); cl.forEach(z => T.push({ t:big[z.p] ? "]" : ")", k:")", p:z.p, i })); if(i < E.O.length) T.push({ t:BK[E.O[i]], k:"o", i });
    }); return T;
  }
  const bkT = E => bkTok(E).map(z => z.k === "o" ? ` ${z.t} ` : z.t).join("");
  function bkH(E, r, o){
    o = o || {}; let out = "", cur = ""; const end = () => { if(cur) out += (out ? " " : "") + `<span class="nw">${cur}</span>`; cur = ""; };
    bkTok(E).forEach(z => { if(z.k === "o"){ end(); cur = z.t + " "; } else cur += z.k === "n" ? z.t : `<b class="gb${o.dim === z.p ? " dm" : ""}">${z.t}</b>`; }); end(); return `<span class="eqn bkx">${o.eq ? out.replace(/^<span class="nw">/, `<span class="nw">= `) : out}${r === undefined ? "" : ` <span class="nw">= ${bkVH(r)}</span>`}<!--e--></span>`;
  }
  /* a full stop or a question mark after a row goes inside it, so that it never starts the next line */
  const bkTuck = s => typeof s === "string" ? s.replace(/((?:<\/span>)*)<!--e--><\/span>([.,?;:]+)/g, (m, a, p) => a ? `${`<b class="pu">${p}</b>`}${a}</span>` : m) : s;
  /* as it is typed: 1 to 8 numbers with + − × ÷ between them, and brackets. Brackets round one number are its own */
  function bkRead(txt){
    const s = String(txt || "").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×xX·∙]/g, "*").replace(/[÷:]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""), bad = m => ({ err:m }); let i = 0; const N = [], O = [], B = []; let fail = "";
    const item = () => {
      if(s[i] === "("){ i++; const a = N.length; expr(); if(fail) return; if(s[i] !== ")"){ fail = "A bracket isn’t closed."; return; } i++; if(N.length - 1 > a) B.push([a, N.length - 1]); return; }
      const m = s.slice(i).match(/^[+-]?\d{1,6}(?!\d)/); if(!m){ fail = i >= s.length ? "Something is missing at the end." : s[i] === ")" ? "There is a bracket with nothing to close." : /^[+-]\(/.test(s.slice(i)) ? "Put a number in front of that bracket." : `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } N.push(+m[0] || 0); i += m[0].length;
    };
    const expr = () => { item(); while(!fail && i < s.length && s[i] !== ")"){ if(s[i] === "(") O.push("*"); else if(/[-+*/]/.test(s[i])) O.push(s[i++]); else { fail = `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } item(); } };
    if(!s) return bad("Type some numbers with signs between them."); if(/\d\s+\d/.test(String(txt))) return bad("There is no sign between two of the numbers."); expr(); if(!fail && i < s.length) fail = "There is a bracket with nothing to close."; if(fail) return bad(fail); return bkTidy({ N, O, B });
  }

  /* ---------------- the picture: the row, and the joins under it ----------------
     bkLay gives each piece its place: { T, X:[the middle of each piece], xn:[the middle of each number], w } */
  const bkGap = z => z.k === "o" ? .3 : 0;
  function bkW(E, fs){ return bkTok(E).reduce((a, z) => a + txW(z.t, fs) + 2 * bkGap(z) * fs, 0); }
  function bkLay(E, x, y, fs){ const T = bkTok(E), w = bkW(E, fs), X = [], xn = [], xo = []; let at = x - w / 2; T.forEach(z => { const g = bkGap(z) * fs, zw = txW(z.t, fs); at += g; const c = at + zw / 2; X.push(c); if(z.k === "n") xn[z.i] = c; if(z.k === "o") xo[z.i] = c; at += zw + g; }); return { T, X, xn, xo, w, x, y, fs, E }; }
  /* part of the way from one row to another with the same numbers: the numbers and signs glide, and new brackets fade in */
  const bkId = (E, z) => z.k === "n" || z.k === "o" ? z.k + z.i : z.k + E2k(E.B[z.p]);
  function bkMix(A, L, t){ if(!A || t >= 1 || A.E.N.length !== L.E.N.length) return L; const at = new Map(A.T.map((z, i) => [bkId(A.E, z), A.X[i]])), X = [], xn = [], xo = [], op = []; L.T.forEach((z, i) => { const a = at.get(bkId(L.E, z)), x = a == null ? L.X[i] : lerp(a, L.X[i], t); X.push(x); op.push(a == null ? t : 1); if(z.k === "n") xn[z.i] = x; if(z.k === "o") xo[z.i] = x; }); return Object.assign({}, L, { X, xn, xo, op, x:lerp(A.x, L.x, t), w:lerp(A.w, L.w, t), y:lerp(A.y, L.y, t) }); }
  function bkRowS(sp, key, L, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; L.T.forEach((z, i) => { const id = bkId(L.E, z), br = z.k === "(" || z.k === ")", d = o.pin && br && o.pin(L.E.B[z.p]); sp.push(txS(`${key}${id}`, L.X[i], L.y, z.t, { fs:L.fs, c:o.col ? o.col(z) : br ? d || COL.times : COL.ink, fix:true, own:true, halo:false, z:3, o:op * (L.op ? L.op[i] : 1) })); });
  }
  const E2k = b => b[0] + "_" + b[1];
  /* the joins: a line from each part, the sign where they meet, and what they make. o.dy between levels, o.t how many joins are done (2.5: the third is half way), o.ask shows a ? for the join being done, o.last the colour of the last one */
  function joinS(sp, key, L, o){
    const u = G.u, J = bkJoins(L.E), dy = o.dy, fs = o.fs || Math.min(L.fs * .92, u * 1.35), t = o.t == null ? J.length : o.t, op = o.o == null ? 1 : o.o, P = new Map(), shp = n => n.leaf ? n.i : `(${shp(n.a)}${shp(n.b)})`, at = n => n.leaf ? [L.xn[n.i], L.y + L.fs * .34] : P.get(n); if(op <= .01) return P;
    J.forEach((n, m) => { const x = (at(n.a)[0] + at(n.b)[0]) / 2; P.set(n, [x, L.y + L.fs * .34 + n.lv * dy]); });
    const r = Math.min(u * .62, dy * .24), sg = dy >= u * 2.1;
    J.forEach((n, m) => {
      const p = clamp(t - m, 0, 1); if(p <= .01) return; const [x, y] = P.get(n), k = shp(n), A = at(n.a), Bp = at(n.b), ya = A[1] + (n.a.leaf ? 0 : fs * .42), yb = Bp[1] + (n.b.leaf ? 0 : fs * .42), ym = y - fs * 1.02 - (sg ? r : 0), on = m === Math.ceil(t) - 1 && o.live !== false, c = on ? COL.live : "#94a3b8", w = ease(seg(p, 0, .55)), f = seg(p, .55, 1), z = m === J.length - 1 ? o.last || COL.ans : colS(bkNum(n.v) || 0);
      const leg = (X, Y) => { const y2 = lerp(Y, ym, w); return `M${f1(X)} ${f1(Y)}C${f1(X)} ${f1(lerp(Y, y2, .6))} ${f1(lerp(X, x, w * .9))} ${f1(lerp(Y, y2, .55))} ${f1(lerp(X, x, w))} ${f1(y2)}`; };
      sp.push(rawS(`${key}l${k}`, `<path d="${leg(A[0], ya)}${leg(Bp[0], yb)}" fill="none" stroke="${c}" stroke-width="${f1(on ? Math.max(2.8, u * .19) : 2)}" stroke-linecap="round"/>`, { z:1, o:op }));
      if(sg) sp.push(rawS(`${key}s${k}`, `<circle cx="${f1(x)}" cy="${f1(ym)}" r="${f1(r)}" fill="#fff" stroke="${c}" stroke-width="2"/><text class="mt" x="${f1(x)}" y="${f1(ym + r * .62)}" font-size="${f1(r * 1.75)}" text-anchor="middle" fill="${on ? COL.live : COL.line}">${BK[n.op]}</text>`, { z:2, o:op * seg(p, .35, .6) }));
      const h = o.ask && on ? "?" : bkVT(n.v); if(f > .01 || o.ask && on) sp.push(txS(`${key}v${k}`, x, y + fs * .3, h, { fs, c:h === "?" ? COL.unk : z, bg:h === "?" ? "#fce7f3" : m === J.length - 1 ? o.lastB || "#dcfce7" : filS(bkNum(n.v) || 1), bc:h === "?" ? COL.unk : z, fix:true, own:true, z:3, o:op * (h === "?" ? w : f) }));
    });
    return P;
  }
