#!/usr/bin/env python3
"""Build a worksheet creator from src/<name>.html into one self-contained page.

    python3 build.py src/<name>.html <repo>/worksheet-creators/<stage>/<strand>/<name>.html

Inlines the shared frame (frame.css, frame.js) and the page head (PWA tags + the one
Cloudflare line, with paths made relative to where the page lives). Edit src/ and the
frame here; never edit the built page."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
src, out = sys.argv[1], sys.argv[2]
t = open(src).read()
css = open(os.path.join(here, 'frame.css')).read()
js = open(os.path.join(here, 'frame.js')).read()
head = open(os.path.join(here, 'head.html')).read()
# depth: how many folders between the site root and the page
p = os.path.abspath(out).replace('\\', '/')
i = p.find('/worksheet-creators/')
assert i >= 0, 'output must be inside worksheet-creators/'
depth = p[i + 1:].count('/')
up = '../' * depth
head = head.replace('../../../', up)
for k, v in [('/*@FRAME_CSS@*/', css), ('/*@FRAME_JS@*/', js), ('<!--@HEAD@-->', head)]:
    assert t.count(k) == 1, k
    t = t.replace(k, v)
assert t.count('cloudflareinsights') == 1, 'exactly one Cloudflare line'
assert t.count('<!-- mmt-pwa -->') == 1
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w').write(t)
print('built', out, len(t))
