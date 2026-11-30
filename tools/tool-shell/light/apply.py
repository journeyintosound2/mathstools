import sys
sys.path.insert(0, '/home/claude/build/light')
from fskit import ICON, PANEL_ICON, CSS, JS
O = '/home/claude/orig/'
S = '/home/claude/site/interactive-tools/'
def load(p): return open(O + p + '/index.html').read()
def save(p, t): open(S + p + '/index.html', 'w').write(t)
def rep(t, old, new):
    assert t.count(old) == 1, (t.count(old), old[:90]); return t.replace(old, new)
def add_css(t, extra):
    i = t.index('</style>'); return t[:i] + CSS + extra + '  ' + t[i:]
def add_js(t, pre=''):
    i = t.rindex('</body>'); return t[:i] + pre + JS + t[i:]

# ---------------- Perimeter of Plane Shapes: icon at the right of the header strip; the board grows into the freed height
p = 'stage-4/measurement-space/perimeter-plane-shapes'
t = load(p)
t = add_css(t, '''    .eqCard .mmtFsBtn{ position:absolute; right:12px; top:50%; transform:translateY(-50%); }
    .eqCard .mmtFsBtn:hover{ transform:translateY(-50%); }
    body.mmtFs .layout{ width:calc(100vw - 20px); margin:10px auto; }
    body.mmtFs .svgCard{ --boardH:clamp(196px, calc(100dvh - 380px), 72vh); }
    @media (max-width:700px){ .eqCard{ padding-right:58px; } }
''')
t = rep(t, '''            <span class="ico" aria-hidden="true">&#9707;</span><span>Working pad</span>
          </button>
        </div>''', '''            <span class="ico" aria-hidden="true">&#9707;</span><span>Working pad</span>
          </button>
          ''' + ICON + '''
        </div>''')
t = add_js(t); save(p, t)

# ---------------- Complete the Square: icon in the top-right of the tile board
p = 'stage-5/algebra/complete-the-square'
t = load(p)
t = add_css(t, '''    .svgCard{ position:relative; }
    .svgCard .mmtFsBtn{ position:absolute; right:10px; top:10px; z-index:3; }
    body.mmtFs .layout{ width:calc(100vw - 20px); margin:10px auto; }
    body.mmtFs .board{ max-height:calc(100dvh - 430px); }
''')
t = rep(t, '''        <div class="svgCard">
          <svg class="board" id="board" viewBox="0 0 1000 470"''', '''        <div class="svgCard">
          ''' + ICON + '''
          <svg class="board" id="board" viewBox="0 0 1000 470"''')
t = add_js(t); save(p, t)

# ---------------- Stacked Bar Model: panel (the written working) and full screen beside the outcome tag
p = 'stage-4/ratios-rates/stacked-bar-ratio'
t = load(p)
t = add_css(t, '''    body.mmtFs .layout{ width:100%; max-width:none; padding:10px 14px 14px; }
''')
t = rep(t, '''            <span class="outcomeTag">MA4-RAT-C-01</span>
          </div>''', '''            <span class="outcomeTag">MA4-RAT-C-01</span>
            ''' + PANEL_ICON + '''
            ''' + ICON + '''
          </div>''')
# the panel IS the "Written working" setting: the icon flips the same switch, so the two never disagree
pre = '''<script>
window.MMTPanel = {
  get:function(){ var c = document.getElementById("workToggle"); return !!(c && c.checked); },
  set:function(v){ var c = document.getElementById("workToggle"); if(!c || c.checked === v) return; c.checked = v; c.dispatchEvent(new Event("change", { bubbles:true })); }
};
document.addEventListener("change", function(e){ if(e.target && e.target.id === "workToggle" && window.MMTPanel.onChange) window.MMTPanel.onChange(e.target.checked); });
</script>'''
t = add_js(t, pre); save(p, t)

# ---------------- Number Sum Chain: icon at the end of the tool row
p = 'stage-5/measurement-space/square-sum-chain'
t = load(p)
t = add_css(t, '''    .toolbar .mmtFsBtn{ margin-left:6px; }
    body.mmtFs .wrap, body.mmtFs main{ max-width:none; }
''')
t = rep(t, '''      <button class="tbtn go act" id="btnCheck2" type="button">Check answer</button>
    </div>''', '''      <button class="tbtn go act" id="btnCheck2" type="button">Check answer</button>
      ''' + ICON + '''
    </div>''')
t = add_js(t); save(p, t)
print('ok')
