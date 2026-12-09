/* ===========================================================================
   "Add to lesson" — plan lessons while browsing (2026-12-01).

   A plain script (defer) on the homepage and Resources by Stage, after
   /portal/shared/mmtAccount.js. Teacher-only: every button is hidden by CSS
   unless <html> has the class "mmt-teacher" (set by mmtAccount.js).

   A page marks a resource with  <button data-plan="<href>" data-title data-kind>.
   Clicking it offers the teacher's lessons in the COMING FORTNIGHT, for every
   class (no stage filter: lower-stage material is often set to older students;
   planning further ahead belongs in the Day Book). Lessons tagged with the
   resource's content statements are suggested first. A class's Ideas list takes
   anything that has no lesson yet.

   Once a lesson is chosen it is the PLANNING TARGET (localStorage
   mmt-plan-target): a chip says which lesson is being built, and every later
   "Add" goes straight there in one click. The Day Book's "Find resources" sets
   the same target.

   Nothing here writes a lesson. Additions go to the teacher's inbox
   (dayBooks/{CODE}/inbox, see day-book/cloud.js), which the Day Book empties,
   so an open Day Book tab never overwrites them or is overwritten.

   THE CALENDAR (weeks, slots) IS COPIED from day-book/index.html (allWeeks,
   slots). Keep the two in step: the Day Book tests compare them.
   =========================================================================== */
(function(){
  'use strict';
  var CLOUD_URL = '/day-book/cloud.js?v=69957b22';      // the same ?v= as day-book/index.html
  var TARGET = 'mmt-plan-target', LS_DB = 'mmt.dayBook.v1.t.';
  var DAYS = 14;
  var cloudP = null, DATA = null, POP = null, TOASTT = null;
  /* data-quiet on the script tag (the Teacher Platform): no planning chip, the API only */
  var QUIET = !!(document.currentScript && document.currentScript.hasAttribute('data-quiet'));

  /* ---------- small helpers ---------- */
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
  var pad = function(n){ return String(n).padStart(2, '0'); };
  var ds = function(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var pd = function(s){ var a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  var addD = function(s, n){ var d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
  var dowOf = function(s){ return pd(s).getDay(); };
  var mondayOf = function(s){ var w = dowOf(s); return addD(s, w === 0 ? -6 : 1 - w); };
  var WDS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MONS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var fmt = function(s){ var d = pd(s); return WDS[d.getDay()] + ' ' + d.getDate() + ' ' + MONS[d.getMonth()]; };
  var today = function(){ return ds(new Date()); };
  var norm = function(u){ try { u = new URL(u, location.origin).pathname; } catch(e){ u = String(u || '').split(/[?#]/)[0]; } try { u = decodeURIComponent(u); } catch(e){} return u.replace(/\/index\.html$/i, '/').toLowerCase(); };
  function teacher(){ return window.MMTAccount ? window.MMTAccount.teacher() : null; }
  function read(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function cloud(){
    if (!cloudP) cloudP = (window.MMTAccount ? window.MMTAccount.client() : Promise.resolve()).then(function(){ return import(CLOUD_URL); }).catch(function(e){ cloudP = null; throw e; });
    return cloudP;
  }
  var KIND_OF_TYPE = { interactive:'Teacher tool', worksheet:'Worksheet creator', quiz:'Student quiz', lesson:'Lesson plan', game:'Game', flip:'Flip cards' };

  /* ---------- the calendar (copied from the Day Book: allWeeks + slots) ---------- */
  function slotsOf(S){
    var by = {}, terms = (S.terms || []).map(function(t, i){ return Object.assign({ i: i }, t); }).filter(function(t){ return t.start && t.end && t.start <= t.end; });
    var inTerm = function(d, ti){ var t = S.terms[ti]; return t && d >= t.start && d <= t.end; };
    (S.classes || []).forEach(function(c){ by[c.id] = []; });
    var tt = S.tt || {}, off = S.offDays || {}, can = S.cancelled || {}, days = S.days || {};
    var dayP = function(dow){ var o = days[dow]; return (o && Array.isArray(o.periods)) ? o.periods : (S.periods || []); };   // a weekday with its own times
    var periods = (S.periods || []).length; Object.keys(days).forEach(function(k){ var o = days[k]; if (o && Array.isArray(o.periods)) periods = Math.max(periods, o.periods.length); }); periods = Math.min(periods, 10);
    terms.forEach(function(t){
      var m0 = mondayOf(t.start);
      for (var n = 1; n < 60; n++){
        var mon = addD(m0, 7 * (n - 1)); if (mon > t.end) break;
        var ab = (n % 2 === 1) ? t.w1 : (t.w1 === 'A' ? 'B' : 'A');
        for (var k = 0; k < 5; k++){
          var d = addD(mon, k);
          if (!inTerm(d, t.i) || off[d]) continue;
          for (var p = 0; p < periods; p++){
            var P = dayP(k + 1)[p]; if (!P || !P.start || !P.end) continue;
            var cid = tt[ab + (k + 1) + '|' + p];
            if (!cid || !by[cid]) continue;
            var key = d + '|' + p;
            by[cid].push({ key: key, cid: cid, date: d, p: p, ti: t.i, week: n, ab: ab, cancelled: can[key] || null });
          }
        }
      }
    });
    Object.keys(by).forEach(function(cid){ var ti = -1, n = 0; by[cid].forEach(function(s){ if (s.ti !== ti){ ti = s.ti; n = 0; } if (!s.cancelled) s.n = ++n; }); });
    return by;
  }
  window.__MMTPlanSlots = slotsOf;     // the Day Book tests compare this with its own

  /* ---------- the day book: this computer's copy first, the account's after ---------- */
  function fromJSON(settings, lessonJson){
    var S = {}; try { S = JSON.parse(settings || '{}') || {}; } catch(e){}
    S.lessons = {}; Object.keys(lessonJson || {}).forEach(function(k){ try { S.lessons[k] = JSON.parse(lessonJson[k]); } catch(e){} });
    return S;
  }
  function loadData(cb){
    var t = teacher(); if (!t) return;
    var local = read(LS_DB + t.code);
    if (local && local.classes){ DATA = { code: t.code, S: local, src: 'local' }; cb(); }
    else if (!DATA || DATA.code !== t.code){ DATA = { code: t.code, S: null, src: 'loading' }; cb(); }
    var from = today(), to = addD(from, DAYS - 1);
    cloud().then(function(m){ return m.pullWindow(t.code, from, to); }).then(function(r){
      if (!teacher() || teacher().code !== t.code) return;
      if (!r.ok){ if (!DATA.S){ DATA.src = 'error'; DATA.err = r.error; } cb(); return; }
      if (!r.exists){ if (!DATA.S){ DATA.S = {}; DATA.src = 'none'; } cb(); return; }
      var S = fromJSON(r.settings, r.lessons);
      if (DATA.S && DATA.S.lessons){ Object.keys(DATA.S.lessons).forEach(function(k){ if (k < from && !S.lessons[k]) S.lessons[k] = DATA.S.lessons[k]; }); }
      DATA = { code: t.code, S: S, src: 'cloud' }; cb();
    }).catch(function(){ if (!DATA.S){ DATA.src = 'error'; DATA.err = 'Could not reach your account.'; } cb(); });
  }
  function clsOf(S, id){ return (S.classes || []).find(function(c){ return c.id === id; }) || null; }
  function upcoming(S){
    var from = today(), to = addD(from, DAYS - 1), by = slotsOf(S), out = [];
    Object.keys(by).forEach(function(cid){ by[cid].forEach(function(s){ if (!s.cancelled && s.date >= from && s.date <= to) out.push(s); }); });
    out.sort(function(a, b){ return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
    return out;
  }

  /* ---------- what the resource is ---------- */
  function info(btn){
    var href = btn.getAttribute('data-plan'), abs = href;
    try { var uu = new URL(href, location.href); if (uu.origin === location.origin) abs = decodeURI(uu.pathname); } catch(e){}
    var r = { url: abs, title: btn.getAttribute('data-title') || '', kind: btn.getAttribute('data-kind') || 'link', ideas: [], codes: [], also: [] };
    var key = norm(href);
    var L = window.MMT_TOOL_LINKS, F = window.MMT_TOOL_FAMILIES;
    if (L){
      var rowOf = {};
      Object.keys(L).forEach(function(code){ (L[code] || []).forEach(function(x){
        if (!x || !x.url) return; var k = norm(x.url); if (!rowOf[k]) rowOf[k] = x;
        if (k === key){ if (r.codes.indexOf(code) < 0) r.codes.push(code); (x.ideas || []).forEach(function(id){ r.ideas.push(code + '/' + id); }); if (x.kind) r.kind = x.kind; }
      }); });
      if (F){
        var fam = null;
        Object.keys(F).forEach(function(tool){ var ms = [tool].concat(F[tool] || []); if (!fam && ms.some(function(u){ return norm(u) === key; })) fam = ms; });
        (fam || []).forEach(function(u){ if (norm(u) === key) return; var x = rowOf[norm(u)]; if (x) r.also.push({ url: x.url, title: x.title, kind: x.kind || 'link' }); });
      }
    } else {
      var card = Array.prototype.slice.call(document.querySelectorAll('a.resource-card[href]')).find(function(a){ return norm(a.getAttribute('href')) === key; });
      if (card){
        r.ideas = String(card.getAttribute('data-ideas') || '').split(/\s+/).filter(Boolean);
        r.codes = String(card.getAttribute('data-codes') || '').split(/\s+/).filter(Boolean);
        var fid = card.getAttribute('data-fam');
        if (fid) Array.prototype.forEach.call(document.querySelectorAll('a.resource-card[data-fam="' + fid.replace(/"/g, '') + '"]'), function(a){
          if (a === card) return; var h = a.querySelector('h4');
          r.also.push({ url: a.getAttribute('href'), title: h ? h.textContent.trim() : a.getAttribute('href'), kind: KIND_OF_TYPE[a.getAttribute('data-type')] || 'link' });
        });
      }
    }
    if (KIND_OF_TYPE[r.kind]) r.kind = KIND_OF_TYPE[r.kind];
    return r;
  }
  function matchOf(L, r){
    var st = (L && L.stmts) || []; if (!st.length) return 0;
    if (st.some(function(k){ return r.ideas.indexOf(k) >= 0; })) return 2;
    if (st.some(function(k){ return r.codes.indexOf(String(k).split('/')[0]) >= 0; })) return 1;
    return 0;
  }
  var hasUrl = function(list, url){ var k = norm(url); return (list || []).some(function(x){ return norm(x.url) === k; }); };

  /* ---------- planning target ---------- */
  function target(){
    var t = teacher(), g = read(TARGET);
    if (!t || !g || g.code !== t.code || !g.key || g.date < today()) return null;
    return g;
  }
  function setTarget(g){ try { if (g) localStorage.setItem(TARGET, JSON.stringify(g)); else localStorage.removeItem(TARGET); } catch(e){} paintTarget(); }
  function slotLabel(S, s){ var c = clsOf(S, s.cid); return (c ? c.name : 'Class') + ' · ' + fmt(s.date) + ' · P' + (s.p + 1); }
  function paintTarget(){
    if (QUIET) return;
    var g = target(), chip = document.getElementById('planChip');
    document.documentElement.classList.toggle('mmt-plan', !!g);
    document.documentElement.style.setProperty('--mmt-plan-q', g ? JSON.stringify('+ ' + g.cls) : '""');
    if (!g){ if (chip) chip.remove(); return; }
    if (!chip){ chip = document.createElement('div'); chip.id = 'planChip'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
    chip.innerHTML = '<span class="pc-ic" aria-hidden="true">' + ICON.book + '</span><span class="pc-t"><small>Planning</small><b>' + esc(g.label) + '</b>' + (g.title ? '<em>' + esc(g.title) + '</em>' : '') + '</span>' +
      (g.count ? '<span class="pc-n">' + g.count + ' added</span>' : '') +
      '<a class="pc-open" href="/day-book/?lesson=' + encodeURIComponent(g.key) + '" target="_blank" rel="noopener">Open lesson</a>' +
      '<button type="button" class="pc-x" data-plan-act="stop" aria-label="Stop planning this lesson" title="Stop planning this lesson">&times;</button>';
  }

  /* ---------- sending ---------- */
  function send(op, key, cid, items, label, tgt){
    var t = teacher(); if (!t) return Promise.resolve({ ok: false });
    var it = { op: op, key: key || '', cid: cid, items: items, at: Date.now(), from: location.pathname };
    return cloud().then(function(m){ return m.inboxAdd(t.code, it); }).then(function(r){
      if (r.ok){ try { new BroadcastChannel('mmt-day-book').postMessage({ type: 'inbox' }); } catch(e){} }
      return r;
    }).catch(function(){ return { ok: false, error: 'Could not reach your account.' }; });
  }
  function add(r, extra, s, S){
    var c = clsOf(S, s.cid), items = [{ url: r.url, title: r.title, kind: r.kind }].concat(extra || []);
    var L = (S.lessons || {})[s.key];
    var fresh = items.filter(function(x){ return !hasUrl(L && L.res, x.url); });
    if (!fresh.length){ toast('Already in ' + slotLabel(S, s)); return; }
    var g = target(), label = slotLabel(S, s);
    var count = (g && g.key === s.key ? g.count || 0 : 0) + fresh.length;
    setTarget({ code: DATA.code, key: s.key, cid: s.cid, cls: c ? c.name : 'Class', date: s.date, label: label, title: (L && L.title) || '', count: count });
    toast('Adding to ' + label + '…');
    send('add', s.key, s.cid, fresh).then(function(res){
      if (!res.ok){ toast(res.error || 'Could not add it. Try again.'); return; }
      if (L){ L.res = (L.res || []).concat(fresh); } else if (S.lessons){ S.lessons[s.key] = { title: '', res: fresh.slice(), stmts: [] }; }
      toast('Added to ' + label, { undo: function(){ undo(res.id, s.key, s.cid, fresh, label); }, other: r });
    });
  }
  function save(r, extra, cid, S){
    var c = clsOf(S, cid), items = [{ url: r.url, title: r.title, kind: r.kind }].concat(extra || []);
    toast('Saving to ' + (c ? c.name : 'class') + ' ideas…');
    send('add', '', cid, items).then(function(res){
      if (!res.ok){ toast(res.error || 'Could not save it. Try again.'); return; }
      toast('Saved to ' + (c ? c.name : 'class') + ' ideas', { undo: function(){ undo(res.id, '', cid, items, (c ? c.name : 'class') + ' ideas'); } });
    });
  }
  function undo(id, key, cid, items, label){
    var t = teacher(); if (!t) return;
    cloud().then(function(m){ return m.inboxDrop(t.code, id).then(function(){ return send('remove', key, cid, items); }); }).then(function(){
      var g = target(); if (g && g.key === key){ g.count = Math.max(0, (g.count || 0) - items.length); setTarget(g); }
      if (DATA && DATA.S && DATA.S.lessons && DATA.S.lessons[key]){ var L = DATA.S.lessons[key]; L.res = (L.res || []).filter(function(x){ return !hasUrl(items, x.url); }); }
      toast('Removed from ' + label);
    });
  }

  /* ---------- the picker ---------- */
  var ICON = {
    book: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm0 2a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h1V4H7Zm3 0v16h7a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-7Zm2 3h4v1.8h-4V7Zm0 3.6h4v1.8h-4v-1.8Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>'
  };
  function hostAnchor(btn){
    var m = btn.closest('.fam-menu'); if (!m) return btn;
    var opener = document.querySelector('.fam-btn[aria-expanded="true"]') || btn;
    if (typeof window.MMTCloseFamMenu === 'function') window.MMTCloseFamMenu(); else m.hidden = true;
    return opener;
  }
  function open(btn){
    close();
    var r = info(btn);
    POP = { btn: btn, r: r, cid: null, also: {} };
    r.also.forEach(function(x, i){ POP.also[i] = false; });
    var el = document.createElement('div'); el.id = 'planPop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Add to a lesson');
    document.body.appendChild(el); POP.el = el;
    render(); place();
    loadData(function(){ if (POP && POP.el === el){ render(); place(); } });
  }
  function close(){ if (POP && POP.el) POP.el.remove(); POP = null; }
  function place(){
    if (!POP) return; var el = POP.el;
    if (innerWidth < 640){ el.className = 'sheet'; el.style.left = el.style.top = ''; return; }
    el.className = '';
    var b = POP.btn.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var x = Math.min(innerWidth - w - 12, Math.max(12, b.right - w)), y = b.bottom + 8;
    if (y + h > innerHeight - 12) y = Math.max(12, b.top - h - 8);
    el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  function lessonRow(S, s, m){
    var L = (S.lessons || {})[s.key] || null, c = clsOf(S, s.cid), have = hasUrl(L && L.res, POP.r.url);
    var g = target(), cur = g && g.key === s.key;
    return '<button type="button" class="pp-l' + (have ? ' have' : '') + (cur ? ' cur' : '') + '" data-plan-act="lesson" data-key="' + esc(s.key) + '" style="--cc:' + esc(colourOf(c)) + '">' +
      '<span class="pp-when"><b>' + esc(fmt(s.date)) + '</b><small>P' + (s.p + 1) + (s.n ? ' · L' + s.n : '') + '</small></span>' +
      '<span class="pp-what"><b>' + (POP.cid ? '' : '<i>' + esc(c ? c.name : '') + '</i> ') + esc((L && L.title) || 'Not planned yet') + '</b>' +
        (have ? '<small>Already in this lesson</small>' : m === 2 ? '<small class="m">Teaches the same content</small>' : m === 1 ? '<small class="m">Same outcome</small>' : (L && (L.res || []).length) ? '<small>' + L.res.length + ' resource' + (L.res.length === 1 ? '' : 's') + '</small>' : '') + '</span>' +
      (cur ? '<span class="pp-tag">Planning</span>' : '') + '</button>';
  }
  var PAL = ['#2563eb','#0d9488','#7c3aed','#ea580c','#db2777','#16a34a','#ca8a04','#0891b2','#dc2626','#4f46e5'];
  function colourOf(c){ return PAL[(c && c.col) || 0] || PAL[0]; }
  function render(){
    if (!POP) return;
    var r = POP.r, h = '<div class="pp-h"><div><small>Add to a lesson</small><b>' + esc(r.title || 'This resource') + '</b></div><button type="button" class="pp-x" data-plan-act="close" aria-label="Close">&times;</button></div>';
    var S = DATA && DATA.S;
    if (!DATA || DATA.src === 'loading') h += '<div class="pp-msg">Opening your Day Book…</div>';
    else if (DATA.src === 'error' && !S) h += '<div class="pp-msg">' + esc(DATA.err || 'Could not open your Day Book.') + '</div>';
    else if (!S || !(S.classes || []).length || !Object.keys(S.tt || {}).length){
      h += '<div class="pp-msg">Set up your Day Book first. Your classes and timetable tell Add to lesson when your lessons are.<br><a href="/day-book/" target="_blank" rel="noopener">Open the Day Book</a></div>';
    } else {
      var up = upcoming(S);
      var classes = (S.classes || []).filter(function(c){ return up.some(function(s){ return s.cid === c.id; }); });
      classes.sort(function(a, b){ var x = up.find(function(s){ return s.cid === a.id; }).key, y = up.find(function(s){ return s.cid === b.id; }).key; return x < y ? -1 : 1; });
      if (!up.length){
        h += '<div class="pp-msg">No lessons in the next fortnight. Save it to a class\'s ideas, or plan further ahead in the Day Book.</div><div class="pp-ideas">' +
          (S.classes || []).map(function(c){ return '<button type="button" class="pp-idea" data-plan-act="idea" data-cid="' + esc(c.id) + '">' + ICON.bulb + 'Save to ' + esc(c.name) + ' ideas</button>'; }).join('') + '</div>';
      } else {
        var sugg = up.map(function(s){ return { s: s, m: matchOf((S.lessons || {})[s.key], r) }; }).filter(function(x){ return x.m; })
          .sort(function(a, b){ return (b.m - a.m) || (a.s.key < b.s.key ? -1 : 1); }).slice(0, 3);
        if (r.also.length) h += '<div class="pp-also"><span>Also add</span>' + r.also.map(function(x, i){ return '<label><input type="checkbox" data-plan-also="' + i + '"' + (POP.also[i] ? ' checked' : '') + '>' + esc(shortKind(x)) + '</label>'; }).join('') + '</div>';
        if (!POP.cid) POP.cid = (target() && classes.some(function(c){ return c.id === target().cid; })) ? target().cid : null;
        if (sugg.length && !POP.cid){
          h += '<div class="pp-sec">' + ICON.star + 'Suggested</div><div class="pp-list">' + sugg.map(function(x){ return lessonRow(S, x.s, x.m); }).join('') + '</div>';
        }
        h += '<div class="pp-sec">Your classes · next two weeks</div><div class="pp-cls" role="tablist">' + classes.map(function(c){
          return '<button type="button" role="tab" data-plan-act="cls" data-cid="' + esc(c.id) + '" aria-selected="' + (POP.cid === c.id) + '" style="--cc:' + esc(colourOf(c)) + '"><i></i>' + esc(c.name) + '</button>';
        }).join('') + '</div>';
        if (POP.cid){
          var mine = up.filter(function(s){ return s.cid === POP.cid; }), c = clsOf(S, POP.cid);
          h += '<div class="pp-list">' + mine.map(function(s){ return lessonRow(S, s, matchOf((S.lessons || {})[s.key], r)); }).join('') + '</div>' +
            '<button type="button" class="pp-idea" data-plan-act="idea" data-cid="' + esc(POP.cid) + '">' + ICON.bulb + 'Save to ' + esc(c ? c.name : '') + ' ideas <small>for a lesson later on</small></button>';
        } else if (!sugg.length) h += '<p class="pp-hint">Choose a class to see its lessons.</p>';
      }
      if (DATA.src === 'local') h += '<p class="pp-sync">Checking your account for changes…</p>';
    }
    h += '<div class="pp-f"><a href="/day-book/" target="_blank" rel="noopener">Plan further ahead in the Day Book</a></div>';
    POP.el.innerHTML = h;
  }
  function shortKind(x){
    var k = String(x.kind || '');
    var w = /quiz/i.test(k) ? 'Quiz' : /worksheet/i.test(k) ? 'Worksheet' : /lesson/i.test(k) ? 'Lesson plan' : /tool/i.test(k) ? 'Interactive' : '';
    return w ? w + ': ' + x.title : x.title;
  }
  function chosenAlso(){ return POP.r.also.filter(function(x, i){ return POP.also[i]; }); }

  /* =====================================================================
     SET AS TASK (2026-12-01): any student quiz marked <button data-task="href"
     data-title [data-whole]> sets a Teacher Platform online task right here,
     through the platform's own createDashboardTask (cloud.setTask), for one of
     the teacher's platform classes. A whole-topic quiz needs a level, so it hands
     over to the Teacher Platform's Set an Online Task (?settask=).
     ===================================================================== */
  var CLASS_KEY = 'mmt-ot-class';      // the Teacher Platform remembers the last class here too
  var PLAT = null;                     // {code, classes, tasks, at}
  function isWhole(btn, url){
    if (btn.hasAttribute('data-whole')) return true;
    var W = window.MMT_WHOLE_TOPIC_QUIZZES; if (!W) return false;
    var k = norm(url); return Object.keys(W).some(function(u){ return norm(u) === k; });
  }
  function dueFor(kind){
    var t = today();
    if (kind === 'fri'){ var d = t; while (dowOf(d) !== 5) d = addD(d, 1); return d; }
    if (kind === '7') return addD(t, 7);
    if (kind === 'tomorrow'){ var n = addD(t, 1); while (dowOf(n) === 0 || dowOf(n) === 6) n = addD(n, 1); return n; }
    return '';
  }
  function loadPlat(cb){
    var t = teacher(); if (!t) return;
    if (PLAT && PLAT.code === t.code && Date.now() - PLAT.at < 120000){ cb(); return; }
    cloud().then(function(m){ return Promise.all([m.platformClasses(t.code), m.dashTasks(t.code)]); }).then(function(r){
      if (!teacher() || teacher().code !== t.code) return;
      PLAT = r[0].ok ? { code: t.code, classes: r[0].classes, tasks: r[1].ok ? r[1].tasks : [], at: Date.now() } : { code: t.code, err: r[0].error, at: 0 };
      cb();
    }).catch(function(){ PLAT = { code: t.code, err: 'Could not reach your account.', at: 0 }; cb(); });
  }
  function openTask(btn, anchor){
    close();
    var href = btn.getAttribute('data-task'), abs = href;
    try { var u = new URL(href, location.href); if (u.origin === location.origin) abs = decodeURI(u.pathname); } catch(e){}
    var el = document.createElement('div'); el.id = 'planPop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Set as an online task');
    document.body.appendChild(el);
    var keep = read(CLASS_KEY);
    POP = { btn: anchor || btn, el: el, mode: 'task', url: abs, title: btn.getAttribute('data-title') || '', whole: isWhole(btn, abs), cls: typeof keep === 'string' ? keep : (localStorage.getItem(CLASS_KEY) || ''), due: dueFor('7'), dueK: '7', quiz: null, busy: false, err: '' };
    renderTask(); place();
    if (POP.whole) return;
    cloud().then(function(m){ if (POP && POP.el === el){ POP.quiz = m.quizFor(abs) || false; renderTask(); place(); } });
    loadPlat(function(){ if (POP && POP.el === el){ renderTask(); place(); } });
    loadData(function(){ if (POP && POP.el === el){ renderTask(); place(); } });
  }
  function taskSetFor(cls){
    if (!PLAT || !PLAT.tasks || !POP.quiz) return null;
    var from = Date.now() - 30 * 864e5;
    return PLAT.tasks.filter(function(x){ return x.toolId === POP.quiz.toolId && x.className === cls && (+x.assignedAt || 0) >= from; })
      .sort(function(a, b){ return (+b.assignedAt || 0) - (+a.assignedAt || 0); })[0] || null;
  }
  function dueLabel(ms){ if (!ms) return 'no due date'; var d = new Date(+ms); return 'due ' + fmt(ds(d)); }
  function renderTask(){
    if (!POP || POP.mode !== 'task') return;
    var h = '<div class="pp-h"><div><small>Set as an online task</small><b>' + esc(POP.title || 'This quiz') + '</b></div><button type="button" class="pp-x" data-plan-act="close" aria-label="Close">&times;</button></div>';
    var link = '/portal/teacher/?settask=' + encodeURIComponent(POP.url) + '&title=' + encodeURIComponent(POP.title);
    if (POP.whole){
      h += '<div class="pp-msg">A whole-topic quiz is set at a level (and, if you like, with chosen question types). The Teacher Platform opens with it ready to set.</div>' +
        '<div class="tp-r"><a class="tp-b pri" href="' + esc(link) + '" target="_blank" rel="noopener" data-plan-act="handoff">Choose its level ↗</a></div>';
    } else if (POP.quiz === false){
      h += '<div class="pp-msg">This one can\'t be set as an online task. Only student quizzes that save results can.</div>';
    } else if (!PLAT || POP.quiz === null){
      h += '<div class="pp-msg">Loading your classes…</div>';
    } else if (PLAT.err){
      h += '<div class="pp-msg">' + esc(PLAT.err) + '</div>';
    } else if (!PLAT.classes.length){
      h += '<div class="pp-msg">You have no classes on the Teacher Platform yet. Add your class there first.</div><div class="tp-r"><a class="tp-b pri" href="/portal/teacher/" target="_blank" rel="noopener">Open the Teacher Platform</a></div>';
    } else {
      if (POP.cls && !PLAT.classes.some(function(c){ return c.name === POP.cls; })) POP.cls = '';
      if (!POP.cls && PLAT.classes.length === 1) POP.cls = PLAT.classes[0].name;
      h += '<div class="pp-sec">Class</div><div class="pp-cls" role="radiogroup" aria-label="Class">' + PLAT.classes.map(function(c){
        var set = taskSetFor(c.name);
        return '<button type="button" role="radio" data-plan-act="tcls" data-cls="' + esc(c.name) + '" aria-checked="' + (POP.cls === c.name) + '" aria-selected="' + (POP.cls === c.name) + '" style="--cc:#2563eb"' + (set ? ' title="Already set ' + esc(dueLabel(set.dueAt)) + '"' : '') + '><i></i>' + esc(c.name) + (set ? ' <em class="tp-set">✓ set</em>' : '') + '</button>';
      }).join('') + '</div>';
      var already = POP.cls && taskSetFor(POP.cls);
      if (already) h += '<p class="tp-warn">' + esc(POP.cls) + ' already has this quiz (' + esc(dueLabel(already.dueAt)) + '). Setting it again adds a second task.</p>';
      h += '<div class="pp-sec">Due</div><div class="tp-due"><input type="date" id="tpDue" value="' + esc(POP.due) + '" aria-label="Due date">' +
        '<div class="tkc">' + [['tomorrow', 'Next school day'], ['fri', 'This Friday'], ['7', 'In a week'], ['', 'No due date']].map(function(k){
          return '<button type="button" data-plan-act="tdue" data-k="' + k[0] + '" aria-pressed="' + (POP.dueK === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></div>' +
        dbPickHTML() +
        '<p class="tp-note">Students see it on their dashboard the next time they open it. You can change or remove it in the Teacher Platform.</p>' +
        (POP.err ? '<p class="tp-err" role="alert">' + esc(POP.err) + '</p>' : '') +
        '<div class="tp-r"><a class="tp-more" href="' + esc(link) + '" target="_blank" rel="noopener" data-plan-act="handoff">More options ↗</a><span></span><button type="button" class="tp-b" data-plan-act="close">Cancel</button>' +
        '<button type="button" class="tp-b pri" data-plan-act="tset"' + (POP.busy ? ' disabled' : '') + '>' + (POP.busy ? 'Setting…' : 'Set task') + '</button></div>';
    }
    POP.el.innerHTML = h;
  }
  /* Also add to a Day Book lesson (same choice and remembered switch as the Teacher Platform's) */
  var DB_ON = 'mmt-ot-daybook';
  function dbOn(){ try { return localStorage.getItem(DB_ON) !== 'off'; } catch(e){ return true; } }
  function dbList(){
    var S = DATA && DATA.S; if (!S || !(S.classes || []).length || !Object.keys(S.tt || {}).length || !POP.cls) return null;
    return lessonsFor(S, POP.cls);
  }
  function dbPickHTML(){
    if (!DATA || DATA.src === 'loading') return '';
    var r = dbList(); if (!r || !r.lessons.length) return '';
    if (POP.dbFor !== POP.cls){ POP.dbFor = POP.cls; POP.dbKey = r.linked ? r.lessons[0].key : ''; }
    if (POP.dbKey && !r.lessons.some(function(l){ return l.key === POP.dbKey; })) POP.dbKey = '';
    var on = dbOn();
    return '<div class="tp-db"><label><input type="checkbox" id="tpDbOn"' + (on ? ' checked' : '') + '><span><b>Also add to a lesson</b><small>In your Day Book</small></span></label>' +
      '<select id="tpDbLesson"' + (on ? '' : ' disabled') + ' aria-label="Day Book lesson">' + (POP.dbKey ? '' : '<option value="">Choose a lesson…</option>') +
      r.lessons.map(function(l){ return '<option value="' + esc(l.key) + '"' + (l.key === POP.dbKey ? ' selected' : '') + '>' + esc((r.linked ? '' : l.cls + ' · ') + (l.today ? 'Today · P' + (l.p + 1) : l.when) + (l.title ? ' — ' + l.title : '')) + '</option>'; }).join('') + '</select></div>';
  }
  function taskSet(){
    if (!POP || POP.busy) return;
    if (!POP.cls){ POP.err = 'Choose a class first.'; renderTask(); return; }
    var t = teacher(); if (!t) return;
    var d = document.getElementById('tpDue'); POP.due = d ? d.value : POP.due;
    POP.busy = true; POP.err = ''; renderTask();
    var el = POP.el, cls = POP.cls, quiz = POP.quiz, due = POP.due, title = POP.title;
    var dbl = dbOn() && POP.dbKey && dbList(), lesson = dbl && dbl.lessons.find(function(l){ return l.key === POP.dbKey; });
    cloud().then(function(m){ return m.setTask(cls, quiz, due ? new Date(due + 'T23:59:59').getTime() : null); }).then(function(r){
      if (!r.ok){ if (POP && POP.el === el){ POP.busy = false; POP.err = r.error || 'Could not set the task.'; renderTask(); } return; }
      try { localStorage.setItem(CLASS_KEY, cls); } catch(e){}
      if (PLAT && PLAT.tasks) (r.created || []).forEach(function(x){ PLAT.tasks.push(Object.assign({ id: x.assignmentId }, x, { className: String(x.className || cls).toUpperCase() })); });
      if (POP && POP.el === el) close();
      var msg = 'Set for ' + cls + ' · ' + (due ? 'due ' + fmt(due) : 'no due date') + '. Students see it on their dashboard.';
      var made = (r.created || [])[0];
      if (!lesson || !made){ toast(msg, { results: true }); return; }
      send('add', lesson.key, lesson.cid, [{ url: quiz.launchUrl, title: title || quiz.title, kind: 'Student quiz', task: made.assignmentId || '' }]).then(function(a){
        toast(a.ok ? 'Set for ' + cls + ' and added to ' + (lesson.today ? 'today\'s' : lesson.when.split(' · ')[0]) + ' lesson in your Day Book.' : msg + ' (Not added to your Day Book.)', { results: true });
      });
    }).catch(function(){ if (POP && POP.el === el){ POP.busy = false; POP.err = 'Could not reach your account.'; renderTask(); } });
  }

  /* ---------- toast ---------- */
  function toast(msg, o){
    o = o || {};
    var el = document.getElementById('planToast');
    if (!el){ el = document.createElement('div'); el.id = 'planToast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (o.undo ? '<button type="button" data-plan-act="undo">Undo</button>' : '') + (o.other ? '<button type="button" data-plan-act="other">Another lesson</button>' : '') + (o.results ? '<a href="/portal/teacher/" target="_blank" rel="noopener">Results ↗</a>' : '');
    el.className = 'show';
    TOAST = o;
    clearTimeout(TOASTT); TOASTT = setTimeout(function(){ el.className = ''; }, o.undo ? 7000 : 2600);
  }
  var TOAST = {};

  /* ---------- clicks ---------- */
  document.addEventListener('click', function(e){
    var t = e.target;
    var tb = t.closest && t.closest('[data-task]');
    if (tb){
      e.preventDefault(); e.stopPropagation();
      if (!teacher()){ if (window.MMTAccount) window.MMTAccount.signIn(); return; }
      var anc = hostAnchor(tb);
      if (POP && POP.mode === 'task' && POP.url && POP.btn === anc){ close(); return; }
      openTask(tb, anc); return;
    }
    var pb = t.closest && t.closest('[data-plan]');
    if (pb){
      e.preventDefault(); e.stopPropagation();
      if (!teacher()){ if (window.MMTAccount) window.MMTAccount.signIn(); return; }
      var g = target();
      if (g && !e.altKey){            // planning mode: one click, straight into the lesson being built
        var r = info(pb), done = false; close();
        loadData(function(){ if (done || !DATA.S || DATA.src === 'loading') return; done = true;
          var s = (slotsOf(DATA.S)[g.cid] || []).find(function(x){ return x.key === g.key; });
          if (!s || s.cancelled){ setTarget(null); toast('That lesson is no longer on your timetable'); return; }
          add(r, [], s, DATA.S); });
        return;
      }
      var anc2 = hostAnchor(pb);
      open(pb); if (POP && anc2 !== pb){ POP.btn = anc2; place(); } return;
    }
    var a = t.closest && t.closest('[data-plan-act]');
    if (!a){ if (POP && !POP.el.contains(t)) close(); return; }
    var act = a.getAttribute('data-plan-act');
    if (act === 'close') close();
    else if (act === 'handoff'){ setTimeout(close, 0); return; }
    else if (act === 'tcls'){ var d0 = document.getElementById('tpDue'); if (d0) POP.due = d0.value; POP.cls = a.getAttribute('data-cls'); POP.err = ''; renderTask(); }
    else if (act === 'tdue'){ POP.dueK = a.getAttribute('data-k'); POP.due = dueFor(POP.dueK); renderTask(); }
    else if (act === 'tset') taskSet();
    else if (act === 'stop') setTarget(null);
    else if (act === 'cls'){ POP.cid = POP.cid === a.getAttribute('data-cid') ? null : a.getAttribute('data-cid'); render(); place(); }
    else if (act === 'lesson'){
      var S = DATA.S, key = a.getAttribute('data-key'), s = upcoming(S).find(function(x){ return x.key === key; });
      if (s){ var r2 = POP.r, ex = chosenAlso(); close(); add(r2, ex, s, S); }
    }
    else if (act === 'idea'){ var r3 = POP.r, ex2 = chosenAlso(), cid = a.getAttribute('data-cid'), S2 = DATA.S; close(); save(r3, ex2, cid, S2); }
    else if (act === 'undo'){ var u = TOAST.undo; TOAST = {}; document.getElementById('planToast').className = ''; if (u) u(); }
    else if (act === 'other'){
      var o = TOAST.other, ub = TOAST.undo; TOAST = {}; document.getElementById('planToast').className = '';
      if (ub) ub();
      var b = Array.prototype.slice.call(document.querySelectorAll('[data-plan]')).find(function(x){ return norm(x.getAttribute('data-plan')) === norm(o.url); });
      if (b){ setTarget(null); open(b); }
    }
  }, true);
  document.addEventListener('change', function(e){
    if (!POP || !e.target) return;
    if (e.target.id === 'tpDbOn'){ try { localStorage.setItem(DB_ON, e.target.checked ? 'on' : 'off'); } catch(x){} var d1 = document.getElementById('tpDue'); if (d1) POP.due = d1.value; renderTask(); }
    else if (e.target.id === 'tpDbLesson') POP.dbKey = e.target.value;
  });
  document.addEventListener('input', function(e){ if (e.target && e.target.id === 'tpDue' && POP){ POP.due = e.target.value; POP.dueK = '?'; Array.prototype.forEach.call(document.querySelectorAll('.tkc button'), function(b){ b.setAttribute('aria-pressed', 'false'); }); } });
  document.addEventListener('change', function(e){ var i = e.target.getAttribute && e.target.getAttribute('data-plan-also'); if (i != null && POP){ POP.also[+i] = e.target.checked; } });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && POP){ close(); } });
  window.addEventListener('resize', function(){ if (POP) place(); });
  window.addEventListener('scroll', function(){ if (POP && POP.el.className !== 'sheet') place(); }, { passive: true });
  window.addEventListener('storage', function(e){ if (e.key === TARGET) paintTarget(); });
  window.addEventListener('mmt:teacher', function(){ DATA = null; close(); paintTarget(); });

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    'html:not(.mmt-teacher) [data-plan],html:not(.mmt-teacher) [data-task]{display:none !important}' +
    '.pp-cls button[role=radio]{padding-right:12px}.pp-cls .tp-set{font-style:normal;font-size:.7rem;font-weight:900;color:#15803d;margin-left:2px}' +
    '.tp-warn{margin:2px 2px 8px;font-size:.78rem;font-weight:750;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:7px 9px;line-height:1.4}' +
    '.tp-due{display:grid;gap:7px}.tp-due input{font:inherit;font-size:.9rem;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:10px;width:100%}' +
    '.tkc{display:flex;flex-wrap:wrap;gap:5px}.tkc button{font:inherit;font-size:.76rem;font-weight:850;border:1.5px solid #e2e8f0;background:#fff;border-radius:8px;padding:3px 9px;cursor:pointer;color:#0f172a}' +
    '.tkc button[aria-pressed="true"]{background:#eff6ff;border-color:#93c5fd;color:#1d4ed8}' +
    '.tp-db{display:grid;gap:7px;margin-top:10px;padding:9px 10px;border-radius:11px;background:#eef2ff;border:1px solid #c7d2fe}' +
    '.tp-db label{display:flex;gap:8px;align-items:flex-start;cursor:pointer}.tp-db input{margin-top:2px;width:16px;height:16px;accent-color:#4f46e5;flex:none}' +
    '.tp-db b{display:block;font-size:.82rem;color:#1e1b4b}.tp-db small{display:block;font-size:.72rem;color:#64748b;font-weight:650}' +
    '.tp-db select{font:inherit;font-size:.82rem;padding:6px 8px;border:1.5px solid #c7d2fe;border-radius:9px;background:#fff;width:100%}.tp-db select:disabled{opacity:.55}' +
    '.tp-note{font-size:.76rem;color:#64748b;font-weight:650;line-height:1.45;margin:10px 2px 0}.tp-err{font-size:.82rem;color:#b91c1c;font-weight:850;margin:8px 2px 0}' +
    '.tp-r{display:flex;align-items:center;gap:8px;margin-top:12px}.tp-r span{flex:1}.tp-more{font-size:.78rem;font-weight:800;color:#1d4ed8}' +
    '.tp-b{font:inherit;font-weight:850;font-size:.86rem;padding:8px 14px;border-radius:11px;border:1.5px solid #cbd5e1;background:#fff;cursor:pointer;color:#0f172a;text-decoration:none;display:inline-block}' +
    '.tp-b.pri{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.tp-b:disabled{opacity:.7}' +
    'html.mmt-plan [data-plan]::after{content:var(--mmt-plan-q);font-size:.72rem;font-weight:900;white-space:nowrap;margin-left:.2rem}' +
    '#planPop{position:fixed;z-index:3600;width:380px;max-width:calc(100vw - 24px);max-height:min(78vh,620px);overflow:auto;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 26px 60px rgba(10,27,69,.28);padding:12px;font-family:inherit;animation:ppIn .14s ease}' +
    '#planPop.sheet{left:0;right:0;bottom:0;top:auto;width:auto;max-width:none;max-height:82vh;border-radius:20px 20px 0 0}' +
    '#planPop *,#planPop *::before,#planPop *::after,#planChip *{box-sizing:border-box}' +
    '@keyframes ppIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}' +
    '.pp-h{display:flex;align-items:flex-start;gap:10px;padding:2px 2px 10px}.pp-h div{flex:1;min-width:0}.pp-h small{display:block;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;font-weight:900;color:#64748b}.pp-h b{display:block;font-size:1rem;font-weight:900;line-height:1.25}' +
    '.pp-x{border:0;background:#f1f5f9;width:30px;height:30px;border-radius:9px;font-size:20px;line-height:1;cursor:pointer;color:#475569;flex:none}' +
    '.pp-msg{font-size:.88rem;color:#475569;line-height:1.5;padding:10px 4px}.pp-msg a{font-weight:850;color:#1d4ed8}' +
    '.pp-sec{display:flex;align-items:center;gap:6px;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;font-weight:900;color:#64748b;margin:8px 2px 6px}.pp-sec svg{width:13px;height:13px;color:#d97706}' +
    '.pp-list{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}' +
    '.pp-l{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;border:1px solid #e2e8f0;border-left:4px solid var(--cc);border-radius:11px;background:#fff;padding:7px 10px;cursor:pointer;color:inherit}' +
    '.pp-l:hover{background:#f8fafc;border-color:#cbd5e1;border-left-color:var(--cc)}.pp-l.cur{background:#eff6ff}' +
    '.pp-l.have{opacity:.6}' +
    '.pp-when{flex:0 0 84px}.pp-when b{display:block;font-size:.84rem;font-weight:900}.pp-when small{display:block;font-size:.72rem;color:#64748b;font-weight:750}' +
    '.pp-what{flex:1;min-width:0}.pp-what b{display:block;font-size:.84rem;font-weight:800;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp-what i{font-style:normal;color:var(--cc);font-weight:900}' +
    '.pp-what small{display:block;font-size:.72rem;color:#64748b;font-weight:700}.pp-what small.m{color:#15803d}' +
    '.pp-tag{font-size:.68rem;font-weight:900;color:#1d4ed8;background:#dbeafe;border-radius:6px;padding:2px 6px}' +
    '.pp-cls{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.pp-cls button{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:.82rem;font-weight:850;border:1.5px solid #e2e8f0;background:#fff;border-radius:999px;padding:4px 11px 4px 8px;cursor:pointer;color:#0f172a}' +
    '.pp-cls button i{width:9px;height:9px;border-radius:50%;background:var(--cc)}.pp-cls button[aria-selected="true"]{border-color:var(--cc);background:#f8fafc;box-shadow:inset 0 0 0 1px var(--cc)}' +
    '.pp-hint{font-size:.82rem;color:#64748b;margin:2px 4px 6px}' +
    '.pp-idea{display:flex;align-items:center;gap:7px;width:100%;margin-top:7px;font:inherit;font-size:.82rem;font-weight:850;color:#4338ca;background:#fff;border:1.5px dashed #c7d2fe;border-radius:11px;padding:8px 10px;cursor:pointer;text-align:left}.pp-idea:hover{background:#eef2ff}.pp-idea svg{width:15px;height:15px;flex:none}.pp-idea small{font-weight:700;color:#64748b}' +
    '.pp-ideas{display:grid;gap:5px}' +
    '.pp-also{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 6px;padding:8px 10px;background:#f8fafc;border-radius:11px;font-size:.8rem;font-weight:750}.pp-also span{font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;font-weight:900;color:#64748b}.pp-also label{display:inline-flex;gap:5px;align-items:center;cursor:pointer}' +
    '.pp-sync{font-size:.72rem;color:#94a3b8;margin:8px 4px 0}' +
    '.pp-f{margin-top:10px;padding-top:8px;border-top:1px solid #f1f5f9;font-size:.78rem}.pp-f a{color:#1d4ed8;font-weight:800}' +
    '#planChip{position:fixed;z-index:3500;right:16px;bottom:16px;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);background:#0f2a5c;color:#fff;border-radius:16px;padding:8px 8px 8px 12px;box-shadow:0 16px 40px rgba(10,27,69,.35);font-family:inherit}' +
    '#planChip .pc-ic svg{width:18px;height:18px;color:#a5b4fc;display:block}#planChip .pc-t{min-width:0}#planChip small{display:block;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;font-weight:900;color:#a5b4fc}' +
    '#planChip b{display:block;font-size:.86rem;font-weight:900;white-space:nowrap}#planChip em{display:block;font-style:normal;font-size:.74rem;color:#cbd5e1;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#planChip .pc-n{font-size:.74rem;font-weight:900;background:#1d4ed8;border-radius:999px;padding:3px 9px;white-space:nowrap}' +
    '#planChip .pc-open{font-size:.8rem;font-weight:900;color:#0f2a5c;background:#fbbf24;border-radius:10px;padding:6px 10px;text-decoration:none;white-space:nowrap}' +
    '#planChip .pc-x{border:0;background:rgba(255,255,255,.12);color:#fff;width:28px;height:28px;border-radius:9px;font-size:18px;cursor:pointer}' +
    '#planToast{position:fixed;z-index:3700;left:50%;bottom:22px;transform:translate(-50%,16px);opacity:0;pointer-events:none;display:flex;align-items:center;gap:12px;background:#0f172a;color:#fff;border-radius:14px;padding:10px 12px 10px 16px;font-size:.88rem;font-weight:750;box-shadow:0 16px 40px rgba(15,23,42,.35);transition:opacity .16s ease,transform .16s ease;max-width:calc(100vw - 24px)}' +
    '#planToast.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}#planToast button,#planToast a{border:0;background:none;color:#fbbf24;font:inherit;font-weight:900;cursor:pointer;padding:2px 4px;white-space:nowrap;text-decoration:none}' +
    'html.mmt-plan #planToast{bottom:84px}' +
    '@media (max-width:640px){#planChip{left:12px;right:12px;bottom:12px}#planChip em,#planChip .pc-n{display:none}}';
  document.head.appendChild(css);

  function boot(){ paintTarget(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  /* ---------- for the Teacher Platform's Set an Online Task ---------- */
  var ckey = function(v){ return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  /* Day Book classes linked to a Teacher Platform class: c.plat names it ('-' = not linked), else the same name */
  function linkedClasses(S, pcName){
    var k = ckey(pcName);
    return (S.classes || []).filter(function(c){ return c.plat ? (c.plat !== '-' && ckey(c.plat) === k) : ckey(c.name) === k; });
  }
  function lessonsFor(S, pcName){
    var ids = linkedClasses(S, pcName).map(function(c){ return c.id; });
    var up = upcoming(S), linked = ids.length > 0;
    var list = linked ? up.filter(function(s){ return ids.indexOf(s.cid) >= 0; }) : up;
    return { linked: linked, lessons: list.map(function(s){
      var L = (S.lessons || {})[s.key], c = clsOf(S, s.cid);
      return { key: s.key, cid: s.cid, cls: c ? c.name : '', date: s.date, p: s.p, n: s.n, title: (L && L.title) || '', when: fmt(s.date) + ' · P' + (s.p + 1), today: s.date === today() };
    }) };
  }
  function load(cb){
    loadData(function(){ cb(DATA ? { state: DATA.src, S: DATA.S, err: DATA.err } : { state: 'loading' }); });
  }
  function addToLesson(key, cid, items){ return send('add', key, cid, items); }

  window.MMTPlan = { target: target, setTarget: setTarget, upcoming: upcoming, load: load, lessonsFor: lessonsFor, addToLesson: addToLesson, ready: function(){ return !!teacher(); } };
})();
