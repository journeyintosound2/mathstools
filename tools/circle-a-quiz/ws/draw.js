  /* =====================================================================
     DRAWING AND SECTION KINDS that the circle worksheets share
     (tools/circle-a-quiz/ws/draw.js): shapes in mm, a section that finds
     a value step by step, fill-the-gap proofs, always / sometimes /
     never, spot the mistake, and fluency. Used by Chords and Angles in
     Circles (ws/circles.js) and Tangents and Secants (circle-b-quiz).
     ===================================================================== */
  const Mv = s => `<i class="mv">${s}</i>`;
  /* ---------- drawing in mm: (0, 0) is the centre, y up ---------- */
  const D2R = Math.PI / 180, PC = (r, a) => [r * Math.cos(a * D2R), r * Math.sin(a * D2R)];
  const f1 = v => v.toFixed(2);
  const mmSVG = (box, inner, cls) => `<svg class="pcPic mmPic ${cls || ""}" viewBox="${f1(box[0])} ${f1(-box[3])} ${f1(box[2] - box[0])} ${f1(box[3] - box[1])}" width="${f1(box[2] - box[0])}mm" height="${f1(box[3] - box[1])}mm">${inner}</svg>`;
  const lnS = (p, q, c, w, dash) => `<line x1="${f1(p[0])}" y1="${f1(-p[1])}" x2="${f1(q[0])}" y2="${f1(-q[1])}" stroke="${c || "#111827"}" stroke-width="${w || .5}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const dotS = (p, r, c) => `<circle cx="${f1(p[0])}" cy="${f1(-p[1])}" r="${r || .75}" fill="${c || "#111827"}"/>`;
  const cirS = (r, c, w, dash, o) => `<circle cx="${f1((o || [0, 0])[0])}" cy="${f1(-(o || [0, 0])[1])}" r="${f1(r)}" fill="none" stroke="${c || "#334155"}" stroke-width="${w || .5}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const txS = (p, s, o) => { o = o || {}; const z = o.z || 3.7; return `<text x="${f1(p[0])}" y="${f1(-p[1] + z * .34)}" font-size="${z}" text-anchor="middle" fill="${o.c || "#111827"}"${o.it ? ' font-style="italic"' : ""} stroke="#fff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">${s}</text>`; };
  const arcP = (r, a0, a1, o) => { const c = o || [0, 0], p = PC(r, a0), q = PC(r, a1); return `M${f1(c[0] + p[0])} ${f1(-c[1] - p[1])} A${f1(r)} ${f1(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${f1(c[0] + q[0])} ${f1(-c[1] - q[1])}`; };
  const arcS = (r, a0, a1, c, w, o) => `<path d="${arcP(r, a0, a1, o)}" fill="none" stroke="${c}" stroke-width="${w || .5}" stroke-linecap="round"/>`;
  const add2 = (p, q, k) => [p[0] + (k == null ? 1 : k) * q[0], p[1] + (k == null ? 1 : k) * q[1]];
  const unit2 = p => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };
  const numS = (p, n) => `<circle cx="${f1(p[0])}" cy="${f1(-p[1])}" r="2.5" fill="#fff" stroke="#111827" stroke-width=".35"/><text x="${f1(p[0])}" y="${f1(-p[1] + 1.15)}" font-size="3.3" text-anchor="middle" fill="#111827">${n}</text>`;
  const raS = (v, a, b, s) => { const u = unit2(add2(a, v, -1)), w = unit2(add2(b, v, -1)); s = s || 2.4; const p = add2(v, u, s), q = add2(p, w, s), t = add2(v, w, s); return `<path d="M${f1(p[0])} ${f1(-p[1])} L${f1(q[0])} ${f1(-q[1])} L${f1(t[0])} ${f1(-t[1])}" fill="none" stroke="#111827" stroke-width=".35"/>`; };

  /* an angle written with x needs room for its label: a bigger circle */
  const JFIG = { W:480, H:370 };
  /* which of a section's kinds comes next at this level (each section keeps count) */
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  function finder(PLAN, sec, big){
    return (level, i, o, used) => {
      const lv = PLAN[sec][level] ? level : "medium", P = PLAN[sec][lv], c = nth(used, sec + lv);
      const it = freshIt(used, () => P[c % P.length](lv));
      if(!it) return null;
      const q = fromFind(it, big ? { full:true, fig:() => figOf(it, JFIG), figKey:() => figDone(it, JFIG),
        ans:L => PLINE("Equation:") + PLINE("Reason:") + wls(L >= 3 ? 3 : 2) + PLINE(`${NAMEQ("x")} =`) } : null); if(lv !== level) q.level = lv; return q;
    };
  }
  /* ---------- fill-the-gap proofs ---------- */
  const ringR = (deg, o) => { const pts = { O:[0, 0] }; Object.keys(deg).forEach(k => { pts[k] = PC(1, deg[k]); }); return ownR({ tab:o.tab || 2, fig:Object.assign({ r:1, pts, lab:Object.keys(pts) }, o) }); };
  const CHs = (...a) => a.map(s => [s[0], s[1], { c:"ch" }]), RAs = (...a) => a.map(s => [s[0], s[1], { c:"rad" }]);
  const angK = (v, a, b, o) => Object.assign({ v, a, b, val:1, show:"given" }, o || {});
  /* the letters x and y in italics, points upright */
  const prT = s => String(s).replace(/(^|[^A-Za-z&;<\/])(2?)([xy])(?![A-Za-z])/g, (m, a, n, l) => `${a}${n}${Mv(l)}`);
  const gapsOf = (s, L) => [...s.matchAll(/\[\[(\d):([^\]]+)\]\]/g)].filter(m => +m[1] <= L).map(m => m[2]);
  const lineP = (s, L, key) => prT(s.replace(/^!/, "").replace(/\[\[(\d):([^\]]+)\]\]/g, (m, n, w) => +n > L ? w : key ? `{{${w}}}` : `{{_${w.length}}}`)).replace(/\{\{_(\d+)\}\}/g, (m, n) => +n <= 5 ? `<span class="gp s"></span>` : +n <= 16 ? `<span class="gp m"></span>` : `<span class="gp l"></span>`).replace(/\{\{(.+?)\}\}/g, '<b class="gK">$1</b>');
  function prover(PROOF, PRLV){ return (level, i, o, used) => {
    const c = nth(used, "proofs" + level), list = PRLV[level], k = list.slice(c % list.length).concat(list, Object.keys(PROOF)).find(x => !used.has("P:" + x)) || list[c % list.length]; used.add("P:" + k);
    const P = PROOF[k], R = P.R(), V0 = P.mask || {};
    const body = (L, key) => {
      const g = [...new Set(P.L.concat(P.end).flatMap(s => gapsOf(s, Math.min(L, 2))))];
      let h = !key && L <= 1 ? bankHTML(shuffle(g.concat(L === 0 ? P.more.slice(0, 1) : P.more).filter((x, j, a) => a.indexOf(x) === j)).map(prT), "Words and values for the gaps:") : "";
      if(P.first) h += `<div class="pfL in ind">${prT(P.first)}</div>`;
      const own = !key && L >= 3;
      h += P.L.map(s => own && s[0] === "!" ? `<div class="pfL ind"><span class="ln"></span></div>` : `<div class="pfL ind">${lineP(s, Math.min(L, 2), key)}</div>`).join("");
      return h + `<div class="pfL end ind">${lineP(P.end, Math.min(L, 2), key)}</div>`;
    };
    return { it:{ q:"proof" + k }, full:true, side:true, cc:"wsProof", ask:`${prT(P.given)}`, fig:() => picP(P.eng, ownQ(R.tab), R, "given", { maskV:V0, W:360, H:300 }),
      ans:L => (L >= 3 ? `<div class="hintP ind">Some lines are missing. Write each one, with its reason in brackets.</div>` : "") + body(L, false), key:`<div class="pfK">${body(2, true)}</div>`, why:"" };
  }; }
  /* ---------- always, sometimes or never ---------- */
  function claims(BANKS){ return (level, i, o, used) => {
    const li = LVI[level], all = BANKS.flat(), ok = b => b.l <= li && b.l >= li - 1 && !used.has("T:" + b.t);
    const pk = bank => shuffle(bank.filter(ok)), sets = BANKS.map(pk), rows = [];
    for(let j = 0; rows.length < 5 && j < 30; j++){ const s = sets[j % sets.length]; if(s.length) rows.push(s.shift()); }
    shuffle(all.filter(ok)).forEach(b => { if(rows.length < 5 && !rows.includes(b)) rows.push(b); });
    if(rows.length < 3) return null;
    rows.forEach(b => used.add("T:" + b.t));
    const tbl = key => `<table class="tblP asnT ind"><tr><th class="tq">Claim</th><th class="ta">Circle one</th><th class="tw">${li === 0 ? "How do you know?" : "Why? For S, say when."}</th></tr>` + rows.map(b => `<tr><td class="tq">${wq(b.t)}</td><td class="ta"><span class="asn">${["A", "S", "N"].map((x, j) => key && j === b.a ? `<b class="hitA">${x}</b>` : `<span>${x}</span>`).join("")}</span></td><td class="tw">${key ? wq(b.y) : ""}</td></tr>`).join("") + `</table>`;
    return { it:{ q:"asn" + rows.map(b => b.t).join() }, full:true, cc:"wsTbl", ask:"Is each claim <b>A</b>lways, <b>S</b>ometimes or <b>N</b>ever true?", fig:"", body:() => tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"" };
  }; }
  /* ---------- spot the mistake ---------- */
  function mistakes(K){ return (level, i, o, used) => {
    const lv = level === "sweet" ? "mild" : level, c = nth(used, "mistakes");
    const it = freshIt(used, () => K[c % K.length](lv)), s = it.steps[0], ok = s.opts.find(x => x.ok).h, fine = /^Nothing is wrong/.test(ok);
    const ask = it.q.replace(/Is (\w+) right\? If not, what went wrong\?$/, (m, w) => LVI[level] >= 2 ? `Is ${w} right? If not, say what went wrong and fix it.` : `What went wrong?`);
    const q = fromMC(it, { ask:L => L <= 1 ? it.q.replace(/Is (\w+) right\? If not, what went wrong\?$/, "Is $1 right? If not, what went wrong?") : ask, fix:true, writeAt:2, writeW:"What went wrong?", writeN:1 });
    const ans0 = q.ans; q.ans = L => ans0(L) + (L >= 2 ? PLINE("Fix it:") : "");
    q.key = `<b>${ok}</b>`; q.why = s.why();
    return q;
  }; }
  /* six quick ones, in words */
  const fluCard = parts => {
    const row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${wq(p[0])}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.join() }, full:true, cc:"drl", ask:"Quick ones: no reasons needed.", fig:"", body:() => `<div class="fGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  };
