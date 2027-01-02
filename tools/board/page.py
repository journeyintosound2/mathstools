# tools/board/page.py: writes the source page of a board tool (tools/tool-shell/src/<name>.html), from a few words and its own script.
# In the tool's folder (tools/board/<name>/) there is tool.js (its tabs) and page.json; then:
#   python3 tools/board/page.py <name>            writes the source, and builds the page with tools/tool-shell/build.py
import json, sys, os, subprocess
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.abspath(os.path.join(HERE,'..','..'))
def svg(p): return '<span class="sym" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg></span>'
TILES='''
            <label class="selRow" id="posRow"><span>Colour of a 1</span>
              <select id="posSel" aria-label="Colour of a tile that is worth 1"></select></label>
            <label class="selRow" id="negRow"><span>Colour of a &#8722;1</span>
              <select id="negSel" aria-label="Colour of a tile that is worth negative 1"></select></label>'''
def page(c):
    tabs=''.join(f'\n            <button class="modeBtn" id="mode_{i+1}" role="tab" aria-selected="{"true" if not i else "false"}" type="button" title="{t[0]} ({i+1})">{svg(t[1])}<span class="txt">{t[0]}</span></button>' for i,t in enumerate(c['tabs']))
    css=''.join('\n/*@INC '+x+'@*/' for x in c.get('css',[])); inc=''.join('\n/*@INC '+x+'@*/' for x in c.get('js',[]))
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>{c['title']} | Mills Maths Tools</title>
  <meta name="description" content="{c['desc']}" />
  <!-- {c['note']} Made by tools/board/page.py from tools/board/{c['name']}/: change it there, not here. -->
  <style>
/*@SHELL_CSS@*/
/*@INC board/board.css@*/{css}{c.get('style','')}
    .modeSwitch{{ --nt:{len(c['tabs'])}; }}{' :root{ --bh:'+c['phone']+'; }' if c.get('phone') else ''}{'' if len(c['tabs'])<4 and not c.get('notag') else ' @media (max-width:1560px){ .boardTop .typeTag{ display:none; } }'}{' @media (min-width:761px) and (max-width:1560px){ .boardTop .modeBtn .sym{ display:none; } .boardTop .modeBtn{ padding-left:13px; } }' if len(c['tabs'])>4 else ''}
  </style>
  <!--@HEAD@-->
</head>
<body>
  <div class="app" id="app">
    <header class="mmtTopbar">
      <!--@BRAND@-->
      <div class="mmtTopTitle">{c['short']}</div>
      <div class="topActions">
        <!--@INC relate/mode-explore.html@-->
        <div class="menuWrap">
          <button class="btn" id="settingsBtn" type="button" aria-haspopup="true" aria-expanded="false">Settings &#9662;</button>
          <nav class="dropMenu settingsMenu" id="settingsMenu" aria-label="Settings">
            <div class="settingsHead">When something new goes up</div>
            <label class="selRow"><span>The numbers</span>
              <select id="covSel" aria-label="The numbers in the sentence, when something new goes up">
                <option value="lv">Shown at Sweet and Mild</option>
                <option value="off">Always shown</option>
                <option value="on">Always covered</option>
              </select>
            </label>
            <p class="settingsNote">Press a number in the sentence to cover it or show it at any time. The answer always starts covered.</p>
            <div class="settingsRule" role="separator"></div>
            <div class="settingsHead">On screen</div>{TILES if c.get('tiles') else ''}
            <!--@FSZ@-->
          </nav>
        </div>
        <!-- mmt-links -->
        <!-- /mmt-links -->
        <button class="btn btn-primary" id="newBtn" type="button" title="{c['new']} (Enter)">{c['new']}</button>
      </div>
    </header>

    <main class="layout">
      <section class="card boardCard" id="boardCard">
        <div class="boardTop">
          <div class="modeSwitch" role="tablist" aria-label="What are we doing?">{tabs}
          </div>
          <div class="topRight">
            <span class="typeTag {c.get('tagc','purple')}">{c['code']}</span>
            <div class="iconGroup"><button class="iconBtn" id="ownBtn" type="button" title="Your own" aria-label="Your own" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4.2L16.2 4.6a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.2 19z"/><path d="M14 7l3 3"/></svg></button></div>
            <!--@ICONS@-->
          </div>
          <div class="dropMenu ownPop" id="ownPop" hidden><div class="settingsHead">Your own</div><div id="ownF"></div><p class="settingsNote" id="ownE" style="color:#b91c1c"></p><button class="chipBtn" id="ownGo" type="button">Use it</button></div>
        </div>
{'        <p class="storyLine" id="storyLine"></p>'+chr(10) if c.get('story') else ''}        <div class="readBar" id="readBar" aria-live="off"></div>
        <p class="sayLine" id="sayLine" aria-live="polite"></p>
        <div class="boardWrap" id="boardWrap">
          <svg id="board" role="group" aria-label="{c['pic']}"><g id="gUnder" class="noHit"></g><g id="gZones"></g><g id="gOver" class="noHit"></g><g id="gHands"></g></svg>
        </div>
        <div class="mini" id="mini"><span id="miT"></span><button class="chipBtn" id="miK" type="button">Keep this one</button><button class="chipBtn nx" id="miN" type="button">Another one</button></div>
      </section>

      <aside class="side">
        <section class="card panel" aria-label="Something to try">
          <div class="pHead"><span class="pTitle">Try this</span></div>
          <div class="lvRow" role="group" aria-label="Level"><button class="lvB" id="lv_sweet" type="button">Sweet</button><button class="lvB" id="lv_mild" type="button">Mild</button><button class="lvB" id="lv_med" type="button">Medium</button><button class="lvB" id="lv_spicy" type="button">Spicy</button></div>
          <div class="goal" id="goalC"><div class="gT" id="gT"></div><div class="gY" id="gY" aria-live="polite"></div><div class="gB"><button class="chipBtn nx" id="nxBtn" type="button">Another one</button><span class="pCount" id="gN"></span></div></div>
        </section>
        <section class="card panel keepPanel" id="keepCard" aria-label="What we kept">
          <div class="pHead"><span class="pTitle">{c.get('kept','What we found')}</span><span class="pRow"><button class="chipBtn" id="keepBtn" type="button" title="Keep this one (K)">Keep this one</button><button class="chipBtn" id="clrBtn" type="button">Clear</button></span></div>
          <div class="keepBox" id="keepBox">
            <table class="kTab" id="keepTab" hidden><thead id="keepH"></thead><tbody id="keepT"></tbody></table>
            <p class="pNote" id="keepE"></p>
            <p class="kAsk" id="keepQ" hidden></p>
          </div>
        </section>
        <section class="card panel" id="toolCard" aria-label="Things to use"><div id="toolBox"></div></section>
        <section class="card panel sayCard" aria-label="What we found">
          <div class="pHead" style="margin-bottom:0"><span class="pTitle">{c['so'][0]}</span><button class="chipBtn" id="sayBtn" type="button" aria-expanded="false">Show it</button></div>
          <ol class="sayBox" id="sayIt" hidden>{''.join('<li>'+x+'</li>' for x in c['so'][1:])}</ol>
        </section>
      </aside>
    </main>
  </div>
  <script>
/*@SHELL_JS@*/{chr(10)+'const XTRA = "'+c['letters']+'";' if c.get('letters') else ''}
/*@INC board/board.js@*/{inc}
/*@INC board/{c['name']}/tool.js@*/
  </script>
</body>
</html>
'''
if __name__=='__main__':
    for n in sys.argv[1:]:
        c=json.load(open(os.path.join(HERE,n,'page.json'),encoding='utf-8')); c['name']=n
        open(os.path.join(ROOT,'tools','tool-shell','src',n+'.html'),'w',encoding='utf-8').write(page(c))
        r=subprocess.run([sys.executable,'build.py','src/'+n+'.html','../../'+c['out']],cwd=os.path.join(ROOT,'tools','tool-shell'),capture_output=True,text=True); print((r.stdout+r.stderr).strip())
