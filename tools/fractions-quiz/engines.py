"""The engines of the four teaching tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.wb = Which Is Bigger? · ENG.hm = How Many Fit? · ENG.mx = Adding and Subtracting Fractions, tabs 3 and 4 · ENG.eo = Decimal Zoom Rounding, tab 3

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. The last two are
new tabs on an older tool (tools/relate/twin.js), so their page has two tools on it: only the script with the new tabs is read.
A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
KIT = ["lcm", "HC", "facs", "partN", "pN", "an", "cmpQ", "fH", "mxH", "FN", "MN", "DN", "RN", "PCN", "nmT", "nmH", "decOf", "decT", "dotH", "atLev", "nmS", "nlF"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "wb": ("which-is-bigger.html", KIT + ["QW", "wayOf", "mkOrd"]),
  "hm": ("how-many-fit.html", KIT + ["PC", "PB", "FITC", "TANK", "vH", "xOf", "estOf", "near", "fitQ"]),
  "mx": ("adding-fractions.html", KIT + ["ST_", "vH", "xOf", "hopsOf", "wr", "wp", "cutBy"]),
  "eo": ("rounding-decimals.html", KIT + ["J_", "X_", "D_", "G_", "C_", "fx", "TT", "NN", "place", "un", "mkUse", "mkOne", "mkPair", "mkWay", "mkChain"]),
})
TWIN = {"mx", "eo"}; MARK = '  const MMTShell = TWIN.shell("new");\n'

def one(key):
    if key not in TWIN: return LE.one(key)
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    if t.count(MARK) != 1: sys.exit(f"engines.py: {f}: the new tabs’ script has moved")
    keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write('  "use strict";\n' + t[t.index(MARK) + len(MARK):]); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep

def engines(keys): return LE.bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}); open("/tmp/feng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const ENG = {};\n" + engines(list(LE.TOOLS)) + "\nif(typeof module!=='undefined') module.exports={ENG};")
