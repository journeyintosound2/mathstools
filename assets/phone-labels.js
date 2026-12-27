/* SMALL LABELS ON A PHONE (28 Dec 2026). Loaded by every teaching tool: tools/build-links.mjs writes the tag into the page.
   A tool draws one picture for every screen, so on a phone some of its labels come out at 5 to 9 px. When the page is still, this makes a
   label under 10 px bigger, but only as far as it stays clear of the other labels and lines, inside its own pill or box, and on its picture.
   Labels of one kind (the numbers on an axis) grow together, and numbers in a row keep their spaces. Words in a card grow too, and a long
   line goes on two.
   - Nothing runs on a larger screen: only 700 px wide or less, or a phone held sideways.
   - As soon as something is pressed, everything goes back as it was; as soon as a picture is drawn again, its labels do. So a tool always
     measures and moves its own sizes.
   - It can't help a picture that has no room. Fix that in the tool (draw it bigger on a phone, or leave out every second number).
   Test hook: __MMT_LABELS__ (go, undo, runs). More: docs/features/2026-12-28-phone-labels.md */
(function(){
  var MIN = 10, WANT = [10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6], mq = matchMedia("(max-width:700px), (max-width:950px) and (max-height:500px)"), tm = 0, down = 0, busy = 0, runs = 0, lastTouch = Date.now(), SKIP = /^(SCRIPT|STYLE|TITLE|DESC|OPTION|TEXTAREA|SELECT|INPUT)$/i;
  function rect(e){ return e.getBoundingClientRect(); }
  function hit(a, b){ var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h : 0; }
  function grow(r, x, y, f){ return { left:x + (r.left - x) * f, right:x + (r.right - x) * f, top:y + (r.top - y) * f, bottom:y + (r.bottom - y) * f }; }
  function dark(c, a){ var v = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return c !== "none" && +a >= .3 && !(v[3] < .3) && v[0] * .3 + v[1] * .59 + v[2] * .11 <= 205; }
  function solid(s){ if(s.dk == null){ var c = getComputedStyle(s.e); s.dk = dark(c.fill, c.opacity); } return s.dk; } /* a post, a bar: filled, and strong enough to hide a word */
  function scaleOf(m){ return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); }
  function tidy(r){ var dy = (r.bottom - r.top) * .16; return { left:r.left, right:r.right, top:r.top + dy, bottom:r.bottom - dy }; } /* a text's box is taller than its letters */

  /* ---- labels in a picture ---- */
  var pics = new Map(), texts = []; /* what was changed, and how it was */
  function undoPic(svg){ var L = pics.get(svg); if(!L) return; pics.delete(svg); L.forEach(function(q){ if(q[1] == null) q[0].removeAttribute("transform"); else q[0].setAttribute("transform", q[1]); }); }
  function undoWords(){ texts.forEach(function(q){ back(q); }); texts = []; }
  function undo(){ Array.from(pics.keys()).forEach(undoPic); undoWords(); ob.takeRecords(); }

  function picture(svg){
    undoPic(svg);
    var box = rect(svg); if(box.width < 40 || box.height < 20 || box.right < 0 || box.left > innerWidth) return;
    var T = [], all = svg.querySelectorAll("text"), i, j;
    for(i = 0; i < all.length; i++){
      var e = all[i]; if(e.closest("svg") !== svg || !e.textContent.trim()) continue;
      var cs = getComputedStyle(e); if(cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < .05 || +e.getAttribute("opacity") === 0 && e.hasAttribute("opacity")) continue;
      var m = e.getScreenCTM(), r = rect(e); if(!m || r.width < .5) continue;
      T.push({ e:e, r:r, px:parseFloat(cs.fontSize) * scaleOf(m), k:Math.max(.0001, scaleOf(m)), rot:Math.abs(m.b) > .02 * Math.abs(m.a), an:cs.textAnchor, s:e.textContent, p:e.parentNode });
    }
    if(!T.some(function(t){ return t.px < MIN - .1; })) return;
    var S = [], sh = svg.querySelectorAll("rect,circle,ellipse,path,polygon"); for(i = 0; i < sh.length && i < 1500; i++) S.push({ e:sh[i], r:rect(sh[i]) });
    var G = lines(svg);
    /* a unit is a label with everything that belongs to it: its white edge, the other parts of a fraction, and the pill behind it */
    var U = [], done = new Set();
    T.forEach(function(t){
      if(done.has(t)) return; var g = [t]; done.add(t);
      T.forEach(function(o){ if(!done.has(o) && o.p === t.p && o.s === t.s && Math.abs(o.r.left - t.r.left) < 1.5 && Math.abs(o.r.top - t.r.top) < 1.5){ g.push(o); done.add(o); } });
      if(t.p !== svg && t.p.tagName.toLowerCase() === "g"){ var sib = T.filter(function(o){ return o.p === t.p && !done.has(o); }), own = Array.prototype.filter.call(t.p.children, function(c){ return /^(rect|circle|ellipse|path|polygon|g|image)$/i.test(c.tagName); }).length;
        if(sib.length && sib.length <= 5 && own <= 1 && t.s.length + sib.reduce(function(n, o){ return n + o.s.length; }, 0) <= 12){ var more = true; while(more){ more = false; sib.forEach(function(o){ if(done.has(o)) return; if(g.some(function(q){ var gx = Math.max(o.r.left - q.r.right, q.r.left - o.r.right), gy = Math.max(o.r.top - q.r.bottom, q.r.top - o.r.bottom), h = Math.min(q.r.height, o.r.height); return gx < h * .4 && gy < h * .25; })){ g.push(o); done.add(o); more = true; } }); } } }
      var u = { g:g, px:Math.min.apply(null, g.map(function(q){ return q.px; })), big:Math.max.apply(null, g.map(function(q){ return q.px; })), els:g.map(function(q){ return q.e; }) };
      u.r = g.reduce(function(a, q){ return { left:Math.min(a.left, q.r.left), right:Math.max(a.right, q.r.right), top:Math.min(a.top, q.r.top), bottom:Math.max(a.bottom, q.r.bottom) }; }, u0());
      /* the bar of a fraction goes with its numbers */
      if(g.length > 1 && t.p !== svg) Array.prototype.forEach.call(t.p.children, function(c){ if(c.tagName.toLowerCase() !== "line") return; var q = rect(c), h = u.r.bottom - u.r.top; if(q.left >= u.r.left - h * .4 && q.right <= u.r.right + h * .4 && q.top >= u.r.top && q.bottom <= u.r.bottom) u.els.push(c); });
      U.push(u);
    });
    function u0(){ return { left:1e9, right:-1e9, top:1e9, bottom:-1e9 }; }
    U.forEach(function(u){ u.t = tidy(u.r); });
    var small = U.filter(function(u){ return u.px < MIN - .1; }).sort(function(a, b){ return a.px - b.px; });
    /* labels of one kind (the numbers on an axis, the names in a row) grow together, or the row looks uneven */
    var F = [], key = {}; small.forEach(function(u){ var c = u.g[0].e.getAttribute("class") || "", k = c.replace(/\bhalo\b/, "").trim() + "|" + Math.round(u.px * 3) + "|" + (u.g.length > 1 && u.g[0].s !== u.g[1].s ? "m" : ""); if(!key[k]) F.push(key[k] = []); key[k].push(u); });
    F.forEach(function(L){
      L.forEach(look); L = L.filter(function(u){ return u.par; }); var i, z, best = null;
      function all(px, any){ /* a plan for every label of the family at one size, or null */
        var P = [], ok = true; for(var a = 0; a < L.length && ok; a++){ var u = L[a], f = px / u.px, got = null; if(f < 1.03) continue; for(var b = 0; b < (any ? u.AN.length : 1) && !got; b++) got = put(u, u.AN[b][0], u.AN[b][1], f); if(got){ P.push([u, got, u.t]); u.t = got.full; } else if(L.length > 7 && (P.miss = (P.miss || 0) + 1) <= L.length * .08) continue; else ok = false; }
        P.forEach(function(q){ q[0].t = q[2]; }); return ok && P.length ? P : null; }
      for(i = 0; i < WANT.length && !best; i++){ if(WANT[i] < L.reduce(function(m, u){ return Math.min(m, u.px); }, 99) * 1.03) break; best = all(WANT[i], false); if(!best && WANT[i] <= 9 && L.length < 60) best = all(WANT[i], true); }
      if(best) best.forEach(function(q){ apply(q[0], q[1]); });
      else if(L.length < 5) L.forEach(function(u){ for(var i = 0; i < WANT.length; i++){ var f = WANT[i] / u.px; if(f < 1.03) return; for(var z = 0; z < u.AN.length; z++){ var g = put(u, u.AN[z][0], u.AN[z][1], f); if(g){ apply(u, g); return; } } } });
    });

    /* what is round a label: the shape it sits in, the walls it must not cross, the small things and the lines beside it */
    function look(u){
      var t = u.g[0], par = t.p, w = u.r.right - u.r.left, h = u.r.bottom - u.r.top, cx = (u.r.left + u.r.right) / 2, cy = (u.r.top + u.r.bottom) / 2, hold = null, pill = null, walls = [], near = [];
      if(!par.getScreenCTM) return;
      S.forEach(function(s){ var q = s.r; if(q.width < 1) return; if(q.left <= u.t.left && q.right >= u.t.right && q.top <= u.t.top && q.bottom >= u.t.bottom) walls.push(q); else if((Math.max(q.width, q.height) < h * 3.2 || q.height < h * 2.8 && q.width < h * 14 && U.some(function(o){ var z = o.t0 || o.t; return o !== u && q.left <= z.left && q.right >= z.right && q.top <= z.top + 1 && q.bottom >= z.bottom - 1; })) && !hit(q, u.t)) near.push(q); else if(Math.min(q.width, q.height) < h * 1.1 && !hit(q, u.t) && hit(q, { left:u.t.left - w, right:u.t.right + w, top:u.t.top - h, bottom:u.t.bottom + h }) && solid(s)) near.push(q); if(q.left > u.t.left + 1 || q.right < u.t.right - 1 || q.top > u.t.top + 1.5 || q.bottom < u.t.bottom - 1.5) return; var A = q.width * q.height; if(A > w * h * 9 || q.height > h * 3.4) return; if(!hold || A < hold.A) hold = { A:A, r:q, e:s.e }; });
      if(hold && hold.e.parentNode === par && hold.r.height < h * 2.3) pill = hold;
      var ax = cx, ay = cy; if(!t.rot && u.g.length === 1 && !pill) ax = t.an === "start" ? u.r.left : t.an === "end" ? u.r.right : cx; if(pill){ ax = (pill.r.left + pill.r.right) / 2; ay = (pill.r.top + pill.r.bottom) / 2; }
      u.par = par; u.w = w; u.h = h; u.hold = hold; u.pill = pill; u.walls = walls; u.near = near; u.t0 = u.t; u.AN = [[ax, ay]];
      if(!t.rot && !pill) [ay, u.t.bottom, u.t.top].forEach(function(y){ [ax, u.r.left, u.r.right, cx].forEach(function(x){ u.AN.push([x, y]); }); });
      u.before = U.map(function(o){ return o === u ? 0 : hit(u.t, o.t0 || o.t); }); u.out = Math.max(0, box.left - u.r.left, u.r.right - box.right, box.top - u.t.top, u.t.bottom - box.bottom);
      var R0 = { left:u.t.left - w, right:u.t.right + w, top:u.t.top - h, bottom:u.t.bottom + h }; u.lines = G.filter(function(g){ return crosses(g, R0) && !crosses(g, u.t); });
    }
    /* where a label would be, f times as big about (ax, ay); null if it would touch something */
    function put(u, ax, ay, f){
      if(u.big * f > 13.5) return null; /* a small index must not make its whole number huge */
      var t = u.t0, n = grow(t, ax, ay, f), full = u.pill ? grow(u.pill.r, ax, ay, f) : n, dx = 0, dy = 0, hr = u.hold && u.hold.r;
      if(u.out <= 0){ if(full.left < box.left + 1) dx = box.left + 1 - full.left; else if(full.right > box.right - 1) dx = box.right - 1 - full.right; if(full.top < box.top + 1) dy = box.top + 1 - full.top; else if(full.bottom > box.bottom - 1) dy = box.bottom - 1 - full.bottom; }
      if(Math.abs(dx) > u.w * .5 || Math.abs(dy) > u.h * .6 || u.out <= 0 && (full.right + dx > box.right || full.bottom + dy > box.bottom)) return null;
      n = { left:n.left + dx, right:n.right + dx, top:n.top + dy, bottom:n.bottom + dy }; full = { left:full.left + dx, right:full.right + dx, top:full.top + dy, bottom:full.bottom + dy };
      if(hr && !u.pill){ var hw = hr.right - hr.left, hh = hr.bottom - hr.top; if(n.right - n.left > Math.max(hw * .84, (t.right - t.left) * 1.02) || n.bottom - n.top > Math.max(hh * .64, (t.bottom - t.top) * 1.02) || n.left < hr.left || n.right > hr.right || n.top < hr.top - .5 || n.bottom > hr.bottom + .5) return null; }
      if(u.walls.some(function(q){ return q !== hr && (full.left < Math.min(q.left + 1, t.left) || full.right > Math.max(q.right - 1, t.right) || full.top < Math.min(q.top + 1, t.top) || full.bottom > Math.max(q.bottom - 1, t.bottom)); }) || u.near.some(function(q){ return hit(q, full) > 2 + (u.pill ? hit(q, u.pill.r) : 0); }) || u.lines.some(function(g){ return crosses(g, n); })) return null;
      for(var j = 0; j < U.length; j++) if(U[j] !== u){ var o = U[j].t; if(hit(full, { left:o.left - 1.2, right:o.right + 1.2, top:o.top, bottom:o.bottom }) > u.before[j] + 1.5) return null;
        /* numbers in a row keep their spaces, or −1 and 0 would read as −10 */
        if(Math.min(n.bottom, o.bottom) - Math.max(n.top, o.top) > .5 * Math.min(n.bottom - n.top, o.bottom - o.top)){ var o0 = U[j].t0 || U[j].t, was = Math.max(o0.left - t.right, t.left - o0.right), now = Math.max(o.left - n.right, n.left - o.right); if(was > 0 && now < Math.min(was, u.h * f * .42)) return null; } }
      return { full:full, ax:ax, ay:ay, dx:dx, dy:dy, f:f };
    }
    function apply(u, a){
      var M = u.par.getScreenCTM().inverse(), P = svg.createSVGPoint(); P.x = a.ax; P.y = a.ay; var c = P.matrixTransform(M), d = { x:a.dx * M.a + a.dy * M.c, y:a.dx * M.b + a.dy * M.d }, pre = "translate(" + (c.x + d.x).toFixed(2) + " " + (c.y + d.y).toFixed(2) + ") scale(" + a.f.toFixed(3) + ") translate(" + (-c.x).toFixed(2) + " " + (-c.y).toFixed(2) + ")", E = u.els.slice(); if(u.pill) E.push(u.pill.e);
      E.forEach(function(e){ if(e.style.transform) return; var b = e.getAttribute("transform"); if(!pics.has(svg)) pics.set(svg, []); pics.get(svg).push([e, b]); e.setAttribute("transform", pre + (b ? " " + b : "")); });
      u.t = u.r = a.full; u.px *= a.f; u.big *= a.f;
    }
  }

  /* the strong lines of a picture, on the screen */
  function lines(svg){
    var L = [], E = svg.querySelectorAll("line,polyline,polygon,path"), i, n = 0;
    for(i = 0; i < E.length && L.length < 3000; i++){
      var e = E[i], cs = getComputedStyle(e), m = e.getScreenCTM(); if(!m || cs.stroke === "none" || +cs.opacity < .3 || parseFloat(cs.strokeWidth) * scaleOf(m) < 1.15) continue;
      var c = (cs.stroke.match(/[\d.]+/g) || [0, 0, 0]).map(Number); if(c[0] * .3 + c[1] * .59 + c[2] * .11 > 205) continue;
      var P = [], tg = e.tagName.toLowerCase(), A = function(x, y){ P.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); };
      if(tg === "line"){ A(e.x1.baseVal.value, e.y1.baseVal.value); A(e.x2.baseVal.value, e.y2.baseVal.value); }
      else if(tg === "path"){ if(++n > 160) continue; try{ var T = e.getTotalLength(), k = Math.max(2, Math.min(36, Math.round(T * scaleOf(m) / 9))); for(var j = 0; j <= k; j++){ var q = e.getPointAtLength(T * j / k); A(q.x, q.y); } }catch(x){ continue; } }
      else { for(var j2 = 0; j2 < e.points.numberOfItems; j2++){ var p = e.points.getItem(j2); A(p.x, p.y); } if(tg === "polygon" && P.length > 2) P.push(P[0]); }
      for(var z = 1; z < P.length; z++) L.push([P[z - 1][0], P[z - 1][1], P[z][0], P[z][1]]);
    }
    return L;
  }
  function crosses(g, r){ /* does the line g go through the box r? */
    var x = g[0], y = g[1], dx = g[2] - x, dy = g[3] - y, a = 0, b = 1, p = [-dx, dx, -dy, dy], q = [x - r.left, r.right - x, y - r.top, r.bottom - y];
    for(var i = 0; i < 4; i++){ if(Math.abs(p[i]) < 1e-9){ if(q[i] < 0) return false; continue; } var t = q[i] / p[i]; if(p[i] < 0){ if(t > a) a = t; } else if(t < b) b = t; if(a > b) return false; }
    return true;
  }

  /* ---- words in a card ---- */
  function words(root){
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, seen = new Set(), F = [], key = new Map();
    while((t = w.nextNode())){ var e = t.parentElement; if(!e || seen.has(e) || SKIP.test(e.tagName) || !t.data.trim() || e instanceof SVGElement) continue; seen.add(e); if(e.closest("svg,sup,sub,[hidden]") || !e.getClientRects().length) continue;
      var cs = getComputedStyle(e), fs = parseFloat(cs.fontSize); if(fs >= MIN - .1 || cs.visibility === "hidden") continue;
      var sup = /(^|\s)(sup|sub|sp|sb|ix|idx|pow)(\s|$)/.test(e.className) || cs.verticalAlign === "super" || cs.verticalAlign === "sub", to = sup ? 8.5 : MIN; if(fs >= to - .1) continue;
      /* things of one size in one line, one table or one card change together */
      var line = e.closest("table") || e.closest(".wl,.ovRow,.ovLabs,.keys,td,th") || e.parentElement, m = key.get(line); if(!m) key.set(line, m = {}); var k = Math.round(fs * 2) + (sup ? "s" : ""); if(!m[k]) F.push(m[k] = { L:[], line:line, fs:fs, to:to }); m[k].L.push(e); }
    F.forEach(function(f){
      var wide = holder(f.line), o0 = over(wide), l0 = over(f.line), was = [], put = function(e, p, v){ was.push([e, p, e.style[p]]); e.style[p] = v; }, fine = function(){ return over(wide) <= o0 + 1 && over(f.line) <= l0 + 1; };
      var size = function(px){ f.L.forEach(function(e){ e.style.fontSize = px + "px"; }); }; f.L.forEach(function(e){ was.push([e, "fontSize", e.style.fontSize]); }); size(f.to);
      if(!fine()){ f.L.forEach(function(e){ for(var n = e; n; n = n.parentElement){ if(!was.some(function(q){ return q[0] === n && q[1] === "whiteSpace"; })){ if(e.textContent.length > 9 || n !== e) put(n, "whiteSpace", "normal"); if(/flex/.test(getComputedStyle(n).display)) put(n, "flexWrap", "wrap"); } if(n === f.line || n === wide) break; } }); }
      for(var s = f.to; !fine() && s - .5 > f.fs; s -= .5) size(s - .5);
      if(fine()) texts.push(was); else back(was);
    });
  }
  function back(L){ for(var i = L.length - 1; i >= 0; i--) L[i][0].style[L[i][1]] = L[i][2]; }
  function holder(e){ for(var n = e.parentElement; n && n !== document.body; n = n.parentElement){ var c = getComputedStyle(n); if(c.overflowX !== "visible" || /(^|\s)(card|ovCard|panel|workCard|qCard)(\s|$)/.test(n.className)) return n; } return document.documentElement; }
  function over(n){ return Math.max(0, n.scrollWidth - n.clientWidth); }

  function go(){
    if(!mq.matches){ undo(); return; } if(down) return; busy = 1;
    try{ undoWords(); words(document.body); var V = document.querySelectorAll("svg"); for(var i = 0; i < V.length; i++) if(!V[i].parentElement.closest("svg") && V[i].querySelector("text")) picture(V[i]); }catch(e){ try{ undo(); }catch(x){} }
    ob.takeRecords(); busy = 0; runs++;
  }
  function soon(wait){ clearTimeout(tm); tm = setTimeout(function(){ if(down || runs > 12 && Date.now() - lastTouch > 4000) return; go(); }, wait); }
  /* the tool has drawn something: put the labels of that picture back as they were, and wait until it is still. (Words in a card stay: they
     change the card's height, the tool draws again, and putting them back would start a loop.) */
 var ob = new MutationObserver(function(R){
    if(busy) return;
    if(pics.size) for(var i = 0; i < R.length; i++){ var t = R[i].target, v = t.nodeType === 1 && (t instanceof SVGElement) && (t.ownerSVGElement || t); if(v){ while(v.parentElement && v.parentElement.closest("svg")) v = v.parentElement.closest("svg"); if(pics.has(v)) undoPic(v); } }
    ob.takeRecords(); if(mq.matches) soon(140);
  });
  /* a press: everything goes back first, so that the tool measures its own sizes; if nothing moves, the labels are big again before the next picture */
  function press(e){ runs = 0; lastTouch = Date.now(); if(e.type === "pointerdown") down = 1; if(e.type === "pointerup" || e.type === "pointercancel") down = 0; if(!mq.matches && !pics.size && !texts.length) return; if(e.type === "click" || e.type === "keydown" || e.type === "resize" || e.type === "pointerdown" && e.target.closest && e.target.closest("svg")) undo(); if(!down) soon(e.type === "resize" ? 160 : 0); }
  function start(){ ob.observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["class", "hidden", "viewBox", "x", "y", "transform", "font-size", "d", "x1", "cx"] }); if(mq.matches) soon(140); }
  ["pointerdown", "pointerup", "pointercancel", "click", "keydown", "resize"].forEach(function(n){ addEventListener(n, press, true); });
  window.__MMT_LABELS__ = { go:go, undo:undo, runs:function(){ return runs; } };
  if(document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
