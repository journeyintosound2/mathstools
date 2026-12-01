/* ===========================================================================
   MMT teacher account — ONE sign-in for the whole site (2026-12-01).

   A plain script (defer) on the homepage, Resources by Stage, the Teacher
   Platform and the Day Book. It does NOT load Firebase to know who is signed in:
   the Teacher Platform's client (codeExchangeClient.js, the "mmt-teacher" app)
   keeps the signed-in teacher's profile under localStorage
   "mmt-portal-session-teacher", and that is read here. Firebase is imported only
   when the teacher signs in or out from a page that has no sign-in of its own.

   On pages with the site nav (.nav-signin), the amber Sign in menu becomes the
   teacher's account menu: Teacher Platform, Day Book, MMT Screen, Sign out.
   <html> gets the class "mmt-teacher" while a teacher is signed in, so pages can
   show teacher-only buttons ("Add to lesson") with CSS alone.

   SHARED COMPUTERS. "This is a shared computer" at sign-in stores
   mmt-teacher-shared = {on, last, day}. Every page with this script then signs
   the teacher out everywhere after 2 hours without using MMT, or on a new day.
   (A browser cannot end a sign-in "when it closes" across several tabs.)
   Untick it and the teacher stays signed in, as with any school system.

   window.MMTAccount = { teacher(), signIn(), signOut(), onChange(cb), client(),
                         setShared(on), isShared() }
   =========================================================================== */
(function(){
  'use strict';
  var KEY = 'mmt-portal-session-teacher', SHARED = 'mmt-teacher-shared';
  var IDLE = 2 * 60 * 60 * 1000;
  var CLIENT = '/portal/shared/codeExchangeClient.js?v=ca0c5c39';   // the SAME url every page imports
  var subs = [], clientP = null, last = null;

  function read(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function teacher(){
    var s = read(KEY); if (!s || s.role !== 'teacher' || !s.profile) return null;
    var p = s.profile, code = p.teacherCode || p.code; if (!code) return null;
    return { code: code, name: p.teacherName || '', school: p.school || '' };
  }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function isShared(){ var s = read(SHARED); return !!(s && s.on); }
  function setShared(on){
    try { if (on) localStorage.setItem(SHARED, JSON.stringify({ on: true, last: Date.now(), day: today() })); else localStorage.removeItem(SHARED); } catch(e){}
  }
  function touch(){
    var s = read(SHARED); if (!s || !s.on) return;
    if (Date.now() - (s.last || 0) < 60000) return;
    s.last = Date.now(); try { localStorage.setItem(SHARED, JSON.stringify(s)); } catch(e){}
  }
  function client(){
    if (!clientP) clientP = import(CLIENT).then(function(m){ m.initPortal('teacher'); return m; }).catch(function(e){ clientP = null; throw e; });
    return clientP;
  }
  function signOut(){
    setShared(false);
    return client().then(function(m){ return m.logout(); }).catch(function(){})
      .then(function(){ try { localStorage.removeItem(KEY); } catch(e){} changed(); });
  }
  function expired(){
    var s = read(SHARED); if (!s || !s.on || !teacher()) return false;
    return (Date.now() - (s.last || 0) > IDLE) || s.day !== today();
  }
  function checkExpiry(){ if (expired()) signOut(); }

  /* ---------- tell the page ---------- */
  function changed(){
    var t = teacher(), sig = t ? t.code + '|' + t.name : '';
    document.documentElement.classList.toggle('mmt-teacher', !!t);
    paintNav(t);
    if (sig === last) return; last = sig;
    subs.forEach(function(cb){ try { cb(t); } catch(e){} });
    try { window.dispatchEvent(new CustomEvent('mmt:teacher', { detail: t })); } catch(e){}
  }
  function onChange(cb){ subs.push(cb); }

  /* ---------- the nav menu ---------- */
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
  function initials(name, code){
    var w = String(name || '').replace(/^(mr|mrs|ms|miss|dr|mx)\.?\s+/i, '').trim().split(/\s+/).filter(Boolean);
    if (w.length) return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
    return String(code || '?').slice(0, 2).toUpperCase();
  }
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var ICO = {
    platform:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="18" height="12" rx="2"/><path d="M8 20l4-4.5 4 4.5"/><path d="M7 8h6M7 11h4"/></svg>',
    book:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm0 2a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h1V4H7Zm3 0v16h7a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-7Zm2 3h4v1.8h-4V7Zm0 3.6h4v1.8h-4v-1.8Z"/></svg>',
    screen:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 3v7h14V7H5Z"/></svg>',
    student:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>',
    out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>',
    key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7"/><path d="m16.5 6.5 2.5 2.5"/></svg>'
  };
  function item(href, ico, cls, title, sub, extra){
    return '<a class="dd-item" href="' + href + '"' + (extra || '') + '><span class="dd-ico ' + cls + '">' + ico + '</span><span class="dd-text"><strong>' + title + '</strong><small>' + sub + '</small></span></a>';
  }
  var navOrig = null;
  function paintNav(t){
    var box = document.querySelector('.site-nav .nav-signin'); if (!box) return;
    var btn = box.querySelector('.nav-dd-btn'), panel = box.querySelector('.nav-dd-panel');
    if (!btn || !panel) return;
    if (!navOrig) navOrig = { btn: btn.innerHTML, panel: panel.innerHTML };
    var nt = '';
    if (t){
      btn.classList.add('acct');
      btn.innerHTML = '<span class="acct-av" aria-hidden="true">' + esc(initials(t.name, t.code)) + '</span><span class="acct-nm">' + esc((t.name || t.code).replace(/^(mr|mrs|ms|miss|dr|mx)\.?\s+/i, '').split(/\s+/)[0]) + '</span>' + CHEV;
      btn.setAttribute('aria-label', 'Your account: ' + (t.name || t.code));
      nt = '<div class="acct-head"><span class="acct-av big" aria-hidden="true">' + esc(initials(t.name, t.code)) + '</span><span><b>' + esc(t.name || 'Teacher') + '</b><small>' + esc(t.code) + (t.school ? ' · ' + esc(t.school) : '') + '</small></span></div>' +
        item('/portal/teacher/', ICO.platform, 'ic-teacher', 'Teacher Platform', 'Classes, tasks and results', ' target="_blank" rel="noopener" data-label="Teacher Dashboard"') +
        item('/day-book/', ICO.book, 'acct-ic-book', 'Day Book', 'Plan your lessons', ' target="_blank" rel="noopener" data-label="Day Book"') +
        item('/mmt-screen/', ICO.screen, 'acct-ic-screen', 'MMT Screen', 'Your classroom display', ' target="_blank" rel="noopener" data-label="MMT Screen"') +
        '<div class="acct-rule"></div>' +
        (isShared() ? '<p class="acct-note">Shared computer: you are signed out after 2 hours away.</p>' : '') +
        '<button class="dd-item acct-out" type="button" data-acct="out"><span class="dd-ico acct-ic-out">' + ICO.out + '</span><span class="dd-text"><strong>Sign out</strong><small>Of every MMT page on this computer</small></span></button>' +
        '<a class="acct-student" href="/portal/student/" target="_blank" rel="noopener" data-label="Student Dashboard">Student? Open the Student Dashboard</a>';
    } else {
      btn.classList.remove('acct'); btn.removeAttribute('aria-label');
      btn.innerHTML = navOrig.btn;
      nt = '<button class="dd-item acct-in" type="button" data-acct="in"><span class="dd-ico ic-teacher">' + ICO.key + '</span><span class="dd-text"><strong>Sign in as a teacher</strong><small>Once, for every MMT page</small></span></button>' + navOrig.panel;
    }
    if (panel.innerHTML !== nt) panel.innerHTML = nt;
  }

  /* ---------- sign-in dialog (pages without their own) ---------- */
  function openDialog(){
    var old = document.getElementById('acctDlg'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'acctDlg'; d.className = 'acct-veil';
    d.innerHTML = '<form class="acct-dlg" role="dialog" aria-modal="true" aria-labelledby="acctDlgT">' +
      '<div class="acct-dh"><h2 id="acctDlgT">Sign in as a teacher</h2><button type="button" class="acct-x" data-acct="close" aria-label="Close">&times;</button></div>' +
      '<p class="acct-p">Sign in once with your Mills Maths Tools teacher code. The homepage, Resources by Stage, the Day Book, MMT Screen and the Teacher Platform all open signed in.</p>' +
      '<label class="acct-f"><span>Teacher code</span><input id="acctCode" autocomplete="username" autocapitalize="characters" spellcheck="false" required></label>' +
      '<label class="acct-f" id="acctPinRow" hidden><span>PIN</span><input id="acctPin" type="password" inputmode="numeric" autocomplete="current-password"></label>' +
      '<label class="acct-chk"><input type="checkbox" id="acctShared"><span><b>This is a shared computer</b><small>Signs you out after 2 hours away, and at the end of the day.</small></span></label>' +
      '<p class="acct-err" id="acctErr" role="alert"></p>' +
      '<div class="acct-df"><a href="/portal/teacher/request/" target="_blank" rel="noopener">Request teacher access</a><span></span><button type="button" class="acct-b" data-acct="close">Cancel</button><button type="submit" class="acct-b pri" id="acctGo">Sign in</button></div></form>';
    document.body.appendChild(d);
    setTimeout(function(){ var i = document.getElementById('acctCode'); if (i) i.focus(); }, 30);
    d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); submit(); });
  }
  function closeDialog(){ var d = document.getElementById('acctDlg'); if (d) d.remove(); }
  function submit(){
    var go = document.getElementById('acctGo'), err = document.getElementById('acctErr'); if (!go || go.disabled) return;
    var code = document.getElementById('acctCode').value, pinRow = document.getElementById('acctPinRow');
    var pin = pinRow.hidden ? '' : document.getElementById('acctPin').value, shared = document.getElementById('acctShared').checked;
    go.disabled = true; go.textContent = 'Signing in…'; err.textContent = '';
    client().then(function(m){
      var clean = m.normaliseCode(code);
      if (!clean) return { ok: false, error: 'Enter your teacher code.' };
      return m.loginTeacher(clean, pin);
    }).catch(function(){ return { ok: false, error: 'Could not reach Mills Maths Tools. Check the connection and try again.' }; })
    .then(function(r){
      if (!document.getElementById('acctDlg')) return;
      if (!r.ok){
        go.disabled = false; go.textContent = 'Sign in'; err.textContent = r.error || 'Could not sign in.';
        if (/pin/i.test(r.error || '')){ pinRow.hidden = false; document.getElementById('acctPin').focus(); }
        return;
      }
      setShared(shared); closeDialog(); changed();
    });
  }
  function signIn(){ openDialog(); }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-acct]'); if (!a) return;
    var w = a.getAttribute('data-acct');
    if (w === 'in'){ e.preventDefault(); var dd = a.closest('.nav-dd'); if (dd){ dd.classList.remove('open'); var b = dd.querySelector('.nav-dd-btn'); if (b) b.setAttribute('aria-expanded', 'false'); } openDialog(); }
    else if (w === 'out'){ e.preventDefault(); a.disabled = true; signOut(); }
    else if (w === 'close'){ e.preventDefault(); closeDialog(); }
  });
  document.addEventListener('mousedown', function(e){ if (e.target && e.target.id === 'acctDlg') closeDialog(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && document.getElementById('acctDlg')) closeDialog(); });
  ['pointerdown', 'keydown'].forEach(function(ev){ document.addEventListener(ev, touch, { passive: true, capture: true }); });
  window.addEventListener('storage', function(e){ if (e.key === KEY || e.key === SHARED || e.key === null) changed(); });
  window.addEventListener('focus', checkExpiry);
  setInterval(checkExpiry, 60000);

  var css = document.createElement('style');
  css.textContent =
    '.nav-dd-btn.acct{gap:.45rem;padding-left:.32rem}' +
    '.acct-av{width:1.75rem;height:1.75rem;border-radius:50%;background:#fff;color:#1d4ed8;display:inline-grid;place-items:center;font-size:.72rem;font-weight:950;letter-spacing:.02em;flex:0 0 auto}' +
    '.acct-av.big{width:2.4rem;height:2.4rem;font-size:.9rem;background:#1d4ed8;color:#fff}' +
    '.acct-nm{max-width:9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.acct-head{display:flex;align-items:center;gap:.65rem;padding:.45rem .55rem .65rem;border-bottom:1px solid #e2e8f0;margin-bottom:.25rem}' +
    '.acct-head b{display:block;font-size:.92rem;font-weight:900;color:#0f172a}.acct-head small{display:block;font-size:.74rem;color:#64748b;font-weight:700}' +
    '.acct-ic-book{background:#e0e7ff;color:#4338ca}.acct-ic-screen{background:#ede9fe;color:#6d28d9}.acct-ic-out{background:#fee2e2;color:#b91c1c}' +
    '.acct-rule{height:1px;background:#e2e8f0;margin:.25rem .3rem}' +
    'button.dd-item{width:100%;border:0;background:none;font:inherit;text-align:left;cursor:pointer}button.dd-item:hover{background:#f1f5f9}' +
    '.acct-note{margin:.2rem .6rem .1rem;font-size:.74rem;color:#92400e;font-weight:700;line-height:1.35}' +
    '.acct-student{display:block;margin:.35rem .55rem .2rem;font-size:.76rem;font-weight:750;color:#64748b}' +
    '.acct-veil{position:fixed;inset:0;z-index:4000;background:rgba(15,23,42,.55);display:grid;place-items:center;padding:16px}' +
    '.acct-dlg{background:#fff;border-radius:20px;box-shadow:0 30px 80px rgba(15,23,42,.35);width:min(440px,100%);padding:20px 22px;display:grid;gap:12px;font-family:inherit;color:#0f172a}' +
    '.acct-dh{display:flex;align-items:center;justify-content:space-between}.acct-dh h2{margin:0;font-size:1.15rem;font-weight:900;letter-spacing:-.02em}' +
    '.acct-x{border:0;background:#f1f5f9;width:34px;height:34px;border-radius:10px;font-size:22px;line-height:1;cursor:pointer;color:#475569}' +
    '.acct-p{margin:0;font-size:.88rem;color:#475569;line-height:1.5}' +
    '.acct-f{display:grid;gap:5px}.acct-f span{font-size:.72rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#64748b}' +
    '.acct-f input{font:inherit;font-size:1rem;padding:10px 12px;border:1.5px solid #cbd5e1;border-radius:12px}.acct-f input:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px #bfdbfe}' +
    '.acct-chk{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;cursor:pointer}' +
    '.acct-chk input{margin-top:3px;width:17px;height:17px}.acct-chk b{display:block;font-size:.88rem}.acct-chk small{display:block;font-size:.78rem;color:#64748b;font-weight:600}' +
    '.acct-err{margin:0;color:#b91c1c;font-weight:800;font-size:.86rem}.acct-err:empty{display:none}' +
    '.acct-df{display:flex;align-items:center;gap:8px}.acct-df span{flex:1}.acct-df a{font-size:.82rem;font-weight:800;color:#1d4ed8}' +
    '.acct-b{font:inherit;font-weight:850;font-size:.9rem;padding:9px 15px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;cursor:pointer}.acct-b.pri{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.acct-b:disabled{opacity:.7}';
  document.head.appendChild(css);

  window.MMTAccount = { teacher: teacher, signIn: signIn, signOut: signOut, onChange: onChange, client: client, setShared: setShared, isShared: isShared };
  checkExpiry();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', changed); else changed();
})();
