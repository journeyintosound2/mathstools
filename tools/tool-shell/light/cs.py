import sys
p_in = '/home/claude/orig/stage-4/algebra/counting-strategies-linear/index.html'
t = open(p_in).read()
def rep(old, new):
    global t
    assert t.count(old) == 1, (t.count(old), old[:80])
    t = t.replace(old, new)
rep('''    .fsBtn .shrink{ display:none; }''', '''    .fsBtn .shrink{ display:none; }
    /* the table/equation panel can fold away, so the graph takes the whole card (P) */
    .pnlBtn[aria-pressed="true"]{ background:#eef2ff; border-color:#c7d2fe; color:var(--blue-dark); }
    body.noPanel .graphView{ grid-template-columns:minmax(0,1fr); }
    body.noPanel #panel{ display:none; }''')
rep('''              <button class="fsBtn" id="fsBtn" type="button" title="Full screen (F)" aria-label="Full screen" aria-pressed="false">''',
'''              <button class="fsBtn pnlBtn" id="panelBtn" type="button" title="Show or hide the table and equations (P)" aria-label="Table and equations panel" aria-pressed="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2.2"/><path d="M7.5 3.5v13"/></svg>
              </button>
              <button class="fsBtn" id="fsBtn" type="button" title="Full screen (F)" aria-label="Full screen" aria-pressed="false">''')
rep('''      else if(k === "f"){ toggleMax(); }''', '''      else if(k === "f"){ toggleMax(); }
      else if(k === "p"){ setPanel(document.body.classList.contains("noPanel")); }''')
rep('''  // ===================== boot =====================''', '''  // ===================== side panel (P) =====================
  // The table and equations are the class's working; folding them away gives the graph the whole card.
  var PANEL_KEY = "mmt.countingLinear.panel";
  function setPanel(on, keep){
    document.body.classList.toggle("noPanel", !on);
    $("#panelBtn").setAttribute("aria-pressed", String(on));
    if(!keep){ try{ localStorage.setItem(PANEL_KEY, on ? "1" : "0"); }catch(err){} }
    setTimeout(function(){ dispatchEvent(new Event("resize")); }, 20);
  }
  $("#panelBtn").addEventListener("click", function(){ setPanel(document.body.classList.contains("noPanel")); });
  (function(){ var s = null; try{ s = localStorage.getItem(PANEL_KEY); }catch(err){} if(s === "0") setPanel(false, true); })();

  // ===================== boot =====================''')
open(sys.argv[1], 'w').write(t)
print('ok')
