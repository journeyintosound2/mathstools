"""Full screen for the mature tools that never had it (tool upgrade 2026-11-30).
F toggles, the MMT top bar goes and the page asks for real browser full screen; Esc (or the browser) leaves.
Each tool gets the same icon as the shell tools; where it sits and what grows is set per tool."""
ICON = '''<button class="mmtFsBtn" id="mmtFsBtn" type="button" title="Full screen (F)" aria-label="Full screen" aria-pressed="false">
  <svg class="in" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
  <svg class="out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>
</button>'''
PANEL_ICON = '''<button class="mmtFsBtn mmtPnlBtn" id="mmtPanelBtn" type="button" title="Show or hide the side panel (P)" aria-label="Side panel" aria-pressed="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15 4v16"/><path d="M17 8h2M17 11h2M17 14h2"/></svg>
</button>'''
CSS = '''
    /* ---------- full screen (tool upgrade 2026-11-30) ---------- */
    .mmtFsBtn{ appearance:none; width:38px; height:36px; padding:0; display:inline-grid; place-items:center; flex:none;
      border:1.5px solid #e2e8f0; background:#fff; color:#334155; border-radius:11px; cursor:pointer; transition:.14s ease; }
    .mmtFsBtn:hover{ border-color:#2563eb; background:#eef2ff; color:#1d4ed8; transform:translateY(-1px); }
    .mmtFsBtn:focus-visible{ outline:none; box-shadow:0 0 0 3px rgba(37,99,235,.3); }
    .mmtFsBtn svg{ width:19px; height:19px; display:block; }
    .mmtFsBtn .out{ display:none; }
    .mmtPnlBtn[aria-pressed="true"]{ background:#eef2ff; border-color:#c7d2fe; color:#1d4ed8; }
    body.mmtFs .mmtFsBtn .in{ display:none; } body.mmtFs .mmtFsBtn .out{ display:block; }
    body.mmtFs .mmtTopbar{ display:none !important; }
    body.mmtFs .mmtPnlBtn{ display:none; }
'''
JS = '''
<script>
/* Full screen (tool upgrade 2026-11-30): F toggles, the top bar goes, the board takes the window.
   The browser's own full screen is asked for too; when it ends (Esc), the layout follows. */
(function(){
  var B = document.getElementById("mmtFsBtn"); if(!B) return;
  var active = function(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); };
  var on = function(){ return document.body.classList.contains("mmtFs"); };
  function kick(){ [20, 260].forEach(function(ms){ setTimeout(function(){ window.dispatchEvent(new Event("resize")); }, ms); }); }
  function set(v){
    document.body.classList.toggle("mmtFs", v); B.setAttribute("aria-pressed", String(v));
    B.title = v ? "Leave full screen (F)" : "Full screen (F)"; kick();
  }
  function toggle(){
    var v = !on(); set(v); var el = document.documentElement;
    if(v){ var r = el.requestFullscreen || el.webkitRequestFullscreen; if(r){ try{ var pr = r.call(el); if(pr && pr.catch) pr.catch(function(){}); }catch(e){} } }
    else if(active()){ var x = document.exitFullscreen || document.webkitExitFullscreen; if(x){ try{ x.call(document); }catch(e){} } }
  }
  B.addEventListener("click", function(e){ e.stopPropagation(); toggle(); });
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function(n){ document.addEventListener(n, function(){ if(!active() && on()) set(false); }); });
  var typing = function(){ var t = document.activeElement; return t && (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable); };
  document.addEventListener("keydown", function(e){
    if(typing() || e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key === "f" || e.key === "F"){ e.preventDefault(); toggle(); }
    else if(e.key === "Escape" && on() && !active()) set(false);
  });
  var P = document.getElementById("mmtPanelBtn");
  if(P && window.MMTPanel){
    var setP = function(v){ window.MMTPanel.set(v); P.setAttribute("aria-pressed", String(v)); kick(); };
    P.setAttribute("aria-pressed", String(window.MMTPanel.get()));
    P.addEventListener("click", function(e){ e.stopPropagation(); setP(!window.MMTPanel.get()); });
    document.addEventListener("keydown", function(e){ if(typing() || e.ctrlKey || e.metaKey || e.altKey || on()) return; if(e.key === "p" || e.key === "P"){ e.preventDefault(); setP(!window.MMTPanel.get()); } });
    window.MMTPanel.onChange = function(v){ P.setAttribute("aria-pressed", String(v)); };
  }
  window.MMTToolFs = { toggle:toggle, set:set, get on(){ return on(); } };
})();
</script>
'''
def apply(t, css_extra, anchor_html, where, js_before='</body>', extra_js=''):
    """css goes before the first </style>; the icon(s) go before or after an exact anchor; the script before </body>."""
    assert t.count('</style>') >= 1
    i = t.index('</style>')
    t = t[:i] + CSS + css_extra + '  ' + t[i:]
    return t
