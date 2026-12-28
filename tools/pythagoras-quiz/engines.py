"""The engines behind the Pythagoras family, cut from their tool-shell sources (used by build.py).

ENG.hb = How Big Is the Square? · ENG.ss = Squares on the Sides · ENG.ms = The Missing Square · ENG.cr = Is the Corner Right? · ENG.sc = The Short Cut

The cutting is the Probability B family's (tools/probability-b-quiz/engines.py), which has it from the linear family. A fix in a tool or in
tools/relate arrives the next time build.py runs. What a class has found (kept on that computer) is never read or written.
"""
import importlib.util, os, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("people_engines", os.path.join(HERE, "..", "probability-b-quiz", "engines.py")); BE = importlib.util.module_from_spec(_s); _s.loader.exec_module(BE)
LE = BE.LE; BE.FIX.clear()
ALL = ["atLev"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "hb": ("how-big-is-the-square.html", ALL + ["ways", "makeable", "nextM", "perf"]),
  "ss": ("squares-on-the-sides.html", ALL),
  "ms": ("the-missing-square.html", ALL),
  "cr": ("is-the-corner-right.html", ALL),
  "sc": ("the-short-cut.html", ALL),
})
def one(key):
    """the family's cut, with two marks put in: where “your own” starts, and the page's own button for the calculator"""
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    t = t.replace('  $("workIn").addEventListener("click",', '  HOOKQ.on("click",')
    t = re.sub(r"\n  \{ const P = new URLSearchParams\(location\.search\), n = .*\n", "\n", t)      # old addresses are sent on by the page, not by its engine
    t = t.replace("S.shw === qKey", "true")                                                                    # a picture that a class asks for is there in the quiz's panel
    m = re.search(r"\n  const OWN = \{", t)
    if not m: raise SystemExit(f"engines.py: {f}: “your own” has moved")
    t = t[:m.start()] + "\n  /* ---------------- your own ---------------- */" + t[m.start():]; keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return BE.one(key).replace("HOOKQ.on(", "HOOK.on(")
        finally: LE.SRC = keep
def numbers():
    """the kit's numbers (whole, fractions, decimals: tools/relate/parts.js), for the boxes and the lines on a card"""
    u, b, p = (open(os.path.join(LE.REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js", "parts.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + p
    api = ", ".join(n for n in "lcm HC facs partN pN an cmpQ fH mxH FN MN DN RN PCN nmT nmH decOf decT dotH N_".split())
    return "ENG.pt = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"
def engines(keys): return LE.bits() + numbers() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    import sys
    for k in LE.TOOLS:
        try: print(k, len(one(k)))
        except SystemExit as e: print(k, "STOP", e)
