  /* =====================================================================
     THE PAPER, AREA (tools/area-4-quiz/ws/acom.js): what the family's
     worksheet creators share. Pictures are in black: a base is thick, a
     height is dashed. TS draws a picture at its TRUE SIZE (1 cm is 10 mm on
     the paper), so that a ruler and a set square work; gridC is centimetre
     squares to draw on. oneA takes a question from the quizzes' makers and
     sets it out for a pencil.
     ===================================================================== */
  const INKX = "#111827", SCM = 10 / .172, TS = (svg, mx) => mmW(PCV(svg), .172, mx), PCV = h => String(h || "").replace(/<svg class="(shS|sqD)([^"]*)" viewBox="([^"]+)"[^>]*? role="img"/g, '<svg class="pcPic inkI $1$2" viewBox="$3" role="img"');
  SHP.paper = true; if(typeof SQS !== "undefined") SQS.paper = true;
  /* the screen's words, for a pencil */
  const XU = s => String(s || "").replace(/<b class="cB">blue<\/b>/g, "<b>thick</b>").replace(/<b class="cO">orange<\/b>/g, "<b>dashed</b>").replace(/\bblue side\b/g, "thick side").replace(/\bblue base\b/g, "thick base").replace(/Choose <b>every<\/b> (shape|drawing|cut|sum)/, "Put a ring round <b>every</b> $1").replace(/ Choose a unit, and a reason that goes with it\./, " Ring a unit, and tick a reason that goes with it.").replace(/ <span class="tipS">Choose any unit that you like\.<\/span>/, " Use any unit that you like.").replace(/ <span class="tipS">More than one answer can be right\.<\/span>/, " More than one answer can be right.").replace(/Choose the answer with the right reason\./, "Tick the answer with the right reason.");
  /* small pictures to ring */
  const RINGS = (L, key) => `<div class="ind smG">${L.map(z => `<span class="smC${key && z.ok ? " hitC" : ""}">${picS(PCV(z.h), .172, 40)}</span>`).join("")}</div>`;
  /* window.__WSQ, when a test makes it, is given every question, so the answers on the key can be checked */
  const paperA = f => l => { const it = f(l); if(!it) return it; it.q = XU(it.q); it.pic = it.pic ? PCV(it.pic).replace(/class="pairP"/, 'class="pairW"') : ""; const s = it.steps[0], w0 = s.why; s.why = () => XU(w0()); if(s.t === "cf") s.rows.forEach(r => { if(/<svg/.test(r.h)) r.h = String(r.h).replace(/<svg[\s\S]*?<\/svg>/g, m => picS(PCV(m), .172, 21)); }); if(window.__WSQ) window.__WSQ.push(it); return it; };
  const lookA = it => { const s = it.steps[0], o = {}; if(it.pic) o.fig = () => /pairW/.test(it.pic) ? `<div class="pairW">${it.pic.replace(/<\/?div[^>]*>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, m => picS(m, .172, 36))}</div>` : picS(it.pic, .172, HALFW); if(s.mode === "many") o.steps = (L, key) => RINGS(s.L, key); if(s.t === "cf") o.full = true; return o; };
  /* one of the quizzes' questions, with its own picture. x: more for it */
/* no two alike: the same words with the same lengths are the same question, however the page is turned */
  const sayP = it => it.key + "|" + stripT(it.q) + "|" + (it.sig || "") + "|" + [...String(it.pic || "").matchAll(/aria-label="([^"]*)"/g)].map(m => m[1]).join("|") + (it.steps[0].L ? it.steps[0].L.map(z => z.z).sort().join() : "");
  const oneA = (L, k, x) => (level, i, o0, used) => {
    const F = L[level]; for(let t = 0; t < 400; t++){
      let it = null; try{ it = paperA(F[(nth0(used, k) + t) % F.length])(level); } catch(e){ it = null; } if(!it || t < 60 && F.length > 1 && used.has(k + "k:" + it.key)) continue;
      const id = k + sayP(it); if(used.has(id) || t < 200 && it.sig && used.has(k + "s:" + it.sig)) continue; used.add(id); if(it.sig) used.add(k + "s:" + it.sig); used.add(k + "k:" + it.key); used.add(k + "n" + nth0(used, k));
      const q = it.steps[0].t === "bd" ? drawnQ(id, { ask:it.q, why:it.steps[0].why(), fig:"" }) : fromQ(it, k); if(!q) continue; const m = Object.assign(lookA(it), typeof x === "function" ? x(it, level) : x || {}); return Object.assign(q, m, m.fig || it.pic ? {} : { fig:"" }, { sigK:id, src:it });
    }
    throw OUTQ;
  };
  const TA = (heads, rows, key, cls) => TQF(heads, rows, key, "pxT " + (cls || "")), GU = h => gK(h), abt = v => `about ${nLen(Math.round(v * 10) / 10)}`, uV = (v, u) => `${nU(v)}\u00a0${sqU(u)}`;
  const NIL = '<i class="nil"></i>', SUM_ = s => `<span class="nw eqn">${s}</span>`;
  /* centimetre squares, with what is drawn on them; KG is the key’s */
  const gridC = (n, m, inner) => { const s = SCM, W = n * s + 4, H = m * s + 4; let d = ""; for(let k = 0; k <= n; k++) d += `M${f1n(2 + k * s)} 2V${f1n(H - 2)}`; for(let k = 0; k <= m; k++) d += `M2 ${f1n(2 + k * s)}H${f1n(W - 2)}`; const at = p => `${f1n(2 + p[0] * s)},${f1n(2 + (m - p[1]) * s)}`; return `<svg class="pcPic inkI" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="Centimetre squares, ${n} across and ${m} up"><path d="${d}" stroke="#9ca3af" stroke-width="1.6" fill="none"/>${(inner || []).map(z => z.pts ? `<polygon points="${z.pts.map(at).join(" ")}" fill="${z.f || "none"}" stroke="${z.c || INKX}" stroke-width="${z.w || 3}" stroke-linejoin="round"${z.d ? ` stroke-dasharray="${z.d}"` : ""}/>` : `<path d="M${at(z.p).replace(",", " ")}L${at(z.q).replace(",", " ")}" stroke="${z.c || INKX}" stroke-width="${z.w || 3}"${z.d ? ` stroke-dasharray="${z.d}"` : ""} stroke-linecap="${z.d ? "butt" : "round"}"/>`).join("")}</svg>`; };
  const bxQ = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], KG = (pts, f) => ({ pts, c:KOK, w:4, f:f || "rgba(21,128,61,.12)" });
  /* a line for an amount, with its unit; in the key, the amount */
  const ANU = (lab, v, u, key, c) => ANS(lab, `${nLen(v)}\u00a0${u}`, key, key ? "" : u).replace("frLn w", "frLn " + (c || "s"));
