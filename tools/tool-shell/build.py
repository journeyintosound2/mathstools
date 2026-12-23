import sys, re
src, out = sys.argv[1], sys.argv[2]
t = open(src).read()
# Parts shared by a series of tools (2026-12-23): /*@INC relate/stage.js@*/ or <!--@INC relate/side.html@-->, paths from tools/.
# A source without these marks is built exactly as before.
def _inc(m): return open('../' + (m.group(1) or m.group(2))).read().rstrip('\n')
for _ in range(4): t = re.sub(r'/\*@INC ([\w./-]+)@\*/|<!--@INC ([\w./-]+)@-->', _inc, t)
css = open('./shell.css').read()
js = open('./shell.js').read()
HEAD = '''<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "cf81850ba684422f95853dd3ff1b2a1f"}'></script><!-- End Cloudflare Web Analytics -->
<!-- mmt-pwa -->
<link rel="manifest" href="../../../../manifest.webmanifest">
<meta name="theme-color" content="#1f3a5f">
<link rel="apple-touch-icon" href="../../../../icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="MMT">
<script src="../../../../pwa.js" defer></script>
<!-- /mmt-pwa -->'''
BRAND = '''<a class="mmtBrand" href="https://www.millsmathstools.au" target="_self" aria-label="Back to Mills Maths Tools">
        <span class="mmtBrandLogo" aria-hidden="true">MMT</span>
        <span class="mmtBrandText"><strong>MMT</strong><span>Mills Maths Tools</span></span>
      </a>'''
ICONS = '''<div class="iconGroup">
              <button class="iconBtn" id="againIcon" type="button" title="Back to the start of the steps (Space)" aria-label="Back to the start of the steps">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v5h5"/></svg>
              </button>
              <button class="iconBtn" id="panelBtn" type="button" aria-pressed="true" title="Hide the side panel (P)" aria-label="Show or hide the side panel">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15 4v16"/><path d="M17 8h2M17 11h2M17 14h2"/></svg>
              </button>
              <button class="iconBtn" id="fsBtn" type="button" title="Full screen (F)" aria-label="Full screen">
                <svg class="fsIn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
                <svg class="fsOut" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" hidden><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>
              </button>
            </div>'''
MINI = '''<div class="miniSteps" id="miniSteps" hidden>
          <button class="stepBtn icon" id="miniBack" type="button" title="Back a step (&larr;)" aria-label="Back a step">&#9664;</button>
          <button class="nextBtn" id="miniNext" type="button">Next &#9656;</button>
        </div>'''
STEPROW = '''<div class="stepRow">
            <button class="stepBtn icon" id="backBtn" type="button" title="Back a step (&larr;)" aria-label="Back a step">&#9664;</button>
            <button class="stepBtn icon" id="againBtn" type="button" title="Back to the start (Space)" aria-label="Back to the start">&#8634;</button>
            <button class="stepBtn" id="allBtn" type="button">Show all</button>
            <button class="nextBtn" id="nextBtn" type="button" title="Next step (&rarr;)">Next &#9656;</button>
          </div>'''
FSZ = '''<label class="selRow"><span>Font size</span>
              <select id="fszSel" aria-label="Font size on the board">
                <option value="s">Small</option>
                <option value="m">Medium</option>
                <option value="l">Large</option>
              </select>
            </label>'''
for k, v in [('/*@SHELL_CSS@*/', css), ('/*@SHELL_JS@*/', js), ('<!--@HEAD@-->', HEAD), ('<!--@BRAND@-->', BRAND),
             ('<!--@ICONS@-->', ICONS), ('<!--@MINISTEPS@-->', MINI), ('<!--@STEPROW@-->', STEPROW), ('<!--@FSZ@-->', FSZ)]:
    t = t.replace(k, v)
left = re.findall(r'(/\*@[A-Z_]+@\*/|<!--@[A-Z_]+@-->)', t)
if left: print('UNREPLACED', left)
open(out, 'w').write(t)
print('built', out, len(t))
# The Practise / Explore more menus are written into the page by tools/build-links.mjs (2026-12-10).
if '<!-- mmt-links' in t:
    import os, subprocess
    root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    try:
        r = subprocess.run(['node', 'tools/build-links.mjs', '--page', os.path.abspath(out)], cwd=root, capture_output=True, text=True)
        print((r.stdout or r.stderr).strip())
    except FileNotFoundError:
        print('node not found: run  node tools/build-links.mjs  from the repo root to write the menus')
