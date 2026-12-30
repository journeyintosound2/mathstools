"""What the pages themselves call their tabs and sections -> names.json (2026-12-30).
   python3 -m http.server 8765      (from the repo root, in another shell)
   python3 tools/teaching-orders/harvest.py [k n]     k of n: run a part (0 2, then 1 2), each writes parts/k.json; no arguments: join parts and write names.json
Reads every teaching tool and worksheet creator in resources/toolLinks.js in a browser (Playwright): the tabs, whether ?tab=n opens tab n,
the lettered sections, and whether ?types=B ticks only B. Run it again when a tool's tabs or a creator's sections change; build.mjs then
says if an order points at something that has gone."""
import json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, 'parts'); B = 'http://localhost:8765'
JT = """()=>{let L=[...document.querySelectorAll('.modeBtn')]; if(L.length<2) L=[...document.querySelectorAll('[role=tab],[data-mode],[data-tab],.tabBtn')];
 return L.map(b=>{const sm=b.querySelector('small,.sub'), full=b.querySelector('.full,.long,.lg,.ln,.tl'); return [((full||b).textContent.replace(sm&&!full?sm.textContent:'\\u0000','')).trim().replace(/\\s+/g,' '), b.getAttribute('aria-pressed')||b.getAttribute('aria-selected')||String(/\\b(on|sel|active)\\b/.test(b.className))]})}"""
JW = """()=>[...document.querySelectorAll('.typeCard,.typeOpt,.tCard')].map(e=>{const c=e.querySelector('input[type=checkbox]');const n=e.querySelector('.tName,.typeName,strong,b');return [(n||e).textContent.trim().replace(/\\s+/g,' ').slice(0,60), c?c.checked:null]})"""

def urls():
    js = "const fs=require('fs');const w={};new Function('window',fs.readFileSync('resources/toolLinks.js','utf8'))(w);const t=new Set(),s=new Set();for(const l of Object.values(w.MMT_TOOL_LINKS))for(const r of l){const u=r.url.split(/[?#]/)[0];if(u.startsWith('/interactive-tools/')&&!/(lesson-plan|teaching-order|pages|tracing-paper|tear-the-corners|clinometer)/.test(u))t.add(u);if(u.startsWith('/worksheet-creators/stage-')&&u.endsWith('.html')&&!/stage-[12]\\//.test(u))s.add(u)}console.log(JSON.stringify([[...t].sort(),[...s].sort()]))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=os.path.join(H, '../..'), capture_output=True, text=True, check=True).stdout)

def part(k, n):
    from playwright.sync_api import sync_playwright
    T, W = urls(); out = {'tabs': {}, 'sections': {}}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for u in (T + W)[k::n]:
            c = b.new_context(viewport={'width': 1440, 'height': 900}, service_workers='block', reduced_motion='reduce'); pg = c.new_page()
            pg.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort()); go = lambda x: (pg.goto(B + x, wait_until='load', timeout=30000), pg.wait_for_timeout(200))
            go(u)
            if u.startswith('/inter'):
                L = pg.evaluate(JT); ok = len(L) > 1
                for i in range(1, len(L) + 1) if ok else []:
                    go(u + f'?tab={i}'); ok = ok and [j + 1 for j, x in enumerate(pg.evaluate(JT)) if x[1] == 'true'] == [i]
                out['tabs'][u] = {'tabs': [x[0] for x in L], 'link': ok}
            else:
                L = pg.evaluate(JW); go(u + '?types=B'); on = [x[0] for x in pg.evaluate(JW) if x[1]]; S = {}
                for t, _ in L:
                    m = re.match(r'^([A-Z])\s*[.:]?\s*(.+)$', t)
                    if m: S[m.group(1)] = m.group(2)
                out['sections'][u] = {'letters': S, 'link': len(on) == 1 and len(L) > 1}
            c.close()
        b.close()
    os.makedirs(P, exist_ok=True); json.dump(out, open(os.path.join(P, f'{k}.json'), 'w'), ensure_ascii=False)

def join():
    out = {'tabs': {}, 'sections': {}}
    for f in sorted(os.listdir(P)):
        d = json.load(open(os.path.join(P, f))); out['tabs'].update(d['tabs']); out['sections'].update(d['sections'])
    out['tabs'] = dict(sorted(out['tabs'].items())); out['sections'] = dict(sorted(out['sections'].items()))
    json.dump(out, open(os.path.join(H, 'names.json'), 'w'), ensure_ascii=False, indent=1); print(len(out['tabs']), 'tools,', len(out['sections']), 'worksheets')

if __name__ == '__main__': part(int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else join()
