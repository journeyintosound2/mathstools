#!/usr/bin/env python3
"""Build Run the Stall, the student game of the Probability series (Stage 5, MA5-PRO-C-01).

    python3 tools/run-the-stall/build.py             (from the repo root, or anywhere)
    node tools/build-links.mjs --page interactive-tools/stage-5/statistics-probability/run-the-stall/index.html

One file comes out: interactive-tools/stage-5/statistics-probability/run-the-stall/index.html. Never edit it by hand.
The parts, in order: tools/relate/util.js · fractions from tools/relate/bits.js · e_engine.js (the maths) · q_ask.js (the questions and the marking) ·
k_shim.js (what the drawing kit needs) · tools/chance/crowd.js, things.js and the first half of bag.js (people, targets, spinners, counters) ·
p_pics.js (the pictures) · c_cards.js (the cards) · f_flow.js (the game) · z_end.js (certificate, saving, levels).
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "quiz-frame", "calc"))
import calc
OUT = os.environ.get("RTS_OUT") or os.path.join(ROOT, "interactive-tools", "stage-5", "statistics-probability", "run-the-stall", "index.html")
rd = lambda *p: open(os.path.join(ROOT, *p), encoding="utf-8").read()
me = lambda f: rd("tools", "run-the-stall", f)
def cut(s, a, b, what):
    i = s.find(a); j = s.find(b, i + 1) if b else len(s)
    if i < 0 or j < 0: sys.exit(f"build.py: {what} has changed: {a[:50]!r} or {str(b)[:50]!r} is not there")
    return s[i:j]
bits = rd("tools", "relate", "bits.js")
frac = cut(bits, "  const gcd =", "  const RAD =", "bits.js")
bag = cut(rd("tools", "chance", "bag.js"), "  /* =====", "  /* two things side by side", "bag.js")
js = "\n".join(["(function(){\n\"use strict\";", rd("tools", "relate", "util.js"), frac, me("e_engine.js"), me("q_ask.js"), me("k_shim.js"), rd("tools", "chance", "crowd.js"), rd("tools", "chance", "things.js"), bag, me("p_pics.js"), me("c_cards.js"), me("f_flow.js"), me("z_end.js"), "})();"])
js = calc.js(js)
if re.search(r"\(\?<[=!]", js): sys.exit("build.py: no lookbehind (older iPads)")
base = rd("tools", "data-quiz", "base.css")
css = "\n".join([cut(base, ":root{", "/* ---------- layout ---------- */", "base.css"), cut(base, ".confetti{", "/* a part that is right is locked", "base.css"),
  "@media (max-width:1480px){ .mmtBrandText{ display:none; } }\n@media (max-width:1180px){ .mmtTopbar{ padding:12px 16px; gap:12px; } .mmtTopTitle{ font-size:1.05rem; } .btn{ padding:10px 13px; font-size:14px; } }\n@media (max-width:900px){ .mmtTopbar{ grid-template-columns:auto minmax(0,1fr); gap:6px 8px; padding:7px 10px; } .mmtBrand{ padding:2px 10px; } .mmtBrandLogo{ width:36px; height:36px; } .mmtTopTitle{ grid-column:2; justify-self:start; text-align:left; } .topActions{ grid-column:1/-1; justify-content:center; flex-wrap:wrap; gap:7px; } }\n@media (max-height:820px){ .mmtTopbar{ padding-top:8px; padding-bottom:8px; } }\n@media (prefers-reduced-motion: reduce){ *{ animation:none !important; transition:none !important; } }",
  rd("tools", "quiz-frame", "calc", "dock.css"), me("stall.css")])
h = calc.html(me("shell.html")).replace("/*@CSS@*/", css.strip()).replace("/*@JS@*/", js)
assert h.count("cloudflareinsights") == 1 and "@CSS@" not in h and "/*@JS" not in h
if os.path.exists(OUT):
    old = open(OUT, encoding="utf-8").read(); a = "<!-- mmt-links:quiz -->"; b = "<!-- /mmt-links:quiz -->"
    if a in old: h = h.replace(a + b, old[old.index(a):old.index(b) + len(b)])
os.makedirs(os.path.dirname(OUT), exist_ok=True); open(OUT, "w", encoding="utf-8").write(h); print("built", os.path.relpath(OUT, ROOT), len(h))
