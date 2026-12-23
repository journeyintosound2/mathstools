#!/usr/bin/env python3
"""python3 tools/grapher/build.py  : puts the parts in src/ into one page, grapher/index.html.
Edit src/, never the built page. Tests: node tools/grapher/test-maths.js"""
import os, re
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here)); rd = lambda f: open(os.path.join(here, 'src', f), encoding='utf8').read()
page = rd('page.html')
page = re.sub(r'/\*@([\w.-]+)@\*/', lambda m: rd(m.group(1)).rstrip().replace('\nif(typeof module !== "undefined") module.exports = GR;', ''), page)
out = os.path.join(root, 'grapher', 'index.html'); os.makedirs(os.path.dirname(out), exist_ok=True)
if os.path.exists(out):   # the PWA tags are put in by tools/build-pwa.mjs --inject: keep them
    old = open(out, encoding='utf8').read(); m = re.search(r'<!-- mmt-pwa -->.*?<!-- /mmt-pwa -->\n?', old, re.S)
    if m and '<!-- mmt-pwa -->' not in page: page = page.replace('</head>', m.group(0) + '</head>', 1)
assert page.count('cloudflareinsights.com') == 1 and '/*@' not in page
open(out, 'w', encoding='utf8').write(page); print('built', os.path.relpath(out, root), len(page) // 1024, 'KB')
