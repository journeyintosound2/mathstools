"""Checks the built teaching orders in a browser (2026-12-30). Serve the repo root first: python3 -m http.server 8765
   python3 tools/teaching-orders/check.py [word ...]      every page (or those with the word in their address): fits its A4 sheet (gap in mm above
                                                          the footer), nothing cut off or wider than its column, prints 1 page (2 with a back), no sideways scroll at 390
   python3 tools/teaching-orders/check.py --links [k n]   opens every link on every page (part k of n): 200, no script error, ?tab=n opens tab n, ?types=A,B ticks A and B"""
import glob, os, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '../..'); B = 'http://localhost:8765/'; sys.path.insert(0, H)
from harvest import JT, JW
FIT = """()=>{ const one = pg => { const e = pg.querySelector('.body').lastElementChild.getBoundingClientRect(), f = pg.querySelector('.foot').getBoundingClientRect(), b = pg.querySelector('.body');
  return { gap: Math.round((f.top - e.bottom) / 3.7795), over: b.scrollHeight - b.clientHeight, wide: [...pg.querySelectorAll('td,th,.more div,.foot span')].filter(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline').length }; };
  return [...document.querySelectorAll('.page')].map(one); }"""
args = sys.argv[1:]; links = '--links' in args; args = [a for a in args if a != '--links']
P = sorted(os.path.relpath(p, R) for p in glob.glob(os.path.join(R, 'teaching-orders/stage-*/*.html')))
if args and not links: P = [p for p in P if any(a in p for a in args)]
bad = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    def fresh(w, h):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', reduced_motion='reduce'); c.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort()); return c
    c = fresh(1100, 1200); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120])); L = set()
    for p in P:
        pg.set_viewport_size({'width': 1100, 'height': 1200}); pg.goto(B + p); m = pg.evaluate(FIT)
        L |= set(pg.evaluate("[...document.querySelectorAll('a')].map(a => a.href)"))
        if links: continue
        n = len(re.findall(rb'/Type\s*/Page[^s]', pg.pdf(prefer_css_page_size=True)))
        pg.set_viewport_size({'width': 390, 'height': 800}); pg.wait_for_timeout(50); sw = pg.evaluate('document.documentElement.scrollWidth')
        ok = all(x['gap'] >= 2 and x['over'] <= 1 and not x['wide'] for x in m) and n == len(m) and sw <= 390 and not errs; bad += not ok
        print(('ok  ' if ok else 'BAD ') + p, 'gap', '/'.join(str(x['gap']) for x in m), 'mm', '' if ok else (m, n, sw, errs))
    if links:
        L = sorted(L | {B + 'teaching-orders/'}); k, n = (int(args[0]), int(args[1])) if len(args) > 1 else (0, 1); done = 0
        for u in L[k::n]:
            if 'localhost' not in u: continue
            c2 = fresh(1366, 850); q = c2.new_page(); e = []; q.on('pageerror', lambda x: e.append(str(x)[:140])); d = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(u).query)); why = ''
            try:
                if u.split('?')[0].endswith('.pdf'): why = '' if c2.request.get(u).status == 200 else 'missing'
                else:
                    r = q.goto(u, wait_until='load', timeout=40000); q.wait_for_timeout(200)
                    if r and r.status != 200: why = str(r.status)
                    if 'tab' in d and '/algebraic-fractions/' not in u: # its switch isn't a row of tabs
                        on = [i + 1 for i, x in enumerate(q.evaluate(JT)) if x[1] == 'true']; why = why or ('' if on == [int(d['tab'])] else f'tab {on}')
                    if 'types' in d:
                        on = sorted(x[0][0] for x in q.evaluate(JW) if x[1]); why = why or ('' if on == sorted(d['types'].split(',')) else f'sections {on}')
                    if e: why = (why + ' ' + e[0]).strip()
            except Exception as x: why = str(x)[:140]
            done += 1
            if why: bad += 1; print('BAD', u[len(B):], why, flush=True)
            c2.close()
        print(done, 'links opened,', bad, 'bad')
    b.close()
sys.exit(1 if bad else 0)
