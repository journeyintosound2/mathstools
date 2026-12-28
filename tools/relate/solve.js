  /* ================= relate/solve.js: solving an equation a move at a time (Stage 4 Equations, 28 December 2026) =================
     After equ.js. A line is { l, r }; each side is { a, b, k, q, f }: ax + b, k(ax + b) or (ax + b)/q; f: the number is written first. Numbers are exact enough to be fractions (5/3).
     A move is [op, n, side]: "+" "-" "*" "/" on both sides, "x" n more bags, "w" write the brackets out; side "l" or "r" for one side only, which isn’t allowed, and the scales show it.
       mkL("3x + 5 = 20")  reads a line, or { err } · sT(side) a side as it is typed, lT(line) both, lH(line) for the page · vS(side, x), solX(line) the number that works (null when there isn’t one)
       mvL(line, move)     the line it makes (null when it can’t be written) · bestMv(line) the next move of the shortest way, nMv(line) how many are left, solved(line)
       mvT, mvH a move as it is written (− 5) · optM(line, o) the moves a class can choose from, each { m, k:"g" closer | "a" allowed, but no closer | "x" not the same on both sides, t words, w what it does, L2 }
       wrongL(line, move, line2) lines that are often written next, with reasons · nT(v) a number as it is typed: 7, 2.5, 5/3, nH(v) for the page */
  const nrm = v => { if(Math.abs(v) < 1e-9) return 0; for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-6) return n / d; } return v; };
  const frV = v => { for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-6) return { n, d }; } return { n:v, d:1 }; }, eq0 = (a, b) => Math.abs(a - b) < 1e-7;
  const simV = v => { if(isInt(r6(v * 100))) return true; const q = frV(v); return q.d > 1 && q.d <= 12 && Math.abs(q.n / q.d - v) < 1e-7; };   // easy to write: 2 decimal places, or a small fraction
  const nT = v => { v = nrm(v); if(isInt(v)) return String(Math.round(v)); if(isInt(r6(v * 100))) return String(r6(v)); const q = frV(v); return q.d === 1 ? String(Math.round(v * 1e4) / 1e4) : `${q.n}/${q.d}`; };
  const nH = v => exH(nT(v)), nB = v => { const s = nT(v); return s.replace("-", MINUS); };
  const cT = a => { if(isInt(a)) return a === 1 ? "x" : a === -1 ? "-x" : `${Math.round(a)}x`; const q = frV(a), n = q.n; return `${n === 1 ? "x" : n === -1 ? "-x" : `${n}x`}/${q.d}`; };
  const sdT = (a, b, f) => a === 0 ? nT(b) : b === 0 ? cT(a) : (a < 0 && b > 0) || f ? `${nT(b)} ${a < 0 ? "-" : "+"} ${cT(Math.abs(a))}` : `${cT(a)} ${b < 0 ? "-" : "+"} ${nT(Math.abs(b))}`;
  const sT = S1 => { const t = sdT(S1.a, S1.b, S1.f); return S1.k > 1 ? `${S1.k}(${t})` : S1.q > 1 ? `(${t})/${S1.q}` : t; }, lT = L => [sT(L.l), sT(L.r)], lE = L => lT(L).join(" = "), lH = (L, o) => eqH(sT(L.l), sT(L.r), o);
  const vS = (S1, x) => nrm((S1.k || 1) * (S1.a * x + S1.b) / (S1.q || 1)), flat = S1 => ({ a:nrm(S1.a * (S1.k || 1) / (S1.q || 1)), b:nrm(S1.b * (S1.k || 1) / (S1.q || 1)) });
  function solX(L){ const p = flat(L.l), q = flat(L.r), a = p.a - q.a; return Math.abs(a) < 1e-9 ? null : nrm((q.b - p.b) / a); }
  function rdS(e){
    const t = E_(e); if(t.err) return { err:t.err }; const p = linE(t); if(!p) return { err:"Use a letter only once in each product, and don’t divide by it." }; const isX = z => z.t === "x", in1 = z => { const s = z.t === "b" ? z.e : z, q = linE(s); return s.t === "+" && q && q[0] && q[1] ? { a:nrm(q[0]), b:nrm(q[1]), f:s.L[0].e.t === "n" } : null; };
    if(t.t === "*" && t.a.t === "n" && isInt(t.a.v) && t.a.v > 1 && t.b.t === "b"){ const g = in1(t.b); if(g) return Object.assign(g, { k:t.a.v }); } if((t.t === "/" || t.t === ":") && t.b.t === "n" && isInt(t.b.v) && t.b.v > 1 && t.a.t === "b"){ const g = in1(t.a); if(g) return Object.assign(g, { q:t.b.v }); }
    return { a:nrm(p[0]), b:nrm(p[1]), f:t.t === "+" && t.L[0].e.t === "n" && t.L[0].s > 0 };
  }
  function mkL(s){ const p = Q_E(s); if(p.err) return p; const l = rdS(p[0]); if(l.err) return l; const r = rdS(p[1]); return r.err ? r : { l, r }; }
  /* one side, after a move. Taking 3 from 2(x + 3) writes the brackets out first: 2x + 3 */
  function opS(S1, m){
    const [o, n] = m, k = S1.k || 1, q = S1.q || 1, nw1 = (a, b, x) => Object.assign({ a:nrm(a), b:nrm(b), f:S1.f }, x || {});
    if(o === "w") return k > 1 || q > 1 ? nw1(S1.a * k / q, S1.b * k / q) : S1;
    if(o === "+" || o === "-" || o === "x"){ const z = k > 1 || q > 1 ? flat(S1) : S1, d = o === "+" ? n : o === "-" ? -n : 0; return nw1(z.a + (o === "x" ? n : 0), z.b + d); }
    if(o === "*") return q > 1 ? (q === n ? nw1(S1.a, S1.b) : nw1(S1.a * n / q, S1.b * n / q)) : k > 1 ? nw1(S1.a, S1.b, { k:k * n }) : nw1(S1.a * n, S1.b * n);
    return k > 1 ? (k % n === 0 ? nw1(S1.a, S1.b, k / n > 1 ? { k:k / n } : {}) : nw1(S1.a * k / n, S1.b * k / n)) : q > 1 ? nw1(S1.a, S1.b, { q:q * n }) : nw1(S1.a / n, S1.b / n);
  }
  const mvL = (L, m) => ({ l:m[2] === "r" ? L.l : opS(L.l, m), r:m[2] === "l" ? L.r : opS(L.r, m) });
  const bare = S1 => !(S1.k > 1) && !(S1.q > 1), isXs = S1 => bare(S1) && S1.a === 1 && S1.b === 0, isNs = S1 => S1.a === 0, solved = L => isXs(L.l) && isNs(L.r) || isXs(L.r) && isNs(L.l);
  function bestMv(L){
    if(solved(L)) return null; const { l, r } = L, g = !bare(l) ? "l" : !bare(r) ? "r" : "";
    if(g){ const S1 = L[g], O1 = L[g === "l" ? "r" : "l"]; if(S1.q > 1) return ["*", S1.q]; return O1.a === 0 && bare(O1) ? ["/", S1.k] : ["w", 0]; }
    if(l.a && r.a){ const c = Math.min(l.a, r.a); return ["x", nrm(-c)]; }
    const X = l.a ? l : r; if(!X.a) return null; if(X.a < 0) return ["x", nrm(-X.a)]; if(X.b) return X.b > 0 ? ["-", X.b] : ["+", -X.b]; const q = frV(X.a); return q.d > 1 ? ["*", q.d] : ["/", q.n];
  }
  function nMv(L){ let n = 0, z = L; for(; n < 9; n++){ const m = bestMv(z); if(!m) return solved(z) ? n : 99; z = mvL(z, m); } return n; }
  const mvT = m => { const [o, n] = m, a = nT(Math.abs(n)); return o === "+" ? `+ ${a}` : o === "-" ? `- ${a}` : o === "*" ? `× ${a}` : o === "/" ? `÷ ${a}` : o === "x" ? `${n > 0 ? "+" : "-"} ${cT(Math.abs(n))}` : "write it out"; };
  const mvH = m => m[0] === "w" ? "write out" : `<span class="nw">${m[0] === "+" || m[0] === "x" && m[1] > 0 ? "+" : m[0] === "*" ? "×" : m[0] === "/" ? "÷" : MINUS} ${exH0(m[0] === "x" ? cT(Math.abs(m[1])) : nT(Math.abs(m[1])))}</span>`, mvB = m => mvT(m).replace("-", MINUS).replace(/x/, "~x~");
  const invV = m => m[0] === "+" ? ["-", m[1]] : m[0] === "-" ? ["+", m[1]] : m[0] === "*" ? ["/", m[1]] : m[0] === "/" ? ["*", m[1]] : ["x", -m[1]];

  /* ---------------- the moves a class can choose from. o = { pic: in words for the scales, n: how many } ---------------- */
  const bagN = n => n === 1 ? "a bag" : `${wN(n)} bags`;
  function mvW(m, pic){
    const [o, n, sd] = m, w = sd ? `the ${sd === "l" ? "left" : "right"} pan only` : "both pans", h = mvH(m); if(o === "w") return pic ? "Take the rings away" : "Write the brackets out";
    if(!pic || !isInt(n)) return `${h} on ${sd ? `the ${sd === "l" ? "left" : "right"} side only` : "both sides"}`;
    if(o === "-") return `Take ${n} off ${w}`; if(o === "+") return `Put ${n} more on ${w}`; if(o === "x") return n < 0 ? `Take ${bagN(-n)} off ${w}` : `Put ${bagN(n)} on ${w}`; if(o === "/") return n === 2 ? `Halve ${w}` : `Share ${w} into ${n} equal groups`; return n === 2 ? `Double ${w}` : `Put ${n} times as much on ${w}`;
  }
  function optM(L, o){
    o = o || {}; const pic = o.pic, d0 = nMv(L), v = solX(L), out = [], seen = new Set(), { l, r } = L, whole = S1 => isInt(S1.a) && isInt(S1.b), nice = whole(l) && whole(r), side = o.pic ? "pan" : "side", sc = o.page ? "Both sides are still the same" : "The scales stay level", big = Math.max(0, d0 - 1);
    const add = (m, w) => { if(!m || m[1] === 0 && m[0] !== "w") return; const L2 = mvL(L, m), key = JSON.stringify(m); if(seen.has(key) || lE(L2) === lE(L) && m[0] !== "w") return; let k; if(m[2]){ if(eq0(vS(L2.l, v), vS(L2.r, v))) return; k = "x"; } else { const d = nMv(L2), mess = nice && !(whole(L2.l) && whole(L2.r)) && !(solved(L2)) && [L2.l, L2.r].some(z => !isInt(z.b) && z.a !== 0); if(d > 8) return; k = d < d0 && !mess ? "g" : "a"; if(typeof w === "function") w = w(k, L2, d, mess); } seen.add(key); out.push({ m, k, t:mvW(m, pic), w, L2 }); };
    const gd = (yes, no) => (k, L2, d, mess) => k === "g" ? `Yes: ${yes}` : mess ? `${sc}, so it is allowed. But ${o.page || !pic ? "the numbers don’t divide equally" : "some blocks are left over and would have to be cut"}. Carry on from here, or choose again.` : `${sc}, so it is allowed. ${no} Carry on from here, or choose again.`;
    const one = `Only one side changed, so ${o.page ? "they aren’t the same any more" : "the scales tip"}.`, m1 = bestMv(L); if(!m1) return [];
    const X = l.a ? "l" : "r", O1 = X === "l" ? "r" : "l", Sx = L[X], both = l.a !== 0 && r.a !== 0, g = !bare(l) ? "l" : !bare(r) ? "r" : "", last = d0 === 1, xb = `${last ? "now x is by itself" : "that is one move closer"}`;
    if(g && L[g].k > 1){ const k = L[g].k, b = L[g].b; const ob = L[g === "l" ? "r" : "l"], xo = ob.a !== 0; if(xo) add(["w", 0], (kk, L2) => `Yes: ${lH(L2)} says the same thing, and now you can see every part.`); add(["/", k], gd(`both sides are shared into ${k} equal groups, and one group is ${exH(sdT(L[g].a, b, L[g].f))}.`, xo ? "But x is on both sides, so that doesn’t get you closer." : "It isn’t any closer.")); if(!xo) add(["w", 0], (kk, L2) => `Yes, you can: ${lH(L2)} says the same thing. It takes one more move this way.`); add(b > 0 ? ["-", b] : ["+", -b], gd("", `But there are ${k} lots of ${exH(nT(b))}, and one lot is still there.`)); add(["/", k, g], one); return fix(out, o); }
    if(g){ const q = L[g].q; add(["*", q], gd(`${q} lots of a ${partW(q)} make a whole one.`, "")); add(["*", q, g], one); add(["/", q], gd("", `But now the left side is divided twice.`)); { const b = L[g].b; add(b > 0 ? ["-", b] : ["+", -b], (kk, L2) => `${sc}, so it is allowed. But the ${nH(Math.abs(b))} is divided by ${q} too, so that gives ${lH(L2)}. Carry on from here, or choose again.`); } return fix(out, o); }
    if(both){
      const c = -m1[1], lo = l.a <= r.a ? "l" : "r", hi = lo === "l" ? "r" : "l", bg = pic ? bagN(Math.abs(c)) : exH(cT(Math.abs(c)));
      add(m1, gd(c > 0 ? `now x is only on the ${hi === "l" ? "left" : "right"}.` : `${exH(cT(c))} and ${exH(cT(-c))} make 0, so x is only on the ${hi === "l" ? "left" : "right"} now.`, ""));
      add([m1[0], m1[1], hi], one); const n1 = [L.l.b, L.r.b].filter(z => z); if(L[hi].b) add(L[hi].b > 0 ? ["-", L[hi].b] : ["+", -L[hi].b], gd(`you can start with the numbers too. ${cap(xb)}.`, "")); add(["x", -m1[1]], gd("", `But now there ${pic ? "are even more bags" : "is even more x"} on both sides.`)); if(n1.length) add(n1[0] > 0 ? ["+", n1[0]] : ["-", -n1[0]], gd("", "But x is still on both sides, and the numbers are bigger.")); add(["x", 1], gd("", "But x is still on both sides.")); return fix(out, o);
    }
    const n = Sx.b, a = Sx.a, q = frV(a), t = L[O1].b, xs = pic ? a === 1 || q.d > 1 && q.n === 1 ? "the bag is" : "the bags are" : `${exH(cT(a))} is`, by = pic && !/^the bags/.test(xs) || !pic ? "itself" : "themselves";
    if(a < 0){ const A = -a; add(m1, gd(`${exH(cT(a))} and ${exH(cT(A))} make 0, so there is nothing to take away any more.`, "")); add(["x", A, X], one); if(n) add(n > 0 ? ["-", n] : ["+", -n], gd(xb + ".", `But that leaves ${exH(cT(a))}, and you want x.`)); if(t) add(t > 0 ? ["-", t] : ["+", -t], gd(`that works too. ${cap(xb)}.`, "But x is still being taken away.")); add(["x", a], gd("", "But now even more x is taken away.")); return fix(out, o); }
    if(n){
      const N = Math.abs(n), p = n > 0; add(m1, gd(p ? (pic && t >= 0 && t < n ? `there ${t === 1 ? "is" : "are"} only ${t} on the ${O1 === "l" ? "left" : "right"}, so put ${wN(n)} −1 tiles on both pans. It is still level.` : `${xs} by ${by} now.`) : pic ? `each 1 makes a zero pair with a −1.` : `${exH(`${nT(n)} + ${nT(N)}`)} is 0, so ${xs} by ${by} now.`, ""));
      add([m1[0], m1[1], X], one); add(p ? ["+", n] : ["-", N], gd("", p ? (pic ? `But now there are ${nT(2 * n)} with the ${a === 1 || q.d > 1 ? "bag" : "bags"}, and you want none.` : `But now ${nH(2 * n)} is added to ${exH(cT(a))}, and you want ${exH(cT(a))} by itself.`) : `But now ${nH(2 * N)} is taken from ${exH(cT(a))}, not just ${nH(N)}.`));
      if(q.d > 1) add(["*", q.d], gd(`you can multiply first, if you multiply every part.`, "")); else if(a > 1) add(["/", a], gd(`everything shares equally here, so you can share first.`, "")); if(N > 1 && isInt(N)) add([m1[0], N - 1], gd("", `But 1 is still ${p ? "there" : "taken away"}.`)); return fix(out, o);
    }
    if(q.d > 1){ add(m1, gd(`${q.d} of them make a whole ${pic ? "bag" : exH(cT(q.n))}.`, "")); add(["*", q.d, X], one); add(["/", q.d], gd("", `But now it is an even smaller part of ${pic ? "a bag" : "x"}.`)); add(["-", q.d], gd("", `But taking ${q.d} away doesn’t undo dividing by ${q.d}.`)); return fix(out, o); }
    add(m1, gd(`one group is x, so now you know what x is.`, "")); add(["/", a, X], one); add(["-", a], gd("", `But ${exH(cT(a))} is ${a} times x, and taking ${a} away doesn’t undo that.${pic ? ` There are no 1s with the bags, so it puts −1 tiles there.` : ""}`)); add(["*", a], gd("", `But now there are ${pic ? `${a * a} bags` : exH(cT(a * a))}, not 1.`)); return fix(out, o);
  }
  /* the best move first, then another that helps, one that is allowed, one that isn’t */
  function fix(out, o){ const G1 = out.filter(z => z.k === "g"), A = out.filter(z => z.k === "a"), X = out.filter(z => z.k === "x"), n = o.n || 3; const P = n > 3 ? [G1[0], X[0], A[0], G1[1] || A[1]] : [G1[0], X[0], o.alt && G1[1] || A[0] || G1[1]]; if(!G1.length){ P[0] = A[0]; P[2] = A[1]; P[3] = A[2]; } const N = { g:0, a:0, x:0 }; return P.filter(Boolean).map(z => Object.assign({ id:z.k + N[z.k]++ }, z)); }

  /* ---------------- what is often written on the next line instead ---------------- */
  function wrongL(L, m, L2){
    const v = solX(L), [o, n] = m, out = [], seen = new Set([lE(L2)]), H = z => exH(nT(z)), both = [["l", "left"], ["r", "right"]], num = L.r.a === 0 && bare(L.r) ? "r" : L.l.a === 0 && bare(L.l) ? "l" : "", oth = num === "l" ? "r" : "l";
    const add = (z, w) => { const k = lE(z); if(seen.has(k) || eq0(vS(z.l, v), vS(z.r, v)) || out.length > 2) return; seen.add(k); out.push({ L:z, w }); }, put = (s, x) => Object.assign({ l:L2.l, r:L2.r }, { [s]:x });
    if(num){
      const t = L[num].b, w = L2[num].b, S1 = x => ({ a:0, b:nrm(x) });
      if((o === "-" || o === "+") && L[num].b !== 0 && w < 0) add(put(num, S1(-w)), `${exH(`${nT(t)} ${o} ${nT(n)}`)} goes past 0. It is ${H(w)}, not ${H(-w)}.`);
      if(o === "/") { if(L2[oth].b && L[oth].b && bare(L[oth])) add(put(oth, { a:L2[oth].a, b:L[oth].b }), `The ${H(L[oth].b)} has to be shared as well.`); add(put(num, S1(t - n)), `That takes ${n} away on the ${num === "l" ? "left" : "right"}. It should be ÷ ${n}.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); }
      else if(o === "*") { if(L2[oth].b && L[oth].b && bare(L[oth])) add(put(oth, { a:L2[oth].a, b:L[oth].b }), `The ${H(L[oth].b)} has to be multiplied as well.`); add(put(num, S1(t + n)), `That adds ${n}. It should be × ${n}.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); add(put(num, S1(t / n)), `That divides by ${n}. It should be × ${n}.`); }
      else if(o === "-" || o === "+") { add(put(num, S1(o === "-" ? t + n : t - n)), `That ${o === "-" ? "adds" : "takes"} ${H(n)} on the ${num === "l" ? "left" : "right"}. It should be ${o === "-" ? "taken away" : "added"}, the same as on the other side.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); add(put(num, S1(w + 1)), `Work out ${exH(`${nT(t)} ${o} ${nT(n)}`)} again.`); }
      else if(o === "x"){ add(put(num, L[num]), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Put ${exH(cT(Math.abs(n)))} on both.`); add(put(num, { a:-n, b:L[num].b }), `It is + on one side, so it is + on the other.`); }
      else if(o === "w"){ add(put(oth, { a:L2[oth].a, b:L[oth].b }), `There are ${L[oth].k} lots of ${H(L[oth].b)} too.`); }
    } else {
      both.forEach(([s, w]) => { if(o === "x"){ add(put(s, Object.assign({}, L[s])), `The ${w} side still has its ${exH(cT(L[s].a))}. Do the same to both.`); } else add(put(s, Object.assign({}, L[s])), `The ${w} side hasn’t changed. Do the same to both.`); });
      if(o === "x") both.forEach(([s, w]) => add(put(s, { a:nrm(L[s].a - n), b:L[s].b }), `On the ${w}, the bags were ${n < 0 ? "added, not taken off" : "taken off, not added"}.`));
      if(o === "-" || o === "+") both.forEach(([s, w]) => add(put(s, { a:L[s].a, b:nrm(L[s].b + (o === "-" ? n : -n)) }), `On the ${w}, that ${o === "-" ? "adds" : "takes"} ${H(n)}. It should be the same on both sides.`));
    }
    return out;
  }
