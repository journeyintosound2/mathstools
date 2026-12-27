"""The engines of the three teaching tools behind the Triangles and Quadrilaterals family, cut from their tool-shell sources (used by build.py).

ENG.wc = Where Can C Go? · ENG.sq = Is a Square a Rectangle? · ENG.mb = Must It Be?

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. The first two tools
don't have figs.js (figures made of points and lines, and the bank of reasons) or, for the first, four.js. The pictures on a card are drawn
with those, so they are put at the end of each engine. A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
DRAW = ["figS", "viewIn", "figW", "anF", "szF", "mapF", "RZ", "rzW", "sidesOf", "angsOf", "eqAt", "kindS", "kindA", "flatP", "triAA", "triSS", "turnP", "angW", "paQ", "rhQ", "reQ", "sqQ", "kiQ", "trQ", "QD", "fxQ", "namesQ", "shapeQ", "UPN", "KIN", "QN", "meetF", "dOf", "turnQ", "mid0", "centred"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "wc": ("where-can-c-go.html", ["PS", "CAN", "KS", "KA"]),
  "sq": ("is-a-square-a-rectangle.html", ["FQ", "CL", "KD", "KN", "stateK", "sureK", "leftK", "SE", "MKN", "SH2", "LOOK", "CV", "NCV", "FB", "ST2", "CQ", "AS"]),
  "mb": ("must-it-be.html", ["FAM", "F1K", "F2K", "FLW", "WYS", "ALG", "ALW", "ALY", "CAN", "mapL", "fixK", "exL", "triF", "quadF"]),
})
ADD = {"wc": ["four.js", "figs.js"], "sq": ["figs.js"], "mb": []}
ST3 = '  const ST3 = new URLSearchParams(location.search).get("stage") === "3";\n'      # the page's own link setting
def cut(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    if key != "wc": return LE.one(key)
    if t.count(ST3) != 1: sys.exit(f"engines.py: {f}: ST3 has moved")
    keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t.replace(ST3, "  const ST3 = false;\n")); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep
def one(key):
    t = cut(key); mark = "\n  return {\n      reset(){"
    if t.count(mark) != 1: sys.exit(f"engines.py: {key}: the end of the engine has moved")
    i = t.index(mark); body = t[:i]
    for f in ADD[key]: body += "\n" + open(os.path.join(LE.REL, f), encoding="utf-8").read().rstrip("\n")
    names = LE._names(body); miss = [n for n in DRAW if n not in names]
    if miss: sys.exit(f"engines.py: {key} has lost {miss}")
    a = t.index("},\n", i) + 3
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in sorted(names))
    return body + t[i:a] + api + "\n  };\n})(HOOK);\n"
def engines(keys): return LE.bits() + "".join(one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}); open("/tmp/geng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const location={search:''};const ENG = {};\n" + engines(["wc", "sq", "mb"]) + "\nmodule.exports={ENG};")
