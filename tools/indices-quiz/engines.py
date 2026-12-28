"""The engines of the teaching tools behind the Stage 4 Indices family, cut from their tool-shell sources (used by build.py).

ENG.ln = What Is the Little Number Doing? · ENG.mo = What Is It Made Of? · ENG.hl = How Long Is the Edge? · ENG.il = Index Laws with Numbers · ENG.pl = The Powers Ladder with Numbers

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. A fix in a tool
or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
PW = ["pwV", "timesS", "H", "atLev", "nS"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "ln": ("what-is-the-little-number-doing.html", PW + ["pw", "T_", "V_", "putV", "NM", "PAIRS", "NEED"]),
  "mo": ("what-is-it-made-of.html", PW + ["pfs", "expo", "isP", "pairsN", "facsN", "mkT", "sumD", "gcdN", "giQ", "whyT", "RULE", "gapR", "TR", "GO"]),
  "hl": ("how-long-is-the-edge.html", PW + ["HX", "TR", "rtV", "rtW", "flR", "exRead", "rowsX", "rowE", "exV", "okRow", "estE", "okE", "exT", "ltr", "spl"]),
  "il": ("index-laws-numbers.html", PW + ["HX"]),
  "pl": ("powers-ladder-numbers.html", PW + ["HX"]),
})
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    n = t.count('  $("workIn").addEventListener("click",'); t = t.replace('  $("workIn").addEventListener("click",', '  HOOK.on("click",')      # the page's own button for the calculator
    m = re.search(r"\n  const OWN = \{", t)
    if not m: sys.exit(f"engines.py: {f}: “your own” has moved")
    if not re.search(r"^  /\* -+ your own -+ \*/", t, re.M): t = t[:m.start()] + "\n  /* ---------------- your own ---------------- */" + t[m.start():]
    t = re.sub(r"\n  const setCalc0 = setCalc;.*?\n  \};(?=\n)", "", t, flags=re.S)      # the working steps aside for the calculator: the tool's own page only
    keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep
def eq():
    """reading and writing expressions alone (relate/equ.js), which the equations family's shared part asks for: ENG.eq"""
    u, b, q = (open(os.path.join(LE.REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js", "equ.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + "\n" + q
    names = LE._names(e)
    return "ENG.eq = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + ", ".join(sorted(names - {"S"})) + " };\n})();\n"

def engines(keys): return LE.bits() + "".join(eq() if k == "eq" else one(k) for k in keys)

if __name__ == "__main__": print({k: len(one(k)) for k in LE.TOOLS})
